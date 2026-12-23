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
      <div className="w-full h-10 bg-[#0A0C10] border-b border-white/[0.06]" aria-hidden="true" />
    );
  }

  return (
    <div
      role="region"
      aria-label="Live international agricultural market prices"
      className="marquee-track relative z-30 w-full h-10 overflow-hidden bg-[#0A0C10] border-b border-white/[0.08] flex items-center"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#0A0C10] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0A0C10] to-transparent" />

      <div className="flex w-max items-center gap-8 animate-marquee-left hover:[animation-play-state:paused]">
        {[...items, ...items].map((item, idx) => {
          const isUp = item.direction === "up";
          const isDown = item.direction === "down";
          return (
            <Link
              key={`${item.id}-${idx}`}
              href={item.href}
              className="inline-flex items-center gap-2.5 text-xs whitespace-nowrap text-neutral-300 hover:text-white transition-colors"
            >
              <span className="font-semibold text-white">{item.name}</span>
              <span className="text-neutral-500">{item.symbol}</span>
              <span className="font-semibold text-white">
                {item.priceDisplay}
                {item.unit && <span className="text-neutral-400 font-normal">{item.unit}</span>}
              </span>
              {item.direction !== "flat" && (
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    isUp ? "text-[#22C55E]" : "text-[#EF4444]"
                  }`}
                >
                  <span aria-hidden="true" className="text-[9px] leading-none">
                    {isUp ? "▲" : "▼"}
                  </span>
                  <span>
                    {isUp ? "+" : ""}
                    {item.changePct.toFixed(2)}%
                  </span>
                </span>
              )}
              {isDown === false && isUp === false && (
                <span className="text-neutral-500">0.00%</span>
              )}
              <span className="ml-2 h-3 w-px bg-white/15" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
