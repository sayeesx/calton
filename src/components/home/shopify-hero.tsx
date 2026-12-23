"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, X, Pause, Play } from "lucide-react";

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [paused, setPaused] = useState(false);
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

  function togglePlayback() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  }

  const videoBase = isMobile ? "/videos/wezten-hero-mobile" : "/videos/wezten-hero-desktop";

  return (
    <section className="relative min-h-[90svh] sm:min-h-[94svh] w-full flex flex-col justify-end overflow-hidden bg-black text-white">
      {/* Raw, unfiltered full-bleed CDN hero video — zero tinted overlay filters */}
      <div className="absolute inset-0 z-0">
        {hasVideo && !reducedMotion ? (
          <video
            ref={videoRef}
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
      </div>

      {/* Hero Foreground Content — crisp shadow on text only, zero veil on video */}
      <div className="container-page relative z-10 pt-32 pb-20 sm:pb-24 lg:pb-28">
        <div className="max-w-4xl">
          <h1 className="text-[44px] leading-[1.03] sm:text-[64px] lg:text-[84px] font-normal tracking-[-0.03em] text-white [text-shadow:0_4px_24px_rgba(0,0,0,0.65)]">
            <span className="block">Be the next</span>
            <span className="block overflow-hidden h-[1.12em] text-white">
              <span key={index} className="block animate-word-slide-in">
                {ROTATING_PHRASES[index]}
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg sm:text-xl text-white font-normal leading-relaxed [text-shadow:0_2px_16px_rgba(0,0,0,0.75)]">
            Source direct and scale globally on Wezten.
            <br className="hidden sm:block" /> The B2B agricultural trade platform connecting India
            with the UAE, Saudi Arabia, Germany, and the Netherlands.
          </p>
        </div>

        {/* Bottom Action Row */}
        <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="inline-flex h-13 items-center justify-center rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-black hover:bg-neutral-100 transition-all shadow-lg active:scale-[0.98]"
            >
              Start for free
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0D99FF] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#007BE5] transition-all shadow-lg active:scale-[0.98]"
            >
              Explore catalogue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            {!searchOpen ? (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full border border-white/60 bg-black/45 px-5 py-3 text-sm font-medium text-white backdrop-blur-md hover:bg-black/70 transition-all"
              >
                <Search className="h-4 w-4 text-white" />
                <span>Search HS codes &amp; products</span>
              </button>
            ) : (
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 rounded-full border border-white/40 bg-black/85 p-1.5 pl-4 backdrop-blur-xl shadow-2xl w-full sm:w-[370px]"
              >
                <Search className="h-4 w-4 text-[#0D99FF] shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Black pepper, W320, 090411..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-neutral-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#0D99FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#007BE5] shrink-0"
                >
                  Search
                </button>
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full p-1.5 text-neutral-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            )}

            {hasVideo && !reducedMotion && (
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={paused ? "Play background video" : "Pause background video"}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/45 bg-black/45 text-white backdrop-blur-md hover:bg-black/70 transition-colors shrink-0"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Signature Shopify rounded dark sheet overlapping hero bottom */}
      <div className="relative z-20 h-8 sm:h-10 w-full rounded-t-[28px] sm:rounded-t-[40px] bg-black" />
    </section>
  );
}
