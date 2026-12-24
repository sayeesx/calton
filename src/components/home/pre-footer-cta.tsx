import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";

/**
 * Materialize-style 3D isometric vector icons:
 * Matte charcoal-slate extruded solids (#49495A / #242336 / #181728),
 * crisp 1px silver-lavender bevel strokes (#9EA2B8), and one sharp cyan-teal (#14F1D9) focal badge.
 */

function IsometricShieldIcon() {
  return (
    <svg viewBox="0 0 220 130" fill="none" aria-hidden="true" className="w-full h-[126px]">
      {/* Extruded 3D Isometric Verification Badge / Cloud-Vault Depth */}
      <path
        d="M66 36 L104 20 L144 36 V70 C144 92 126 106 104 114 C82 106 66 92 66 70 Z"
        fill="#242336"
        stroke="#9EA2B8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M74 39 L112 23 L152 39 V73 C152 95 134 109 112 117 C90 109 74 95 74 73 Z"
        fill="#49495A"
        stroke="#C5C8DC"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Connecting 3D bevel edge lines */}
      <line x1="66" y1="36" x2="74" y2="39" stroke="#9EA2B8" strokeWidth="1.1" />
      <line x1="104" y1="20" x2="112" y2="23" stroke="#9EA2B8" strokeWidth="1.1" />
      <line x1="144" y1="36" x2="152" y2="39" stroke="#9EA2B8" strokeWidth="1.1" />
      {/* Inner recessed verification detail lines */}
      <line x1="94" y1="56" x2="130" y2="56" stroke="#181728" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="94" y1="67" x2="122" y2="67" stroke="#181728" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="94" y1="78" x2="114" y2="78" stroke="#181728" strokeWidth="2.4" strokeLinecap="round" />
      {/* Bright Cyan-Teal Circular Seal Badge (matching reference) */}
      <circle cx="146" cy="84" r="17" fill="#14F1D9" />
      <path
        d="M139 84 L144 89 L154 78"
        stroke="#0E0A1D"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IsometricStackIcon() {
  return (
    <svg viewBox="0 0 220 130" fill="none" aria-hidden="true" className="w-full h-[126px]">
      {/* Exact Materialize-style 3 Stacked Isometric 3D Catalogue Layers / Slabs */}
      {[56, 36, 16].map((topY, idx) => (
        <g key={topY}>
          {/* Lower extruded rim */}
          <path
            d={`M48 ${topY + 28} L110 ${topY + 58} L172 ${topY + 28} V${topY + 37} L110 ${topY + 67} L48 ${topY + 37} Z`}
            fill="#49495A"
            stroke="#9EA2B8"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Dark front-left bevel shadow */}
          <path
            d={`M48 ${topY + 28} L110 ${topY + 58} V${topY + 67} L48 ${topY + 37} Z`}
            fill="#343347"
            stroke="#9EA2B8"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Top matte dark plane */}
          <path
            d={`M110 ${topY} L172 ${topY + 28} L110 ${topY + 58} L48 ${topY + 28} Z`}
            fill={idx === 2 ? "#1C1B2E" : "#151424"}
            stroke="#C5C8DC"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Tiny cyan + white status LEDs on right front face */}
          <polygon
            points={`156,${topY + 39} 161,${topY + 36.5} 161,${topY + 41} 156,${topY + 43.5}`}
            fill="#14F1D9"
          />
          <polygon
            points={`164,${topY + 35} 168,${topY + 33} 168,${topY + 37.5} 164,${topY + 39.5}`}
            fill="#9EA2B8"
          />
        </g>
      ))}
    </svg>
  );
}

