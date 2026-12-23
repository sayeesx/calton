import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { products, companies } from "@/db/schema";
import { SITE_URL } from "@/lib/env";

export async function GET() {
  const rows = await withRlsContext({ userId: null, role: "public" }, async (tx) =>
    tx
      .select({ slug: products.slug, updatedAt: products.updatedAt })
      .from(products)
      .innerJoin(companies, eq(products.companyId, companies.id))
      .where(
        and(
          eq(products.status, "published"),
          eq(companies.verificationStatus, "verified"),
          eq(companies.isPublic, true)
        )
      )
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rows
  .map(
    (r) => `  <url>
    <loc>${SITE_URL}/products/${r.slug}</loc>
    <lastmod>${r.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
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
