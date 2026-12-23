import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and, desc } from "drizzle-orm";
import { ShieldCheck } from "lucide-react";
import { withRlsContext } from "@/db";
import {
  productCategories,
  productSubcategories,
  hsCodes,
  products,
  companies,
} from "@/db/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const revalidate = 300;

async function getCategoryData(slug: string) {
  return withRlsContext({ userId: null, role: "public" }, async (tx) => {
    const [category] = await tx
      .select()
      .from(productCategories)
      .where(eq(productCategories.slug, slug))
      .limit(1);
    if (!category) return null;

    const subcategories = await tx
      .select()
      .from(productSubcategories)
      .where(eq(productSubcategories.categoryId, category.id))
      .orderBy(productSubcategories.sortOrder);

    const codes = await tx
      .select()
      .from(hsCodes)
      .where(eq(hsCodes.categoryId, category.id));

    const items = await tx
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
        isSample: products.isSample,
        companyName: companies.name,
        companySlug: companies.slug,
      })
      .from(products)
      .innerJoin(companies, eq(products.companyId, companies.id))
      .where(
        and(
          eq(products.categoryId, category.id),
          eq(products.status, "published"),
          eq(companies.verificationStatus, "verified"),
          eq(companies.isPublic, true)
        )
      )
      .orderBy(desc(products.updatedAt))
      .limit(24);

    return { category, subcategories, codes, items };
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCategoryData(slug);
  if (!data) return { title: "Category Not Found", robots: { index: false, follow: false } };
  const hasContent = data.items.length > 0 || data.subcategories.length > 0;
  return {
    title: data.category.seoTitle || `${data.category.name} B2B Export Catalogue`,
    description: data.category.seoDescription || data.category.description,
    alternates: { canonical: `/categories/${data.category.slug}` },
    robots: hasContent ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getCategoryData(slug);
  if (!data) notFound();

  const { category, subcategories, codes, items } = data;

  return (
    <div className="container-page py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: category.name },
        ]}
      />

      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">
          Commodity Category
        </p>
        <h1 className="mt-1 text-3xl font-semibold text-navy-900">{category.name}</h1>
        <p className="mt-2 text-sm text-navy-600 leading-relaxed">{category.description}</p>
      </div>

      {/* Subcategories */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-700">
          Subcategories &amp; HS Classification
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/products?category=${category.slug}${sub.defaultHsCode ? `&hs=${sub.defaultHsCode}` : ""}`}
              className="rounded-lg border border-slate-200 bg-white p-3.5 hover:border-forest-500 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-navy-900">{sub.name}</span>
                {sub.defaultHsCode && <Badge variant="navy">{sub.defaultHsCode}</Badge>}
              </div>
              {sub.description && (
                <p className="mt-1.5 text-xs text-navy-500 line-clamp-2">{sub.description}</p>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Published Products */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-navy-900">
          Published {category.name} Listings ({items.length})
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((p) => (
            <Card key={p.id} className="hover:border-forest-400 transition-colors">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  {p.hsCode && <Badge variant="navy">HS {p.hsCode}</Badge>}
                  {p.isSample && <Badge variant="warning">Sample</Badge>}
                </div>
                <h3 className="text-base font-semibold text-navy-900">
                  <Link href={`/products/${p.slug}`} className="hover:text-forest-700">
                    {p.name}
                  </Link>
                </h3>
                <p className="text-xs text-navy-500">
                  Origin: {p.originRegion ? `${p.originRegion}, ` : ""}
                  {p.originCountryCode} • MOQ: {p.moq} {p.unit}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <Link
                    href={`/suppliers/${p.companySlug}`}
                    className="inline-flex items-center gap-1 font-medium text-navy-700 hover:text-forest-700"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-forest-600" />
                    {p.companyName}
                  </Link>
                  <Link href={`/products/${p.slug}`} className="font-semibold text-forest-700 hover:underline">
                    View →
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Reference HS Codes */}
      {codes.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold text-navy-900">Relevant HS Codes for {category.name}</h2>
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="data-table-th">HS Code</th>
                  <th className="data-table-th">Chapter</th>
                  <th className="data-table-th">Official Description</th>
                </tr>
              </thead>
              <tbody>
                {codes.map((c) => (
                  <tr key={c.code}>
                    <td className="data-table-td font-mono font-semibold">{c.code}</td>
                    <td className="data-table-td">{c.chapter}</td>
                    <td className="data-table-td">{c.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
