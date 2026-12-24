"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Database, ShieldCheck, Globe2 } from "lucide-react";
import { AE, DE, NL, SA, IN } from "country-flag-icons/react/3x2";
import { Reveal } from "@/components/ui/reveal";

interface CorridorCard {
  id: string;
  title: string;
  metric: string;
  metricColor: string;
  description: string;
  href: string;
  flag?: React.ComponentType<{ className?: string; title?: string }>;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const CORRIDOR_CARDS: CorridorCard[] = [
  {
    id: "uae-corridor",
    title: "UAE Corridor",
    metric: "Jebel Ali",
    metricColor: "text-[#60A5FA]",
    description: "Direct India-to-UAE importer discovery for spices, coffee, and foodservice lots.",
    href: "/buyers/uae/black-pepper-importers",
    flag: AE,
  },
  {
    id: "germany-corridor",
    title: "Germany EU",
    metric: "Hamburg",
    metricColor: "text-[#5EEAD4]",
    description: "EU MRL-compliant spices, W320 cashew kernels, and EN-71 certified wooden toys.",
    href: "/buyers/germany/cashew-importers",
    flag: DE,
  },
  {
    id: "netherlands-corridor",
    title: "Netherlands",
    metric: "Rotterdam",
    metricColor: "text-[#9BB8FF]",
    description: "European wholesale hub for desiccated coconut, Arabica coffee, and bulk grains.",
    href: "/buyers/netherlands/coconut-product-importers",
    flag: NL,
  },
  {
    id: "saudi-corridor",
    title: "Saudi Arabia",
    metric: "SFDA Ready",
    metricColor: "text-[#7BA4FF]",
    description: "Cardamom AGEB, 1121 Basmati rice, and high-curcumin spice corridors into Jeddah.",
    href: "/buyers?country=SA",
    flag: SA,
  },
  {
    id: "official-trade",
    title: "Trade Registries",
    metric: "6 Sources",
    metricColor: "text-[#60A5FA]",
    description: "UN Comtrade, FAOSTAT, USDA FAS, Eurostat, APEDA, and India TradeStat.",
    href: "/trade-intelligence",
    icon: Database,
  },
  {
    id: "rls-security",
    title: "PostgreSQL RLS",
    metric: "100% RLS",
    metricColor: "text-[#5EEAD4]",
    description: "Database-enforced cross-tenant isolation protecting quotes and private threads.",
    href: "/about",
    icon: ShieldCheck,
  },
  {
    id: "india-origin",
    title: "India Origin",
    metric: "IEC + FSSAI",
    metricColor: "text-[#9BB8FF]",
    description: "Admin-reviewed exporter onboarding from Kochi, Kollam, Coorg, and Mundra.",
    href: "/suppliers",
    flag: IN,
  },
  {
    id: "global-catalog",
    title: "Multi-Category",
    metric: "HS-6 Coded",
    metricColor: "text-[#7BA4FF]",
    description: "Structured export catalogues spanning spices, coffee, toys, cashew, and grains.",
    href: "/products",
    icon: Globe2,
  },
];

export function CorridorMetricsSection() {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollCards(direction: "left" | "right") {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -340 : 340,
      behavior: "smooth",
    });
  }

  return (
    <section className="relative bg-[#100C21] materialize-grid-bg text-white py-20 sm:py-28 border-t border-white/[0.08] overflow-hidden">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-[30px] sm:text-[42px] font-normal leading-[1.1] tracking-[-0.025em] text-white">
                Built for global trade &amp; procurement teams
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#A8A3C2]">
                Inspect verified launch corridors, compliance frameworks, and official datasets.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCards("left")}
                aria-label="Scroll corridor cards left"
                className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/[0.16] bg-[#1A162D] text-white hover:border-[#5B82E6] transition-colors"
              >
                <ChevronLeft strokeWidth={1.75} className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCards("right")}
                aria-label="Scroll corridor cards right"
                className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/[0.16] bg-[#1A162D] text-white hover:border-[#5B82E6] transition-colors"
              >
                <ChevronRight strokeWidth={1.75} className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Reveal>

        {/* Horizontal Materialize Metric Cards Strip */}
        <div
          ref={scrollRef}
          className="mt-10 flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory"
        >
          {CORRIDOR_CARDS.map((card) => {
            const Flag = card.flag;
            const Icon = card.icon;
            return (
              <Link
                key={card.id}
                href={card.href}
                className="group snap-start flex w-[290px] sm:w-[320px] shrink-0 flex-col justify-between rounded-[6px] border border-white/[0.16] bg-[#161229]/95 p-6 hover:border-[#5B82E6] transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {Flag && (
                      <Flag title={card.title} className="h-4 w-6 rounded-[2px] shrink-0" />
                    )}
                    {Icon && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-[4px] bg-white/[0.08] text-white shrink-0">
                        <Icon strokeWidth={1.75} className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <span className="text-base font-medium tracking-tight text-white truncate">
                      {card.title}
                    </span>
                  </div>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-[#2B59C3] text-white group-hover:bg-[#3867D6] transition-colors">
                    <ArrowUpRight strokeWidth={2} className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-10">
                  <p
                    className={`font-num text-[34px] sm:text-[38px] font-medium leading-none tracking-[-0.03em] ${card.metricColor}`}
                  >
                    {card.metric}
                  </p>
                  <p className="mt-3.5 text-xs sm:text-[13px] leading-relaxed text-[#A8A3C2]">
                    {card.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
