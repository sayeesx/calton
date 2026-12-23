import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and, desc } from "drizzle-orm";
import { adminDb } from "@/db";
import { countries, tradeStatistics, tradeDataSources } from "@/db/schema";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function loadCorridorTrade(countrySlug: string, commoditySlug: string) {
  const [country] = await adminDb
    .select()
    .from(countries)
    .where(eq(countries.slug, countrySlug.toLowerCase()))
    .limit(1);
  if (!country) return null;

  const cleanSlug = commoditySlug.toLowerCase().replace(/-imports$|-exports$/, "");
  const stats = await adminDb
    .select({ stat: tradeStatistics, sourceName: tradeDataSources.name })
    .from(tradeStatistics)
    .innerJoin(tradeDataSources, eq(tradeStatistics.sourceId, tradeDataSources.id))
    .where(
      and(
        eq(tradeStatistics.reporterCountryCode, country.code),
        eq(tradeStatistics.commoditySlug, cleanSlug)
      )
    )
    .orderBy(desc(tradeStatistics.reportingYear))
    .limit(50);

  const commodityLabel = cleanSlug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());

  return { country, cleanSlug, commodityLabel, stats };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; commodity: string }>;
}): Promise<Metadata> {
  const { country, commodity } = await params;
  const data = await loadCorridorTrade(country, commodity);
  if (!data) return { title: "Trade Corridor Not Found", robots: { index: false, follow: false } };

  return {
    title: `${data.country.name} ${data.commodityLabel} Trade Intelligence`,
    description: `Official historical import and export statistics for ${data.commodityLabel.toLowerCase()} in ${data.country.name} with source attribution.`,
    alternates: { canonical: `/trade-intelligence/${data.country.slug}/${data.cleanSlug}` },
    // Do not index empty trade intelligence pages
    robots: data.stats.length > 0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CorridorTradePage({
  params,
}: {
  params: Promise<{ country: string; commodity: string }>;
}) {
  const { country, commodity } = await params;
  const data = await loadCorridorTrade(country, commodity);
  if (!data) notFound();

  return (
    <div className="container-page py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Trade Intelligence", href: "/trade-intelligence" },
          { label: `${data.country.name} — ${data.commodityLabel}` },
        ]}
      />

      <h1 className="text-3xl font-semibold text-navy-900">
        {data.country.name} {data.commodityLabel} Trade Intelligence
      </h1>
      <p className="mt-2 text-sm text-navy-600 max-w-2xl">
        Sourced historical import/export values and quantities for {data.commodityLabel} reported by{" "}
        {data.country.name}.
      </p>

      {data.stats.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Reported Trade Series ({data.stats.length} records)</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="data-table-th">Year</th>
                  <th className="data-table-th">Direction</th>
                  <th className="data-table-th">HS Code</th>
                  <th className="data-table-th">Value (USD)</th>
                  <th className="data-table-th">Quantity</th>
                  <th className="data-table-th">Source</th>
                </tr>
              </thead>
              <tbody>
                {data.stats.map(({ stat, sourceName }) => (
                  <tr key={stat.id}>
                    <td className="data-table-td font-mono">{stat.reportingYear}</td>
                    <td className="data-table-td capitalize">
                      <Badge variant={stat.direction === "export" ? "default" : "navy"}>
                        {stat.direction}
                      </Badge>
                    </td>
                    <td className="data-table-td font-mono">{stat.hsCode}</td>
                    <td className="data-table-td font-medium">
                      {formatCurrency(stat.tradeValueUsd, stat.currency)}
                    </td>
                    <td className="data-table-td">
                      {stat.quantity ? `${formatNumber(stat.quantity)} ${stat.unit}` : "—"}
                    </td>
                    <td className="data-table-td text-xs text-navy-600">
                      {sourceName} ({formatDate(stat.retrievedAt)})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : (
        <Card className="mt-6">
          <CardContent className="py-10 text-center text-sm text-navy-600">
            No official trade statistics have been ingested yet for {data.country.name} —{" "}
            {data.commodityLabel}. Administrators can ingest UN Comtrade or official CSV datasets
            from the Admin Console.
          </CardContent>
        </Card>
      )}

      <div className="mt-8">
        <Link href="/trade-intelligence" className="text-sm font-medium text-forest-700 hover:underline">
          ← Back to Trade Intelligence Dashboard
        </Link>
      </div>
    </div>
  );
}
