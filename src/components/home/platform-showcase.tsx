"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";
import { getProductImage } from "@/lib/product-images";

export interface ShowcaseProduct {
  id: string;
  name: string;
  slug: string;
  hsCode: string | null;
  originRegion: string | null;
  originCountryCode: string;
  grade: string | null;
  moq: string;
  unit: string;
  categoryName: string;
  categorySlug: string;
  companyName: string;
  companySlug: string;
  isSample: boolean;
}

export interface ShowcaseCategory {
  slug: string;
  name: string;
}

export function PlatformShowcase({
  products,
  categories,
  verifiedSupplierCount,
}: {
  products: ShowcaseProduct[];
  categories: ShowcaseCategory[];
  verifiedSupplierCount: number;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  // Build dynamic tabs from real DB categories that actually have products
  const tabs = [
    { slug: "all", label: "All", count: products.length },
    ...categories
      .map((c) => ({
        slug: c.slug,
        label: c.name,
        count: products.filter((p) => p.categorySlug === c.slug).length,
      }))
      .filter((t) => t.count > 0),
  ];

  // In "All", interleave across categories so every category (spices, coffee, wooden toys, cashew, coconut, grains) appears up front
  const visibleProducts = (() => {
    if (activeCategory !== "all") {
      return products.filter((p) => p.categorySlug === activeCategory).slice(0, 8);
    }
    const buckets = new Map<string, ShowcaseProduct[]>();
    for (const p of products) {
      const list = buckets.get(p.categorySlug) ?? [];
      list.push(p);
      buckets.set(p.categorySlug, list);
    }
    const ordered: ShowcaseProduct[] = [];
    const keys = [...buckets.keys()];
    let added = true;
    while (added && ordered.length < 8) {
      added = false;
      for (const k of keys) {
        const nextItem = buckets.get(k)?.shift();
        if (nextItem) {
          ordered.push(nextItem);
          added = true;
          if (ordered.length >= 8) break;
        }
      }
    }
    return ordered;
  })();

  return (
    <section className="bg-[#100C21] text-white pt-14 pb-20 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <div className="max-w-4xl">
            <h2 className="text-[36px] sm:text-[52px] lg:text-[60px] font-normal leading-[1.06] tracking-[-0.025em] text-white">
              The one trade platform behind it all
            </h2>
            <p className="mt-5 text-base sm:text-xl leading-relaxed text-[#A8A3C2]">
              <span className="text-white font-medium">Source verified supply</span> across spices,
              Arabica coffee, artisanal wooden toys, coconut, cashew, and grains—{" "}
              <span className="text-[#7BA4FF] font-medium">publish structured RFQs</span> and{" "}
              <span className="text-white font-medium">inspect official trade intelligence</span>.
            </p>
          </div>
        </Reveal>

        {/* Square Materialize Category Filter Buttons with explicit "All" option */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const active = activeCategory === t.slug;
              return (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => setActiveCategory(t.slug)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-[4px] px-3.5 text-xs sm:text-[13px] font-medium transition-colors border ${
                    active
                      ? "bg-[#2B59C3] border-[#2B59C3] text-white"
                      : "bg-[#1A162D] border-white/[0.16] text-[#D5D2E3] hover:border-white/50 hover:text-white"
                  }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`font-num text-[11px] ${
                      active ? "text-white/85" : "text-[#767091]"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
          <Link
            href="/products"
            className="text-xs sm:text-sm font-medium text-[#7BA4FF] hover:text-white inline-flex items-center gap-1 transition-colors"
          >
            View all products (<span className="font-num">{verifiedSupplierCount}</span> verified suppliers)
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Architectural Product Grid with subtle scroll parallax depth */}
        <Parallax speed={0.05} maxOffset={28} className="mt-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleProducts.map((p, idx) => {
              const imgSrc = getProductImage(p.slug, p.categorySlug);
              return (
                <Reveal key={p.id} delayMs={idx * 45}>
                  <div className="group h-full flex flex-col overflow-hidden rounded-[6px] border border-white/[0.14] bg-[#1A162D] hover:border-[#5B82E6] transition-colors duration-200">
                    <Link
                      href={`/products/${p.slug}`}
                      className="relative block aspect-[4/3] overflow-hidden bg-[#151129]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgSrc}
                        alt={p.name}
                        width={640}
                        height={480}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {p.hsCode && (
                          <span className="rounded-[4px] bg-[#100C21]/85 px-2 py-0.5 text-[11px] font-num text-white border border-white/20">
                            HS {p.hsCode}
                          </span>
                        )}
                        {p.isSample && (
                          <span className="rounded-[4px] bg-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-300 border border-amber-500/35">
                            Sample
                          </span>
                        )}
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-[#7BA4FF]">
                          {p.categoryName}
                        </p>
                        <h3 className="mt-1 text-base font-medium text-white group-hover:text-[#7BA4FF] transition-colors line-clamp-2">
                          <Link href={`/products/${p.slug}`}>{p.name}</Link>
                        </h3>
                        <p className="mt-1.5 text-xs text-[#A8A3C2] truncate">
                          {p.originRegion ? `${p.originRegion}, ` : ""}
                          {p.originCountryCode} {p.grade ? `• ${p.grade}` : ""}
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-white/[0.1] flex items-center justify-between text-xs gap-2">
                        <Link
                          href={`/suppliers/${p.companySlug}`}
                          className="inline-flex items-center gap-1 text-[#D5D2E3] hover:text-white truncate max-w-[165px]"
                        >
                          <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-white shrink-0" />
                          <span className="truncate">{p.companyName}</span>
                        </Link>
                        <span className="font-num text-[#EAE8F2] shrink-0">
                          MOQ {p.moq} {p.unit}
                        </span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Parallax>
      </div>
    </section>
  );
}
