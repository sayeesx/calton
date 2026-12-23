import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";

interface Tile {
  short: string;
  label: string;
  bg: string;
}

const ROW_ONE: Tile[] = [
  { short: "UN", label: "UN Comtrade", bg: "from-blue-500 to-blue-700" },
  { short: "EU", label: "Eurostat", bg: "from-indigo-500 to-blue-700" },
  { short: "FAO", label: "FAOSTAT", bg: "from-sky-500 to-blue-600" },
  { short: "USDA", label: "USDA FAS", bg: "from-blue-600 to-indigo-800" },
  { short: "AP", label: "APEDA", bg: "from-cyan-500 to-blue-600" },
  { short: "IND", label: "TradeStat", bg: "from-blue-500 to-slate-800" },
  { short: "FSS", label: "FSSAI", bg: "from-sky-400 to-blue-600" },
  { short: "SBI", label: "Spices Board", bg: "from-indigo-600 to-blue-900" },
  { short: "ISO", label: "ISO 22000", bg: "from-blue-500 to-indigo-700" },
  { short: "HAC", label: "HACCP", bg: "from-sky-500 to-indigo-700" },
  { short: "BRC", label: "BRCGS", bg: "from-blue-700 to-slate-900" },
  { short: "IEC", label: "DGFT IEC", bg: "from-cyan-500 to-blue-700" },
];

const ROW_TWO: Tile[] = [
  { short: "0904", label: "Black Pepper", bg: "from-slate-700 to-blue-900" },
  { short: "0908", label: "Cardamom", bg: "from-blue-600 to-sky-500" },
  { short: "0801", label: "Cashew W320", bg: "from-indigo-500 to-blue-700" },
  { short: "1513", label: "Coconut Oil", bg: "from-sky-500 to-cyan-600" },
  { short: "0910", label: "Turmeric", bg: "from-blue-500 to-indigo-800" },
  { short: "CIF", label: "CIF Incoterm", bg: "from-cyan-600 to-blue-800" },
  { short: "FOB", label: "FOB Port", bg: "from-blue-600 to-slate-800" },
  { short: "CFR", label: "CFR Ocean", bg: "from-indigo-600 to-sky-600" },
  { short: "MG1", label: "Malabar MG1", bg: "from-blue-700 to-indigo-900" },
  { short: "AGEB", label: "8mm Bold", bg: "from-sky-500 to-blue-700" },
  { short: "RLS", label: "Postgres RLS", bg: "from-blue-500 to-blue-800" },
  { short: "RFQ", label: "Structured RFQ", bg: "from-cyan-500 to-indigo-700" },
];

function MarqueeTile({ tile }: { tile: Tile }) {
  return (
    <div className="group flex flex-col items-center justify-center shrink-0 w-[76px] h-[76px] sm:w-[88px] sm:h-[88px] rounded-2xl bg-gradient-to-br border border-white/15 shadow-lg transition-transform duration-300 hover:scale-105 select-none">
      <div
        className={`flex flex-col items-center justify-center w-full h-full rounded-2xl bg-gradient-to-br ${tile.bg} px-1.5 text-center`}
      >
        <span className="font-mono text-sm sm:text-base font-bold text-white tracking-tight">
          {tile.short}
        </span>
        <span className="mt-0.5 text-[10px] font-medium text-white/85 truncate w-full">
          {tile.label}
        </span>
      </div>
    </div>
  );
}

export function TradeEcosystemMarquee() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-black via-[#030A1C] to-[#030D22] text-white py-20 sm:py-28">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="max-w-xl">
            <h2 className="text-[36px] sm:text-[52px] lg:text-[60px] font-normal leading-[1.06] tracking-[-0.025em] text-white">
              Built for every standard &amp; data source
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              Wezten integrates{" "}
              <Link href="/trade-intelligence" className="text-sky-300 underline underline-offset-4 hover:text-white">
                official global trade registries
              </Link>
              , HS-6 classifications, Incoterms, and export compliance standards into one workflow.
            </p>
          </div>
        </Reveal>
      </div>

      {/* Multi-row continuous marquee matching Shopify's App Store grid */}
      <div className="marquee-track relative mt-14 space-y-4 overflow-hidden">
        {/* Left & Right Smooth Dark Blue Masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-44 bg-gradient-to-r from-[#030A1C] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-44 bg-gradient-to-l from-[#030A1C] to-transparent" />

        {/* Row 1 */}
        <div className="flex w-max gap-4 animate-marquee-left">
          {[...ROW_ONE, ...ROW_ONE].map((tile, idx) => (
            <MarqueeTile key={`r1-${idx}-${tile.short}`} tile={tile} />
          ))}
        </div>

        {/* Row 2 */}
        <div className="flex w-max gap-4 animate-marquee-right">
          {[...ROW_TWO, ...ROW_TWO].map((tile, idx) => (
            <MarqueeTile key={`r2-${idx}-${tile.short}`} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  );
}
