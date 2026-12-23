import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { quotations, rfqs, companies } from "@/db/schema";
import { requireUser, requireRole, toRlsActor, AuthError } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";

const createQuotationSchema = z.object({
  rfqId: z.string().uuid(),
  offeredQuantity: z.coerce.number().positive(),
  unit: z.string().min(1).max(20).default("MT"),
  unitPrice: z.coerce.number().positive(),
  currency: z.string().length(3).default("USD"),
  incoterms: z.string().max(20).optional(),
  productSpecs: z.string().max(3000).optional(),
  packaging: z.string().max(500).optional(),
  estimatedAvailability: z.string().max(120).optional(),
  leadTimeDays: z.coerce.number().int().positive().optional(),
  validUntil: z.string(),
  notes: z.string().max(2000).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const rows = await withRlsContext(toRlsActor(user), async (tx) =>
      tx
        .select({
          quotation: quotations,
          rfqTitle: rfqs.title,
          rfqRef: rfqs.referenceCode,
          rfqStatus: rfqs.status,
          rfqDestination: rfqs.destinationCountryCode,
          supplierName: companies.name,
        })
        .from(quotations)
        .innerJoin(rfqs, eq(quotations.rfqId, rfqs.id))
        .innerJoin(companies, eq(quotations.supplierCompanyId, companies.id))
        .orderBy(desc(quotations.updatedAt))
        .limit(100)
    );

    return NextResponse.json({
      quotations: rows.map((r) => ({
        ...r.quotation,
        rfqTitle: r.rfqTitle,
        rfqRef: r.rfqRef,
        rfqStatus: r.rfqStatus,
        rfqDestination: r.rfqDestination,
        supplierName: r.supplierName,
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load quotations" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole(["supplier", "admin"]);
    if (!user.companyId) {
      return NextResponse.json({ error: "Supplier company profile required" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = createQuotationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;

    // Atomic transaction: verify RFQ is open, insert quotation, advance RFQ status to quotation_received
    const created = await withRlsContext(toRlsActor(user), async (tx) => {
      const [rfq] = await tx.select().from(rfqs).where(eq(rfqs.id, d.rfqId)).limit(1);
      if (!rfq) {
        throw new Error("RFQ not found or not accessible");
      }
      if (!["published", "open", "quotation_received", "negotiating"].includes(rfq.status)) {
        throw new Error(`Cannot submit quotation for RFQ in '${rfq.status}' status`);
      }

      const [quote] = await tx
        .insert(quotations)
        .values({
          rfqId: rfq.id,
          supplierCompanyId: user.companyId!,
          submittedByUserId: user.id,
          offeredQuantity: String(d.offeredQuantity),
          unit: d.unit,
          unitPrice: String(d.unitPrice),
          currency: d.currency.toUpperCase(),
          incoterms: d.incoterms?.trim() || "FOB",
          productSpecs: d.productSpecs?.trim() || null,
          packaging: d.packaging?.trim() || null,
          estimatedAvailability: d.estimatedAvailability?.trim() || null,
          leadTimeDays: d.leadTimeDays ?? null,
          validUntil: new Date(d.validUntil),
          notes: d.notes?.trim() || null,
          status: "submitted",
        })
        .returning();

      if (rfq.status === "open" || rfq.status === "published") {
        await tx
          .update(rfqs)
          .set({ status: "quotation_received", updatedAt: new Date() })
          .where(eq(rfqs.id, rfq.id));
      }

      return quote;
    });

    await logAuditEvent({
      actorUserId: user.id,
      action: "quotation.submitted",
      entityType: "quotation",
      entityId: created.id,
      metadata: { rfqId: created.rfqId, unitPrice: created.unitPrice, currency: created.currency },
    });

    return NextResponse.json({ quotation: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const msg = err instanceof Error ? err.message : "Failed to submit quotation";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
