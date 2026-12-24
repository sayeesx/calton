import Link from "next/link";
import { ArrowRight, CheckCircle2, Package, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

export function PreFooterCta() {
  return (
    <section className="relative bg-white text-[#111318] py-20 sm:py-28 border-t border-slate-100">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-[34px] sm:text-[48px] lg:text-[56px] font-normal leading-[1.06] tracking-[-0.03em] text-[#111318]">
              Start trading in no time
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#52606D]">
              Everything you need to source verified Indian supply, compare quotations, and grow
              international agricultural trade.
            </p>
          </div>
        </Reveal>

        {/* Brex-inspired 5-column product feature card strip — flat zero-shadow hairline styling */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Card 1: Verified Suppliers — tilted sleek trade ID badge */}
          <Reveal delayMs={0}>
            <Link
              href="/suppliers"
              className="group flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-[#F5F6F8] p-5 border border-slate-200/70 hover:border-[#0D99FF] transition-colors"
            >
              <div>
                <h3 className="text-[18px] font-semibold leading-tight tracking-[-0.02em] text-[#111318]">
                  Verified suppliers
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52606D]">
                  Onboard exporters with IEC, GSTIN, and FSSAI document review.
                </p>
              </div>

              {/* Tilted Dual Trade Credential Card Illustration */}
              <div className="relative mt-6 h-[126px] -mx-5 -mb-5 overflow-hidden">
                <div className="absolute right-3 -bottom-5 h-[96px] w-[142px] rotate-[10deg] rounded-xl bg-[#272D38] border border-white/10 p-3 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold tracking-wider text-neutral-400">
                      FSSAI
                    </span>
                    <span className="h-3.5 w-3.5 rounded-full bg-white/15" />
                  </div>
                </div>
                <div className="absolute left-3 -bottom-3 h-[108px] w-[156px] -rotate-[12deg] rounded-xl bg-[#111318] border border-white/15 p-3.5 text-white transition-transform duration-300 group-hover:-rotate-[9deg]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-tight text-white">
                      Wezten
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#0D99FF] px-1.5 py-0.5 text-[8px] font-semibold text-white">
                      IEC
                    </span>
                  </div>
                  <div className="mt-7 flex items-center justify-between">
                    <span className="font-num text-[9px] tracking-wider text-neutral-400">
                      VERIFIED ID
                    </span>
                    <div className="flex -space-x-1">
                      <span className="h-3.5 w-3.5 rounded-full bg-[#0D99FF]" />
                      <span className="h-3.5 w-3.5 rounded-full bg-[#38BDF8]/80" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 2: Product Catalogues — two stacked mini approval rows */}
          <Reveal delayMs={50}>
            <Link
              href="/products"
              className="group flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-[#F5F6F8] p-5 border border-slate-200/70 hover:border-[#0D99FF] transition-colors"
            >
              <div>
                <h3 className="text-[18px] font-semibold leading-tight tracking-[-0.02em] text-[#111318]">
                  Product catalogues
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52606D]">
                  Publish HS-coded spices, coconut, and cashew lots ready for export.
                </p>
              </div>

              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5 border border-slate-200/80">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0D99FF] text-white">
                      <Package strokeWidth={2} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#111318] truncate">
                        Malabar Pepper
                      </p>
                      <p className="font-num text-[9px] text-neutral-400">HS 090411</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#0D99FF] px-2 py-0.5 text-[9px] font-semibold text-white">
                    Published
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2.5 border border-slate-200/80">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#111318] text-white">
                      <ShieldCheck strokeWidth={2} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#111318] truncate">
                        Cashew W320
                      </p>
                      <p className="font-num text-[9px] text-neutral-400">HS 080132</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#0D99FF] px-2 py-0.5 text-[9px] font-semibold text-white">
                    Verified
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 3: Global Corridors — COK ---> DXB route card */}
          <Reveal delayMs={100}>
            <Link
              href="/buyers"
              className="group flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-[#F5F6F8] p-5 border border-slate-200/70 hover:border-[#0D99FF] transition-colors"
            >
              <div>
                <h3 className="text-[18px] font-semibold leading-tight tracking-[-0.02em] text-[#111318]">
                  Global corridors
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52606D]">
                  Connect Indian origin ports directly with GCC and European buyers.
                </p>
              </div>

              <div className="mt-6 rounded-xl bg-white p-3.5 border border-slate-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#111318]">Export lane</span>
                  <span className="rounded-full bg-[#0D99FF] px-2 py-0.5 text-[9px] font-semibold text-white">
                    Active
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-num text-sm font-bold text-[#111318]">COK</p>
                    <p className="text-[9px] uppercase tracking-wider text-neutral-400">Kochi</p>
                  </div>
                  <div className="flex flex-1 items-center px-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D99FF]" />
                    <span className="h-[1.5px] flex-1 bg-[#0D99FF]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0D99FF]" />
                  </div>
                  <div className="text-right">
                    <p className="font-num text-sm font-bold text-[#111318]">DXB</p>
                    <p className="text-[9px] uppercase tracking-wider text-neutral-400">
                      Jebel Ali
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 4: RFQ & Quotations — status toast + mini quote document */}
          <Reveal delayMs={150}>
            <Link
              href="/register?role=buyer"
              className="group flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-[#F5F6F8] p-5 border border-slate-200/70 hover:border-[#0D99FF] transition-colors"
            >
              <div>
                <h3 className="text-[18px] font-semibold leading-tight tracking-[-0.02em] text-[#111318]">
                  RFQ &amp; quotes
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52606D]">
                  Compare confidential supplier quotes and accept atomically.
                </p>
              </div>

              <div className="mt-6 space-y-2 -mb-5">
                <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 border border-slate-200/80">
                  <CheckCircle2 strokeWidth={2} className="h-3.5 w-3.5 text-[#0D99FF] shrink-0" />
                  <span className="text-[10px] font-medium text-[#111318] truncate">
                    Quotation verified &amp; logged
                  </span>
                </div>
                <div className="rounded-t-xl bg-white p-3.5 border border-b-0 border-slate-200/80 space-y-2.5">
                  <div className="flex items-start justify-between">
                    <span className="text-[11px] font-semibold text-[#111318]">RFQ Quote</span>
                    <div className="text-right">
                      <span className="block text-[8px] uppercase tracking-wider text-neutral-400">
                        CIF 20 MT
                      </span>
                      <span className="font-num text-[11px] font-bold text-[#111318]">
                        $6,450/MT
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-3/4 rounded-full bg-slate-100" />
                    <div className="h-1.5 w-1/2 rounded-full bg-slate-100" />
                  </div>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* Card 5: Trade Intelligence — clean rising area chart */}
          <Reveal delayMs={200}>
            <Link
              href="/trade-intelligence"
              className="group flex h-full min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-[#F5F6F8] p-5 border border-slate-200/70 hover:border-[#0D99FF] transition-colors"
            >
              <div>
                <h3 className="text-[18px] font-semibold leading-tight tracking-[-0.02em] text-[#111318]">
                  Trade intelligence
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52606D]">
                  Inspect official demand flows from UN Comtrade and APEDA.
                </p>
              </div>

              <div className="relative mt-6 h-[112px] -mx-5 -mb-5 overflow-hidden">
                {/* Floating clean metric callout */}
                <div className="absolute left-5 top-3 z-10 rounded-lg bg-white px-2.5 py-1.5 border border-slate-200/80">
                  <p className="font-num text-[11px] font-bold text-[#111318]">5 Markets</p>
                  <p className="text-[8px] uppercase tracking-wider text-neutral-400">
                    UN COMTRADE HS-6
                  </p>
                </div>

                {/* Crisp rising two-tone area chart matching reference */}
                <svg
                  viewBox="0 0 220 110"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full"
                >
                  <path
                    d="M0 110 L20 96 L58 92 L95 72 L135 58 L175 30 L220 14 L220 110 Z"
                    fill="#D6EFFF"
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
              className="inline-flex h-9 items-center justify-center rounded-full bg-[#111318] px-5 text-xs sm:text-[13px] font-semibold text-white hover:bg-[#1F242D] transition-colors"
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
