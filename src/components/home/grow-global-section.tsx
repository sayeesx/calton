"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Package } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

interface MarketProfile {
  code: string;
  country: string;
  badge: string;
  portLabel: string;
  productTitle: string;
  productSlug: string;
  buyersHref: string;
  hsCode: string;
  image: string;
  packaging: string;
  incoterms: string;
  mapX: number;
  mapY: number;
}

const CORRIDOR_MARKETS: MarketProfile[] = [
  {
    code: "AE",
    country: "United Arab Emirates",
    badge: "AE",
    portLabel: "CIF Jebel Ali · AED / USD",
    productTitle: "Malabar Black Pepper MG1",
    productSlug: "/products/indian-black-pepper",
    buyersHref: "/buyers/uae/black-pepper-importers",
    hsCode: "HS 090411",
    image: "/images/product-black-pepper.jpg",
    packaging: "25 kg Export PP Bag",
    incoterms: "CIF / CFR",
    mapX: 59,
    mapY: 49,
  },
  {
    code: "SA",
    country: "Saudi Arabia",
    badge: "SA",
    portLabel: "CIF Jeddah · SAR / USD",
    productTitle: "Kerala Green Cardamom 8mm",
    productSlug: "/products/kerala-green-cardamom",
    buyersHref: "/buyers?country=SA",
    hsCode: "HS 090831",
    image: "/images/product-cardamom.jpg",
    packaging: "5 kg Vacuum Master Carton",
    incoterms: "CIF SFDA Ready",
    mapX: 55,
    mapY: 50,
  },
  {
    code: "DE",
    country: "Germany",
    badge: "DE",
    portLabel: "CIF Hamburg · EUR / USD",
    productTitle: "Indian Cashew Kernels W320",
    productSlug: "/products/indian-cashew-kernels",
    buyersHref: "/buyers/germany/cashew-importers",
    hsCode: "HS 080132",
    image: "/images/product-cashew.jpg",
    packaging: "10 kg N2 Vacuum Flexi",
    incoterms: "CIF EU MRL Tested",
    mapX: 48,
    mapY: 33,
  },
  {
    code: "NL",
    country: "Netherlands",
    badge: "NL",
    portLabel: "CIF Rotterdam · EUR / USD",
    productTitle: "Desiccated Coconut High-Fat",
    productSlug: "/products/desiccated-coconut",
    buyersHref: "/buyers/netherlands/coconut-product-importers",
    hsCode: "HS 080111",
    image: "/images/product-coconut.jpg",
    packaging: "25 kg Multi-Wall Kraft",
    incoterms: "FOB / CIF Rotterdam",
    mapX: 46,
    mapY: 32,
  },
];

const PACK_OPTIONS = [
  { name: "25 kg PP Export Bag", dims: "Moisture-barrier liner · Spices", tag: "Suggested", active: true },
  { name: "10 kg N2 Vacuum Flexi", dims: "22.68 kg (50 lb) master · Cashew", tag: "AFI Std", active: false },
  { name: "25 kg Multi-Wall Kraft", dims: "Polythene inner liner · Coconut", tag: "", active: false },
  { name: "20ft FCL Container", dims: "14–18 MT palletized export load", tag: "", active: false },
  { name: "5 kg Vacuum Pouches", dims: "25 kg corrugated · Cardamom", tag: "", active: false },
];

