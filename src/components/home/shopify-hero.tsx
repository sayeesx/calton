"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Globe2, Package, BarChart3, X } from "lucide-react";

const ROTATING_PHRASES = [
  "global exporter",
  "spice leader",
  "verified buyer",
  "trade powerhouse",
];

export function ShopifyHero() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
  }

  return (
    <section className="relative min-h-[90svh] sm:min-h-[94svh] w-full flex flex-col justify-end overflow-hidden bg-[#020814] text-white">
      {/* Full-bleed atmospheric editorial background */}
      <div className="absolute inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-agri-trade.jpg"
          alt="Modern agricultural trade quality specialist inspecting export-grade Indian black pepper"
          className="h-full w-full object-cover object-center scale-[1.03] transition-transform duration-[12000ms] ease-out"
          fetchPriority="high"
        />
        {/* Deep blue-black cinematic gradient overlays matching Shopify hero contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#020816]/92 via-[#041126]/65 to-[#041126]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/45" />
      </div>

      {/* Hero Foreground Content */}
      <div className="container-page relative z-10 pt-32 pb-20 sm:pb-24 lg:pb-28">
        <div className="max-w-4xl">
          <h1 className="text-[44px] leading-[1.03] sm:text-[64px] lg:text-[84px] font-normal tracking-[-0.03em] text-white">
            <span className="block">Be the next</span>
            <span className="block overflow-hidden h-[1.12em] text-sky-300">
              <span key={index} className="block animate-word-slide-in">
                {ROTATING_PHRASES[index]}
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg sm:text-xl text-white/90 font-normal leading-relaxed">
            Source direct and scale globally on Wezten.
            <br className="hidden sm:block" /> The B2B agricultural trade platform connecting India
            with the UAE, Saudi Arabia, Germany, and the Netherlands.
          </p>
        </div>

        {/* Bottom Action Row — mirrors Shopify's left white pill + right dark glass pill */}
        <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/register"
              className="inline-flex h-13 items-center justify-center rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-black hover:bg-blue-50 transition-all shadow-lg active:scale-[0.98]"
            >
              Start for free
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white/85 hover:text-white underline-offset-4 hover:underline px-2 py-2"
            >
              Browse export catalogue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Right Pill (Shopify "Start with your agent" style -> Quick Catalogue & HS Search) */}
          <div className="relative">
            {!searchOpen ? (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-3 rounded-full border border-white/35 bg-black/50 px-5 py-3 text-sm font-medium text-white backdrop-blur-md hover:bg-black/70 hover:border-sky-400/70 transition-all"
              >
                <span className="flex -space-x-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-blue-600 ring-2 ring-black/60">
                    <Package className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-white ring-2 ring-black/60">
                    <Globe2 className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-400 text-slate-950 ring-2 ring-black/60">
                    <BarChart3 className="h-3.5 w-3.5" />
                  </span>
                </span>
                <span>Search HS codes &amp; products</span>
              </button>
            ) : (
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 rounded-full border border-sky-400/60 bg-black/85 p-1.5 pl-4 backdrop-blur-xl shadow-2xl w-full sm:w-[390px]"
              >
                <Search className="h-4 w-4 text-sky-400 shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Black pepper, W320, 090411..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 shrink-0"
                >
                  Search
                </button>
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Signature Shopify rounded dark sheet overlapping hero bottom */}
      <div className="relative z-20 h-8 sm:h-10 w-full rounded-t-[28px] sm:rounded-t-[40px] bg-black" />
    </section>
  );
}
