import Link from "next/link";
import { IN, AE, SA, DE, NL, EU, US, GB, SG, VN, ID, BR } from "country-flag-icons/react/3x2";
import {
  Database,
  ShieldCheck,
  FileCheck2,
  Award,
  Ship,
  Plane,
  TrainFront,
  Truck,
  Scale,
  Boxes,
  Lock,
  FileSpreadsheet,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const CORRIDOR_FLAGS = [
  { Flag: IN, name: "India Origin", sub: "Supply Hub" },
  { Flag: AE, name: "UAE", sub: "Jebel Ali" },
  { Flag: SA, name: "Saudi Arabia", sub: "SFDA / Jeddah" },
  { Flag: DE, name: "Germany", sub: "Hamburg Port" },
  { Flag: NL, name: "Netherlands", sub: "Rotterdam" },
  { Flag: EU, name: "Eurostat", sub: "EU Comext" },
  { Flag: US, name: "USDA FAS", sub: "PSD / GATS" },
  { Flag: GB, name: "United Kingdom", sub: "Agri Corridor" },
  { Flag: SG, name: "Singapore", sub: "APAC Transit" },
  { Flag: VN, name: "Vietnam", sub: "Pepper Index" },
  { Flag: ID, name: "Indonesia", sub: "Copra & Oil" },
  { Flag: BR, name: "Brazil", sub: "Global Supply" },
];

const STANDARD_ITEMS = [
  { Icon: Database, name: "UN Comtrade", sub: "HS-6 Trade Flows" },
  { Icon: ShieldCheck, name: "FSSAI", sub: "Food Safety" },
  { Icon: Award, name: "Spices Board", sub: "CRES Export" },
  { Icon: FileCheck2, name: "ISO 22000", sub: "Quality Mgmt" },
  { Icon: Scale, name: "HACCP", sub: "Hazard Control" },
  { Icon: Boxes, name: "AFI Grades", sub: "W180 – W450" },
  { Icon: Ship, name: "CIF / FOB", sub: "Ocean Freight" },
  { Icon: Plane, name: "Air Cargo", sub: "Express Lots" },
  { Icon: TrainFront, name: "Rail Freight", sub: "Inland ICD" },
  { Icon: Truck, name: "Road Transit", sub: "Port Drayage" },
  { Icon: Lock, name: "Postgres RLS", sub: "Tenant Isolation" },
  { Icon: FileSpreadsheet, name: "Structured RFQ", sub: "Atomic Quotes" },
];

export function TradeEcosystemMarquee() {
  return (
    <section className="relative overflow-hidden bg-[#100C21] text-white py-20 sm:py-28 border-t border-white/[0.08]">
      <div className="container-page relative z-10">
        <Reveal>
          <div className="max-w-xl">
            <h2 className="text-[36px] sm:text-[52px] lg:text-[60px] font-normal leading-[1.06] tracking-[-0.03em] text-white">
              Built for every standard &amp; data source
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#A8A3C2] leading-relaxed">
              Wezten connects{" "}
              <Link href="/trade-intelligence" className="text-[#7BA4FF] underline underline-offset-4 hover:text-white">
                official international trade registries
              </Link>
              , real market corridors, HS-6 classifications, and export compliance standards.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="marquee-track relative mt-14 space-y-3.5 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-44 bg-gradient-to-r from-[#100C21] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-44 bg-gradient-to-l from-[#100C21] to-transparent" />

        {/* Row 1: Real Official Country & Region SVG Flags */}
        <div className="flex w-max gap-3.5 animate-marquee-left">
          {[...CORRIDOR_FLAGS, ...CORRIDOR_FLAGS].map(({ Flag, name, sub }, idx) => (
            <div
              key={`flag-${idx}-${name}`}
              className="flex items-center gap-3.5 shrink-0 rounded-[6px] bg-[#1A162D] px-4 py-3.5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors select-none min-w-[195px]"
            >
              <Flag
                title={name}
                className="h-7 w-10 rounded-[2px] object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{name}</p>
                <p className="text-[11px] text-[#A8A3C2] truncate">{sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Row 2: Crisp White Lucide Icons for Trade Standards & Data Sources */}
        <div className="flex w-max gap-3.5 animate-marquee-right">
          {[...STANDARD_ITEMS, ...STANDARD_ITEMS].map(({ Icon, name, sub }, idx) => (
            <div
              key={`std-${idx}-${name}`}
              className="flex items-center gap-3.5 shrink-0 rounded-[6px] bg-[#1A162D] px-4 py-3.5 border border-white/[0.14] hover:border-[#5B82E6] transition-colors select-none min-w-[195px]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-white/[0.08] text-white shrink-0">
                <Icon strokeWidth={1.75} className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">{name}</p>
                <p className="text-[11px] text-[#A8A3C2] truncate">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
