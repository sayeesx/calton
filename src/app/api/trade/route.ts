import { NextResponse } from "next/server";
import { eq, and, desc } from "drizzle-orm";
import { adminDb } from "@/db";
import { tradeStatistics, tradeDataSources } from "@/db/schema";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const country = searchParams.get("country")?.trim().toUpperCase();
  const hs = searchParams.get("hs")?.trim();
  const commodity = searchParams.get("commodity")?.trim().toLowerCase();
  const year = searchParams.get("year") ? Number(searchParams.get("year")) : undefined;
  const direction = searchParams.get("direction") as "import" | "export" | null;

  const conditions = [];
  if (country) conditions.push(eq(tradeStatistics.reporterCountryCode, country));
  if (hs) conditions.push(eq(tradeStatistics.hsCode, hs));
  if (commodity) conditions.push(eq(tradeStatistics.commoditySlug, commodity));
  if (year && Number.isFinite(year)) conditions.push(eq(tradeStatistics.reportingYear, year));
  if (direction === "import" || direction === "export") {
    conditions.push(eq(tradeStatistics.direction, direction));
  }

  const rows = await adminDb
    .select({
      stat: tradeStatistics,
      sourceName: tradeDataSources.name,
      sourceCode: tradeDataSources.code,
      sourceWebsite: tradeDataSources.websiteUrl,
    })
    .from(tradeStatistics)
    .innerJoin(tradeDataSources, eq(tradeStatistics.sourceId, tradeDataSources.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(tradeStatistics.reportingYear), desc(tradeStatistics.tradeValueUsd))
    .limit(200);

  return NextResponse.json(
    {
      records: rows.map((r) => ({
        ...r.stat,
        sourceName: r.sourceName,
        sourceCode: r.sourceCode,
        sourceWebsite: r.sourceWebsite,
      })),
      total: rows.length,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}
