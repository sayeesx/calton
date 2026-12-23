import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { adminDb } from "@/db";
import { productCategories } from "@/db/schema";
import { SITE_URL } from "@/lib/env";
import { EXPORT_GUIDES } from "@/lib/guides";

export async function GET() {
  const cats = await adminDb
    .select({ slug: productCategories.slug, updatedAt: productCategories.updatedAt })
    .from(productCategories)
    .where(eq(productCategories.isActive, true));

  const staticPaths = [
    "/",
    "/products",
    "/suppliers",
    "/buyers",
    "/trade-intelligence",
    "/guides",
    "/about",
    "/contact",
  ];

  const urls = [
    ...staticPaths.map((p) => ({
      loc: `${SITE_URL}${p}`,
      lastmod: new Date().toISOString(),
      priority: p === "/" ? "1.0" : "0.7",
    })),
    ...cats.map((c) => ({
      loc: `${SITE_URL}/categories/${c.slug}`,
      lastmod: c.updatedAt.toISOString(),
      priority: "0.8",
    })),
    ...EXPORT_GUIDES.map((g) => ({
      loc: `${SITE_URL}/guides/${g.slug}`,
      lastmod: new Date(g.lastReviewed).toISOString(),
      priority: "0.7",
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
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
