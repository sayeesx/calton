import type { Metadata } from "next";
import Link from "next/link";
import { eq, and, desc } from "drizzle-orm";
import { BarChart3, Database, Info } from "lucide-react";
import { adminDb } from "@/db";
import { tradeStatistics, tradeDataSources, countries, hsCodes } from "@/db/schema";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TradeValueChart } from "@/components/trade/trade-charts";

interface Props {
  searchParams: Promise<{
    country?: string;
    hs?: string;
    year?: string;
    direction?: string;
  }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.country || sp.hs || sp.year || sp.direction);
  return {
    title: "Agricultural Trade Intelligence — India, UAE, Saudi Arabia, Germany & Netherlands",
    description:
      "Country-wise agricultural import and export statistics for spices, coconut products, and cashew kernels with official source attribution.",
    alternates: { canonical: "/trade-intelligence" },
    robots: hasFilters ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function TradeIntelligencePage({ searchParams }: Props) {
  const sp = await searchParams;
  const country = sp.country?.trim().toUpperCase() || "";
  const hs = sp.hs?.trim() || "";
  const year = sp.year ? Number(sp.year) : undefined;
  const direction = sp.direction === "import" || sp.direction === "export" ? sp.direction : "";

  const [focusCountries, codes, sources] = await Promise.all([
    adminDb
      .select()
      .from(countries)
      .where(eq(countries.isLaunchDemandMarket, true))
      .then(async (demand) => {
        const supply = await adminDb
          .select()
          .from(countries)
          .where(eq(countries.isLaunchSupplyMarket, true));
        return [...supply, ...demand];
      }),
    adminDb.select().from(hsCodes),
    adminDb.select().from(tradeDataSources),
  ]);

  const conditions = [];
  if (country) conditions.push(eq(tradeStatistics.reporterCountryCode, country));
  if (hs) conditions.push(eq(tradeStatistics.hsCode, hs));
  if (year && Number.isFinite(year)) conditions.push(eq(tradeStatistics.reportingYear, year));
  if (direction) conditions.push(eq(tradeStatistics.direction, direction));

  const stats = await adminDb
    .select({
      stat: tradeStatistics,
      sourceName: tradeDataSources.name,
    })
    .from(tradeStatistics)
    .innerJoin(tradeDataSources, eq(tradeStatistics.sourceId, tradeDataSources.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(tradeStatistics.reportingYear), desc(tradeStatistics.tradeValueUsd))
    .limit(100);

  // Aggregate by reporting year for chart
  const byYear = new Map<number, { importValueUsd: number; exportValueUsd: number }>();
  let totalImports = 0;
  let totalExports = 0;

  for (const { stat } of stats) {
    const val = Number(stat.tradeValueUsd || 0);
    const entry = byYear.get(stat.reportingYear) || { importValueUsd: 0, exportValueUsd: 0 };
    if (stat.direction === "import") {
      entry.importValueUsd += val;
      totalImports += val;
    } else {
      entry.exportValueUsd += val;
      totalExports += val;
    }
    byYear.set(stat.reportingYear, entry);
  }

  const chartData = [...byYear.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([yr, vals]) => ({
      label: String(yr),
      importValueUsd: vals.importValueUsd,
      exportValueUsd: vals.exportValueUsd,
    }));

  return (
    <div className="container-page py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Trade Intelligence" }]} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold text-navy-900">
            Country-Wise Agricultural Trade Intelligence
          </h1>
          <p className="mt-1.5 text-sm text-navy-600">
            Historical import and export flows across India, UAE, Saudi Arabia, Germany, and the
            Netherlands. Every figure includes source attribution, reporting period, and statistical
            classification.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link
            href="/trade-intelligence/india/black-pepper"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            India Black Pepper
          </Link>
          <Link
            href="/trade-intelligence/uae/cashew-kernels"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            UAE Cashew Trade
          </Link>
          <Link
            href="/trade-intelligence/germany/black-pepper"
            className="rounded-[4px] border border-white/[0.14] bg-[#1A162D] px-3 py-1.5 font-medium text-neutral-300 hover:border-[#2B59C3] hover:text-white transition-colors"
          >
            Germany Pepper Trade
          </Link>
        </div>
      </div>

      <div className="mt-5 rounded-[6px] border border-white/[0.12] bg-[#1A162D] p-4 text-xs text-neutral-300 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-[#7BA4FF] shrink-0 mt-0.5" />
        <p>
          <strong className="text-white">Statistical Integrity Notice:</strong> Historical trade statistics are sourced
          strictly from official external datasets (UN Comtrade, FAOSTAT, USDA FAS, Eurostat,
          APEDA, India TradeStat) ingested by administrators. They are never presented as live
          market prices and are never fabricated.
        </p>
      </div>

      {/* Filters */}
      <form
        method="GET"
        action="/trade-intelligence"
        className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 rounded-[6px] border border-white/[0.12] bg-[#1A162D] p-3.5"
      >
        <select
          name="country"
          defaultValue={country}
          className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm text-white focus:border-[#2B59C3] focus:outline-none"
        >
          <option value="">All Launch Countries</option>
          {focusCountries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name} ({c.code})
            </option>
          ))}
        </select>
        <select
          name="hs"
          defaultValue={hs}
          className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm text-white focus:border-[#2B59C3] focus:outline-none"
        >
          <option value="">All HS Codes</option>
          {codes.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} — {c.description.slice(0, 42)}
            </option>
          ))}
        </select>
        <select
          name="direction"
          defaultValue={direction}
          className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm text-white focus:border-[#2B59C3] focus:outline-none"
        >
          <option value="">Imports &amp; Exports</option>
          <option value="import">Imports Only</option>
          <option value="export">Exports Only</option>
        </select>
        <input
          type="number"
          name="year"
          defaultValue={year || ""}
          placeholder="Reporting Year (e.g. 2023)"
          className="h-9 rounded-[4px] border border-white/[0.14] bg-[#151129] px-3 text-sm font-num text-white placeholder:text-neutral-500 focus:border-[#2B59C3] focus:outline-none"
        />
        <div className="flex gap-2">
          <Button type="submit" className="flex-1">
            Apply
          </Button>
          {(country || hs || year || direction) && (
            <Button asChild variant="outline">
              <Link href="/trade-intelligence">Reset</Link>
            </Button>
          )}
        </div>
      </form>

      {stats.length > 0 ? (
        <>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase text-navy-500">Reported Import Value</p>
                <p className="mt-1 text-2xl font-semibold text-navy-900">
                  {formatCurrency(totalImports, "USD", true)}
                </p>
                <p className="mt-1 text-xs text-navy-500">Across {stats.length} matching records</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase text-navy-500">Reported Export Value</p>
                <p className="mt-1 text-2xl font-semibold text-forest-700">
                  {formatCurrency(totalExports, "USD", true)}
                </p>
                <p className="mt-1 text-xs text-navy-500">Official / sourced reporting periods</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5">
                <p className="text-xs font-semibold uppercase text-navy-500">Data Classification</p>
                <p className="mt-1 text-base font-semibold text-navy-900">
                  Historical Trade Statistics
                </p>
                <p className="mt-1 text-xs text-navy-500">Not live spot prices</p>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Historical Import vs. Export Value (USD)</CardTitle>
            </CardHeader>
            <CardContent>
              <TradeValueChart data={chartData} />
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Sourced Trade Records</CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="data-table-th">Year</th>
                    <th className="data-table-th">Reporter</th>
                    <th className="data-table-th">Commodity / HS</th>
                    <th className="data-table-th">Direction</th>
                    <th className="data-table-th">Value (USD)</th>
                    <th className="data-table-th">Quantity</th>
                    <th className="data-table-th">Avg Unit Value</th>
                    <th className="data-table-th">Classification &amp; Source</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map(({ stat, sourceName }) => (
                    <tr key={stat.id}>
                      <td className="data-table-td font-mono">{stat.reportingYear}</td>
                      <td className="data-table-td font-medium">{stat.reporterCountryCode}</td>
                      <td className="data-table-td">
                        <span className="font-medium">{stat.commodityName}</span>
                        <span className="ml-1.5 text-xs text-navy-500 font-mono">
                          ({stat.hsCode})
                        </span>
                      </td>
                      <td className="data-table-td capitalize">
                        <Badge variant={stat.direction === "export" ? "default" : "navy"}>
                          {stat.direction}
                        </Badge>
                      </td>
                      <td className="data-table-td font-medium">
                        {formatCurrency(stat.tradeValueUsd, stat.currency)}
                      </td>
                      <td className="data-table-td">
                        {stat.quantity ? `${formatNumber(stat.quantity)} ${stat.unit}` : "—"}
                      </td>
                      <td className="data-table-td">
                        {stat.avgUnitValueUsd
                          ? `${formatCurrency(stat.avgUnitValueUsd, stat.currency)} / ${stat.unit}`
                          : "—"}
                      </td>
                      <td className="data-table-td text-xs text-navy-600">
                        <Badge variant="neutral" className="mb-1">
                          {stat.classification.replace(/_/g, " ")}
                        </Badge>
                        <div>{sourceName}</div>
                        <div className="text-[11px] text-navy-400">
                          Retrieved {formatDate(stat.retrievedAt)}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="mt-6">
          <CardContent className="py-12 text-center space-y-3">
            <BarChart3 className="h-9 w-9 text-slate-400 mx-auto" />
            <h2 className="text-lg font-semibold text-navy-900">
              No ingested trade statistics for this filter yet
            </h2>
            <p className="text-sm text-navy-600 max-w-xl mx-auto">
              In accordance with our data integrity policy, we do not fabricate historical trade
              figures. Administrators can ingest official datasets via the UN Comtrade connector or
              upload official CSV exports (APEDA, India TradeStat, FAOSTAT, Eurostat) from the Admin
              Console or CLI (<code className="font-num text-xs bg-white/[0.08] px-1.5 py-0.5 rounded text-neutral-200">npm run ingest</code>).
            </p>
          </CardContent>
        </Card>
      )}

      {/* Registered Data Sources Table */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-forest-700" />
            <CardTitle>Supported Official Trade Data Sources</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="data-table-th">Source</th>
                <th className="data-table-th">Access Mode</th>
                <th className="data-table-th">Licensing &amp; Integration Notes</th>
                <th className="data-table-th">Last Synced</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.id}>
                  <td className="data-table-td font-medium">
                    <a
                      href={s.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-forest-700 hover:underline"
                    >
                      {s.name}
                    </a>
                  </td>
                  <td className="data-table-td">
                    <Badge variant="navy">{s.apiAvailability.replace(/_/g, " ")}</Badge>
                  </td>
                  <td className="data-table-td text-xs text-navy-600">{s.licenseNotes}</td>
                  <td className="data-table-td text-xs text-navy-500">
                    {s.lastRetrievedAt ? formatDate(s.lastRetrievedAt) : "Not ingested yet"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