function IsometricCloudCorridorIcon() {
  return (
    <svg viewBox="0 0 220 130" fill="none" aria-hidden="true" className="w-full h-[126px]">
      {/* Exact Materialize-style Extruded 3D Isometric Cloud / Export Dispatch Hub */}
      <path
        d="M54 96 C40 94 34 80 42 66 C48 56 58 53 66 54 C69 36 86 22 104 24 C118 25 129 35 133 48 C144 45 156 52 158 65 C160 79 150 93 136 96 L54 96 Z"
        fill="#242336"
        stroke="#9EA2B8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M64 102 C50 100 44 86 52 72 C58 62 68 59 76 60 C79 42 96 28 114 30 C128 31 139 41 143 54 C154 51 166 58 168 71 C170 85 160 99 146 102 L64 102 Z"
        fill="#49495A"
        stroke="#C5C8DC"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* 3D depth connectors */}
      <line x1="66" y1="54" x2="76" y2="60" stroke="#9EA2B8" strokeWidth="1.1" />
      <line x1="133" y1="48" x2="143" y2="54" stroke="#9EA2B8" strokeWidth="1.1" />
      {/* Bright Cyan-Teal Dispatch Arrow Circle */}
      <circle cx="152" cy="84" r="18" fill="#14F1D9" />
      <path
        d="M152 93 V75 M145 82 L152 75 L159 82"
        stroke="#0E0A1D"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IsometricLaptopRfqIcon() {
  return (
    <svg viewBox="0 0 220 130" fill="none" aria-hidden="true" className="w-full h-[126px]">
      {/* Exact Materialize-style Isometric 3D Laptop Terminal */}
      {/* Base thickness */}
      <path
        d="M54 88 L112 117 L170 84 V90 L112 123 L54 94 Z"
        fill="#49495A"
        stroke="#9EA2B8"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Keyboard Deck */}
      <path
        d="M54 88 L112 56 L170 84 L112 117 Z"
        fill="#242336"
        stroke="#C5C8DC"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Isometric Keyboard Grid Keys */}
      <g stroke="#9EA2B8" strokeWidth="0.9" fill="#49495A">
        <polygon points="82,81 90,76.5 96,79.5 88,84" />
        <polygon points="94,74.5 102,70 108,73 100,77.5" />
        <polygon points="106,68 114,63.5 120,66.5 112,71" />
        <polygon points="94,87 102,82.5 108,85.5 100,90" />
        <polygon points="106,80.5 114,76 120,79 112,83.5" />
        <polygon points="118,74 126,69.5 132,72.5 124,77" />
        <polygon points="106,93 114,88.5 120,91.5 112,96" />
        <polygon points="118,86.5 126,82 132,85 124,89.5" />
        <polygon points="130,80 138,75.5 144,78.5 136,83" />
      </g>
      {/* Screen Outer Lid */}
      <path
        d="M54 88 V35 L112 6 V56 Z"
        fill="#49495A"
        stroke="#9EA2B8"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Screen Inner Display */}
      <path
        d="M58 85 V37 L115 9 V57 Z"
        fill="#222133"
        stroke="#C5C8DC"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Glowing Cyan-Teal Terminal / RFQ Mark on Screen */}
      <polygon points="78,44 97,34 97,56 78,66" fill="#14F1D9" />
      <path
        d="M82 50 L87 51 L82 57 M89 55 L94 52.5"
        stroke="#0E0A1D"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IsometricAnalyticsPrismsIcon() {
  return (
    <svg viewBox="0 0 220 130" fill="none" aria-hidden="true" className="w-full h-[126px]">
      {/* Isometric 3D Base Platform */}
      <path
        d="M44 94 L110 122 L176 94 L110 66 Z"
        fill="#191829"
        stroke="#9EA2B8"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Bar 1 (Short) */}
      <polygon points="62,84 80,75 98,84 80,93" fill="#49495A" stroke="#C5C8DC" strokeWidth="1.1" />
      <polygon points="62,84 80,93 80,104 62,95" fill="#2A293D" stroke="#9EA2B8" strokeWidth="1.1" />
      <polygon points="98,84 80,93 80,104 98,95" fill="#3C3B50" stroke="#9EA2B8" strokeWidth="1.1" />
      {/* Bar 2 (Medium) */}
      <polygon points="92,58 110,49 128,58 110,67" fill="#49495A" stroke="#C5C8DC" strokeWidth="1.1" />
      <polygon points="92,58 110,67 110,108 92,99" fill="#2A293D" stroke="#9EA2B8" strokeWidth="1.1" />
      <polygon points="128,58 110,67 110,108 128,99" fill="#3C3B50" stroke="#9EA2B8" strokeWidth="1.1" />
      {/* Bar 3 (Tall Peak with Bright Cyan-Teal Cap) */}
      <polygon points="122,30 140,21 158,30 140,39" fill="#14F1D9" stroke="#C5C8DC" strokeWidth="1.1" />
      <polygon points="122,30 140,39 140,104 122,95" fill="#242336" stroke="#9EA2B8" strokeWidth="1.1" />
      <polygon points="158,30 140,39 140,104 158,95" fill="#49495A" stroke="#C5C8DC" strokeWidth="1.1" />
      {/* Status LED on front face */}
      <polygon points="145,84 151,81 151,86 145,89" fill="#14F1D9" />
    </svg>
  );
}

const FEATURE_CARDS = [
  {
    href: "/suppliers",
    title: "Verified suppliers",
    desc: "Onboard exporters with IEC, GSTIN, and FSSAI document review.",
    Illustration: IsometricShieldIcon,
  },
  {
    href: "/products",
    title: "Product catalogues",
    desc: "Publish HS-coded spices, coffee, toys, coconut, and cashew lots.",
    Illustration: IsometricStackIcon,
  },
  {
    href: "/buyers",
    title: "Global corridors",
    desc: "Connect Indian origin ports directly with GCC and European buyers.",
    Illustration: IsometricCloudCorridorIcon,
  },
  {
    href: "/register?role=buyer",
    title: "RFQ & quotes",
    desc: "Compare confidential supplier quotes and accept atomically.",
    Illustration: IsometricLaptopRfqIcon,
  },
  {
    href: "/trade-intelligence",
    title: "Trade intelligence",
    desc: "Inspect official demand flows from UN Comtrade and APEDA.",
    Illustration: IsometricAnalyticsPrismsIcon,
  },
];

