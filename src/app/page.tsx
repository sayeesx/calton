import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  FileSpreadsheet,
  Globe2,
  Package,
  Search,
  ShieldCheck,
} from "lucide-react";
import { eq, and, desc, sql } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { products, productCategories, companies } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 120;

export default async function HomePage() {
  const { categories, featuredProducts, verifiedSupplierCount } = await withRlsContext(
    { userId: null, role: "public" },
    async (tx) => {
      const cats = await tx
        .select()
        .from(productCategories)
        .where(eq(productCategories.isActive, true))
        .orderBy(productCategories.sortOrder);

      const prods = await tx
        .select({
          id: products.id,
          name: products.name,
          slug: products.slug,
          hsCode: products.hsCode,
          originRegion: products.originRegion,
          originCountryCode: products.originCountryCode,
          grade: products.grade,
          moq: products.moq,
          unit: products.unit,
          indicativePrice: products.indicativePrice,
          currency: products.currency,
          isSample: products.isSample,
          categoryName: productCategories.name,
          companyName: companies.name,
          companySlug: companies.slug,
        })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
        .where(
          and(
            eq(products.status, "published"),
            eq(companies.verificationStatus, "verified"),
            eq(companies.isPublic, true)
          )
        )
        .orderBy(desc(products.updatedAt))
        .limit(6);

      const [{ count }] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(companies)
        .where(
          and(
            eq(companies.companyRole, "supplier"),
            eq(companies.verificationStatus, "verified"),
            eq(companies.isPublic, true)
          )
        );

      return { categories: cats, featuredProducts: prods, verifiedSupplierCount: count };
    }
  );

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-slate-200 bg-navy-900 text-white">
        <div className="container-page py-16 lg:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-forest-500/40 bg-forest-900/60 px-3 py-1 text-xs font-medium text-forest-200">
              <Globe2 className="h-3.5 w-3.5" />
              India Supply Network → UAE, Saudi Arabia, Germany & Netherlands
            </div>
            <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl leading-tight">
              Global Agricultural B2B Trade, Built on Verified Data & Direct Sourcing
            </h1>
            <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-2xl">
              Discover Indian spice, coconut, and cashew exporters, research international
              importers, inspect sourced trade flows, and run structured RFQs &amp; quotations in
              one asset-light institutional platform.
            </p>

            {/* Server-rendered GET search form — works without JS */}
            <form action="/products" method="GET" className="mt-8 flex flex-col sm:flex-row gap-2 max-w-2xl">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search black pepper, cardamom, W320 cashew, desiccated coconut, or HS code..."
                  className="h-11 w-full rounded-md border border-navy-700 bg-white pl-10 pr-4 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-forest-400"
                />
              </div>
              <Button type="submit" size="lg" className="bg-forest-600 hover:bg-forest-500 text-white">
                Search Catalogue
              </Button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>Popular HS codes:</span>
              <Link href="/products?hs=090411" className="rounded bg-navy-800 px-2 py-1 text-slate-200 hover:bg-navy-700">
                090411 Black Pepper
              </Link>
              <Link href="/products?hs=090831" className="rounded bg-navy-800 px-2 py-1 text-slate-200 hover:bg-navy-700">
                090831 Cardamom
              </Link>
              <Link href="/products?hs=080132" className="rounded bg-navy-800 px-2 py-1 text-slate-200 hover:bg-navy-700">
                080132 Cashew Kernels
              </Link>
              <Link href="/products?hs=080111" className="rounded bg-navy-800 px-2 py-1 text-slate-200 hover:bg-navy-700">
                080111 Desiccated Coconut
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Core Capabilities Strip */}
      <section className="border-b border-slate-200 bg-surface-subtle">
        <div className="container-page py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/products" className="group rounded-lg border border-slate-200 bg-white p-4 hover:border-forest-500 transition-colors">
            <Package className="h-5 w-5 text-forest-700" />
            <h2 className="mt-2.5 text-sm font-semibold text-navy-900 group-hover:text-forest-700">
              Supplier Catalogues
            </h2>
            <p className="mt-1 text-xs text-navy-500">
              Export-grade specs, HS codes, MOQs, and certifications ({verifiedSupplierCount} public verified profiles).
            </p>
          </Link>
          <Link href="/buyers" className="group rounded-lg border border-slate-200 bg-white p-4 hover:border-forest-500 transition-colors">
            <Building2 className="h-5 w-5 text-forest-700" />
            <h2 className="mt-2.5 text-sm font-semibold text-navy-900 group-hover:text-forest-700">
              Importer Discovery
            </h2>
            <p className="mt-1 text-xs text-navy-500">
              Search international buyers by country &amp; HS code with clear source provenance.
            </p>
          </Link>
          <Link href="/trade-intelligence" className="group rounded-lg border border-slate-200 bg-white p-4 hover:border-forest-500 transition-colors">
            <BarChart3 className="h-5 w-5 text-forest-700" />
            <h2 className="mt-2.5 text-sm font-semibold text-navy-900 group-hover:text-forest-700">
              Trade Intelligence
            </h2>
            <p className="mt-1 text-xs text-navy-500">
              Sourced import/export statistics from UN Comtrade, Eurostat, FAOSTAT &amp; CSV ingestion.
            </p>
          </Link>
          <Link href="/register?role=buyer" className="group rounded-lg border border-slate-200 bg-white p-4 hover:border-forest-500 transition-colors">
            <FileSpreadsheet className="h-5 w-5 text-forest-700" />
            <h2 className="mt-2.5 text-sm font-semibold text-navy-900 group-hover:text-forest-700">
              Structured RFQs &amp; Quotes
            </h2>
            <p className="mt-1 text-xs text-navy-500">
              Publish purchase requirements, compare supplier quotations, and negotiate securely.
            </p>
          </Link>
        </div>
      </section>

      {/* Initial Agricultural Categories */}
      <section className="container-page py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
              Launch Commodity Focus
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-navy-900">
              Core Agricultural Categories
            </h2>
          </div>
          <Link href="/products" className="text-sm font-medium text-forest-700 hover:underline inline-flex items-center gap-1">
            View all products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Card key={cat.id} className="flex flex-col justify-between hover:border-forest-400 transition-colors">
              <CardHeader>
                <CardTitle className="text-lg">
                  <Link href={`/categories/${cat.slug}`} className="hover:text-forest-700">
                    {cat.name}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-between gap-4">
                <p className="text-sm text-navy-600 leading-relaxed">{cat.description}</p>
                <Link
                  href={`/categories/${cat.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-forest-700 hover:underline"
                >
                  Explore {cat.name} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured Published Products */}
      <section className="border-t border-slate-200 bg-surface-subtle">
        <div className="container-page py-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
                Export-Ready Catalogue
              </p>
              <h2 className="mt-1 text-2xl font-semibold text-navy-900">
                Recent Published Products
              </h2>
            </div>
            <Link href="/products" className="text-sm font-medium text-forest-700 hover:underline inline-flex items-center gap-1">
              Browse marketplace <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredProducts.map((p) => (
              <Card key={p.id} className="flex flex-col justify-between hover:border-forest-400 transition-colors">
                <CardContent className="pt-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="default">{p.categoryName}</Badge>
                    <div className="flex items-center gap-1.5">
                      {p.hsCode && <Badge variant="navy">HS {p.hsCode}</Badge>}
                      {p.isSample && <Badge variant="warning">Sample</Badge>}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-navy-900">
                      <Link href={`/products/${p.slug}`} className="hover:text-forest-700">
                        {p.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs text-navy-500">
                      Origin: {p.originRegion ? `${p.originRegion}, ` : ""}
                      {p.originCountryCode} {p.grade ? `• Grade: ${p.grade}` : ""}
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
                          : "Quote on request"}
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
                      Specs →
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Launch Corridors CTA */}
      <section className="container-page py-14">
        <div className="rounded-xl border border-slate-200 bg-white p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold text-navy-900">
              Ready to source from India or expand into GCC &amp; European markets?
            </h2>
            <p className="mt-2 text-sm text-navy-600">
              Register as an agricultural exporter, processor, or FPO to publish your catalogue and
              respond to international RFQs—or join as a buyer to source directly with verified
              documentation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/register?role=supplier">Register as Supplier</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/register?role=buyer">Register as Buyer</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
