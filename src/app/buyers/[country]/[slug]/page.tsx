import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and, inArray } from "drizzle-orm";
import { adminDb } from "@/db";
import { countries, importers, importerProducts } from "@/db/schema";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

async function loadCountryProductImporters(countrySlug: string, productSlug: string) {
  const [country] = await adminDb
    .select()
    .from(countries)
    .where(eq(countries.slug, countrySlug.toLowerCase()))
    .limit(1);
  if (!country) return null;

  const prodRows = await adminDb
    .select()
    .from(importerProducts)
    .where(eq(importerProducts.productSlug, productSlug.toLowerCase()));

  const impIds = [...new Set(prodRows.map((p) => p.importerId))];
  const impRows =
    impIds.length > 0
      ? await adminDb
          .select()
          .from(importers)
          .where(
            and(
              eq(importers.countryCode, country.code),
              eq(importers.isPublic, true),
              inArray(importers.id, impIds)
            )
          )
      : [];

  const titleLabel = productSlug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());

  return { country, titleLabel, productSlug, importers: impRows, prodRows };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; slug: string }>;
}): Promise<Metadata> {
  const { country, slug } = await params;
  const data = await loadCountryProductImporters(country, slug);
  if (!data) return { title: "Importers Not Found", robots: { index: false, follow: false } };

  const hasSubstantialData = data.importers.length > 0;
  return {
    title: `${data.country.name} ${data.titleLabel} — Agricultural Buyer Discovery`,
    description: `Browse ${data.titleLabel.toLowerCase()} in ${data.country.name} with verified provenance, HS codes, and sourcing activity.`,
    alternates: { canonical: `/buyers/${data.country.slug}/${data.productSlug}` },
    robots: hasSubstantialData ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CountryProductImportersPage({
  params,
}: {
  params: Promise<{ country: string; slug: string }>;
}) {
  const { country, slug } = await params;
  const data = await loadCountryProductImporters(country, slug);
  if (!data) notFound();

  return (
    <div className="container-page py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Importer Discovery", href: "/buyers" },
          { label: `${data.country.name} ${data.titleLabel}` },
        ]}
      />

      <h1 className="text-3xl font-semibold text-navy-900">
        {data.country.name} {data.titleLabel}
      </h1>
      <p className="mt-2 text-sm text-navy-600 max-w-2xl">
        Sourced agricultural importer records in {data.country.name}. Every entry displays its
        provenance classification and collection date.
      </p>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        {data.importers.map((imp) => (
          <Card key={imp.id}>
            <CardContent className="pt-5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-navy-900">{imp.companyName}</h2>
                  <p className="text-xs text-navy-500">
                    {[imp.city, data.country.name].filter(Boolean).join(", ")} • {imp.businessType}
                  </p>
                </div>
                <Badge variant={imp.isSample ? "warning" : "info"}>
                  {imp.provenanceType.replace(/_/g, " ")}
                </Badge>
              </div>
              {imp.historicalTradeSummary && (
                <p className="text-xs text-navy-600">{imp.historicalTradeSummary}</p>
              )}
              <p className="text-xs text-navy-500">
                Source: {imp.sourceName} (Collected {formatDate(imp.collectedAt)})
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <Link href="/buyers" className="text-sm font-medium text-forest-700 hover:underline">
          ← Back to all international importers
        </Link>
      </div>
    </div>
  );
}
