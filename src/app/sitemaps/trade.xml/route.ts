import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { adminDb } from "@/db";
import { tradeStatistics, countries } from "@/db/schema";
import { SITE_URL } from "@/lib/env";

export async function GET() {
  // Only include corridor trade pages that actually have ingested data
  const rows = await adminDb
    .selectDistinct({
      countrySlug: countries.slug,
      commoditySlug: tradeStatistics.commoditySlug,
    })
    .from(tradeStatistics)
    .innerJoin(countries, eq(tradeStatistics.reporterCountryCode, countries.code));

  const now = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows
  .map(
    (r) => `  <url>
    <loc>${SITE_URL}/trade-intelligence/${r.countrySlug}/${r.commoditySlug}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
