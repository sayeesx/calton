import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { companies } from "@/db/schema";
import { SITE_URL } from "@/lib/env";

export async function GET() {
  const rows = await withRlsContext({ userId: null, role: "public" }, async (tx) =>
    tx
      .select({ slug: companies.slug, updatedAt: companies.updatedAt })
      .from(companies)
      .where(
        and(
          eq(companies.companyRole, "supplier"),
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
    <loc>${SITE_URL}/suppliers/${r.slug}</loc>
    <lastmod>${r.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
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
