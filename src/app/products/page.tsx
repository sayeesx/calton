import type { Metadata } from "next";
import Link from "next/link";
import { eq, and, ilike, or, desc, sql } from "drizzle-orm";
import { Clock, ArrowRight, Search } from "lucide-react";
import { withRlsContext } from "@/db";
import { products, productCategories, companies, productAvailability } from "@/db/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { CategoryDropdown } from "@/components/marketplace/category-dropdown";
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

const IMAGE_BY_SLUG: Record<string, string> = {
  "indian-black-pepper": "/images/product-black-pepper.jpg",
  "kerala-green-cardamom": "/images/product-cardamom.jpg",
  "desiccated-coconut": "/images/product-coconut.jpg",
  "indian-cashew-kernels": "/images/product-cashew.jpg",
};

const FALLBACK_BY_CAT: Record<string, string> = {
  spices: "/images/product-black-pepper.jpg",
  "coconut-products": "/images/product-coconut.jpg",
  cashew: "/images/product-cashew.jpg",
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.q || sp.category || sp.origin || sp.hs || (sp.page && sp.page !== "1"));
  return {
    title: "Agricultural Export Products Marketplace",
    description:
      "Browse wholesale Indian spices, coconut products, and cashew kernels with HS codes, quality specifications, MOQs, and verified supplier profiles.",
    alternates: { canonical: "/products" },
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
  const pageSize = 20;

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
          leadTimeDays: productAvailability.leadTimeDays,
        })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
        .leftJoin(productAvailability, eq(productAvailability.productId, products.id))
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
    <div className="min-h-screen bg-black text-white py-8 sm:py-10">
      <div className="container-page">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-white">
              Agricultural Products
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              <span className="font-num text-neutral-200">{total}</span> verified export listings
              ready for direct RFQ &amp; quotation.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/products"
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                !category
                  ? "bg-white text-black"
                  : "bg-[#0D1015] text-neutral-300 border border-white/[0.1] hover:border-[#0D99FF] hover:text-white"
              }`}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  category === c.slug
                    ? "bg-[#0D99FF] text-white"
                    : "bg-[#0D1015] text-neutral-300 border border-white/[0.1] hover:border-[#0D99FF] hover:text-white"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Clean Dark Search Bar — zero shadows */}
        <form
          method="GET"
          action="/products"
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 rounded-2xl bg-[#0D1015] p-3 border border-white/[0.09]"
        >
          <div className="lg:col-span-2 relative">
            <Search
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search black pepper, cardamom, W320, HS code..."
              className="h-9 w-full rounded-xl border border-white/[0.12] bg-[#090B10] pl-10 pr-3 text-sm text-white placeholder:text-neutral-500 focus:border-[#0D99FF] focus:outline-none"
            />
          </div>
          <CategoryDropdown
            options={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            defaultValue={category}
          />
          <input
            type="text"
            name="hs"
            defaultValue={hs}
            placeholder="HS Code (e.g. 090411)"
            className="h-9 rounded-xl border border-white/[0.12] bg-[#090B10] px-3 text-sm font-num text-white placeholder:text-neutral-500 focus:border-[#0D99FF] focus:outline-none"
          />
          <div className="flex gap-2">
            <Button type="submit" className="flex-1 rounded-xl">
              Filter
            </Button>
            {(q || category || origin || hs) && (
              <Button asChild variant="outline" className="rounded-xl">
                <Link href="/products">Reset</Link>
              </Button>
            )}
          </div>
        </form>

        {/* Clean Dark Card Grid: flush edge-to-edge imagery, arrow action button, zero shadows */}
        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-[#0D1015] p-10 text-center border border-white/[0.09]">
            <p className="text-base font-medium text-white">No matching products found</p>
            <p className="mt-1 text-sm text-neutral-400">
              Adjust your search filters or publish a Buyer RFQ to invite quotations directly.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button asChild variant="outline">
                <Link href="/products">Clear Filters</Link>
              </Button>
              <Button asChild>
                <Link href="/register?role=buyer">Publish an RFQ</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {items.map((p) => {
              const imgSrc =
                IMAGE_BY_SLUG[p.slug] ||
                FALLBACK_BY_CAT[p.categorySlug] ||
                "/images/product-black-pepper.jpg";
              const dispatchLabel = p.leadTimeDays ? `${p.leadTimeDays} days` : "Ready to ship";

              return (
                <div
                  key={p.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-[#0D1015] border border-white/[0.09] hover:border-[#0D99FF]/70 transition-colors duration-200"
                >
                  <Link
                    href={`/products/${p.slug}`}
                    className="relative block aspect-[4/3] w-full overflow-hidden bg-[#131720]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt={p.name}
                      width={480}
                      height={360}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {p.isSample && (
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-black/80 px-2 py-0.5 text-[10px] font-medium text-amber-300 border border-amber-500/30">
                        Sample
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <h2 className="text-sm sm:text-[15px] font-medium leading-snug text-white line-clamp-2">
                        <Link
                          href={`/products/${p.slug}`}
                          className="hover:text-[#0D99FF] transition-colors"
                        >
                          {p.name}
                        </Link>
                      </h2>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
                        <Clock strokeWidth={1.75} className="h-3.5 w-3.5 text-neutral-500 shrink-0" />
                        <span className="truncate font-num">
                          {dispatchLabel} · MOQ {p.moq} {p.unit}
                        </span>
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-num text-sm sm:text-[16px] font-semibold tracking-tight text-white truncate">
                          {p.indicativePrice
                            ? `${formatCurrency(p.indicativePrice, p.currency)}`
                            : "On RFQ"}
                        </p>
                        <p className="font-num text-[11px] text-neutral-500 truncate">
                          {p.indicativePrice
                            ? `per ${p.unit}`
                            : p.hsCode
                            ? `HS ${p.hsCode}`
                            : p.originCountryCode}
                        </p>
                      </div>

                      <Link
                        href={`/products/${p.slug}`}
                        aria-label={`Inspect and enquire about ${p.name}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0D99FF] text-white hover:bg-[#007BE5] transition-colors active:scale-95"
                      >
                        <ArrowRight strokeWidth={2} className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            {page > 1 && (
              <Button asChild variant="outline" size="sm">
                <Link href={`/products?page=${page - 1}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>
                  Previous
                </Link>
              </Button>
            )}
            <span className="font-num text-xs font-medium text-neutral-400">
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
    </div>
  );
}
