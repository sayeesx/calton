import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";

/**
 * Bespoke geometric SVG illustrations (Materialize-inspired architectural linework)
 * for each of the 5 core Wezten B2B modules + Materialize-style "See Wezten in action" banner.
 */

function VerifiedSupplierIllustration() {
  return (
    <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full h-[118px]">
      {/* Architectural document dossier */}
      <rect x="20" y="16" width="116" height="88" rx="4" fill="#120E24" stroke="rgba(255,255,255,0.22)" />
      <rect x="32" y="30" width="44" height="6" rx="2" fill="#2B59C3" />
      <rect x="32" y="44" width="76" height="4" rx="2" fill="rgba(255,255,255,0.16)" />
      <rect x="32" y="54" width="62" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
      <rect x="32" y="72" width="38" height="18" rx="3" fill="#1A162D" stroke="rgba(255,255,255,0.18)" />
      <rect x="76" y="72" width="46" height="18" rx="3" fill="#1A162D" stroke="rgba(255,255,255,0.18)" />
      {/* Isometric Verification Shield */}
      <path
        d="M164 20 L196 32 V62 C196 82 181 95 164 102 C147 95 132 82 132 62 V32 L164 20 Z"
        fill="#1E3A8A"
        fillOpacity="0.45"
        stroke="#7BA4FF"
        strokeWidth="1.5"
      />
      <path
        d="M151 60 L160 69 L178 49"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Connecting audit line */}
      <path d="M116 46 H132" stroke="#5EEAD4" strokeWidth="1.5" strokeDasharray="3 3" />
    </svg>
  );
}

function ProductCatalogueIllustration() {
  return (
    <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full h-[118px]">
      {/* Stacked isometric export crates / commodity lots */}
      <polygon points="70,34 114,16 158,34 114,52" fill="#2B59C3" fillOpacity="0.85" stroke="#9BB8FF" strokeWidth="1.2" />
      <polygon points="70,34 114,52 114,96 70,78" fill="#151129" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      <polygon points="158,34 114,52 114,96 158,78" fill="#1E284D" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      {/* Secondary side lot */}
      <polygon points="24,58 54,46 84,58 54,70" fill="#1A162D" stroke="rgba(255,255,255,0.2)" />
      <polygon points="24,58 54,70 54,98 24,86" fill="#100C21" stroke="rgba(255,255,255,0.16)" />
      {/* HS Tag callout */}
      <rect x="140" y="66" width="62" height="26" rx="4" fill="#100C21" stroke="#5EEAD4" strokeWidth="1.2" />
      <line x1="150" y1="76" x2="192" y2="76" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" />
      <line x1="150" y1="84" x2="178" y2="84" stroke="rgba(255,255,255,0.35)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function GlobalCorridorsIllustration() {
  return (
    <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full h-[118px]">
      {/* Architectural coordinate grid */}
      <line x1="18" y1="92" x2="202" y2="92" stroke="rgba(255,255,255,0.12)" />
      <line x1="18" y1="60" x2="202" y2="60" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
      <line x1="18" y1="28" x2="202" y2="28" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
      {/* Parabolic maritime/air corridor arcs */}
      <path d="M36 90 Q 96 14 184 54" stroke="#7BA4FF" strokeWidth="2" fill="none" />
      <path d="M36 90 Q 112 44 188 86" stroke="#5EEAD4" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
      {/* Origin Port Node (IN) */}
      <rect x="26" y="80" width="20" height="20" rx="3" fill="#2B59C3" stroke="#FFFFFF" strokeWidth="1.2" />
      {/* Destination Port Nodes (EU / GCC) */}
      <rect x="174" y="44" width="20" height="20" rx="3" fill="#151129" stroke="#7BA4FF" strokeWidth="1.5" />
      <rect x="178" y="76" width="16" height="16" rx="3" fill="#151129" stroke="#5EEAD4" strokeWidth="1.5" />
      {/* Transit node */}
      <rect x="102" y="34" width="10" height="10" rx="2" fill="#5EEAD4" />
    </svg>
  );
}

function RfqQuotesIllustration() {
  return (
    <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full h-[118px]">
      {/* Left Quote Card */}
      <rect x="16" y="24" width="84" height="72" rx="4" fill="#120E24" stroke="rgba(255,255,255,0.18)" />
      <rect x="26" y="36" width="42" height="5" rx="2" fill="rgba(255,255,255,0.35)" />
      <rect x="26" y="48" width="60" height="4" rx="2" fill="rgba(255,255,255,0.14)" />
      <rect x="26" y="68" width="46" height="16" rx="3" fill="#1A162D" stroke="rgba(255,255,255,0.14)" />
      {/* Right Selected Atomic Quote Card */}
      <rect x="118" y="18" width="86" height="82" rx="4" fill="#162147" stroke="#7BA4FF" strokeWidth="1.5" />
      <rect x="128" y="30" width="48" height="5" rx="2" fill="#FFFFFF" />
      <rect x="128" y="42" width="62" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
      <rect x="128" y="64" width="64" height="22" rx="3" fill="#2B59C3" />
      <path d="M153 75 L158 80 L168 70" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Atomic comparison arrows */}
      <path d="M100 58 H118" stroke="#5EEAD4" strokeWidth="2" />
    </svg>
  );
}

