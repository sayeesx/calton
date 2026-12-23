import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";

interface Tile {
  short: string;
  label: string;
  bg: string;
}

const ROW_ONE: Tile[] = [
  { short: "UN", label: "UN Comtrade", bg: "bg-[#0D99FF]" },
  { short: "EU", label: "Eurostat", bg: "bg-[#1A73E8]" },
  { short: "FAO", label: "FAOSTAT", bg: "bg-[#007BE5]" },
  { short: "USDA", label: "USDA FAS", bg: "bg-[#2C4EE8]" },
  { short: "AP", label: "APEDA", bg: "bg-[#181C24]" },
  { short: "IND", label: "TradeStat", bg: "bg-[#0062B8]" },
  { short: "FSS", label: "FSSAI", bg: "bg-[#0D99FF]" },
  { short: "SBI", label: "Spices Board", bg: "bg-[#1F242D]" },
  { short: "ISO", label: "ISO 22000", bg: "bg-[#007BE5]" },
  { short: "HAC", label: "HACCP", bg: "bg-[#2C4EE8]" },
  { short: "BRC", label: "BRCGS", bg: "bg-[#181C24]" },
  { short: "IEC", label: "DGFT IEC", bg: "bg-[#0D99FF]" },
];

const ROW_TWO: Tile[] = [
  { short: "0904", label: "Black Pepper", bg: "bg-[#1F242D]" },
  { short: "0908", label: "Cardamom", bg: "bg-[#0D99FF]" },
  { short: "0801", label: "Cashew W320", bg: "bg-[#2C4EE8]" },
  { short: "1513", label: "Coconut Oil", bg: "bg-[#007BE5]" },
  { short: "0910", label: "Turmeric", bg: "bg-[#181C24]" },
  { short: "CIF", label: "CIF Incoterm", bg: "bg-[#0062B8]" },
  { short: "FOB", label: "FOB Port", bg: "bg-[#1F242D]" },
  { short: "CFR", label: "CFR Ocean", bg: "bg-[#0D99FF]" },
  { short: "MG1", label: "Malabar MG1", bg: "bg-[#2C4EE8]" },
  { short: "AGEB", label: "8mm Bold", bg: "bg-[#007BE5]" },
  { short: "RLS", label: "Postgres RLS", bg: "bg-[#181C24]" },
  { short: "RFQ", label: "Structured RFQ", bg: "bg-[#0D99FF]" },
];

function MarqueeTile({ tile }: { tile: Tile }) {
  return (
    <div
      className={`flex flex-col items-center justify-center shrink-0 w-[76px] h-[76px] sm:w-[88px] sm:h-[88px] rounded-2xl ${tile.bg} border border-white/10 px-1.5 text-center shadow-md transition-transform duration-300 hover:scale-105 select-none`}
    >
      <span className="font-mono text-sm sm:text-base font-bold text-white tracking-tight">
        {tile.short}
      </span>
      <span className="mt-0.5 text-[10px] font-medium text-white/85 truncate w-full">
        {tile.label}
      </span>
    </div>
  );
}

export function TradeEcosystemMarquee() {
  return (
    <section className="relative overflow-hidden bg-black text-white py-20 sm:py-28 border-t border-white/5">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="max-w-xl">
            <h2 className="text-[36px] sm:text-[52px] lg:text-[60px] font-normal leading-[1.06] tracking-[-0.025em] text-white">
              Built for every standard &amp; data source
            </h2>
            <p className="mt-4 text-base sm:text-lg text-neutral-400 leading-relaxed">
              Wezten integrates{" "}
              <Link href="/trade-intelligence" className="text-[#0D99FF] underline underline-offset-4 hover:text-white">
                official global trade registries
              </Link>
              , HS-6 classifications, Incoterms, and export compliance standards into one workflow.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="marquee-track relative mt-14 space-y-4 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-44 bg-gradient-to-r from-black to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-44 bg-gradient-to-l from-black to-transparent" />

        <div className="flex w-max gap-4 animate-marquee-left">
          {[...ROW_ONE, ...ROW_ONE].map((tile, idx) => (
            <MarqueeTile key={`r1-${idx}-${tile.short}`} tile={tile} />
          ))}
        </div>

        <div className="flex w-max gap-4 animate-marquee-right">
          {[...ROW_TWO, ...ROW_TWO].map((tile, idx) => (
            <MarqueeTile key={`r2-${idx}-${tile.short}`} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}
