import Link from "next/link";
import { ShieldCheck, FileSpreadsheet, ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

export function RfqEngineShowcase({
  hsCodeCount,
  categoryCount,
}: {
  hsCodeCount: number;
  categoryCount: number;
}) {
  return (
    <section className="relative bg-[#07090D] text-white py-24 sm:py-32">
      <div className="container-page relative z-10">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-center text-[36px] sm:text-[56px] lg:text-[64px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
            There&apos;s no better place for global agri trade
          </h2>
        </Reveal>

        <div className="mt-16 lg:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Clean Institutional Typography & Factual Metrics */}
          <div className="lg:col-span-5 space-y-10">
            <Reveal>
              <h3 className="text-3xl sm:text-4xl lg:text-[40px] font-normal leading-[1.12] tracking-[-0.025em] text-white">
                Structured RFQs &amp; confidential quotations
              </h3>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="grid grid-cols-2 gap-8 border-t border-white/10 pt-6">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                    <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-[#0D99FF]" />
                    Launch Corridors
                  </p>
                  <p className="mt-2 text-5xl sm:text-6xl font-light tracking-tight text-white">
                    5
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">IN → AE, SA, DE, NL</p>
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
                    <FileSpreadsheet strokeWidth={1.75} className="h-3.5 w-3.5 text-[#0D99FF]" />
                    HS Classifications
                  </p>
                  <p className="mt-2 text-5xl sm:text-6xl font-light tracking-tight text-white">
                    {hsCodeCount}+
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">Across {categoryCount} core categories</p>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={140}>
              <div className="border-l-2 border-[#0D99FF] pl-5 space-y-2.5">
                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                  <Link href="/register?role=buyer" className="text-white underline underline-offset-4 hover:text-[#0D99FF]">
                    Wezten RFQs
                  </Link>{" "}
                  let buyers define HS code, grade, MOQ, and Incoterms once—then compare supplier
                  offers side-by-side and accept in a single atomic transaction.
                </p>
                <p className="text-xs text-neutral-500">
                  PostgreSQL Row-Level Security keeps competing supplier bids strictly confidential.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Clean High-Precision RFQ Workspace Preview (Zero Clutter) */}
          <div className="lg:col-span-7">
            <Reveal delayMs={100}>
              <div className="mx-auto max-w-xl rounded-2xl bg-white text-navy-900 shadow-[0_28px_80px_rgba(0,0,0,0.55)] ring-1 ring-black/5 overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet strokeWidth={1.75} className="h-4 w-4 text-[#0D99FF]" />
                    <span className="font-mono text-xs font-semibold text-navy-900">
                      RFQ WORKSPACE
                    </span>
                  </div>
                  <span className="rounded-full bg-[#EBF7FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0062B8]">
                    Sample Interface
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-7 p-6 space-y-4 border-b sm:border-b-0 sm:border-r border-slate-100">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Purchase Requirement
                      </p>
                      <p className="mt-1 text-base font-semibold text-navy-900">
                        Malabar Black Pepper (MG1)
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-lg border border-slate-200 px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-slate-400">HS CODE</span>
                        <span className="font-mono font-semibold text-navy-900">090411</span>
                      </div>
                      <div className="rounded-lg border border-slate-200 px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-slate-400">VOLUME</span>
                        <span className="font-semibold text-navy-900">20 MT (FCL)</span>
                      </div>
                      <div className="rounded-lg border border-slate-200 px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-slate-400">DESTINATION</span>
                        <span className="font-semibold text-navy-900">Jebel Ali (AE)</span>
                      </div>
                      <div className="rounded-lg border border-slate-200 px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-slate-400">INCOTERMS</span>
                        <span className="font-semibold text-navy-900">CIF / CFR</span>
                      </div>
                    </div>

                    <Link
                      href="/register?role=buyer"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#0D99FF] text-xs font-semibold text-white hover:bg-[#007BE5] transition-colors"
                    >
                      Publish a Live RFQ <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="sm:col-span-5 bg-slate-50/70 p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Quotation Comparison
                      </p>
                      <div className="rounded-xl bg-white p-3.5 border border-[#ADDEFF]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-navy-900">Verified Exporter A</span>
                          <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 text-[#0D99FF]" />
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          CIF Jebel Ali · 14d dispatch
                        </p>
                      </div>
                      <div className="rounded-xl bg-white p-3.5 border border-slate-200">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-navy-900">Verified Processor B</span>
                          <span className="text-[10px] font-semibold text-[#0062B8] bg-[#EBF7FF] px-1.5 py-0.5 rounded">
                            Reviewing
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          FOB Cochin · 10d dispatch
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Lock strokeWidth={1.75} className="h-3.5 w-3.5 text-[#0D99FF]" />
                        RLS Enforced
                      </span>
                      <span className="font-semibold text-[#0062B8]">Audit Logged</span>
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
