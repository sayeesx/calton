"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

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

const IMAGE_BY_SLUG: Record<string, string> = {
  "indian-black-pepper": "/images/product-black-pepper.jpg",
  "kerala-green-cardamom": "/images/product-cardamom.jpg",
  "desiccated-coconut": "/images/product-coconut.jpg",
  "indian-cashew-kernels": "/images/product-cashew.jpg",
};

const FALLBACK_BY_CAT: Record<string, string> = {
  spices: "/images/product-black-pepper.jpg",
  "coconut-products": "/images/product-coconut.jpg",
  cashew: "/images/product-cashew.jpg",
};

export function PlatformShowcase({
  products,
  verifiedSupplierCount,
}: {
  products: ShowcaseProduct[];
  verifiedSupplierCount: number;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const tabs = [
    { slug: "all", label: "All", count: products.length },
    {
      slug: "spices",
      label: "Indian Spices",
      count: products.filter((p) => p.categorySlug === "spices").length,
    },
    {
      slug: "coconut-products",
      label: "Coconut Products",
      count: products.filter((p) => p.categorySlug === "coconut-products").length,
    },
    {
      slug: "cashew",
      label: "Cashew Kernels",
      count: products.filter((p) => p.categorySlug === "cashew").length,
    },
  ];

  const visibleProducts =
    activeCategory === "all"
      ? products
      : products.filter((p) => p.categorySlug === activeCategory);

  return (
    <section className="bg-black text-white pt-10 pb-20 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <div className="max-w-4xl">
            <h2 className="text-[36px] sm:text-[52px] lg:text-[64px] font-normal leading-[1.06] tracking-[-0.025em] text-white">
              The one trade platform behind it all
            </h2>
            <p className="mt-5 text-lg sm:text-2xl leading-relaxed text-neutral-400">
              <span className="text-white font-medium">Source verified supply</span>,{" "}
              <span className="text-[#0D99FF] font-medium">publish structured RFQs</span>, and{" "}
              <span className="text-white font-medium">inspect official trade intelligence</span> —
              built for exporters, processors, and international buyers.
            </p>
          </div>
        </Reveal>

        {/* Interactive Category Switcher Pills with explicit "All" option */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => {
              const active = activeCategory === t.slug;
              return (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => setActiveCategory(t.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[#0D99FF] text-white"
                      : "bg-[#111318] text-neutral-300 border border-white/10 hover:bg-[#1B1F27] hover:text-white"
                  }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`font-num text-[11px] ${
                      active ? "text-white/85" : "text-neutral-500"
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
            className="text-xs sm:text-sm font-medium text-[#0D99FF] hover:text-[#3DB2FF] inline-flex items-center gap-1"
          >
            View all products (<span className="font-num">{verifiedSupplierCount}</span> verified suppliers)
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Editorial Product Showcase Grid */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleProducts.map((p, idx) => {
            const imgSrc =
              IMAGE_BY_SLUG[p.slug] ||
              FALLBACK_BY_CAT[p.categorySlug] ||
              "/images/product-black-pepper.jpg";
            return (
              <Reveal key={p.id} delayMs={idx * 70}>
                <div className="group h-full flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D1015] hover:border-[#0D99FF]/60 transition-all duration-300 hover:-translate-y-1">
                  <Link href={`/products/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#151922]">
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
                        <span className="rounded-full bg-black/80 px-2.5 py-0.5 text-[11px] font-num text-white border border-white/15">
                          HS {p.hsCode}
                        </span>
                      )}
                      {p.isSample && (
                        <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-semibold text-black">
                          Sample
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D99FF]">
                        {p.categoryName}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-white group-hover:text-[#0D99FF] transition-colors">
                        <Link href={`/products/${p.slug}`}>{p.name}</Link>
                      </h3>
                      <p className="mt-1.5 text-xs text-neutral-400">
                        {p.originRegion ? `${p.originRegion}, ` : ""}
                        {p.originCountryCode} {p.grade ? `• ${p.grade}` : ""}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                      <Link
                        href={`/suppliers/${p.companySlug}`}
                        className="inline-flex items-center gap-1 text-neutral-300 hover:text-white truncate max-w-[165px]"
                      >
                        <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-white shrink-0" />
                        <span className="truncate">{p.companyName}</span>
                      </Link>
                      <span className="font-num text-neutral-200 shrink-0">
                        MOQ {p.moq} {p.unit}
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
