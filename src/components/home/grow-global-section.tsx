"use client";

import { useState } from "react";
import Link from "next/link";
import { AE, SA, DE, NL } from "country-flag-icons/react/3x2";
import { Check, Package, ArrowRight, FileCheck2 } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";

type FlagCode = "AE" | "SA" | "DE" | "NL";

const FLAG_COMPONENTS: Record<FlagCode, React.ComponentType<{ className?: string; title?: string }>> = {
  AE,
  SA,
  DE,
  NL,
};

interface MarketProfile {
  code: FlagCode;
  country: string;
  portLabel: string;
  productTitle: string;
  productSlug: string;
  buyersHref: string;
  hsCode: string;
  image: string;
  incoterms: string;
  mapX: number;
  mapY: number;
}

const CORRIDOR_MARKETS: MarketProfile[] = [
  {
    code: "AE",
    country: "United Arab Emirates",
    portLabel: "CIF Jebel Ali · AED / USD",
    productTitle: "Malabar Black Pepper MG1",
    productSlug: "/products/indian-black-pepper",
    buyersHref: "/buyers/uae/black-pepper-importers",
    hsCode: "HS 090411",
    image: "/images/product-black-pepper.jpg",
    incoterms: "CIF / CFR",
    mapX: 59,
    mapY: 49,
  },
  {
    code: "SA",
    country: "Saudi Arabia",
    portLabel: "CIF Jeddah · SAR / USD",
    productTitle: "Kerala Green Cardamom 8mm",
    productSlug: "/products/kerala-green-cardamom",
    buyersHref: "/buyers?country=SA",
    hsCode: "HS 090831",
    image: "/images/product-cardamom.jpg",
    incoterms: "CIF SFDA Ready",
    mapX: 55,
    mapY: 50,
  },
  {
    code: "DE",
    country: "Germany",
    portLabel: "CIF Hamburg · EUR / USD",
    productTitle: "Indian Cashew Kernels W320",
    productSlug: "/products/indian-cashew-kernels",
    buyersHref: "/buyers/germany/cashew-importers",
    hsCode: "HS 080132",
    image: "/images/product-cashew.jpg",
    incoterms: "CIF EU MRL Tested",
    mapX: 48,
    mapY: 33,
  },
  {
    code: "NL",
    country: "Netherlands",
    portLabel: "CIF Rotterdam · EUR / USD",
    productTitle: "Desiccated Coconut High-Fat",
    productSlug: "/products/desiccated-coconut",
    buyersHref: "/buyers/netherlands/coconut-product-importers",
    hsCode: "HS 080111",
    image: "/images/product-coconut.jpg",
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
  const ActiveFlag = FLAG_COMPONENTS[active.code];

  return (
    <section className="bg-[#100C21] text-white py-20 sm:py-28 border-t border-white/[0.08]">
      <div className="container-page">
        <Reveal>
          <h2 className="text-[36px] sm:text-[52px] lg:text-[60px] font-normal tracking-[-0.03em] text-white">
            Grow around the world
          </h2>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="mt-8 relative overflow-hidden rounded-[6px] bg-[#161229] materialize-grid-bg p-6 sm:p-10 lg:p-12 border border-white/[0.14]">
            {/* Anti-AI Cobalt dotted world silhouette */}
            <svg
              viewBox="0 0 1000 500"
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-4 w-[780px] max-w-none opacity-25"
            >
              <defs>
                <pattern id="cobaltDotGrid" width="12" height="12" patternUnits="userSpaceOnUse">
                  <circle cx="3" cy="3" r="1.4" fill="#5B82E6" />
                </pattern>
                <mask id="worldContinentsMask">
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
              <rect width="1000" height="500" fill="url(#cobaltDotGrid)" mask="url(#worldContinentsMask)" />
              <path
                d={`M 680 230 Q ${(680 + active.mapX * 10) / 2} ${Math.min(230, active.mapY * 5) - 70} ${active.mapX * 10} ${active.mapY * 5}`}
                fill="none"
                stroke="#7BA4FF"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <circle cx="680" cy="230" r="5" fill="#FFFFFF" />
              <circle cx={active.mapX * 10} cy={active.mapY * 5} r="5" fill="#2B59C3" />
            </svg>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Column 1: Square Materialize Flag Switcher */}
              <div className="lg:col-span-2 flex lg:flex-col gap-2.5 justify-start overflow-x-auto pb-1">
                {CORRIDOR_MARKETS.map((m, idx) => {
                  const isActive = idx === selectedIdx;
                  const Flag = FLAG_COMPONENTS[m.code];
                  return (
                    <button
                      key={m.code}
                      type="button"
                      aria-label={m.country}
                      onClick={() => setSelectedIdx(idx)}
                      className={`flex items-center gap-3 rounded-[4px] px-3.5 py-2.5 text-left transition-colors shrink-0 border ${
                        isActive
                          ? "bg-[#2B59C3] border-[#2B59C3] text-white"
                          : "bg-[#1A162D] border-white/[0.16] text-[#D5D2E3] hover:border-white/50 hover:text-white"
                      }`}
                    >
                      <Flag
                        title={m.country}
                        className="h-4 w-6 rounded-[2px] object-cover shrink-0"
                      />
                      <span className="hidden lg:inline text-xs font-medium truncate">
                        {m.country.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Column 2: Parallax Floating Product Card + Real Flag Port Tag */}
              <Parallax speed={-0.07} maxOffset={32} className="lg:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[320px]">
                  <div className="rounded-[6px] bg-[#1A162D] p-4 text-white border border-white/[0.16]">
                    <div className="aspect-square w-full overflow-hidden rounded-[4px] bg-[#100C21]">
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
                      <p className="text-[11px] font-num font-medium text-[#7BA4FF]">
                        {active.hsCode} · {active.incoterms}
                      </p>
                      <h3 className="mt-0.5 text-base font-medium text-white">
                        {active.productTitle}
                      </h3>
                    </div>
                    <Link
                      href={active.productSlug}
                      className="mt-3.5 flex h-9 w-full items-center justify-center rounded-[4px] bg-[#2B59C3] text-xs font-medium text-white hover:bg-[#3867D6] transition-colors"
                    >
                      View Export Specs
                    </Link>
                  </div>

                  {/* Floating Port Tag with Real SVG Flag */}
                  <div className="mt-3 sm:mt-0 sm:absolute sm:-right-12 sm:top-1/2 sm:-translate-y-1/2 inline-flex items-center gap-2.5 rounded-[4px] bg-[#1B2A38] px-3.5 py-2 text-xs font-medium text-white border border-white/70">
                    <ActiveFlag
                      title={active.country}
                      className="h-4 w-6 rounded-[2px] object-cover shrink-0"
                    />
                    <span>{active.portLabel}</span>
                  </div>
                </div>
              </Parallax>

              {/* Column 3: Parallax Packaging Selector & Compliance Checklist */}
              <Parallax
                speed={0.07}
                maxOffset={32}
                className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-row items-start sm:items-center gap-4 justify-end"
              >
                <div className="w-full sm:w-[270px] rounded-[6px] bg-[#1A162D] p-3.5 text-white border border-white/[0.16] space-y-1.5">
                  {PACK_OPTIONS.map((opt) => (
                    <div
                      key={opt.name}
                      className={`flex items-start justify-between gap-2 rounded-[4px] px-3 py-2 text-xs ${
                        opt.active
                          ? "bg-[#2B59C3]/25 border border-[#5B82E6]/60"
                          : "hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <Package strokeWidth={1.75} className="h-3.5 w-3.5 text-white mt-0.5 shrink-0" />
                        <div>
                          <p className="font-medium text-white">{opt.name}</p>
                          <p className="text-[11px] text-[#A8A3C2]">{opt.dims}</p>
                        </div>
                      </div>
                      {opt.tag && (
                        <span className="rounded-[3px] bg-[#2B59C3]/30 px-1.5 py-0.5 text-[10px] font-medium text-[#9BB8FF] shrink-0">
                          {opt.tag}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="hidden xl:flex flex-col gap-2.5 text-xs text-[#A8A3C2]">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#A8A3C2] mb-0.5">
                    <FileCheck2 strokeWidth={1.75} className="h-3.5 w-3.5 text-white" />
                    Compliance
                  </div>
                  {[
                    "IEC & GSTIN Check",
                    "Phytosanitary Cert",
                    "FSSAI / Spices Board",
                    "Certificate of Origin",
                    "Lab MRL Report",
                  ].map((item, i) => (
                    <div key={item} className="flex items-center gap-2">
                      <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-white/10 text-white">
                        <Check strokeWidth={2.25} className="h-3 w-3" />
                      </span>
                      <span
                        className={
                          i === 1
                            ? "rounded-[4px] bg-[#2B59C3]/25 border border-[#5B82E6]/50 px-2.5 py-1 font-medium text-white"
                            : ""
                        }
                      >
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </Parallax>
            </div>

            <div className="relative z-10 mt-12 pt-6 border-t border-white/[0.1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-lg">
                <h3 className="text-lg font-medium text-white">Trade across borders</h3>
                <p className="mt-1.5 text-sm text-[#A8A3C2] leading-relaxed">
                  Wezten removes friction from international agricultural sourcing—from HS-code
                  product discovery and importer provenance to{" "}
                  <Link href={active.buyersHref} className="text-white underline underline-offset-4 hover:text-[#7BA4FF]">
                    {active.country} Importer Discovery
                  </Link>
                  .
                </p>
              </div>
              <Link
                href="/trade-intelligence"
                className="inline-flex h-9 items-center gap-1.5 justify-center rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] px-4 text-xs font-medium text-white hover:bg-[#3867D6] transition-colors shrink-0"
              >
                Explore Trade Intelligence <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
