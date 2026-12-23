"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const ThreeGlobeCanvas = dynamic(
  () => import("./three-globe-canvas").then((m) => m.ThreeGlobeCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center">
        <div className="h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#061120] ring-1 ring-[#0D99FF]/20" />
      </div>
    ),
  }
);

export function BlueGlobeSection() {
  return (
    <section className="relative bg-black text-white py-24 sm:py-32">
      <div className="container-page relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left/Center: Generously Framed 3D Earth Globe — Zero Top/Bottom Cropping */}
        <div className="lg:col-span-7 flex items-center justify-center">
          <div className="relative w-full max-w-[680px] aspect-square min-h-[340px] sm:min-h-[520px]">
            <ThreeGlobeCanvas />
          </div>
        </div>

        {/* Right Column: Monumental Typography */}
        <div className="lg:col-span-5 space-y-5">
          <Reveal>
            <h2 className="text-[40px] sm:text-[56px] lg:text-[64px] font-normal leading-[1.04] tracking-[-0.03em] text-white">
              Rock steady.
              <br />
              Blazing fast.
            </h2>
          </Reveal>
          <Reveal delayMs={90}>
            <p className="text-base sm:text-lg text-neutral-400 leading-relaxed max-w-md">
              Server-rendered SEO catalogues, atomic quotation transactions, and database-enforced
              Row-Level Security—engineered for global agricultural trade.
            </p>
          </Reveal>
          <Reveal delayMs={150}>
            <div className="pt-3 flex flex-wrap gap-2.5">
              <Link
                href="/suppliers"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#0D99FF] px-4 text-xs sm:text-[13px] font-semibold text-white hover:bg-[#007BE5] transition-colors"
              >
                Explore Verified Suppliers <ArrowRight strokeWidth={1.75} className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/guides"
                className="inline-flex h-9 items-center justify-center rounded-full ring-1 ring-white/20 px-4 text-xs sm:text-[13px] font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Read Export Guides
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
