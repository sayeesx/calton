import Link from "next/link";
import { ShieldCheck, FileSpreadsheet, ArrowRight, CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

export function RfqEngineShowcase({
  hsCodeCount,
  categoryCount,
}: {
  hsCodeCount: number;
  categoryCount: number;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#030D22] via-[#061C3F] to-[#04142E] text-white py-20 sm:py-28 lg:py-32">
      {/* Subtle radial cobalt light bloom behind center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-blue-500/15 blur-[120px]"
      />

      <div className="container-page relative z-10">
        {/* Centered Monumental Title (mirrors Shopify Screenshot 4) */}
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-center text-[36px] sm:text-[56px] lg:text-[68px] font-normal leading-[1.06] tracking-[-0.025em] text-white">
            There&apos;s no better place for global agri trade
          </h2>
        </Reveal>

        <div className="mt-16 lg:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline + Clean Factual Architectural Metrics + Blue Vertical Accent */}
          <div className="lg:col-span-5 space-y-10">
            <Reveal>
              <h3 className="text-3xl sm:text-4xl lg:text-[42px] font-normal leading-[1.12] tracking-[-0.02em] text-white">
                The cleanest B2B RFQ &amp; quotation engine
              </h3>
            </Reveal>

            <Reveal delayMs={90}>
              <div className="grid grid-cols-2 gap-8 border-t border-white/15 pt-6">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sky-400">
                    <ShieldCheck className="h-3.5 w-3.5" /> LAUNCH CORRIDORS
                  </p>
                  <p className="mt-2 text-5xl sm:text-6xl font-light tracking-tight text-white">
                    5
                  </p>
                  <p className="mt-1 text-xs text-blue-200/70">IN → AE, SA, DE, NL</p>
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-sky-400">
                    <FileSpreadsheet className="h-3.5 w-3.5" /> HS CLASSIFICATIONS
                  </p>
                  <p className="mt-2 text-5xl sm:text-6xl font-light tracking-tight text-white">
                    {hsCodeCount}+
                  </p>
                  <p className="mt-1 text-xs text-blue-200/70">Across {categoryCount} core categories</p>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={150}>
              <div className="border-l-2 border-sky-400 pl-5 space-y-3">
                <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed">
                  <Link href="/register?role=buyer" className="text-white underline underline-offset-4 hover:text-sky-300">
                    Wezten RFQs
                  </Link>{" "}
                  let buyers specify HS code, grade, MOQ, and Incoterms once—then compare
                  confidential supplier quotes and accept in a single atomic database transaction.
                </p>
                <p className="text-xs text-blue-200/60">
                  Row-Level Security prevents competing suppliers from viewing each other&apos;s bids.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Floating White Interactive RFQ Mockup + Orbiting Product Tiles */}
          <div className="lg:col-span-7 relative">
            {/* Softly floating agricultural product cards around the RFQ panel (mirrors Shopify Screenshot 4) */}
            <div className="hidden sm:block pointer-events-none absolute -top-10 right-6 w-24 h-24 rounded-2xl overflow-hidden border border-white/20 shadow-2xl animate-float-slow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/product-cardamom.jpg" alt="" className="h-full w-full object-cover" />
            </div>
            <div className="hidden sm:block pointer-events-none absolute -top-6 left-4 w-20 h-20 rounded-2xl overflow-hidden border border-white/20 shadow-2xl animate-float-slow [animation-delay:1.8s]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/product-black-pepper.jpg" alt="" className="h-full w-full object-cover" />
            </div>
            <div className="hidden md:block pointer-events-none absolute -bottom-8 -left-4 w-24 h-24 rounded-2xl overflow-hidden border border-white/20 shadow-2xl animate-float-slow [animation-delay:0.9s]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/product-cashew.jpg" alt="" className="h-full w-full object-cover" />
            </div>

            <Reveal delayMs={120}>
              <div className="relative mx-auto max-w-xl rounded-2xl bg-white text-navy-900 shadow-[0_32px_90px_rgba(0,0,0,0.6)] border border-blue-100 overflow-hidden">
                {/* Panel Header */}
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                    <span className="font-mono text-xs font-semibold text-navy-900">
                      RFQ WORKFLOW PREVIEW
                    </span>
                  </div>
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
                    Sample Interface
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  {/* Left half: Structured Requirement Spec */}
                  <div className="sm:col-span-7 p-5 space-y-3.5 border-b sm:border-b-0 sm:border-r border-slate-100">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Purchase Requirement
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-navy-900">
                        Malabar Black Pepper (MG1)
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg border border-slate-200 px-3 py-2">
                        <span className="block text-[10px] text-slate-400">HS CODE</span>
                        <span className="font-mono font-semibold text-navy-900">090411</span>
                      </div>
                      <div className="rounded-lg border border-slate-200 px-3 py-2">
                        <span className="block text-[10px] text-slate-400">VOLUME</span>
                        <span className="font-semibold text-navy-900">20 MT (FCL)</span>
                      </div>
                      <div className="rounded-lg border border-slate-200 px-3 py-2">
                        <span className="block text-[10px] text-slate-400">DESTINATION</span>
                        <span className="font-semibold text-navy-900">Jebel Ali (AE)</span>
                      </div>
                      <div className="rounded-lg border border-slate-200 px-3 py-2">
                        <span className="block text-[10px] text-slate-400">INCOTERMS</span>
                        <span className="font-semibold text-navy-900">CIF / CFR</span>
                      </div>
                    </div>

                    <Link
                      href="/register?role=buyer"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                    >
                      Publish a Live RFQ <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Right half: Quotation Status Comparison */}
                  <div className="sm:col-span-5 bg-slate-50/70 p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Atomic Quote States
                      </p>
                      <div className="rounded-xl bg-white p-3 border border-blue-200 shadow-xs">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-navy-900">Verified Exporter A</span>
                          <CheckCircle2 className="h-4 w-4 text-blue-600" />
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          CIF Jebel Ali · 14d dispatch
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3 border border-slate-200">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-navy-900">Verified Processor B</span>
                          <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                            Under Review
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          FOB Cochin · 10d dispatch
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-xs">
                      <span className="text-slate-500">RLS Protected</span>
                      <span className="font-semibold text-blue-700">Audit Logged</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
