import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/env";

export async function GET() {
  const now = new Date().toISOString();
  const sitemaps = [
    `${SITE_URL}/sitemaps/categories.xml`,
    `${SITE_URL}/sitemaps/products.xml`,
    `${SITE_URL}/sitemaps/suppliers.xml`,
    `${SITE_URL}/sitemaps/trade.xml`,
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (loc) => `  <sitemap>
    <loc>${loc}</loc>
    <lastmod>${now}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
