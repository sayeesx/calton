import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { rfqs, productCategories, companies } from "@/db/schema";
import { requireUser, requireRole, toRlsActor, AuthError } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { slugify } from "@/lib/utils";
import { logAuditEvent } from "@/lib/audit";

const createRfqSchema = z.object({
  title: z.string().min(5).max(180),
  categoryId: z.string().uuid(),
  productName: z.string().min(2).max(160),
  hsCode: z.string().max(12).nullable().optional(),
  requiredQuantity: z.coerce.number().positive(),
  unit: z.string().min(1).max(20).default("MT"),
  grade: z.string().max(120).nullable().optional(),
  qualitySpecs: z.string().max(3000).nullable().optional(),
  packagingRequirements: z.string().max(500).nullable().optional(),
  destinationCountryCode: z.string().length(2),
  destinationPort: z.string().max(120).nullable().optional(),
  targetPrice: z.coerce.number().positive().nullable().optional(),
  currency: z.string().length(3).default("USD"),
  requiredDeliveryDate: z.string().nullable().optional(),
  additionalRequirements: z.string().max(2000).nullable().optional(),
  closingDate: z.string(),
  status: z.enum(["draft", "published", "open"]).default("open"),
});

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId")?.trim();
    const destination = searchParams.get("destination")?.trim().toUpperCase();

    const rows = await withRlsContext(toRlsActor(user), async (tx) => {
      const conditions = [];
      if (user.primaryRole === "buyer" && user.companyId) {
        conditions.push(eq(rfqs.buyerCompanyId, user.companyId));
      }
      if (categoryId) conditions.push(eq(rfqs.categoryId, categoryId));
      if (destination) conditions.push(eq(rfqs.destinationCountryCode, destination));

      return tx
        .select({
          rfq: rfqs,
          categoryName: productCategories.name,
          buyerCompanyName: companies.name,
          buyerCountryCode: companies.countryCode,
        })
        .from(rfqs)
        .innerJoin(productCategories, eq(rfqs.categoryId, productCategories.id))
        .innerJoin(companies, eq(rfqs.buyerCompanyId, companies.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(rfqs.createdAt))
        .limit(100);
    });

    return NextResponse.json({
      rfqs: rows.map((r) => ({
        ...r.rfq,
        categoryName: r.categoryName,
        buyerCompanyName: r.buyerCompanyName,
        buyerCountryCode: r.buyerCountryCode,
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load RFQs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole(["buyer", "admin"]);
    if (!user.companyId) {
      return NextResponse.json({ error: "Buyer company profile required" }, { status: 400 });
    }

    const rl = checkRateLimit(`rfq:${user.id}:${getClientIp(request)}`, 20, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "RFQ submission rate limit exceeded" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = createRfqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const referenceCode = `RFQ-${new Date().getFullYear()}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;
    const slug = `${slugify(d.productName)}-${referenceCode.toLowerCase()}`;

    const created = await withRlsContext(toRlsActor(user), async (tx) => {
      const [rfq] = await tx
        .insert(rfqs)
        .values({
          referenceCode,
          buyerCompanyId: user.companyId!,
          createdByUserId: user.id,
          title: d.title.trim(),
          slug,
          categoryId: d.categoryId,
          productName: d.productName.trim(),
          hsCode: d.hsCode || null,
          requiredQuantity: String(d.requiredQuantity),
          unit: d.unit,
          grade: d.grade?.trim() || null,
          qualitySpecs: d.qualitySpecs?.trim() || null,
          packagingRequirements: d.packagingRequirements?.trim() || null,
          destinationCountryCode: d.destinationCountryCode.toUpperCase(),
          destinationPort: d.destinationPort?.trim() || null,
          targetPrice: d.targetPrice != null ? String(d.targetPrice) : null,
          currency: d.currency.toUpperCase(),
          requiredDeliveryDate: d.requiredDeliveryDate ? new Date(d.requiredDeliveryDate) : null,
          additionalRequirements: d.additionalRequirements?.trim() || null,
          closingDate: new Date(d.closingDate),
          status: d.status,
        })
        .returning();
      return rfq;
    });

    await logAuditEvent({
      actorUserId: user.id,
      action: "rfq.created",
      entityType: "rfq",
      entityId: created.id,
      metadata: { referenceCode: created.referenceCode },
    });

    return NextResponse.json({ rfq: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("POST /api/rfqs error:", err);
    return NextResponse.json({ error: "Failed to create RFQ" }, { status: 500 });
  }
}
