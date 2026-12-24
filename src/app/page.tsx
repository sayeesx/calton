import fs from "fs";
import path from "path";
import { eq, and, desc, notLike, sql } from "drizzle-orm";
import { withRlsContext, adminDb } from "@/db";
import { products, productCategories, companies, hsCodes } from "@/db/schema";
import { MarketPriceTicker } from "@/components/home/market-price-ticker";
import { ShopifyHero } from "@/components/home/shopify-hero";
import { PlatformShowcase } from "@/components/home/platform-showcase";
import { GrowGlobalSection } from "@/components/home/grow-global-section";
import { TradeEcosystemMarquee } from "@/components/home/trade-ecosystem-marquee";
import { RfqEngineShowcase } from "@/components/home/rfq-engine-showcase";
import { CorridorMetricsSection } from "@/components/home/corridor-metrics-section";
import { BlueGlobeSection } from "@/components/home/blue-globe-section";
import { PreFooterCta } from "@/components/home/pre-footer-cta";

export const revalidate = 120;

export default async function HomePage() {
  const { featuredProducts, verifiedSupplierCount, categories } = await withRlsContext(
    { userId: null, role: "public" },
    async (tx) => {
      const prods = await tx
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
          categoryName: productCategories.name,
          categorySlug: productCategories.slug,
          companyName: companies.name,
          companySlug: companies.slug,
        })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .innerJoin(productCategories, eq(products.categoryId, productCategories.id))
        .where(
          and(
            eq(products.status, "published"),
            eq(companies.verificationStatus, "verified"),
            eq(companies.isPublic, true),
            notLike(products.slug, "e2e-%")
          )
        )
        .orderBy(desc(products.updatedAt))
        .limit(24);

      const [{ count: supCount }] = await tx
        .select({ count: sql<number>`count(*)::int` })
        .from(companies)
        .where(
          and(
            eq(companies.companyRole, "supplier"),
            eq(companies.verificationStatus, "verified"),
            eq(companies.isPublic, true)
          )
        );

      const cats = await tx
        .select({
          slug: productCategories.slug,
          name: productCategories.name,
        })
        .from(productCategories)
        .where(eq(productCategories.isActive, true))
        .orderBy(productCategories.sortOrder);

      return {
        featuredProducts: prods,
        verifiedSupplierCount: supCount,
        categories: cats,
      };
    }
  );

  const [{ hsCount }] = await adminDb
    .select({ hsCount: sql<number>`count(*)::int` })
    .from(hsCodes);

  const hasWebm = fs.existsSync(
    path.resolve(process.cwd(), "public/videos/wezten-hero-desktop.webm")
  );
  const hasMp4 = fs.existsSync(
    path.resolve(process.cwd(), "public/videos/wezten-hero-desktop.mp4")
  );

  return (
    <div className="bg-[#100C21] text-white pt-[80px]">
      {/* Fixed slim real-time international commodity price ticker pinned beneath 52px blurred navbar */}
      <MarketPriceTicker />

      {/* Section 1: Raw Unfiltered Cinematic Hero Video Reel + Rotating Headline */}
      <ShopifyHero hasWebm={hasWebm} hasMp4={hasMp4} />

      {/* Section 2: "The one trade platform behind it all" + Diverse Multi-Category Showcase */}
      <PlatformShowcase
        products={featuredProducts}
        categories={categories}
        verifiedSupplierCount={verifiedSupplierCount}
      />

      {/* Section 3: "Grow around the world" + Real Flag Corridor Switcher */}
      <GrowGlobalSection />

      {/* Section 4: "Built for every standard & data source" + Real Flags & White Lucide Marquee */}
      <TradeEcosystemMarquee />

      {/* Section 5: Materialize-style "Tight sourcing feedback loops" RFQ Benchmark */}
      <RfqEngineShowcase hsCodeCount={hsCount} categoryCount={categories.length} />

      {/* Section 6: Materialize-style "Built for global trade & procurement teams" Metric Strip */}
      <CorridorMetricsSection />

      {/* Section 7: "Rock steady. Blazing fast." + Real-Time 3D Trade Connection Globe */}
      <BlueGlobeSection />

      {/* Section 8: "Start trading in no time" (5 Bespoke Illustrations) + "See Wezten in action" Banner */}
      <PreFooterCta />
    </div>
  );
}
