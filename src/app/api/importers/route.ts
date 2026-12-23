import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, ilike, or, desc, inArray } from "drizzle-orm";
import { adminDb } from "@/db";
import { importers, importerProducts } from "@/db/schema";
import { getCurrentUser, requireRole, AuthError } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { logAuditEvent } from "@/lib/audit";

const createImporterSchema = z.object({
  companyName: z.string().min(2).max(180),
  countryCode: z.string().length(2),
  city: z.string().max(100).optional(),
  website: z.string().url().or(z.literal("")).optional(),
  businessType: z.string().min(2).max(100),
  industry: z.string().max(120).optional(),
  publicContactEmail: z.string().email().or(z.literal("")).optional(),
  publicContactPhone: z.string().max(40).optional(),
  sourceName: z.string().min(2).max(200),
  sourceUrl: z.string().url().or(z.literal("")).optional(),
  provenanceType: z.enum([
    "verified_business",
    "public_directory",
    "historical_shipment",
    "active_rfq_buyer",
    "sample_demo",
  ]),
  verificationStatus: z.enum(["unverified", "pending_review", "verified", "rejected"]).default("unverified"),
  historicalTradeSummary: z.string().max(1000).optional(),
  products: z
    .array(
      z.object({
        productName: z.string().min(2),
        hsCode: z.string().max(12).optional(),
      })
    )
    .default([]),
});

export async function GET(request: Request) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(request.url);
  const country = searchParams.get("country")?.trim().toUpperCase();
  const q = searchParams.get("q")?.trim();
  const hs = searchParams.get("hs")?.trim();
  const provenance = searchParams.get("provenance")?.trim();
  const verification = searchParams.get("verification")?.trim();
  const businessType = searchParams.get("type")?.trim();

  const conditions = [eq(importers.isPublic, true)];
  if (country) conditions.push(eq(importers.countryCode, country));
  if (businessType) conditions.push(ilike(importers.businessType, `%${businessType}%`));
  if (provenance) {
    conditions.push(
      eq(
        importers.provenanceType,
        provenance as
          | "verified_business"
          | "public_directory"
          | "historical_shipment"
          | "active_rfq_buyer"
          | "sample_demo"
      )
    );
  }
  if (verification) {
    conditions.push(
      eq(
        importers.verificationStatus,
        verification as "unverified" | "pending_review" | "verified" | "rejected" | "suspended"
      )
    );
  }
  if (q) {
    conditions.push(
      or(
        ilike(importers.companyName, `%${q}%`),
        ilike(importers.city, `%${q}%`),
        ilike(importers.industry, `%${q}%`)
      )!
    );
  }

  let matchingIds: string[] | null = null;
  if (hs) {
    const prodMatches = await adminDb
      .select({ importerId: importerProducts.importerId })
      .from(importerProducts)
      .where(eq(importerProducts.hsCode, hs));
    matchingIds = prodMatches.map((m) => m.importerId);
    if (matchingIds.length === 0) {
      return NextResponse.json({ items: [], total: 0 });
    }
    conditions.push(inArray(importers.id, matchingIds));
  }

  const rows = await adminDb
    .select()
    .from(importers)
    .where(and(...conditions))
    .orderBy(desc(importers.updatedAt))
    .limit(50);

  const ids = rows.map((r) => r.id);
  const allProducts =
    ids.length > 0
      ? await adminDb
          .select()
          .from(importerProducts)
          .where(inArray(importerProducts.importerId, ids))
      : [];

  const prodByImp = new Map<string, typeof allProducts>();
  for (const p of allProducts) {
    const list = prodByImp.get(p.importerId) || [];
    list.push(p);
    prodByImp.set(p.importerId, list);
  }

  // Only reveal public contact fields to authenticated suppliers/admins
  const canSeeContacts = Boolean(user && (user.primaryRole === "supplier" || user.primaryRole === "admin"));

  const items = rows.map((r) => ({
    ...r,
    publicContactEmail: canSeeContacts ? r.publicContactEmail : null,
    publicContactPhone: canSeeContacts ? r.publicContactPhone : null,
    products: prodByImp.get(r.id) || [],
  }));

  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: Request) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await request.json();
    const parsed = createImporterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const slug = `${slugify(d.companyName)}-${Math.random().toString(36).slice(2, 6)}`;

    const created = await adminDb.transaction(async (tx) => {
      const [imp] = await tx
        .insert(importers)
        .values({
          slug,
          companyName: d.companyName.trim(),
          countryCode: d.countryCode.toUpperCase(),
          city: d.city?.trim() || null,
          website: d.website || null,
          businessType: d.businessType.trim(),
          industry: d.industry?.trim() || null,
          publicContactEmail: d.publicContactEmail || null,
          publicContactPhone: d.publicContactPhone || null,
          sourceName: d.sourceName.trim(),
          sourceUrl: d.sourceUrl || null,
          collectedAt: new Date(),
          provenanceType: d.provenanceType,
          verificationStatus: d.verificationStatus,
          historicalTradeSummary: d.historicalTradeSummary?.trim() || null,
          isSample: d.provenanceType === "sample_demo",
        })
        .returning();

      for (const p of d.products) {
        await tx.insert(importerProducts).values({
          importerId: imp.id,
          productName: p.productName.trim(),
          productSlug: `${slugify(p.productName)}-importers`,
          hsCode: p.hsCode || null,
        });
      }

      return imp;
    });

    await logAuditEvent({
      actorUserId: admin.id,
      action: "importer.created",
      entityType: "importer",
      entityId: created.id,
      metadata: { provenanceType: created.provenanceType, sourceName: created.sourceName },
    });

    return NextResponse.json({ importer: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create importer" }, { status: 500 });
  }
}
