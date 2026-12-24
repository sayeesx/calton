"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IN, AE, SA, DE, NL } from "country-flag-icons/react/3x2";
import {
  GeoGlobe,
  type GeoGlobeHandle,
  type GlobeConnection,
  type GlobeLocation,
  type GlobeTone,
} from "@/components/ui/geo-globe";
import { Reveal } from "@/components/ui/reveal";
import type { LiveTradeRoute } from "@/app/api/trade/routes/route";

/** Real Wezten agricultural export origin ports (India) & international import gateways. */
const TRADE_PORTS: readonly GlobeLocation[] = [
  { id: "in-cok", label: "Kochi Port, IN", lat: 9.93, lon: 76.26 },
  { id: "in-nsa", label: "Nhava Sheva, IN", lat: 18.95, lon: 72.95 },
  { id: "in-maa", label: "Chennai Port, IN", lat: 13.08, lon: 80.27 },
  { id: "in-tut", label: "Tuticorin, IN", lat: 8.76, lon: 78.13 },
  { id: "ae-dxb", label: "Jebel Ali, AE", lat: 25.01, lon: 55.06 },
  { id: "sa-jed", label: "Jeddah Port, SA", lat: 21.48, lon: 39.17 },
  { id: "sa-dmm", label: "Dammam, SA", lat: 26.43, lon: 50.1 },
  { id: "de-ham", label: "Hamburg Port, DE", lat: 53.54, lon: 9.96 },
  { id: "nl-rtm", label: "Rotterdam, NL", lat: 51.92, lon: 4.47 },
  { id: "gb-lon", label: "London Gateway, UK", lat: 51.5, lon: 0.45 },
  { id: "sg-sin", label: "Singapore Hub, SG", lat: 1.26, lon: 103.82 },
  { id: "us-nyc", label: "New York Port, US", lat: 40.68, lon: -74.04 },
  { id: "au-syd", label: "Port Botany, AU", lat: -33.97, lon: 151.22 },
  { id: "br-ssz", label: "Santos Port, BR", lat: -23.96, lon: -46.33 },
];

const QUICK_PORTS = [
  { id: "in-cok", label: "Kochi (IN)", Flag: IN, country: "India" },
  { id: "ae-dxb", label: "Jebel Ali (AE)", Flag: AE, country: "United Arab Emirates" },
  { id: "sa-jed", label: "Jeddah (SA)", Flag: SA, country: "Saudi Arabia" },
  { id: "de-ham", label: "Hamburg (DE)", Flag: DE, country: "Germany" },
  { id: "nl-rtm", label: "Rotterdam (NL)", Flag: NL, country: "Netherlands" },
] as const;

interface TradeFlowSpec {
  from: string;
  to: string;
  commodity: string;
  tone: GlobeTone;
}

const CORE_TRADE_FLOWS: readonly TradeFlowSpec[] = [
  { from: "in-cok", to: "ae-dxb", commodity: "Malabar Black Pepper MG1", tone: "accent" },
  { from: "in-cok", to: "sa-jed", commodity: "Kerala Green Cardamom 8mm", tone: "success" },
  { from: "in-nsa", to: "de-ham", commodity: "Indian Cashew Kernels W320", tone: "info" },
  { from: "in-maa", to: "nl-rtm", commodity: "Desiccated Coconut High-Fat", tone: "accent" },
  { from: "in-tut", to: "ae-dxb", commodity: "Guntur Red Chilli & Spices", tone: "warning" },
  { from: "in-nsa", to: "sa-dmm", commodity: "Turmeric Fingers & Powder", tone: "success" },
  { from: "in-cok", to: "gb-lon", commodity: "Tellicherry Black Pepper", tone: "info" },
  { from: "in-maa", to: "sg-sin", commodity: "Virgin Coconut Oil", tone: "accent" },
  { from: "in-nsa", to: "us-nyc", commodity: "Processed Cashew W240", tone: "info" },
  { from: "in-cok", to: "au-syd", commodity: "Organic Whole Spices", tone: "success" },
];

function nearestPortId(lat: number, lon: number): string {
  let best = TRADE_PORTS[0].id;
  let bestD = Infinity;
  for (const p of TRADE_PORTS) {
    const d = Math.hypot(p.lat - lat, p.lon - lon);
    if (d < bestD) {
      bestD = d;
      best = p.id;
    }
  }
  return best;
}

