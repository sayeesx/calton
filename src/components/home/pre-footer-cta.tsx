import Link from "next/link";
import { ArrowRight, CheckCircle2, Package, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

export function PreFooterCta() {
  return (
    <section className="relative bg-black text-white py-20 sm:py-28 border-t border-white/[0.08]">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-[34px] sm:text-[48px] lg:text-[56px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
              Start trading in no time
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-400">
              Everything you need to source verified Indian supply, compare quotations, and grow
              international agricultural trade.
            </p>
          </div>
        </Reveal>

        {/* Brex-inspired 5-column product feature strip in cohesive dark obsidian — zero AI slop */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Card 1: Verified Suppliers */}
          <Reveal delayMs={0}>
            <Link
              href="/suppliers"
              className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0D1015] p-5 border border-white/[0.08] hover:border-[#0D99FF]/70 transition-colors"
            >
              <div>
                <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                  Verified suppliers
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                  Onboard exporters with IEC, GSTIN, and FSSAI document review.
                </p>
              </div>

              <div className="relative mt-6 h-[122px] -mx-5 -mb-5 overflow-hidden">
                <div className="absolute right-3 -bottom-5 h-[94px] w-[140px] rotate-[10deg] rounded-xl bg-[#161B24] border border-white/[0.09] p-3 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-medium tracking-wider text-neutral-400">
                      FSSAI
                    </span>
                    <span className="h-3 w-3 rounded-full bg-white/15" />
                  </div>
                </div>
                <div className="absolute left-3 -bottom-3 h-[106px] w-[154px] -rotate-[12deg] rounded-xl bg-[#11151C] border border-white/[0.14] p-3.5 text-white transition-transform duration-300 group-hover:-rotate-[9deg]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-tight text-white">
                      Wezten
                    </span>
                    <span className="inline-flex items-center rounded-full bg-[#0D99FF] px-1.5 py-0.5 text-[8px] font-semibold text-white">
                      IEC
                    </span>
                  </div>
                  <div className="mt-7 flex items-center justify-between">
                    <span className="font-num text-[9px] tracking-wider text-neutral-400">
                      VERIFIED ID
                    </span>
                    <div className="flex -space-x-1">
                      <span className="h-3.5 w-3.5 rounded-full bg-[#0D99FF]" />
                      <span className="h-3.5 w-3.5 rounded-full bg-white/30" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 2: Product Catalogues */}
          <Reveal delayMs={50}>
            <Link
              href="/products"
              className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0D1015] p-5 border border-white/[0.08] hover:border-[#0D99FF]/70 transition-colors"
            >
              <div>
                <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                  Product catalogues
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                  Publish HS-coded spices, coconut, and cashew lots ready for export.
                </p>
              </div>

              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#131720] px-3 py-2.5 border border-white/[0.08]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-white">
                      <Package strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-white truncate">Malabar Pepper</p>
                      <p className="font-num text-[9px] text-neutral-500">HS 090411</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#0D99FF]/15 border border-[#0D99FF]/30 px-2 py-0.5 text-[9px] font-medium text-[#38BDF8]">
                    Published
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#131720] px-3 py-2.5 border border-white/[0.08]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10 text-white">
                      <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-white truncate">Cashew W320</p>
                      <p className="font-num text-[9px] text-neutral-500">HS 080132</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-medium text-emerald-400">
                    Verified
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 3: Global Corridors */}
          <Reveal delayMs={100}>
            <Link
              href="/buyers"
              className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0D1015] p-5 border border-white/[0.08] hover:border-[#0D99FF]/70 transition-colors"
            >
              <div>
                <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                  Global corridors
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                  Connect Indian origin ports directly with GCC and European buyers.
                </p>
              </div>

              <div className="mt-6 rounded-xl bg-[#131720] p-3.5 border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-neutral-300">Export lane</span>
                  <span className="rounded-full bg-[#0D99FF]/15 border border-[#0D99FF]/30 px-2 py-0.5 text-[9px] font-medium text-[#38BDF8]">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-num text-sm font-semibold text-white">COK</p>
                    <p className="text-[9px] uppercase tracking-wider text-neutral-500">Kochi</p>
                  </div>
                  <div className="flex flex-1 items-center px-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D99FF]" />
                    <span className="h-px flex-1 bg-[#0D99FF]/70" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D99FF]" />
                  </div>
                  <div className="text-right">
                    <p className="font-num text-sm font-semibold text-white">DXB</p>
                    <p className="text-[9px] uppercase tracking-wider text-neutral-500">
                      Jebel Ali
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 4: RFQ & Quotations */}
          <Reveal delayMs={150}>
            <Link
              href="/register?role=buyer"
              className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0D1015] p-5 border border-white/[0.08] hover:border-[#0D99FF]/70 transition-colors"
            >
              <div>
                <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                  RFQ &amp; quotes
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                  Compare confidential supplier quotes and accept atomically.
                </p>
              </div>

              <div className="mt-6 space-y-2 -mb-5">
                <div className="flex items-center gap-1.5 rounded-xl bg-[#131720] px-3 py-2 border border-white/[0.08]">
                  <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5 text-[#0D99FF] shrink-0" />
                  <span className="text-[10px] font-medium text-neutral-200 truncate">
                    Quotation verified &amp; logged
                  </span>
                </div>
                <div className="rounded-t-xl bg-[#131720] p-3.5 border border-b-0 border-white/[0.08] space-y-2.5">
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] font-medium text-neutral-200">RFQ Quote</span>
                    <div className="text-right">
                      <span className="block text-[8px] uppercase tracking-wider text-neutral-500">
                        CIF 20 MT
                      </span>
                      <span className="font-num text-[11px] font-semibold text-white">
                        $6,450/MT
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-3/4 rounded-full bg-white/[0.08]" />
                    <div className="h-1.5 w-1/2 rounded-full bg-white/[0.06]" />
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 5: Trade Intelligence */}
          <Reveal delayMs={200}>
            <Link
              href="/trade-intelligence"
              className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-2xl bg-[#0D1015] p-5 border border-white/[0.08] hover:border-[#0D99FF]/70 transition-colors"
            >
              <div>
                <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                  Trade intelligence
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-neutral-400">
                  Inspect official demand flows from UN Comtrade and APEDA.
                </p>
              </div>

              <div className="relative mt-6 h-[112px] -mx-5 -mb-5 overflow-hidden">
                <div className="absolute left-5 top-3 z-10 rounded-lg bg-[#131720] px-2.5 py-1.5 border border-white/[0.1]">
                  <p className="font-num text-[11px] font-semibold text-white">5 Markets</p>
                  <p className="text-[8px] uppercase tracking-wider text-neutral-400">
                    UN COMTRADE HS-6
                  </p>
                </div>

                <svg
                  viewBox="0 0 220 110"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full"
                >
                  <path
                    d="M0 110 L20 96 L58 92 L95 72 L135 58 L175 30 L220 14 L220 110 Z"
                    fill="rgba(13,153,255,0.16)"
                  />
                  <path
                    d="M0 110 L28 102 L72 96 L112 80 L152 66 L190 46 L220 34 L220 110 Z"
                    fill="#0D99FF"
                  />
                </svg>
              </div>
            </Link>
          </Reveal>
        </div>

        <Reveal delayMs={220}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-full bg-white px-5 text-xs sm:text-[13px] font-semibold text-black hover:bg-neutral-200 transition-colors"
            >
              Take your shot
            </Link>
            <Link
              href="/products"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#0D99FF] px-5 text-xs sm:text-[13px] font-semibold text-white hover:bg-[#007BE5] transition-colors"
            >
              Explore Marketplace <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