export function PreFooterCta() {
  return (
    <section className="relative bg-[#100C21] text-white pt-20 sm:pt-28 pb-0 border-t border-white/[0.08]">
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

        {/* 5-Column Feature Strip with Materialize-Style 3D Isometric Icons */}
        <Parallax speed={0.05} maxOffset={24} className="mt-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FEATURE_CARDS.map(({ href, title, desc, Illustration }, idx) => (
              <Reveal key={title} delayMs={idx * 45}>
                <Link
                  href={href}
                  className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-[6px] bg-[#161229] p-4 border border-white/[0.14] hover:border-[#5B82E6] transition-colors"
                >
                  <div className="px-1 pt-1">
                    <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white group-hover:text-[#7BA4FF] transition-colors">
                      {title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#A8A3C2]">{desc}</p>
                  </div>

                  <div className="mt-5 rounded-[6px] bg-[#0E0A1D] border border-white/[0.08] p-2">
                    <Illustration />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Parallax>
      </div>

      {/* Materialize-Exact Overlapping Action Banner ("See Wezten in action") straddling into #0E0A1D footer */}
      <div className="relative mt-20 sm:mt-24">
        {/* Bottom half dark band seamlessly matching Footer (#0E0A1D) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 top-1/2 bg-[#0E0A1D] border-t border-white/[0.06]"
        />

        <div className="container-page relative z-10 pb-8">
          <Reveal delayMs={120}>
            <div className="overflow-hidden rounded-[12px] bg-[#C4CBEF] text-[#100C21]">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center min-h-[290px]">
                {/* Left Column Copy + Reference-Exact Square Buttons */}
                <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 space-y-5">
                  <h2 className="text-[38px] sm:text-[48px] lg:text-[54px] font-medium leading-[1.04] tracking-[-0.03em] text-[#100C21]">
                    See Wezten in
                    <br />
                    action
                  </h2>
                  <p className="text-sm sm:text-base text-[#272242] max-w-md">
                    Get started for free or explore verified export catalogues and trade data.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Link
                      href="/register"
                      className="inline-flex h-10 items-center justify-center rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] px-5 text-xs sm:text-[13px] font-medium text-white hover:bg-[#1E4499] transition-colors"
                    >
                      Try for free
                    </Link>
                    <Link
                      href="/products"
                      className="inline-flex h-10 items-center justify-center rounded-[4px] bg-white border border-[#100C21]/80 px-5 text-xs sm:text-[13px] font-medium text-[#100C21] hover:bg-[#100C21] hover:text-white transition-colors"
                    >
                      Browse products
                    </Link>
                  </div>
                </div>

                {/* Right Column: Reference-Exact Large Cropped Isometric 3D Slab with Bold Geometric Wezten Mark */}
                <div className="lg:col-span-6 relative h-[220px] sm:h-[260px] lg:h-[310px] overflow-hidden">
                  <svg
                    viewBox="0 0 460 310"
                    fill="none"
                    aria-hidden="true"
                    className="absolute -right-6 -bottom-10 w-[420px] sm:w-[490px] lg:w-[530px] h-auto"
                  >
                    {/* Extruded 3D dark rounded-diamond slab matching Materialize reference */}
                    <path
                      d="M255 12 C264 7 276 7 285 12 L442 104 C451 109 451 121 442 126 L210 260 C201 265 189 265 180 260 L22 168 C13 163 13 151 22 146 Z"
                      transform="translate(0, 22)"
                      fill="#2B3D78"
                      stroke="#2B59C3"
                      strokeWidth="2"
                    />
                    <path
                      d="M255 12 C264 7 276 7 285 12 L442 104 C451 109 451 121 442 126 L210 260 C201 265 189 265 180 260 L22 168 C13 163 13 151 22 146 Z"
                      transform="translate(0, 12)"
                      fill="#1B254A"
                    />
                    <path
                      d="M255 12 C264 7 276 7 285 12 L442 104 C451 109 451 121 442 126 L210 260 C201 265 189 265 180 260 L22 168 C13 163 13 151 22 146 Z"
                      fill="#120E24"
                      stroke="#4D73D9"
                      strokeWidth="2"
                    />
                    {/* Crisp Geometric Extruded White & Silver-Grey Wezten Architectural Mark on Top Plane */}
                    <polygon points="104,132 146,108 146,156" fill="#FFFFFF" />
                    <polygon points="158,101 214,68 214,195 158,162" fill="#FFFFFF" />
                    <polygon points="228,60 278,31 278,220 228,191" fill="#FFFFFF" />
                    <polygon points="278,128 338,94 378,117 278,175" fill="#B8C0D4" />
                    <polygon points="278,175 378,117 404,132 278,205" fill="#FFFFFF" />
                  </svg>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
