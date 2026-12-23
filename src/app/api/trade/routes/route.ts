import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { adminDb } from "@/db";
import { rfqs, products, companies } from "@/db/schema";

interface HubCoord {
  lat: number;
  lon: number;
  label: string;
}

const COUNTRY_HUBS: Record<string, HubCoord> = {
  IN: { lat: 9.93, lon: 76.26, label: "Kochi, India" },
  AE: { lat: 25.2, lon: 55.27, label: "Dubai, UAE" },
  SA: { lat: 24.71, lon: 46.67, label: "Riyadh, Saudi Arabia" },
  DE: { lat: 53.55, lon: 9.99, label: "Hamburg, Germany" },
  NL: { lat: 51.92, lon: 4.47, label: "Rotterdam, Netherlands" },
  US: { lat: 40.71, lon: -74.0, label: "New York, USA" },
  VN: { lat: 10.82, lon: 106.63, label: "Ho Chi Minh, Vietnam" },
  ID: { lat: -6.2, lon: 106.85, label: "Jakarta, Indonesia" },
  BR: { lat: -23.55, lon: -46.63, label: "Santos, Brazil" },
};

export interface LiveTradeRoute {
  id: string;
  from: HubCoord;
  to: HubCoord;
  commodity: string;
  altitude: number;
  isLiveRfq: boolean;
}

export async function GET() {
  try {
    const [activeRfqs, publishedProducts] = await Promise.all([
      adminDb
        .select({
          id: rfqs.id,
          productName: rfqs.productName,
          destinationCountryCode: rfqs.destinationCountryCode,
        })
        .from(rfqs)
        .orderBy(desc(rfqs.createdAt))
        .limit(12),
      adminDb
        .select({
          id: products.id,
          name: products.name,
          originCountryCode: products.originCountryCode,
          targetCountries: products.targetCountries,
        })
        .from(products)
        .innerJoin(companies, eq(products.companyId, companies.id))
        .where(eq(products.status, "published"))
        .limit(12),
    ]);

    const routes: LiveTradeRoute[] = [];
    const seen = new Set<string>();

    // 1. Live active RFQ demand routes from PostgreSQL
    for (const rfq of activeRfqs) {
      const dest = COUNTRY_HUBS[rfq.destinationCountryCode];
      const origin = COUNTRY_HUBS.IN;
      if (!dest) continue;
      const key = `IN->${rfq.destinationCountryCode}:${rfq.productName}`;
      if (seen.has(key)) continue;
      seen.add(key);
      routes.push({
        id: `rfq-${rfq.id}`,
        from: origin,
        to: dest,
        commodity: rfq.productName,
        altitude: rfq.destinationCountryCode === "DE" || rfq.destinationCountryCode === "NL" ? 0.28 : 0.18,
        isLiveRfq: true,
      });
    }

    // 2. Live published supplier export target corridors from PostgreSQL
    for (const p of publishedProducts) {
      const origin = COUNTRY_HUBS[p.originCountryCode] || COUNTRY_HUBS.IN;
      const targets = Array.isArray(p.targetCountries) ? p.targetCountries : [];
      for (const tc of targets) {
        const dest = COUNTRY_HUBS[tc];
        if (!dest) continue;
        const key = `${p.originCountryCode}->${tc}`;
        if (seen.has(key)) continue;
        seen.add(key);
        routes.push({
          id: `prod-${p.id}-${tc}`,
          from: origin,
          to: dest,
          commodity: p.name,
          altitude: tc === "DE" || tc === "NL" ? 0.29 : 0.19,
          isLiveRfq: false,
        });
      }
    }

    // 3. Ensure core global agricultural trade relays are always represented
    const coreRelays: Array<[HubCoord, HubCoord, string, number]> = [
      [{ lat: 19.07, lon: 72.87, label: "Mumbai, India" }, COUNTRY_HUBS.NL, "Cashew & Spices", 0.3],
      [COUNTRY_HUBS.IN, COUNTRY_HUBS.DE, "Malabar Black Pepper", 0.28],
      [COUNTRY_HUBS.IN, COUNTRY_HUBS.AE, "Kerala Cardamom", 0.18],
      [{ lat: 19.07, lon: 72.87, label: "Mumbai, India" }, COUNTRY_HUBS.SA, "Spices & Coconut", 0.2],
      [COUNTRY_HUBS.NL, COUNTRY_HUBS.US, "EU–US Spice Relay", 0.26],
      [COUNTRY_HUBS.AE, COUNTRY_HUBS.NL, "GCC–EU Transit", 0.22],
      [{ lat: 28.61, lon: 77.2, label: "Delhi, India" }, { lat: 51.5, lon: -0.12, label: "London, UK" }, "Agri Exports", 0.27],
    ];

    coreRelays.forEach(([from, to, commodity, altitude], idx) => {
      if (routes.length < 13) {
        routes.push({
          id: `corridor-${idx}`,
          from,
          to,
          commodity,
          altitude,
          isLiveRfq: false,
        });
      }
    });

    return NextResponse.json(
      {
        updatedAt: new Date().toISOString(),
        activeRfqCount: activeRfqs.length,
        routes: routes.slice(0, 14),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    console.error("GET /api/trade/routes error:", err);
    return NextResponse.json({ error: "Failed to load trade routes" }, { status: 500 });
  }
}
