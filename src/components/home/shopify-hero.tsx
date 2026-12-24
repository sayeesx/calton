"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, X } from "lucide-react";
import { Parallax } from "@/components/ui/parallax";

const ROTATING_PHRASES = [
  "global exporter",
  "spice leader",
  "verified buyer",
  "trade powerhouse",
];

export function ShopifyHero({
  hasWebm = false,
  hasMp4 = false,
}: {
  hasWebm?: boolean;
  hasMp4?: boolean;
}) {
  const hasVideo = hasWebm || hasMp4;
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsMobile(mqMobile.matches);
    setReducedMotion(mqReduced.matches);

    const onMobile = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onReduced = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mqMobile.addEventListener("change", onMobile);
    mqReduced.addEventListener("change", onReduced);
    return () => {
      mqMobile.removeEventListener("change", onMobile);
      mqReduced.removeEventListener("change", onReduced);
    };
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  }

  const videoBase = isMobile ? "/videos/wezten-hero-mobile" : "/videos/wezten-hero-desktop";

  return (
    <section className="relative min-h-[calc(100svh-80px)] w-full flex flex-col justify-end overflow-hidden bg-[#100C21] text-white">
      {/* Unfiltered full-bleed moving-vehicle hero video with smooth hardware-accelerated scroll parallax */}
      <Parallax
        speed={0.26}
        maxOffset={110}
        className="pointer-events-none absolute -inset-y-16 inset-x-0 z-0"
      >
        {hasVideo && !reducedMotion ? (
          <video
            key={videoBase}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/images/hero-poster.jpg"
            className="h-full w-full object-cover object-center"
          >
            {hasMp4 && <source src={`${videoBase}.mp4`} type="video/mp4" />}
            {hasWebm && <source src={`${videoBase}.webm`} type="video/webm" />}
          </video>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src="/images/hero-poster.jpg"
            alt="Global agricultural export network connecting Indian farms to international buyers"
            className="h-full w-full object-cover object-center"
            fetchPriority="high"
          />
        )}
      </Parallax>

      {/* Hero Foreground Content with gentle opposing parallax lift */}
      <Parallax speed={-0.06} maxOffset={36} className="container-page relative z-10 pt-24 pb-16 sm:pb-20 lg:pb-24">
        <div className="max-w-4xl">
          <h1 className="text-[44px] leading-[1.03] sm:text-[64px] lg:text-[80px] font-normal tracking-[-0.03em] text-white">
            <span className="block">Be the next</span>
            <span className="block overflow-hidden h-[1.12em] text-white">
              <span key={index} className="block animate-word-slide-in">
                {ROTATING_PHRASES[index]}
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base sm:text-xl text-white font-normal leading-relaxed">
            Source direct and scale globally on Wezten.
            <br className="hidden sm:block" /> The B2B agricultural trade platform connecting India
            with the UAE, Saudi Arabia, Germany, and the Netherlands.
          </p>
        </div>

        {/* Bottom Action Row — Materialize Square Rectangular Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-10 items-center justify-center rounded-[4px] border border-[#2B59C3] bg-[#2B59C3] px-5 text-sm font-medium text-white hover:bg-[#3867D6] hover:border-[#3867D6] transition-colors"
            >
              Start for free
            </Link>
            <Link
              href="/products"
              className="inline-flex h-10 items-center gap-1.5 rounded-[4px] border border-white/85 bg-[#1B2A38]/85 px-5 text-sm font-medium text-white hover:bg-white hover:text-[#100C21] transition-colors"
            >
              Explore catalogue <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {!searchOpen ? (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-white/70 bg-[#100C21]/75 px-4 text-xs sm:text-[13px] font-medium text-white backdrop-blur-md hover:bg-[#100C21]/95 transition-colors"
              >
                <Search className="h-3.5 w-3.5 text-white" />
                <span>Search HS codes &amp; products</span>
              </button>
            ) : (
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 rounded-[4px] border border-white/60 bg-[#100C21]/90 p-1 pl-3.5 backdrop-blur-xl w-full sm:w-[350px]"
              >
                <Search className="h-3.5 w-3.5 text-white shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Black pepper, W320, 090411..."
                  className="w-full bg-transparent text-xs sm:text-sm text-white placeholder:text-[#A8A3C2] focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-[4px] bg-[#2B59C3] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#3867D6] shrink-0"
                >
                  Search
                </button>
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-[4px] p-1 text-[#A8A3C2] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </Parallax>

      {/* Crisp Materialize architectural transition seam */}
      <div className="relative z-20 h-6 w-full bg-[#100C21] border-t border-white/[0.1]" />
    </section>
  );
}
