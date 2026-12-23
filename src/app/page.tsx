import fs from "fs";
import path from "path";
import { eq, and, desc, sql } from "drizzle-orm";
import { withRlsContext, adminDb } from "@/db";
import { products, productCategories, companies, hsCodes } from "@/db/schema";
import { MarketPriceTicker } from "@/components/home/market-price-ticker";
import { ShopifyHero } from "@/components/home/shopify-hero";
import { PlatformShowcase } from "@/components/home/platform-showcase";
import { GrowGlobalSection } from "@/components/home/grow-global-section";
import { TradeEcosystemMarquee } from "@/components/home/trade-ecosystem-marquee";
import { RfqEngineShowcase } from "@/components/home/rfq-engine-showcase";
import { BlueGlobeSection } from "@/components/home/blue-globe-section";
import { PreFooterCta } from "@/components/home/pre-footer-cta";

export const revalidate = 120;

export default async function HomePage() {
  const [{ featuredProducts, verifiedSupplierCount, categoryCount }, [{ hsCount }]] =
    await Promise.all([
      withRlsContext({ userId: null, role: "public" }, async (tx) => {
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
              eq(companies.isPublic, true)
            )
          )
          .orderBy(desc(products.updatedAt))
          .limit(8);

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

        const [{ count: catCount }] = await tx
          .select({ count: sql<number>`count(*)::int` })
          .from(productCategories)
          .where(eq(productCategories.isActive, true));

        return {
          featuredProducts: prods,
          verifiedSupplierCount: supCount,
          categoryCount: catCount,
        };
      }),
      adminDb.select({ hsCount: sql<number>`count(*)::int` }).from(hsCodes),
    ]);

  const hasWebm = fs.existsSync(
    path.resolve(process.cwd(), "public/videos/wezten-hero-desktop.webm")
  );
  const hasMp4 = fs.existsSync(
    path.resolve(process.cwd(), "public/videos/wezten-hero-desktop.mp4")
  );

  return (
    <div className="bg-black text-white">
      {/* Real-time International Commodity Price Ticker directly below fixed 68px navbar */}
      <div className="pt-[68px]">
        <MarketPriceTicker />
      </div>

      {/* Section 1: Raw Unfiltered Cinematic Hero Video Reel + Rotating Headline */}
      <ShopifyHero hasWebm={hasWebm} hasMp4={hasMp4} />

      {/* Section 2: "The one trade platform behind it all" + Interactive Commodity Showcase */}
      <PlatformShowcase
        products={featuredProducts}
        verifiedSupplierCount={verifiedSupplierCount}
      />

      {/* Section 3: "Grow around the world" + Real Flag Corridor Switcher */}
      <GrowGlobalSection />

      {/* Section 4: "Built for every standard & data source" + Real Flags & White Lucide Marquee */}
      <TradeEcosystemMarquee />

      {/* Section 5: "There's no better place for global agri trade" + RFQ Engine */}
      <RfqEngineShowcase hsCodeCount={hsCount} categoryCount={categoryCount} />

      {/* Section 6: "Rock steady. Blazing fast." + Real-Time 3D Day/Night Earth Globe */}
      <BlueGlobeSection />

      {/* Section 7: "Start trading in no time" + Pre-Footer CTA */}
      <PreFooterCta />
    </div>
  );
}
