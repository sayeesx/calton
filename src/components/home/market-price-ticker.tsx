"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { MarketTickerItem } from "@/app/api/market-prices/route";

export function MarketPriceTicker() {
  const [items, setItems] = useState<MarketTickerItem[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/market-prices");
        if (!res.ok) return;
        const data = (await res.json()) as { items?: MarketTickerItem[] };
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items);
        }
      } catch {
        // Silent retry on next poll
      }
    }

    load();
    const interval = setInterval(load, 60_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (items.length === 0) {
    return (
      <div
        className="fixed top-[52px] inset-x-0 z-40 w-full h-7 bg-[#100C21]/78 backdrop-blur-xl border-y border-white/[0.1]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      role="region"
      aria-label="Live international agricultural market prices"
      className="marquee-track fixed top-[52px] inset-x-0 z-40 w-full h-7 overflow-hidden bg-[#100C21]/78 backdrop-blur-xl border-y border-white/[0.1] flex items-center font-ticker"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#100C21] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#100C21] to-transparent" />

      <div className="flex w-max items-center gap-6 animate-marquee-left hover:[animation-play-state:paused]">
        {[...items, ...items].map((item, idx) => {
          const isUp = item.direction === "up";
          const isDown = item.direction === "down";
          return (
            <Link
              key={`${item.id}-${idx}`}
              href={item.href}
              className="inline-flex items-center gap-2 text-[11px] tracking-[-0.01em] whitespace-nowrap text-neutral-300 hover:text-white transition-colors"
            >
              <span className="font-semibold text-white">{item.name}</span>
              <span className="text-[10px] text-neutral-500 uppercase">{item.symbol}</span>
              <span className="font-num font-semibold text-white">
                {item.priceDisplay}
                {item.unit && <span className="text-neutral-400 font-normal">{item.unit}</span>}
              </span>
              {item.direction !== "flat" ? (
                <span
                  className={`font-num inline-flex items-center gap-0.5 font-semibold ${
                    isUp ? "text-[#22C55E]" : "text-[#EF4444]"
                  }`}
                >
                  <span aria-hidden="true" className="text-[8px] leading-none">
                    {isUp ? "▲" : "▼"}
                  </span>
                  <span>
                    {isUp ? "+" : ""}
                    {item.changePct.toFixed(2)}%
                  </span>
                </span>
              ) : (
                !isDown && <span className="text-neutral-500">0.00%</span>
              )}
              <span className="ml-1.5 h-2.5 w-px bg-white/15" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
