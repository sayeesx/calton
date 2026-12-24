import Link from "next/link";
import { ArrowRight, CheckCircle2, Package, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";

export function PreFooterCta() {
  return (
    <section className="relative bg-[#151129] text-white py-20 sm:py-28 border-t border-white/[0.08]">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-[34px] sm:text-[48px] lg:text-[56px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
              Start trading in no time
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#A8A3C2]">
              Everything you need to source verified Indian supply, compare quotations, and grow
              international agricultural trade.
            </p>
          </div>
        </Reveal>

        {/* Materialize + Brex-inspired 5-column feature strip with subtle scroll parallax */}
        <Parallax speed={0.05} maxOffset={28} className="mt-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Card 1: Verified Suppliers */}
            <Reveal delayMs={0}>
              <Link
                href="/suppliers"
                className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-[6px] bg-[#1A162D] p-5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors"
              >
                <div>
                  <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                    Verified suppliers
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A8A3C2]">
                    Onboard exporters with IEC, GSTIN, and FSSAI document review.
                  </p>
                </div>

                <div className="relative mt-6 h-[122px] -mx-5 -mb-5 overflow-hidden">
                  <div className="absolute right-3 -bottom-5 h-[94px] w-[140px] rotate-[10deg] rounded-[6px] bg-[#24203C] border border-white/[0.12] p-3 text-white">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-medium tracking-wider text-[#A8A3C2]">
                        FSSAI
                      </span>
                      <span className="h-3 w-3 rounded-[2px] bg-white/15" />
                    </div>
                  </div>
                  <div className="absolute left-3 -bottom-3 h-[106px] w-[154px] -rotate-[12deg] rounded-[6px] bg-[#130F26] border border-white/[0.18] p-3.5 text-white transition-transform duration-300 group-hover:-rotate-[9deg]">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-tight text-white">
                        Wezten
                      </span>
                      <span className="inline-flex items-center rounded-[3px] bg-[#2B59C3] px-1.5 py-0.5 text-[8px] font-semibold text-white">
                        IEC
                      </span>
                    </div>
                    <div className="mt-7 flex items-center justify-between">
                      <span className="font-num text-[9px] tracking-wider text-[#A8A3C2]">
                        VERIFIED ID
                      </span>
                      <div className="flex -space-x-1">
                        <span className="h-3.5 w-3.5 rounded-full bg-[#2B59C3]" />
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
                className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-[6px] bg-[#1A162D] p-5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors"
              >
                <div>
                  <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                    Product catalogues
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A8A3C2]">
                    Publish HS-coded spices, coconut, and cashew lots ready for export.
                  </p>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="flex items-center justify-between gap-2 rounded-[4px] bg-[#130F26] px-3 py-2.5 border border-white/[0.1]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-white/10 text-white">
                        <Package strokeWidth={1.75} className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-white truncate">Malabar Pepper</p>
                        <p className="font-num text-[9px] text-[#767091]">HS 090411</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[3px] bg-[#2B59C3]/25 border border-[#5B82E6]/45 px-2 py-0.5 text-[9px] font-medium text-[#9BB8FF]">
                      Published
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-[4px] bg-[#130F26] px-3 py-2.5 border border-white/[0.1]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-white/10 text-white">
                        <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-white truncate">Cashew W320</p>
                        <p className="font-num text-[9px] text-[#767091]">HS 080132</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[3px] bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 text-[9px] font-medium text-emerald-300">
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
                className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-[6px] bg-[#1A162D] p-5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors"
              >
                <div>
                  <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                    Global corridors
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A8A3C2]">
                    Connect Indian origin ports directly with GCC and European buyers.
                  </p>
                </div>

                <div className="mt-6 rounded-[4px] bg-[#130F26] p-3.5 border border-white/[0.1] space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#D5D2E3]">Export lane</span>
                    <span className="rounded-[3px] bg-[#2B59C3]/25 border border-[#5B82E6]/45 px-2 py-0.5 text-[9px] font-medium text-[#9BB8FF]">
                      Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-num text-sm font-semibold text-white">COK</p>
                      <p className="text-[9px] uppercase tracking-wider text-[#767091]">Kochi</p>
                    </div>
                    <div className="flex flex-1 items-center px-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#5B82E6]" />
                      <span className="h-px flex-1 bg-[#5B82E6]/70" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#5B82E6]" />
                    </div>
                    <div className="text-right">
                      <p className="font-num text-sm font-semibold text-white">DXB</p>
                      <p className="text-[9px] uppercase tracking-wider text-[#767091]">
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
                className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-[6px] bg-[#1A162D] p-5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors"
              >
                <div>
                  <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                    RFQ &amp; quotes
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A8A3C2]">
                    Compare confidential supplier quotes and accept atomically.
                  </p>
                </div>

                <div className="mt-6 space-y-2 -mb-5">
                  <div className="flex items-center gap-1.5 rounded-[4px] bg-[#130F26] px-3 py-2 border border-white/[0.1]">
                    <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5 text-[#7BA4FF] shrink-0" />
                    <span className="text-[10px] font-medium text-[#EAE8F2] truncate">
                      Quotation verified &amp; logged
                    </span>
                  </div>
                  <div className="rounded-t-[4px] bg-[#130F26] p-3.5 border border-b-0 border-white/[0.1] space-y-2.5">
                    <div className="flex items-start justify-between">
                      <span className="text-[11px] font-medium text-[#EAE8F2]">RFQ Quote</span>
                      <div className="text-right">
                        <span className="block text-[8px] uppercase tracking-wider text-[#767091]">
                          CIF 20 MT
                        </span>
                        <span className="font-num text-[11px] font-semibold text-white">
                          $6,450/MT
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <div className="h-1.5 w-3/4 rounded-[2px] bg-white/[0.08]" />
                      <div className="h-1.5 w-1/2 rounded-[2px] bg-white/[0.06]" />
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>

            {/* Card 5: Trade Intelligence */}
            <Reveal delayMs={200}>
              <Link
                href="/trade-intelligence"
                className="group flex h-full min-h-[296px] flex-col justify-between overflow-hidden rounded-[6px] bg-[#1A162D] p-5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors"
              >
                <div>
                  <h3 className="text-[17px] font-medium leading-tight tracking-[-0.015em] text-white">
                    Trade intelligence
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#A8A3C2]">
                    Inspect official demand flows from UN Comtrade and APEDA.
                  </p>
                </div>

                <div className="relative mt-6 h-[112px] -mx-5 -mb-5 overflow-hidden">
                  <div className="absolute left-5 top-3 z-10 rounded-[4px] bg-[#130F26] px-2.5 py-1.5 border border-white/[0.14]">
                    <p className="font-num text-[11px] font-semibold text-white">5 Markets</p>
                    <p className="text-[8px] uppercase tracking-wider text-[#A8A3C2]">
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
                      fill="rgba(43,89,195,0.22)"
                    />
                    <path
                      d="M0 110 L28 102 L72 96 L112 80 L152 66 L190 46 L220 34 L220 110 Z"
                      fill="#2B59C3"
                    />
                  </svg>
                </div>
              </Link>
            </Reveal>
          </div>
        </Parallax>

        <Reveal delayMs={220}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] px-5 text-xs sm:text-[13px] font-medium text-white hover:bg-[#3867D6] transition-colors"
            >
              Take your shot
            </Link>
            <Link
              href="/products"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[4px] border border-white/80 bg-[#1B2A38] px-5 text-xs sm:text-[13px] font-medium text-white hover:bg-white hover:text-[#100C21] transition-colors"
            >
              Explore Marketplace <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
