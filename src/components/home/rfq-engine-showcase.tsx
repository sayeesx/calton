import Link from "next/link";
import { ShieldCheck, FileSpreadsheet, ArrowRight, CheckCircle2, Lock } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";

export function RfqEngineShowcase({
  hsCodeCount,
  categoryCount,
}: {
  hsCodeCount: number;
  categoryCount: number;
}) {
  return (
    <section className="relative bg-[#151129] text-white py-24 sm:py-32 border-t border-white/[0.08]">
      <div className="container-page relative z-10">
        <Reveal>
          <h2 className="mx-auto max-w-3xl text-center text-[36px] sm:text-[56px] lg:text-[62px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
            There&apos;s no better place for global agri trade
          </h2>
        </Reveal>

        <div className="mt-16 lg:mt-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-10">
            <Reveal>
              <h3 className="text-3xl sm:text-4xl lg:text-[40px] font-normal leading-[1.12] tracking-[-0.025em] text-white">
                Structured RFQs &amp; confidential quotations
              </h3>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="grid grid-cols-2 gap-8 border-t border-white/[0.12] pt-6">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-widest text-[#A8A3C2]">
                    <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-white" />
                    Launch Corridors
                  </p>
                  <p className="mt-2 font-num text-5xl sm:text-6xl font-light tracking-tight text-white">
                    5
                  </p>
                  <p className="mt-1 text-xs text-[#A8A3C2]">IN → AE, SA, DE, NL</p>
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-widest text-[#A8A3C2]">
                    <FileSpreadsheet strokeWidth={1.75} className="h-3.5 w-3.5 text-white" />
                    HS Classifications
                  </p>
                  <p className="mt-2 font-num text-5xl sm:text-6xl font-light tracking-tight text-white">
                    {hsCodeCount}+
                  </p>
                  <p className="mt-1 text-xs text-[#A8A3C2]">Across {categoryCount} core categories</p>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={140}>
              <div className="border-l-2 border-[#2B59C3] pl-5 space-y-2.5">
                <p className="text-sm sm:text-base text-[#D5D2E3] leading-relaxed">
                  <Link href="/register?role=buyer" className="text-white underline underline-offset-4 hover:text-[#7BA4FF]">
                    Wezten RFQs
                  </Link>{" "}
                  let buyers define HS code, grade, MOQ, and Incoterms once—then compare supplier
                  offers side-by-side and accept in a single atomic transaction.
                </p>
                <p className="text-xs text-[#767091]">
                  PostgreSQL Row-Level Security keeps competing supplier bids strictly confidential.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Parallax Dark Institutional RFQ Workspace */}
          <Parallax speed={-0.08} maxOffset={36} className="lg:col-span-7">
            <Reveal delayMs={100}>
              <div className="mx-auto max-w-xl rounded-[6px] bg-[#1A162D] text-white border border-white/[0.16] overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.1] bg-[#221D38] px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet strokeWidth={1.75} className="h-4 w-4 text-white" />
                    <span className="font-num text-xs font-medium tracking-wider text-white">
                      RFQ WORKSPACE
                    </span>
                  </div>
                  <span className="rounded-[4px] bg-[#2B59C3]/25 border border-[#5B82E6]/45 px-2.5 py-0.5 text-[11px] font-medium text-[#9BB8FF]">
                    Sample Interface
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-7 p-6 space-y-4 border-b sm:border-b-0 sm:border-r border-white/[0.1]">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#A8A3C2]">
                        Purchase Requirement
                      </p>
                      <p className="mt-1 text-base font-medium text-white">
                        Malabar Black Pepper (MG1)
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-[4px] border border-white/[0.12] bg-[#151129] px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-[#A8A3C2]">HS CODE</span>
                        <span className="font-num font-semibold text-white">090411</span>
                      </div>
                      <div className="rounded-[4px] border border-white/[0.12] bg-[#151129] px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-[#A8A3C2]">VOLUME</span>
                        <span className="font-num font-semibold text-white">20 MT (FCL)</span>
                      </div>
                      <div className="rounded-[4px] border border-white/[0.12] bg-[#151129] px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-[#A8A3C2]">DESTINATION</span>
                        <span className="font-medium text-white">Jebel Ali (AE)</span>
                      </div>
                      <div className="rounded-[4px] border border-white/[0.12] bg-[#151129] px-3 py-2.5">
                        <span className="block text-[10px] font-medium text-[#A8A3C2]">INCOTERMS</span>
                        <span className="font-medium text-white">CIF / CFR</span>
                      </div>
                    </div>

                    <Link
                      href="/register?role=buyer"
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] text-xs font-medium text-white hover:bg-[#3867D6] transition-colors"
                    >
                      Publish a Live RFQ <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="sm:col-span-5 bg-[#120E24] p-6 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#A8A3C2]">
                        Quotation Comparison
                      </p>
                      <div className="rounded-[4px] bg-[#1A162D] p-3.5 border border-[#5B82E6]/60">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-white">Verified Exporter A</span>
                          <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 text-[#7BA4FF]" />
                        </div>
                        <p className="mt-1 font-num text-[11px] text-[#A8A3C2]">
                          CIF Jebel Ali · 14d dispatch
                        </p>
                      </div>
                      <div className="rounded-[4px] bg-[#1A162D] p-3.5 border border-white/[0.12]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-white">Verified Processor B</span>
                          <span className="text-[10px] font-medium text-[#9BB8FF] bg-[#2B59C3]/25 px-1.5 py-0.5 rounded-[3px]">
                            Reviewing
                          </span>
                        </div>
                        <p className="mt-1 font-num text-[11px] text-[#A8A3C2]">
                          FOB Cochin · 10d dispatch
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-white/[0.1] pt-3 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-[#A8A3C2]">
                        <Lock strokeWidth={1.75} className="h-3.5 w-3.5 text-white" />
                        RLS Enforced
                      </span>
                      <span className="font-medium text-[#7BA4FF]">Audit Logged</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
