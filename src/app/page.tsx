import fs from "fs";
import path from "path";
import { eq, sql } from "drizzle-orm";
import { withRlsContext, adminDb } from "@/db";
import { productCategories, hsCodes } from "@/db/schema";
import { MarketPriceTicker } from "@/components/home/market-price-ticker";
import { ShopifyHero } from "@/components/home/shopify-hero";
import { GrowGlobalSection } from "@/components/home/grow-global-section";
import { TradeEcosystemMarquee } from "@/components/home/trade-ecosystem-marquee";
import { RfqEngineShowcase } from "@/components/home/rfq-engine-showcase";
import { CorridorMetricsSection } from "@/components/home/corridor-metrics-section";
import { BlueGlobeSection } from "@/components/home/blue-globe-section";
import { PreFooterCta } from "@/components/home/pre-footer-cta";

export const revalidate = 120;

export default async function HomePage() {
  let categoryCount = 6;
  let hsCount = 19;

  if (process.env.DATABASE_URL) {
    try {
      const counts = await withRlsContext(
        { userId: null, role: "public" },
        async (tx) => {
          const [{ count: catCount }] = await tx
            .select({ count: sql<number>`count(*)::int` })
            .from(productCategories)
            .where(eq(productCategories.isActive, true));

          return { categoryCount: catCount };
        }
      );
      categoryCount = counts.categoryCount;

      const [{ hsCount: hCount }] = await adminDb
        .select({ hsCount: sql<number>`count(*)::int` })
        .from(hsCodes);
      hsCount = hCount;
    } catch (err) {
      console.error("HomePage DB count query failed; using fallback counts:", err);
    }
  }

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

      {/* Section 2: "Grow around the world" + Real Flag Corridor Switcher */}
      <GrowGlobalSection />

      {/* Section 3: "Built for every standard & data source" + Real Flags & White Lucide Marquee */}
      <TradeEcosystemMarquee />

      {/* Section 4: Materialize-style "Tight sourcing feedback loops" RFQ Benchmark */}
      <RfqEngineShowcase hsCodeCount={hsCount} categoryCount={categoryCount} />

      {/* Section 5: Materialize-style "Built for global trade & procurement teams" Metric Strip */}
      <CorridorMetricsSection />

      {/* Section 6: "Rock steady. Blazing fast." + Real-Time 3D Trade Connection Globe */}
      <BlueGlobeSection />

      {/* Section 7: "Start trading in no time" (3D Isometric Icons) + "See Wezten in action" Banner */}
      <PreFooterCta />
    </div>
  );
}
