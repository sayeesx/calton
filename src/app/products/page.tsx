import type { Metadata } from "next";
import Link from "next/link";
import { eq, and, ilike, or, desc, sql } from "drizzle-orm";
import { ShieldCheck, Search } from "lucide-react";
import { withRlsContext } from "@/db";
import { products, productCategories, companies } from "@/db/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface Props {
  searchParams: Promise<{
    q?: string;
    category?: string;
    origin?: string;
    hs?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.q || sp.category || sp.origin || sp.hs || (sp.page && sp.page !== "1"));
  return {
    title: "Agricultural Export Products Marketplace",
    description:
      "Browse wholesale Indian spices, coconut products, and cashew kernels with HS codes, quality specifications, MOQs, and verified supplier profiles.",
    alternates: { canonical: "/products" },
    // Prevent duplicate indexation of faceted search/filter URLs
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function ProductsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const category = sp.category?.trim() || "";
  const origin = sp.origin?.trim().toUpperCase() || "";
  const hs = sp.hs?.trim() || "";
  const page = Math.max(1, Number(sp.page || 1));
  const pageSize = 18;

  const { items, total, categories } = await withRlsContext(
    { userId: null, role: "public" },
    async (tx) => {
      const cats = await tx
        .select()
        .from(productCategories)
        .where(eq(productCategories.isActive, true))
        .orderBy(productCategories.sortOrder);

      const conditions = [
        eq(products.status, "published"),
        eq(companies.verificationStatus, "verified"),
        eq(companies.isPublic, true),
      ];
      if (q) {
        conditions.push(
          or(
            ilike(products.name, `%${q}%`),
            ilike(products.description, `%${q}%`),
            ilike(products.grade, `%${q}%`),
            ilike(products.hsCode, `%${q}%`)
          )!
        );
      }
      if (category) conditions.push(eq(productCategories.slug, category));
      if (origin) conditions.push(eq(products.originCountryCode, origin));
      if (hs) conditions.push(eq(products.hsCode, hs));

      const whereClause = and(...conditions);

      const rows = await tx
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
          isSample: products.isSample,
          categoryName: productCategories.name,
          categorySlug: productCategories.slug,
          companyName: companies.name,
          companySlug: companies.slug,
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

      return { items: rows, total: count, categories: cats };
    }
  );

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-navy-900">Agricultural Product Marketplace</h1>
          <p className="mt-1.5 text-sm text-navy-600">
            Showing {items.length} of {total} published export listings from verified suppliers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-navy-700 hover:border-forest-500 hover:text-forest-700"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Filter Bar (GET form — SEO safe, zero JS needed) */}
      <form
        method="GET"
        action="/products"
        className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-lg border border-slate-200 bg-surface-subtle p-4"
      >
        <div className="lg:col-span-2 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search commodity, grade, or HS code..."
            className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm"
          />
        </div>
        <select
          name="category"
          defaultValue={category}
          className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          name="hs"
          defaultValue={hs}
          placeholder="HS Code (e.g. 090411)"
          className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm"
        />
        <div className="flex gap-2">
          <Button type="submit" className="flex-1">
            Filter
          </Button>
          {(q || category || origin || hs) && (
            <Button asChild variant="outline">
              <Link href="/products">Reset</Link>
            </Button>
          )}
        </div>
      </form>

      {items.length === 0 ? (
        <div className="mt-10 rounded-lg border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-medium text-navy-900">No matching products found</p>
          <p className="mt-1 text-sm text-navy-500">
            Try clearing your filters or submit a Buyer RFQ to invite quotations from verified Indian suppliers.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/products">Clear Filters</Link>
            </Button>
            <Button asChild>
              <Link href="/register?role=buyer">Publish an RFQ</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between hover:border-forest-400 transition-colors">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/categories/${p.categorySlug}`}>
                    <Badge variant="default">{p.categoryName}</Badge>
                  </Link>
                  <div className="flex items-center gap-1.5">
                    {p.hsCode && <Badge variant="navy">HS {p.hsCode}</Badge>}
                    {p.isSample && <Badge variant="warning">Sample</Badge>}
                  </div>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    <Link href={`/products/${p.slug}`} className="hover:text-forest-700">
                      {p.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-xs text-navy-500">
                    Origin: {p.originRegion ? `${p.originRegion}, ` : ""}
                    {p.originCountryCode} {p.grade ? `• ${p.grade}` : ""}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 rounded-md bg-surface-subtle p-2.5 text-xs">
                  <div>
                    <span className="text-navy-500 block">MOQ</span>
                    <span className="font-semibold text-navy-900">
                      {p.moq} {p.unit}
                    </span>
                  </div>
                  <div>
                    <span className="text-navy-500 block">Indicative Price</span>
                    <span className="font-semibold text-navy-900">
                      {p.indicativePrice
                        ? `${formatCurrency(p.indicativePrice, p.currency)} / ${p.unit}`
                        : "On request"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <Link
                    href={`/suppliers/${p.companySlug}`}
                    className="inline-flex items-center gap-1 font-medium text-navy-700 hover:text-forest-700"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-forest-600" />
                    {p.companyName}
                  </Link>
                  <Link href={`/products/${p.slug}`} className="font-semibold text-forest-700 hover:underline">
                    View Details →
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/products?page=${page - 1}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>
                Previous
              </Link>
            </Button>
          )}
          <span className="text-xs text-navy-600">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/products?page=${page + 1}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>
                Next
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
