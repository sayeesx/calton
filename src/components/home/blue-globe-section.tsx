"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";

// Lazy-load Three.js WebGL bundle strictly on the client so SSR & initial LCP stay instant
const ThreeGlobeCanvas = dynamic(
  () => import("./three-globe-canvas").then((m) => m.ThreeGlobeCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center">
        <div className="h-72 w-72 sm:h-96 sm:w-96 rounded-full bg-[#061529] border border-[#0D99FF]/20" />
      </div>
    ),
  }
);

export function BlueGlobeSection() {
  return (
    <section className="relative overflow-hidden bg-black text-white py-20 sm:py-28 border-t border-white/5">
      <div className="container-page relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left/Center: Real Interactive 3D WebGL Earth Globe (Three.js + Natural Earth) */}
        <div className="lg:col-span-7 relative flex items-center justify-center">
          <div className="relative w-full max-w-[640px] aspect-square">
            <ThreeGlobeCanvas />
          </div>
        </div>

        {/* Right Column: Clean Shopify Monumental Typography (Zero AI Badges) */}
        <div className="lg:col-span-5 space-y-5">
          <Reveal>
            <h2 className="text-[40px] sm:text-[56px] lg:text-[64px] font-normal leading-[1.04] tracking-[-0.025em] text-white">
              Rock steady.
              <br />
              Blazing fast.
            </h2>
          </Reveal>
          <Reveal delayMs={100}>
            <p className="text-base sm:text-lg text-neutral-400 leading-relaxed max-w-md">
              Server-rendered SEO catalogues, atomic quotation transactions, and database-enforced
              Row-Level Security—engineered for global agricultural trade.
            </p>
          </Reveal>
          <Reveal delayMs={160}>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/suppliers"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#0D99FF] px-6 text-sm font-semibold text-white hover:bg-[#007BE5] transition-colors"
              >
                Explore Verified Suppliers
              </Link>
              <Link
                href="/guides"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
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
