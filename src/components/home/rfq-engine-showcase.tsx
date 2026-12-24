"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";

/**
 * Materialize-inspired "End-to-End Sourcing Loops" interactive comparison section
 * adapted authentically for Wezten's atomic RFQ & Quotation workflow.
 */
export function RfqEngineShowcase({
  hsCodeCount,
  categoryCount,
}: {
  hsCodeCount: number;
  categoryCount: number;
}) {
  const [elapsed, setElapsed] = useState(180); // 0..180 simulated seconds (3:00)
  const [playing, setPlaying] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const hasPlayedRef = useRef(false);

  // Auto-play once when scrolled into view (respecting prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setElapsed(180);
      return;
    }

    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasPlayedRef.current) {
          hasPlayedRef.current = true;
          setElapsed(0);
          setPlaying(true);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now();
    const durationMs = 3400;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setElapsed(Math.round(progress * 180));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPlaying(false);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  function handleReplay() {
    setElapsed(0);
    setPlaying(true);
  }

  const mins = Math.floor(elapsed / 60);
  const secs = String(elapsed % 60).padStart(2, "0");
  const ratio = elapsed / 180;

  // Illustrative workflow comparison loops (clearly labeled as illustrative)
  const brokerLoops = Math.floor(ratio * 2);
  const portalLoops = Math.floor(ratio * 17);
  const weztenLoops = Math.floor(ratio * 178);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#100C21] text-white py-24 sm:py-32 border-t border-white/[0.08]"
    >
      <div className="container-page relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Left Column — Materialize Editorial Copy */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <span className="inline-block rounded-[4px] bg-[#16343A] border border-[#2DD4BF]/25 px-3 py-1 font-num text-[11px] font-medium uppercase tracking-[0.14em] text-[#5EEAD4]">
                END-TO-END RFQ ASSEMBLY
              </span>
            </Reveal>

            <Reveal delayMs={60}>
              <h2 className="text-[36px] sm:text-[48px] lg:text-[52px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
                Tight sourcing feedback loops
              </h2>
            </Reveal>

            <Reveal delayMs={120}>
              <p className="text-sm sm:text-base text-[#A8A3C2] leading-relaxed">
                Publish a structured purchase requirement with HS codes ({hsCodeCount}+ indexed
                across {categoryCount} categories), MOQs, and Incoterms—and compare confidential
                quotations from verified exporters directly instead of chasing fragmented email
                chains and brokers. PostgreSQL Row-Level Security keeps every bid isolated until
                atomic acceptance.
              </p>
            </Reveal>

            <Reveal delayMs={160}>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/register?role=buyer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-[#2B59C3] border border-[#2B59C3] px-4 text-xs sm:text-[13px] font-medium text-white hover:bg-[#3867D6] transition-colors"
                >
                  Publish a Live RFQ <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/suppliers"
                  className="inline-flex h-9 items-center rounded-[4px] border border-white/80 bg-[#1B2A38] px-4 text-xs sm:text-[13px] font-medium text-white hover:bg-white hover:text-[#100C21] transition-colors"
                >
                  Verified Exporters
                </Link>
              </div>
            </Reveal>
          </div>

          {/* Right Column — Materialize Benchmark Visualization Card */}
          <Parallax speed={-0.06} maxOffset={30} className="lg:col-span-7">
            <Reveal delayMs={100}>
              <div className="rounded-[6px] bg-[#0B0818] border border-white/[0.12] p-6 sm:p-8">
                {/* Header Row: Timer + Replay */}
                <div className="flex items-start justify-between gap-4 pb-8">
                  <div>
                    <p className="font-num text-[11px] uppercase tracking-[0.14em] text-[#767091]">
                      SOURCING WINDOW
                    </p>
                    <p className="mt-1 font-num text-3xl sm:text-4xl font-medium tracking-tight text-white">
                      {mins}:{secs}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-dashed border-white/30 bg-[#141026] px-3 font-num text-[11px] uppercase tracking-wider text-[#D5D2E3] hover:border-white/70 hover:text-white transition-colors"
                  >
                    <RotateCcw strokeWidth={1.75} className="h-3 w-3" />
                    REPLAY
                  </button>
                </div>

                {/* Comparison Rows */}
                <div className="space-y-7">
                  {/* Row 1: Legacy Portals */}
                  <div className="grid grid-cols-12 items-center gap-3">
                    <div className="col-span-4 sm:col-span-3">
                      <p className="font-num text-xs font-semibold uppercase tracking-wider text-white">
                        PORTALS
                      </p>
                      <p className="font-num text-[11px] text-[#767091]">~10h per quote</p>
                    </div>
                    <div className="col-span-5 sm:col-span-6">
                      <div className="h-8 w-full flex items-center">
                        <div
                          className="h-7 flex overflow-hidden rounded-[2px] transition-[width] duration-150"
                          style={{ width: `${Math.max(4, Math.round(ratio * 18))}%` }}
                        >
                          <div className="w-[10%] bg-[#5EEAD4]" />
                          <div className="w-[90%] bg-[#5B82E6]" />
                        </div>
                      </div>
                    </div>
                    <div className="col-span-3 text-right">
                      <p className="font-num text-xl sm:text-2xl font-medium text-white">
                        {portalLoops}
                      </p>
                      <p className="font-num text-[9px] uppercase tracking-wider text-[#767091]">
                        QUOTES CLOSED
                      </p>
                    </div>
                  </div>

                  {/* Row 2: Manual Broker / Email */}
                  <div className="grid grid-cols-12 items-center gap-3">
                    <div className="col-span-4 sm:col-span-3">
                      <p className="font-num text-xs font-semibold uppercase tracking-wider text-white">
                        BROKERS
                      </p>
                      <p className="font-num text-[11px] text-[#767091]">~70h per quote</p>
                    </div>
                    <div className="col-span-5 sm:col-span-6">
                      <div className="h-8 w-full flex items-center">
                        <div
                          className="h-7 flex overflow-hidden rounded-[2px] transition-[width] duration-150"
                          style={{ width: `${Math.max(8, Math.round(ratio * 96))}%` }}
                        >
                          <div className="w-[14%] bg-[#5EEAD4]" />
                          <div className="w-[44%] bg-[#60A5FA]" />
                          <div className="w-[42%] bg-[#222B45]" />
                        </div>
                      </div>
                    </div>
                    <div className="col-span-3 text-right">
                      <p className="font-num text-xl sm:text-2xl font-medium text-white">
                        {brokerLoops}
                      </p>
                      <p className="font-num text-[9px] uppercase tracking-wider text-[#767091]">
                        QUOTES CLOSED
                      </p>
                    </div>
                  </div>

                  {/* Row 3: Wezten Direct */}
                  <div className="grid grid-cols-12 items-center gap-3">
                    <div className="col-span-4 sm:col-span-3">
                      <p className="font-num text-xs font-semibold uppercase tracking-wider text-white">
                        WEZTEN
                      </p>
                      <p className="font-num text-[11px] text-[#7BA4FF]">~1h direct RFQ</p>
                    </div>
                    <div className="col-span-5 sm:col-span-6 space-y-2">
                      <div className="h-8 w-full flex items-center">
                        <div
                          className="h-7 flex overflow-hidden rounded-[2px] transition-[width] duration-150"
                          style={{ width: `${Math.max(2, Math.round(ratio * 4))}%`, minWidth: "6px" }}
                        >
                          <div className="w-1/2 bg-[#5EEAD4]" />
                          <div className="w-1/2 bg-[#2B59C3]" />
                        </div>
                      </div>
                      {/* Axis Scale */}
                      <div className="border-t border-dashed border-white/20 pt-1.5 flex items-center justify-between font-num text-[10px] text-[#767091]">
                        <span>0</span>
                        <span>10h</span>
                        <span>20h</span>
                        <span>30h</span>
                        <span>40h</span>
                        <span>50h</span>
                        <span>60h</span>
                        <span>70h</span>
                      </div>
                    </div>
                    <div className="col-span-3 text-right">
                      <p className="font-num text-xl sm:text-2xl font-medium text-white">
                        {weztenLoops}
                      </p>
                      <p className="font-num text-[9px] uppercase tracking-wider text-[#767091]">
                        QUOTES CLOSED
                      </p>
                    </div>
                  </div>
                </div>

                {/* Color Legend */}
                <div className="mt-8 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-5 text-xs text-[#D5D2E3]">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-[2px] bg-[#5EEAD4]" />
                      RFQ spec broadcast
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-[2px] bg-[#60A5FA]" />
                      Document &amp; IEC check
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-[2px] bg-[#5B82E6]" />
                      Atomic quote assembly
                    </span>
                  </div>
                  <span className="font-num text-[10px] text-[#767091]">
                    Illustrative workflow model
                  </span>
                </div>
              </div>
            </Reveal>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
