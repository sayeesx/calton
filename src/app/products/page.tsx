import type { Metadata } from "next";
import Link from "next/link";
import { eq, and, ilike, or, desc, asc, sql } from "drizzle-orm";
import { Clock, ArrowRight, Search, ShieldCheck, Globe2, PackageCheck } from "lucide-react";
import { IN } from "country-flag-icons/react/3x2";
import { withRlsContext } from "@/db";
import { products, productCategories, companies, productAvailability } from "@/db/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { CategoryDropdown } from "@/components/marketplace/category-dropdown";
import { formatCurrency } from "@/lib/utils";
import { getProductImage } from "@/lib/product-images";

interface Props {
  searchParams: Promise<{
    q?: string;
    category?: string;
    origin?: string;
    hs?: string;
    sort?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(
    sp.q || sp.category || sp.origin || sp.hs || sp.sort || (sp.page && sp.page !== "1")
  );
  return {
    title: "Agricultural & Export Products Marketplace",
    description:
      "Browse wholesale Indian spices, Arabica coffee, artisanal wooden toys, coconut products, cashew kernels, and Basmati rice with HS codes, MOQs, and verified supplier profiles.",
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
  const sort = sp.sort?.trim() || "newest";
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
            ilike(products.hsCode, `%${q}%`),
            ilike(productCategories.name, `%${q}%`)
          )!
        );
      }
      if (category) conditions.push(eq(productCategories.slug, category));
      if (origin) conditions.push(eq(products.originCountryCode, origin));
      if (hs) conditions.push(eq(products.hsCode, hs));

      const whereClause = and(...conditions);

      const orderByExpr =
        sort === "name_asc"
          ? asc(products.name)
          : sort === "moq_asc"
          ? asc(products.moq)
          : desc(products.updatedAt);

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
          portOfLoading: productAvailability.portOfLoading,
        })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
        .leftJoin(productAvailability, eq(productAvailability.productId, products.id))
        .where(whereClause)
        .orderBy(orderByExpr)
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
  const activeCategoryObj = categories.find((c) => c.slug === category);

  return (
    <div className="min-h-screen bg-[#100C21] text-white pb-16">
      {/* Materialize Architectural Header Band */}
      <section className="border-b border-white/[0.1] bg-[#151129] materialize-grid-bg pt-8 pb-8">
        <div className="container-page">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />

          <div className="mt-2 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-block rounded-[4px] bg-[#16343A] border border-[#2DD4BF]/25 px-2.5 py-0.5 font-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#5EEAD4]">
                VERIFIED EXPORT CATALOGUE
              </span>
              <h1 className="mt-3 text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-white">
                {activeCategoryObj ? activeCategoryObj.name : "Agricultural Products"}
              </h1>
              <p className="mt-2 text-sm text-[#A8A3C2] leading-relaxed">
                {activeCategoryObj?.description ||
                  "Direct wholesale export listings across spices, Arabica coffee, artisanal wooden toys, coconut products, cashew kernels, and Basmati rice with HS-6 classification."}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
              <div className="rounded-[6px] border border-white/[0.12] bg-[#1A162D] px-3.5 py-2.5">
                <p className="font-num text-lg sm:text-xl font-semibold text-white">{total}</p>
                <p className="text-[11px] text-[#A8A3C2]">Active lots</p>
              </div>
              <div className="rounded-[6px] border border-white/[0.12] bg-[#1A162D] px-3.5 py-2.5">
                <p className="font-num text-lg sm:text-xl font-semibold text-[#7BA4FF]">
                  {categories.length}
                </p>
                <p className="text-[11px] text-[#A8A3C2]">Categories</p>
              </div>
              <div className="rounded-[6px] border border-white/[0.12] bg-[#1A162D] px-3.5 py-2.5">
                <p className="font-num text-lg sm:text-xl font-semibold text-[#5EEAD4]">FOB/CIF</p>
                <p className="text-[11px] text-[#A8A3C2]">Direct RFQ</p>
              </div>
            </div>
          </div>

          {/* Square Category Filter Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/products"
              className={`rounded-[4px] px-3.5 py-1.5 text-xs font-medium transition-colors border ${
                !category
                  ? "bg-[#2B59C3] border-[#2B59C3] text-white"
                  : "bg-[#1A162D] text-[#D5D2E3] border-white/[0.14] hover:border-[#5B82E6] hover:text-white"
              }`}
            >
              All Categories
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className={`rounded-[4px] px-3.5 py-1.5 text-xs font-medium transition-colors border ${
                  category === c.slug
                    ? "bg-[#2B59C3] border-[#2B59C3] text-white"
                    : "bg-[#1A162D] text-[#D5D2E3] border-white/[0.14] hover:border-[#5B82E6] hover:text-white"
                }`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page pt-7">
        {/* Clean Materialize Filter + Sort Bar — zero shadows */}
        <form
          method="GET"
          action="/products"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 rounded-[6px] bg-[#1A162D] p-3 border border-white/[0.12]"
        >
          <div className="lg:col-span-2 relative">
            <Search
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#767091]"
            />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search coffee, wooden toys, pepper, W320, HS code..."
              className="h-9 w-full rounded-[4px] border border-white/[0.14] bg-[#151129] pl-10 pr-3 text-sm text-white placeholder:text-[#767091] focus:border-[#2B59C3] focus:outline-none"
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
            className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm font-num text-white placeholder:text-[#767091] focus:border-[#2B59C3] focus:outline-none"
          />

          <select
            name="sort"
            defaultValue={sort}
            aria-label="Sort products"
            className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm text-white focus:border-[#2B59C3] focus:outline-none"
          >
            <option value="newest">Sort: Latest updated</option>
            <option value="moq_asc">Sort: Lowest MOQ</option>
            <option value="name_asc">Sort: Name (A–Z)</option>
          </select>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              Apply
            </Button>
            {(q || category || origin || hs || sort !== "newest") && (
              <Button asChild variant="outline">
                <Link href="/products">Reset</Link>
              </Button>
            )}
          </div>
        </form>

        {/* Clean Dark Card Grid: flush edge-to-edge imagery, origin flag + HS tag, verified supplier, square arrow CTA */}
        {items.length === 0 ? (
          <div className="mt-10 rounded-[6px] bg-[#1A162D] p-12 text-center border border-white/[0.12]">
            <PackageCheck strokeWidth={1.5} className="h-8 w-8 text-[#7BA4FF] mx-auto" />
            <p className="mt-3 text-base font-medium text-white">No matching products found</p>
            <p className="mt-1 text-sm text-[#A8A3C2] max-w-md mx-auto">
              Adjust your search filters or publish a Buyer RFQ to invite verified Indian exporters
              to quote directly.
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
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {items.map((p) => {
              const imgSrc = getProductImage(p.slug, p.categorySlug);
              const dispatchLabel = p.leadTimeDays ? `${p.leadTimeDays}d dispatch` : "Export ready";

              return (
                <article
                  key={p.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-[6px] bg-[#1A162D] border border-white/[0.13] hover:border-[#5B82E6] transition-colors duration-200"
                >
                  <Link
                    href={`/products/${p.slug}`}
                    className="relative block aspect-[4/3] w-full overflow-hidden bg-[#151129]"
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
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
                      {p.hsCode && (
                        <span className="rounded-[4px] bg-[#100C21]/88 px-2 py-0.5 font-num text-[10px] font-medium text-white border border-white/20">
                          HS {p.hsCode}
                        </span>
                      )}
                      {p.isSample && (
                        <span className="rounded-[4px] bg-[#100C21]/90 px-2 py-0.5 text-[10px] font-medium text-amber-300 border border-amber-500/35">
                          Sample
                        </span>
                      )}
                    </div>
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-[4px] bg-[#100C21]/88 px-2 py-0.5 text-[10px] font-medium text-[#EAE8F2] border border-white/15">
                      <IN title={p.originCountryCode} className="h-2.5 w-3.5 rounded-[1px]" />
                      {p.originRegion || p.originCountryCode}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#7BA4FF]">
                        {p.categoryName}
                      </p>
                      <h2 className="mt-1 text-sm sm:text-[15px] font-medium leading-snug text-white line-clamp-2">
                        <Link
                          href={`/products/${p.slug}`}
                          className="hover:text-[#7BA4FF] transition-colors"
                        >
                          {p.name}
                        </Link>
                      </h2>

                      <div className="mt-2 space-y-1 text-xs text-[#A8A3C2]">
                        {p.grade && <p className="truncate text-[#D5D2E3]">{p.grade}</p>}
                        <p className="flex items-center gap-1.5">
                          <Clock strokeWidth={1.75} className="h-3.5 w-3.5 text-[#767091] shrink-0" />
                          <span className="truncate font-num">
                            {dispatchLabel} · MOQ {p.moq} {p.unit}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/[0.1] space-y-3">
                      <Link
                        href={`/suppliers/${p.companySlug}`}
                        className="flex items-center gap-1.5 text-[11px] text-[#A8A3C2] hover:text-white transition-colors"
                      >
                        <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-[#5EEAD4] shrink-0" />
                        <span className="truncate">{p.companyName}</span>
                      </Link>

                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-num text-sm sm:text-[15px] font-semibold tracking-tight text-white truncate">
                            {p.indicativePrice
                              ? `${formatCurrency(p.indicativePrice, p.currency)}`
                              : "Quote on RFQ"}
                          </p>
                          <p className="font-num text-[11px] text-[#767091] truncate">
                            {p.indicativePrice
                              ? `per ${p.unit}`
                              : p.portOfLoading || "FOB / CIF India"}
                          </p>
                        </div>

                        <Link
                          href={`/products/${p.slug}`}
                          aria-label={`Inspect and enquire about ${p.name}`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-[#2B59C3] text-white hover:bg-[#3867D6] transition-colors active:scale-95"
                        >
                          <ArrowRight strokeWidth={2} className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Direct Sourcing CTA Strip */}
        <div className="mt-12 rounded-[6px] border border-white/[0.12] bg-[#151129] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Globe2 strokeWidth={1.75} className="h-5 w-5 text-[#7BA4FF] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-white">
                Need a custom grade, private-label packaging, or multi-container contract?
              </p>
              <p className="mt-0.5 text-xs text-[#A8A3C2]">
                Broadcast a structured Buyer RFQ with your target HS code and destination port to
                receive confidential quotations.
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href="/register?role=buyer">Publish Custom RFQ</Link>
          </Button>
        </div>

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3">
            {page > 1 && (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/products?page=${page - 1}${q ? `&q=${encodeURIComponent(q)}` : ""}${
                    category ? `&category=${encodeURIComponent(category)}` : ""
                  }${sort !== "newest" ? `&sort=${encodeURIComponent(sort)}` : ""}`}
                >
                  Previous
                </Link>
              </Button>
            )}
            <span className="font-num text-xs font-medium text-[#A8A3C2]">
              Page {page} of {totalPages}
            </span>
            {page < totalPages && (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/products?page=${page + 1}${q ? `&q=${encodeURIComponent(q)}` : ""}${
                    category ? `&category=${encodeURIComponent(category)}` : ""
                  }${sort !== "newest" ? `&sort=${encodeURIComponent(sort)}` : ""}`}
                >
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
