"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, Award, FileCheck2, ArrowUpRight, Layers, Calculator } from "lucide-react";

const INCOTERM_OPTIONS = [
  { id: "FOB India", sub: "Origin port" },
  { id: "CIF Destination", sub: "Insured freight" },
  { id: "CFR Port", sub: "Cost & freight" },
] as const;

export interface ProductDetailTabsProps {
  name: string;
  categoryName: string;
  categorySlug: string;
  subcategoryName: string | null;
  hsCode: string | null;
  grade: string | null;
  originDisplay: string;
  priceDisplay: string;
  indicativePriceNumber?: number | null;
  currency?: string;
  unit: string;
  moq: string;
  packagingInfo: string | null;
  shelfLife: string | null;
  productionCapacity: string | null;
  portOfLoading: string | null;
  harvestSeason: string | null;
  inStock: boolean;
  availableStockDisplay: string;
  targetCountries: string[];
  qualitySpecs: Array<[string, string]>;
  certifications: Array<{ id: string; name: string; issuingBody: string | null }>;
  rfqHref: string;
}

export function ProductDetailTabs(props: ProductDetailTabsProps) {
  const [tab, setTab] = useState<"wholesale" | "specs">("wholesale");
  const [selectedIncoterm, setSelectedIncoterm] =
    useState<(typeof INCOTERM_OPTIONS)[number]["id"]>("FOB India");
  const baseMoq = Math.max(1, Number(props.moq) || 1);
  const [calcQty, setCalcQty] = useState<string>(String(baseMoq));
  const [targetRate, setTargetRate] = useState<string>(
    props.indicativePriceNumber ? String(props.indicativePriceNumber) : ""
  );

  const qtyNum = Math.max(baseMoq, Number(calcQty) || baseMoq);
  const rateNum = Number(targetRate) || 0;
  const estTotal = rateNum > 0 ? qtyNum * rateNum : null;
  const estFcl =
    props.unit.toUpperCase() === "MT" ? (qtyNum / 20).toFixed(2) : null;

  const keyAttributes = [
    { label: "Place of Origin", value: props.originDisplay },
    { label: "HS Code", value: props.hsCode || "On Request" },
    { label: "Product Grade", value: props.grade || "Export Grade" },
    { label: "Category", value: props.subcategoryName || props.categoryName },
    { label: "Shelf Life", value: props.shelfLife || "Standard Export" },
    { label: "Production Capacity", value: props.productionCapacity || "On Request" },
    { label: "Port of Loading", value: props.portOfLoading || "Major Indian Ports" },
    { label: "Harvest Season", value: props.harvestSeason || "Year-round Supply" },
    { label: "Availability", value: props.inStock ? props.availableStockDisplay : "Made to Order" },
  ];

  return (
    <div className="rounded-[6px] bg-[#1A162D] border border-white/[0.12] overflow-hidden">
      {/* Clean Institutional 2-Tab Header */}
      <div className="grid grid-cols-2 border-b border-white/[0.1]">
        <button
          type="button"
          onClick={() => setTab("wholesale")}
          className={`relative py-3 text-sm font-medium transition-colors ${
            tab === "wholesale"
              ? "bg-[#1A162D] text-white"
              : "bg-[#151129] text-neutral-400 hover:text-white"
          }`}
        >
          {tab === "wholesale" && (
            <span className="absolute inset-x-0 top-0 h-[2px] bg-[#2B59C3]" />
          )}
          Wholesale
        </button>
        <button
          type="button"
          onClick={() => setTab("specs")}
          className={`relative py-3 text-sm font-medium transition-colors border-l border-white/[0.1] ${
            tab === "specs"
              ? "bg-[#1A162D] text-white"
              : "bg-[#151129] text-neutral-400 hover:text-white"
          }`}
        >
          {tab === "specs" && (
            <span className="absolute inset-x-0 top-0 h-[2px] bg-[#2B59C3]" />
          )}
          Export Specifications
        </button>
      </div>

      {tab === "wholesale" ? (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Product Title & Structured Taxonomy */}
          <div>
            <h1 className="text-xl sm:text-[23px] font-medium leading-snug tracking-[-0.02em] text-white">
              {props.name}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
              <Link
                href={`/categories/${props.categorySlug}`}
                className="rounded-[4px] bg-[#2B59C3]/18 border border-[#2B59C3]/35 px-2 py-0.5 font-medium text-[#7BA4FF] hover:bg-[#2B59C3]/28"
              >
                {props.categoryName}
              </Link>
              {props.hsCode && (
                <span className="font-num rounded-[4px] bg-white/[0.06] border border-white/[0.12] px-2 py-0.5 text-neutral-200">
                  HS {props.hsCode}
                </span>
              )}
              {props.grade && (
                <span className="rounded-[4px] bg-white/[0.06] border border-white/[0.12] px-2 py-0.5 text-neutral-200">
                  {props.grade}
                </span>
              )}
              <span>{props.originDisplay}</span>
            </div>
          </div>

          {/* Clean Institutional Pricing Block — Zero Flashy AI Gradients */}
          <div className="rounded-[6px] bg-[#151129] border border-white/[0.1] p-4 space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#7BA4FF]">
              Indicative Export Benchmark · {selectedIncoterm}
            </p>
            <div className="flex items-baseline gap-2 pt-0.5">
              <span className="font-num text-2xl sm:text-[30px] font-semibold tracking-[-0.02em] text-white">
                {props.priceDisplay}
              </span>
              {props.priceDisplay !== "Upon RFQ" && (
                <span className="text-sm text-neutral-400">/ {props.unit}</span>
              )}
            </div>
            <p className="text-xs text-neutral-400">
              Minimum order quantity:{" "}
              <span className="font-num font-medium text-white">
                {props.moq} {props.unit}
              </span>
            </p>
          </div>

          {/* Packaging & Sample Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-white/[0.1] bg-[#151129] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Package strokeWidth={1.75} className="h-4 w-4 text-neutral-400 shrink-0" />
              <p className="text-xs sm:text-[13px] text-neutral-200 truncate">
                <span className="text-neutral-500">Export Pack: </span>
                <span className="font-medium text-white">
                  {props.packagingInfo || "Standard export multi-wall packaging"}
                </span>
              </p>
            </div>
            <Link
              href={props.rfqHref}
              className="shrink-0 rounded-[4px] border border-white/60 bg-[#1B2A38] px-3 py-1 text-xs font-medium text-white hover:bg-white hover:text-[#100C21] transition-colors"
            >
              Request sample / RFQ
            </Link>
          </div>

          {/* Trade Terms (Incoterms) Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300">
                <Layers strokeWidth={1.75} className="h-3.5 w-3.5 text-neutral-400" />
                Trade Terms (Incoterms)
              </span>
              <span className="text-xs font-medium text-[#7BA4FF]">{selectedIncoterm}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {INCOTERM_OPTIONS.map((opt) => {
                const active = selectedIncoterm === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedIncoterm(opt.id)}
                    className={`rounded-[4px] px-3 py-2 text-left border transition-colors ${
                      active
                        ? "border-[#2B59C3] bg-[#2B59C3]/18 text-white"
                        : "border-white/[0.12] bg-[#151129] text-neutral-300 hover:border-white/30"
                    }`}
                  >
                    <span className="block text-xs font-medium text-white truncate">
                      {opt.id}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-neutral-400 truncate">
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Bulk Order & Container Load Estimator */}
          <div className="rounded-[6px] border border-white/[0.12] bg-[#151129] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                <Calculator strokeWidth={1.75} className="h-3.5 w-3.5 text-[#7BA4FF]" />
                RFQ Order &amp; Load Estimator
              </span>
              {estFcl && (
                <span className="font-num text-[11px] text-[#5EEAD4]">
                  ≈ {estFcl} × 20ft FCL
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="calc-qty"
                  className="block text-[11px] text-[#A8A3C2] mb-1"
                >
                  Order Quantity ({props.unit}, min {baseMoq})
                </label>
                <input
                  id="calc-qty"
                  type="number"
                  min={baseMoq}
                  value={calcQty}
                  onChange={(e) => setCalcQty(e.target.value)}
                  className="h-9 w-full rounded-[4px] border border-white/[0.14] bg-[#100C21] px-3 font-num text-sm text-white focus:border-[#2B59C3] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="calc-rate"
                  className="block text-[11px] text-[#A8A3C2] mb-1"
                >
                  Target Budget ({props.currency || "USD"} / {props.unit})
                </label>
                <input
                  id="calc-rate"
                  type="number"
                  min={0}
                  step="any"
                  placeholder="Enter target unit rate"
                  value={targetRate}
                  onChange={(e) => setTargetRate(e.target.value)}
                  className="h-9 w-full rounded-[4px] border border-white/[0.14] bg-[#100C21] px-3 font-num text-sm text-white placeholder:text-[#767091] focus:border-[#2B59C3] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08] text-xs">
              <span className="text-[#A8A3C2]">
                {selectedIncoterm} estimate ({qtyNum} {props.unit}):
              </span>
              <span className="font-num font-semibold text-white">
                {estTotal !== null
                  ? new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: props.currency || "USD",
                      maximumFractionDigits: 0,
                    }).format(estTotal)
                  : "Enter target rate or request live RFQ"}
              </span>
            </div>
          </div>

          {/* Key Attributes Structured Table-Grid */}
          <div className="space-y-2.5 pt-1">
            <h2 className="text-sm font-medium text-white">Key attributes</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-px overflow-hidden rounded-[6px] border border-white/[0.1] bg-white/[0.1]">
              {keyAttributes.map((attr) => (
                <div key={attr.label} className="bg-[#151129] p-3 min-w-0">
                  <p className="text-[11px] text-neutral-400">{attr.label}</p>
                  <p className="mt-0.5 font-num text-xs sm:text-[13px] font-medium text-neutral-100 break-words">
                    {attr.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="text-base font-medium text-white">
              Quality &amp; Laboratory Specifications
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
              Submitted by exporter for commercial inspection and phytosanitary clearance.
            </p>
          </div>

          {props.qualitySpecs.length > 0 ? (
            <div className="overflow-hidden rounded-[6px] border border-white/[0.1]">
              <table className="w-full text-sm">
                <tbody>
                  {props.qualitySpecs.map(([k, v]) => (
                    <tr key={k} className="border-b border-white/[0.08] last:border-0">
                      <th className="w-2/5 bg-[#151129] px-4 py-2.5 text-left text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                        {k}
                      </th>
                      <td className="px-4 py-2.5 font-num text-xs sm:text-sm font-medium text-neutral-100">
                        {v}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-[6px] bg-[#151129] border border-white/[0.1] p-4 text-xs text-neutral-400">
              Detailed COA and moisture/grade specifications are provided by the exporter during
              quotation review.
            </p>
          )}

          <div className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-neutral-400">
              <Award strokeWidth={1.75} className="h-4 w-4 text-white" />
              Certifications &amp; Compliance
            </h3>
            {props.certifications.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {props.certifications.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-1.5 rounded-[4px] bg-emerald-500/12 border border-emerald-500/25 px-3 py-1 text-xs font-medium text-emerald-300"
                  >
                    <FileCheck2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                    {c.name}
                    {c.issuingBody ? ` · ${c.issuingBody}` : ""}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">
                Export certificates (Phytosanitary, COA, Certificate of Origin) supplied per shipment.
              </p>
            )}
          </div>

          <div className="border-t border-white/[0.1] pt-4">
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7BA4FF] hover:underline"
            >
              Review export documentation &amp; MRL compliance guides
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
