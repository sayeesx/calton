import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, ilike, or, desc, sql } from "drizzle-orm";
import { withRlsContext } from "@/db";
import {
  products,
  productCategories,
  productCertifications,
  productAvailability,
  productImages,
  companies,
} from "@/db/schema";
import { getCurrentUser, requireRole, toRlsActor, AuthError } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { logAuditEvent } from "@/lib/audit";

const createProductSchema = z.object({
  name: z.string().min(3).max(160),
  categoryId: z.string().uuid(),
  subcategoryId: z.string().uuid().nullable().optional(),
  hsCode: z.string().max(12).nullable().optional(),
  description: z.string().min(20).max(5000),
  originCountryCode: z.string().length(2).default("IN"),
  originRegion: z.string().max(120).nullable().optional(),
  grade: z.string().max(120).nullable().optional(),
  qualitySpecs: z.record(z.string()).optional(),
  availableQuantity: z.coerce.number().nonnegative().nullable().optional(),
  moq: z.coerce.number().positive(),
  unit: z.string().min(1).max(20).default("MT"),
  indicativePrice: z.coerce.number().positive().nullable().optional(),
  currency: z.string().length(3).default("USD"),
  packagingInfo: z.string().max(500).nullable().optional(),
  shelfLife: z.string().max(120).nullable().optional(),
  productionCapacity: z.string().max(120).nullable().optional(),
  exportAvailable: z.boolean().default(true),
  targetCountries: z.array(z.string().length(2)).default([]),
  status: z.enum(["draft", "pending_review", "published"]).default("published"),
  certifications: z.array(z.string()).default([]),
  harvestSeason: z.string().max(120).nullable().optional(),
  leadTimeDays: z.coerce.number().int().positive().nullable().optional(),
  portOfLoading: z.string().max(120).nullable().optional(),
  images: z
    .array(
      z.object({
        storageKey: z.string(),
        url: z.string(),
        altText: z.string(),
      })
    )
    .optional(),
});

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "true";
    const q = searchParams.get("q")?.trim();
    const categorySlug = searchParams.get("category")?.trim();
    const origin = searchParams.get("origin")?.trim()?.toUpperCase();
    const hsCode = searchParams.get("hs")?.trim();
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") || 20)));

    const data = await withRlsContext(toRlsActor(user), async (tx) => {
      const conditions = [];
      if (mine && user?.companyId) {
        conditions.push(eq(products.companyId, user.companyId));
      } else {
        conditions.push(eq(products.status, "published"));
        conditions.push(eq(companies.verificationStatus, "verified"));
        conditions.push(eq(companies.isPublic, true));
      }
      if (q) {
        conditions.push(
          or(
            ilike(products.name, `%${q}%`),
            ilike(products.description, `%${q}%`),
            ilike(products.grade, `%${q}%`)
          )
        );
      }
      if (categorySlug) {
        conditions.push(eq(productCategories.slug, categorySlug));
      }
      if (origin) {
        conditions.push(eq(products.originCountryCode, origin));
      }
      if (hsCode) {
        conditions.push(eq(products.hsCode, hsCode));
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const items = await tx
        .select({
          id: products.id,
          name: products.name,
          slug: products.slug,
          hsCode: products.hsCode,
          originCountryCode: products.originCountryCode,
          originRegion: products.originRegion,
          grade: products.grade,
          moq: products.moq,
          unit: products.unit,
          indicativePrice: products.indicativePrice,
          currency: products.currency,
          status: products.status,
          isSample: products.isSample,
          updatedAt: products.updatedAt,
          categoryName: productCategories.name,
          categorySlug: productCategories.slug,
          companyId: companies.id,
          companyName: companies.name,
          companySlug: companies.slug,
          companyVerification: companies.verificationStatus,
        })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
        .where(whereClause)
        .orderBy(desc(products.updatedAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      const [{ count }] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
        .where(whereClause);

      return { items, total: count, page, pageSize };
    });

    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to query products" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole(["supplier", "admin"]);
    if (!user.companyId) {
      return NextResponse.json({ error: "Supplier company profile required" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.name) || "product";
    const uniqueSlug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

    const created = await withRlsContext(toRlsActor(user), async (tx) => {
      const [product] = await tx
        .insert(products)
        .values({
          companyId: user.companyId!,
          name: d.name.trim(),
          slug: uniqueSlug,
          categoryId: d.categoryId,
          subcategoryId: d.subcategoryId || null,
          hsCode: d.hsCode || null,
          description: d.description.trim(),
          originCountryCode: d.originCountryCode.toUpperCase(),
          originRegion: d.originRegion?.trim() || null,
          grade: d.grade?.trim() || null,
          qualitySpecs: d.qualitySpecs ?? {},
          availableQuantity: d.availableQuantity != null ? String(d.availableQuantity) : null,
          moq: String(d.moq),
          unit: d.unit,
          indicativePrice: d.indicativePrice != null ? String(d.indicativePrice) : null,
          currency: d.currency.toUpperCase(),
          packagingInfo: d.packagingInfo?.trim() || null,
          shelfLife: d.shelfLife?.trim() || null,
          productionCapacity: d.productionCapacity?.trim() || null,
          exportAvailable: d.exportAvailable,
          targetCountries: d.targetCountries,
          status: d.status,
          isSample: false,
        })
        .returning();

      for (const certName of d.certifications) {
        if (certName.trim()) {
          await tx.insert(productCertifications).values({
            productId: product.id,
            name: certName.trim(),
          });
        }
      }

      await tx.insert(productAvailability).values({
        productId: product.id,
        harvestSeason: d.harvestSeason?.trim() || null,
        inStock: true,
        leadTimeDays: d.leadTimeDays ?? null,
        portOfLoading: d.portOfLoading?.trim() || null,
      });

      if (d.images?.length) {
        for (let i = 0; i < d.images.length; i++) {
          await tx.insert(productImages).values({
            productId: product.id,
            storageKey: d.images[i].storageKey,
            url: d.images[i].url,
            altText: d.images[i].altText || d.name,
            sortOrder: i,
          });
        }
      }

      return product;
    });

    await logAuditEvent({
      actorUserId: user.id,
      action: "product.created",
      entityType: "product",
      entityId: created.id,
      metadata: { slug: created.slug, status: created.status },
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("POST /api/products error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