export function GrowGlobalSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = CORRIDOR_MARKETS[selectedIdx];

  return (
    <section className="bg-black text-white py-16 sm:py-24">
      <div className="container-page">
        <Reveal>
          <h2 className="text-[36px] sm:text-[52px] lg:text-[64px] font-normal tracking-[-0.025em] text-white">
            Grow around the world
          </h2>
        </Reveal>

        {/* Giant Deep-Blue Rounded Showcase Card (Replaces Shopify's Dark Green #021A17 Card) */}
        <Reveal delayMs={100}>
          <div className="mt-8 relative overflow-hidden rounded-[28px] border border-blue-400/20 bg-gradient-to-br from-[#020A18] via-[#061B3A] to-[#082B5E] p-6 sm:p-10 lg:p-12 shadow-[0_24px_80px_rgba(3,15,40,0.65)]">
            {/* Subtle luminous blue dotted world map backdrop */}
            <svg
              viewBox="0 0 1000 500"
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-4 w-[780px] max-w-none opacity-35"
            >
              <defs>
                <pattern id="blueDotGrid" width="12" height="12" patternUnits="userSpaceOnUse">
                  <circle cx="3" cy="3" r="1.7" fill="#38BDF8" />
                </pattern>
                <mask id="worldContinentsMask">
                  {/* Stylized simplified world continent silhouettes for crisp dotted map */}
                  <path
                    fill="white"
                    d="M420 90 Q470 70 530 100 Q580 120 560 175 Q520 190 480 175 Q435 160 420 90 Z
                       M550 110 Q660 80 790 120 Q880 150 860 225 Q790 270 700 260 Q640 240 600 205 Q555 180 550 110 Z
                       M450 205 Q520 195 570 235 Q585 320 535 415 Q485 430 465 350 Q435 280 450 205 Z
                       M735 310 Q820 305 875 350 Q870 420 800 430 Q745 410 735 310 Z
                       M120 100 Q230 70 320 130 Q300 210 245 245 Q175 230 130 185 Z
                       M235 270 Q315 275 345 340 Q315 445 265 460 Q230 390 235 270 Z"
                  />
                </mask>
              </defs>
              <rect width="1000" height="500" fill="url(#blueDotGrid)" mask="url(#worldContinentsMask)" />
              {/* Trade arc from India (690,235) to selected market */}
              <path
                d={`M 680 230 Q ${(680 + active.mapX * 10) / 2} ${Math.min(230, active.mapY * 5) - 70} ${active.mapX * 10} ${active.mapY * 5}`}
                fill="none"
                stroke="#60A5FA"
                strokeWidth="2.5"
                strokeDasharray="6 6"
              />
              {/* India Origin Beacon */}
              <circle cx="680" cy="230" r="6" fill="#FFFFFF" />
              <circle cx="680" cy="230" r="14" fill="#38BDF8" fillOpacity="0.3" />
              {/* Destination Market Beacon */}
              <circle cx={active.mapX * 10} cy={active.mapY * 5} r="6" fill="#38BDF8" />
              <circle cx={active.mapX * 10} cy={active.mapY * 5} r="16" fill="#38BDF8" fillOpacity="0.28" />
            </svg>

            {/* Main Interactive Grid (exact 3-part Shopify layout) */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Column 1: Country Switcher Buttons */}
              <div className="lg:col-span-2 flex lg:flex-col gap-3 justify-start overflow-x-auto pb-1">
                {CORRIDOR_MARKETS.map((m, idx) => {
                  const isActive = idx === selectedIdx;
                  return (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`flex items-center justify-center lg:justify-between gap-2.5 rounded-2xl px-4 py-3.5 text-left transition-all shrink-0 ${
                        isActive
                          ? "bg-white text-black shadow-[0_12px_30px_rgba(37,99,235,0.4)] scale-[1.03]"
                          : "bg-white/10 text-white/80 hover:bg-white/20 border border-white/10"
                      }`}
                    >
                      <span className="font-mono text-sm font-bold">{m.code}</span>
                      <span className="hidden lg:inline text-xs font-medium truncate max-w-[85px]">
                        {m.country.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Column 2: Floating White Product & Market Card (exact Shopify center card) */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[320px]">
                  <div className="rounded-2xl bg-white p-4 text-navy-900 shadow-[0_24px_60px_rgba(0,0,0,0.55)] transition-all duration-300">
                    <div className="aspect-[4/4] w-full overflow-hidden rounded-xl bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        key={active.code}
                        src={active.image}
                        alt={active.productTitle}
                        width={400}
                        height={400}
                        className="h-full w-full object-cover animate-fade-up"
                      />
                    </div>
                    <div className="mt-3.5">
                      <p className="text-[11px] font-mono font-semibold text-blue-600">
                        {active.hsCode} • {active.incoterms}
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold text-navy-900">
                        {active.productTitle}
                      </h3>
                    </div>
                    <Link
                      href={active.productSlug}
                      className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-[#0B1E3D] text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                    >
                      View Export Specs
                    </Link>
                  </div>

                  {/* Floating Currency / Port Pill overlapping right edge (exact Shopify `GB Order for £100` pill!) */}
                  <div className="mt-3 sm:mt-0 sm:absolute sm:-right-12 sm:top-1/2 sm:-translate-y-1/2 inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 shadow-[0_14px_35px_rgba(0,0,0,0.4)] border border-blue-100">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 font-mono text-[11px] font-bold text-blue-700">
                      {active.badge}
                    </span>
                    <span>{active.portLabel}</span>
                  </div>
                </div>
              </div>

              {/* Column 3: Floating Packaging Selector + Order Checklist (exact Shopify right UI) */}
              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-row items-start sm:items-center gap-4 justify-end">
                <div className="w-full sm:w-[270px] rounded-2xl bg-white p-3.5 text-navy-900 shadow-2xl space-y-1.5">
                  {PACK_OPTIONS.map((opt) => (
                    <div
                      key={opt.name}
                      className={`flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-xs ${
                        opt.active ? "bg-blue-50 border border-blue-200" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <Package className="h-3.5 w-3.5 text-blue-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-navy-900">{opt.name}</p>
                          <p className="text-[11px] text-slate-500">{opt.dims}</p>
                        </div>
                      </div>
                      {opt.tag && (
                        <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 shrink-0">
                          {opt.tag}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="hidden xl:flex flex-col gap-2 text-xs text-blue-100/90">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 mb-1">
                    Compliance Ready
                  </div>
                  {[
                    "IEC & GSTIN Check",
                    "Phytosanitary Cert",
                    "FSSAI / Spices Board",
                    "Certificate of Origin",
                    "Lab MRL Report",
                  ].map((item, i) => (
                    <div key={item} className="flex items-center gap-2">
                      <span className="flex h-4 w-4 items-center justify-center rounded bg-white text-blue-700">
                        <Check className="h-3 w-3" />
                      </span>
                      <span className={i === 1 ? "rounded-md bg-white px-2.5 py-1 font-semibold text-navy-900" : ""}>
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Caption Row (exact Shopify "Sell across borders" placement) */}
            <div className="relative z-10 mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-lg">
                <h3 className="text-lg font-semibold text-white">Trade across borders</h3>
                <p className="mt-1.5 text-sm text-blue-100/75 leading-relaxed">
                  Wezten removes friction from international agricultural sourcing—from HS-code
                  product discovery and importer provenance to{" "}
                  <Link href={active.buyersHref} className="text-white underline underline-offset-4 hover:text-sky-300">
                    {active.country} Importer Discovery
                  </Link>
                  .
                </p>
              </div>
              <Link
                href="/trade-intelligence"
                className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition-colors shrink-0"
              >
                Explore Trade Intelligence →
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