export function BlueGlobeSection() {
  const globeRef = React.useRef<GeoGlobeHandle>(null);
  const [selectedPort, setSelectedPort] = React.useState<string | null>(null);
  const [lastEvent, setLastEvent] = React.useState<string>(
    "Kochi Port, IN → Jebel Ali, AE · Malabar Black Pepper MG1",
  );
  const flowsRef = React.useRef<TradeFlowSpec[]>([...CORE_TRADE_FLOWS]);
  const metaMapRef = React.useRef<Map<string, string>>(new Map());
  const seqRef = React.useRef(0);

  // Sync real PostgreSQL RFQ & product corridor routes from /api/trade/routes
  React.useEffect(() => {
    let active = true;

    async function loadLiveRoutes() {
      try {
        const res = await fetch("/api/trade/routes");
        if (!res.ok || !active) return;
        const data = (await res.json()) as { routes?: LiveTradeRoute[] };
        if (!active || !Array.isArray(data.routes) || data.routes.length === 0) return;

        const mapped: TradeFlowSpec[] = data.routes
          .map((r) => {
            const from = nearestPortId(r.from.lat, r.from.lon);
            const to = nearestPortId(r.to.lat, r.to.lon);
            if (from === to) return null;
            return {
              from,
              to,
              commodity: r.commodity,
              tone: (r.isLiveRfq ? "warning" : "accent") as GlobeTone,
            };
          })
          .filter((x): x is TradeFlowSpec => x !== null);

        if (mapped.length > 0) {
          flowsRef.current = [...mapped, ...CORE_TRADE_FLOWS];
        }
      } catch {
        // Keep core launch corridors when offline
      }
    }

    loadLiveRoutes();
    const poll = window.setInterval(loadLiveRoutes, 30_000);
    return () => {
      active = false;
      window.clearInterval(poll);
    };
  }, []);

  // Stream export/import shipment & RFQ arcs smoothly onto the Connection Globe
  React.useEffect(() => {
    const portLabels = new Map(TRADE_PORTS.map((p) => [p.id, p.label]));

    const emitOne = () => {
      const pool = flowsRef.current;
      if (!pool.length || !globeRef.current) return;
      const spec = pool[seqRef.current % pool.length];
      const id = `wz-flow-${seqRef.current++}`;
      const fromName = portLabels.get(spec.from) ?? spec.from;
      const toName = portLabels.get(spec.to) ?? spec.to;
      metaMapRef.current.set(id, `${fromName} → ${toName} · ${spec.commodity}`);
      if (metaMapRef.current.size > 120) {
        const firstKey = metaMapRef.current.keys().next().value;
        if (firstKey) metaMapRef.current.delete(firstKey);
      }
      globeRef.current.push({
        id,
        from: spec.from,
        to: spec.to,
        tone: spec.tone,
      });
    };

    // Initial volley on mount so corridors are active immediately
    const t0 = window.setTimeout(() => {
      emitOne();
      emitOne();
      emitOne();
    }, 180);

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      emitOne();
    }, 1150);

    return () => {
      window.clearTimeout(t0);
      window.clearInterval(timer);
    };
  }, []);

  const handleArrive = React.useCallback((conn: GlobeConnection) => {
    const desc = metaMapRef.current.get(conn.id);
    if (desc) setLastEvent(desc);
  }, []);

  return (
    <section className="wezten-globe-dark relative bg-black text-white py-20 sm:py-28">
      <div className="container-page relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left/Center: Interactive Dotted Connection Globe tailored for Agricultural Export & Import */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[660px]">
            <GeoGlobe
              ref={globeRef}
              locations={TRADE_PORTS}
              connections={[]}
              value={selectedPort}
              onValueChange={setSelectedPort}
              defaultCenter={{ lat: 24, lon: 48 }}
              autoRotate
              coastline
              density="regular"
              maxArcs={20}
              inLabel="Imports"
              outLabel="Exports"
              label="Wezten live agricultural export and import network"
              onArrive={handleArrive}
              className="mx-auto"
            />
          </div>

          {/* Interactive Port Focus Pills with Real Official Country SVG Flags */}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
            {QUICK_PORTS.map(({ id, label, Flag, country }) => {
              const active = selectedPort === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    const next = active ? null : id;
                    setSelectedPort(next);
                    if (next) globeRef.current?.flyTo(next);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-colors border ${
                    active
                      ? "bg-[#0D99FF] border-[#0D99FF] text-white"
                      : "bg-[#0D1015] border-white/12 text-neutral-300 hover:border-[#0D99FF] hover:text-white"
                  }`}
                >
                  <Flag title={country} className="h-3 w-4 rounded-[2px] object-cover shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Monumental Typography & Corridor Legend */}
        <div className="lg:col-span-5 space-y-5">
          <Reveal>
            <h2 className="text-[40px] sm:text-[54px] lg:text-[62px] font-normal leading-[1.04] tracking-[-0.03em] text-white">
              Rock steady.
              <br />
              Blazing fast.
            </h2>
          </Reveal>

          <Reveal delayMs={90}>
            <p className="text-base sm:text-lg text-neutral-400 leading-relaxed max-w-md">
              Click any port to isolate its live export and import corridors. Server-rendered
              catalogues, atomic quotations, and database-enforced RLS—built for global trade.
            </p>
          </Reveal>

          {/* Compact Corridor Tone Legend + Latest Live Shipment Arrival */}
          <Reveal delayMs={120}>
            <div className="space-y-3 rounded-2xl bg-[#0D1015] border border-white/[0.08] p-4 max-w-md">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-neutral-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0D99FF]" />
                  Export Catalogues
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                  Live Buyer RFQs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                  Verified Corridors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
                  EU / Global Gateways
                </span>
              </div>
              <div className="border-t border-white/[0.08] pt-2.5 text-xs text-neutral-400 truncate">
                <span className="text-white font-medium">Latest route: </span>
                {lastEvent}
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={150}>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link
                href="/suppliers"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#0D99FF] px-4 text-xs sm:text-[13px] font-semibold text-white hover:bg-[#007BE5] transition-colors"
              >
                Explore Verified Suppliers <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/guides"
                className="inline-flex h-9 items-center justify-center rounded-full border border-white/20 px-4 text-xs sm:text-[13px] font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Read Export Guides
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