function TradeIntelligenceIllustration() {
  return (
    <svg viewBox="0 0 220 120" fill="none" aria-hidden="true" className="w-full h-[118px]">
      {/* Base grid */}
      <line x1="20" y1="98" x2="200" y2="98" stroke="rgba(255,255,255,0.2)" />
      <line x1="20" y1="68" x2="200" y2="68" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
      <line x1="20" y1="38" x2="200" y2="38" stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
      {/* Bar columns */}
      <rect x="30" y="68" width="18" height="30" rx="2" fill="#1E284D" stroke="rgba(255,255,255,0.18)" />
      <rect x="62" y="54" width="18" height="44" rx="2" fill="#253A75" stroke="rgba(255,255,255,0.18)" />
      <rect x="94" y="42" width="18" height="56" rx="2" fill="#2B59C3" />
      <rect x="126" y="48" width="18" height="50" rx="2" fill="#253A75" stroke="rgba(255,255,255,0.18)" />
      <rect x="158" y="24" width="22" height="74" rx="2" fill="#2B59C3" stroke="#7BA4FF" strokeWidth="1.2" />
      {/* Trend polyline */}
      <path d="M39 62 L71 48 L103 34 L135 42 L169 18" stroke="#5EEAD4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="165" y="14" width="8" height="8" rx="2" fill="#5EEAD4" />
    </svg>
  );
}

const FEATURE_CARDS = [
  {
    href: "/suppliers",
    title: "Verified suppliers",
    desc: "Onboard exporters with IEC, GSTIN, and FSSAI document review.",
    Illustration: VerifiedSupplierIllustration,
  },
  {
    href: "/products",
    title: "Product catalogues",
    desc: "Publish HS-coded spices, coffee, toys, coconut, and cashew lots.",
    Illustration: ProductCatalogueIllustration,
  },
  {
    href: "/buyers",
    title: "Global corridors",
    desc: "Connect Indian origin ports directly with GCC and European buyers.",
    Illustration: GlobalCorridorsIllustration,
  },
  {
    href: "/register?role=buyer",
    title: "RFQ & quotes",
    desc: "Compare confidential supplier quotes and accept atomically.",
    Illustration: RfqQuotesIllustration,
  },
  {
    href: "/trade-intelligence",
    title: "Trade intelligence",
    desc: "Inspect official demand flows from UN Comtrade and APEDA.",
    Illustration: TradeIntelligenceIllustration,
  },
];

export function PreFooterCta() {
  return (
    <section className="relative bg-[#151129] text-white py-20 sm:py-28 border-t border-white/[0.08]">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-[34px] sm:text-[48px] lg:text-[54px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
              Start trading in no time
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A8A3C2]">
              Everything you need to source verified Indian supply, compare quotations, and grow
              international B2B export trade.
            </p>
          </div>
        </Reveal>

        {/* 5-Column Feature Strip with Bespoke Architectural Illustrations */}
        <Parallax speed={0.05} maxOffset={24} className="mt-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FEATURE_CARDS.map(({ href, title, desc, Illustration }, idx) => (
              <Reveal key={title} delayMs={idx * 45}>
                <Link
                  href={href}
                  className="group flex h-full min-h-[280px] flex-col justify-between overflow-hidden rounded-[6px] bg-[#1A162D] p-5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors"
                >
                  <div>
                    <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white group-hover:text-[#7BA4FF] transition-colors">
                      {title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#A8A3C2]">{desc}</p>
                  </div>

                  <div className="mt-5 -mx-2 -mb-2 rounded-[4px] bg-[#130F26] border border-white/[0.08] p-2">
                    <Illustration />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Parallax>

        {/* Materialize-Style Architectural Action Banner ("See Wezten in action") */}
        <Reveal delayMs={180}>
          <div className="mt-16 overflow-hidden rounded-[8px] bg-[#C8D4F0] text-[#100C21] border border-white/20">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 space-y-6">
                <h2 className="text-[36px] sm:text-[48px] lg:text-[54px] font-medium leading-[1.04] tracking-[-0.03em] text-[#100C21]">
                  See Wezten in
                  <br />
                  action
                </h2>
                <p className="text-sm sm:text-base text-[#2D2847] max-w-md">
                  Get started for free as a verified supplier or international buyer, or explore
                  live export catalogues immediately.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/register"
                    className="inline-flex h-10 items-center justify-center rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] px-5 text-xs sm:text-[13px] font-medium text-white hover:bg-[#1E4499] transition-colors"
                  >
                    Start for free
                  </Link>
                  <Link
                    href="/products"
                    className="inline-flex h-10 items-center justify-center rounded-[4px] bg-white border border-[#100C21]/75 px-5 text-xs sm:text-[13px] font-medium text-[#100C21] hover:bg-[#100C21] hover:text-white transition-colors"
                  >
                    Browse products
                  </Link>
                </div>
              </div>

              {/* Crisp Isometric Geometric Wezten Emblem (Zero AI Glow Slop) */}
              <div className="lg:col-span-5 relative h-[220px] sm:h-[260px] lg:h-full min-h-[260px] flex items-center justify-center overflow-hidden">
                <svg
                  viewBox="0 0 380 280"
                  fill="none"
                  aria-hidden="true"
                  className="w-[340px] sm:w-[400px] lg:w-[440px] h-auto translate-x-6 translate-y-4"
                >
                  {/* Isometric extruded dark platform */}
                  <polygon
                    points="190,26 356,122 190,218 24,122"
                    fill="#100C21"
                    stroke="#2B59C3"
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="24,122 190,218 190,244 24,148"
                    fill="#1E2B58"
                  />
                  <polygon
                    points="356,122 190,218 190,244 356,148"
                    fill="#151129"
                  />
                  {/* Geometric W Trade Mark Bars on Platform */}
                  <polygon points="105,124 148,149 175,133 132,108" fill="#FFFFFF" />
                  <polygon points="154,96 218,133 245,117 181,80" fill="#FFFFFF" />
                  <polygon points="196,156 266,115 288,128 218,169" fill="#9BB8FF" />
                  <polygon points="138,162 190,192 212,179 160,149" fill="#2B59C3" />
                </svg>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
