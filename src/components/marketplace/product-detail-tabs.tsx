"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, Award, FileCheck2, ArrowUpRight, Tag, Layers, Sparkles } from "lucide-react";

const INCOTERM_OPTIONS = [
  { id: "FOB India", sub: "Origin port", badge: "Popular" },
  { id: "CIF Destination", sub: "Insured freight", badge: "Turnkey" },
  { id: "CFR Port", sub: "Cost & freight", badge: "Bulk FCL" },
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
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      {/* Alibaba-style 2-Tab Header with Vibrant Gradient Active Top Rail */}
      <div className="grid grid-cols-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab("wholesale")}
          className={`relative py-3 text-sm font-semibold transition-colors ${
            tab === "wholesale"
              ? "bg-white text-[#111318]"
              : "bg-[#F5F7FA] text-neutral-500 hover:text-[#111318]"
          }`}
        >
          {tab === "wholesale" && (
            <span className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0D99FF] via-[#2563EB] to-[#6366F1]" />
          )}
          Wholesale
        </button>
        <button
          type="button"
          onClick={() => setTab("specs")}
          className={`relative py-3 text-sm font-semibold transition-colors border-l border-slate-200 ${
            tab === "specs"
              ? "bg-white text-[#111318]"
              : "bg-[#F5F7FA] text-neutral-500 hover:text-[#111318]"
          }`}
        >
          {tab === "specs" && (
            <span className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0D99FF] via-[#2563EB] to-[#6366F1]" />
          )}
          Export Specifications
        </button>
      </div>

      {tab === "wholesale" ? (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Product Title & Colourful Category Breadcrumb Meta */}
          <div>
            <h1 className="text-xl sm:text-[22px] font-semibold leading-snug tracking-[-0.02em] text-[#111318]">
              {props.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
              <Link
                href={`/categories/${props.categorySlug}`}
                className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2 py-0.5 font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
              >
                {props.categoryName}
              </Link>
              {props.hsCode && (
                <span className="inline-flex items-center rounded-md bg-[#F5F3FF] px-2 py-0.5 font-semibold text-[#6D28D9]">
                  HS {props.hsCode}
                </span>
              )}
              {props.grade && (
                <span className="inline-flex items-center rounded-md bg-[#ECFDF5] px-2 py-0.5 font-semibold text-[#047857]">
                  {props.grade}
                </span>
              )}
              <span className="text-neutral-500">{props.originDisplay}</span>
            </div>
          </div>

          {/* Alibaba-Inspired Colourful Indicative Price Band */}
          <div className="rounded-xl bg-gradient-to-r from-[#F0F7FF] via-[#F5F8FF] to-[#F8F5FF] border border-[#DBEAFE] p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-[#FF6A00] to-[#F59E0B] px-2 py-0.5 text-[11px] font-semibold text-white">
                <Tag className="h-3 w-3" /> Direct Export Rate
              </span>
              <span className="text-[11px] font-medium text-[#1D4ED8]">
                {selectedIncoterm} · Commercial B2B Benchmark
              </span>
            </div>
            <div className="flex items-baseline gap-2 pt-0.5">
              <span className="font-num text-2xl sm:text-[30px] font-bold tracking-[-0.02em] text-[#111318]">
                {props.priceDisplay}
              </span>
              {props.priceDisplay !== "Upon RFQ" && (
                <span className="text-sm font-medium text-neutral-500">/ {props.unit}</span>
              )}
            </div>
            <p className="text-xs text-neutral-700">
              Minimum order quantity:{" "}
              <span className="font-num font-semibold text-[#111318]">
                {props.moq} {props.unit}
              </span>
            </p>
          </div>

          {/* Packaging & Sample Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Package strokeWidth={1.75} className="h-4 w-4 text-[#0D99FF] shrink-0" />
              <p className="text-xs sm:text-[13px] text-[#111318] truncate">
                <span className="text-neutral-500">Export Pack: </span>
                <span className="font-medium">
                  {props.packagingInfo || "Standard export multi-wall packaging"}
                </span>
              </p>
            </div>
            <Link
              href={props.rfqHref}
              className="shrink-0 rounded-full border border-[#111318] px-3 py-1 text-xs font-semibold text-[#111318] hover:bg-[#111318] hover:text-white transition-colors"
            >
              Get sample / RFQ
            </Link>
          </div>

          {/* Alibaba-Inspired Warm Peach/Gold Volume & Bulk Quotation Strip */}
          <Link
            href={props.rfqHref}
            className="flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#FFF4ED] via-[#FFF7ED] to-[#FEFCE8] border border-[#FED7AA] px-3.5 py-2.5 text-xs font-semibold text-[#C2410C] hover:border-[#FB923C] transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#EA580C] shrink-0" />
              Bulk FCL &amp; multi-shipment contracts — request competitive supplier quotations
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </Link>

          {/* Visual Incoterms / Trade Option Cards */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111318]">
                <Layers className="h-3.5 w-3.5 text-[#0D99FF]" />
                Trade Terms (Incoterms)
              </span>
              <span className="text-xs font-medium text-[#0D99FF]">{selectedIncoterm}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {INCOTERM_OPTIONS.map((opt) => {
                const active = selectedIncoterm === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedIncoterm(opt.id)}
                    className={`rounded-xl px-3 py-2 text-left border transition-colors ${
                      active
                        ? "border-[#0D99FF] bg-gradient-to-br from-[#EFF6FF] to-white"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#111318] truncate">
                        {opt.id}
                      </span>
                    </div>
                    <span className="mt-0.5 block text-[11px] text-neutral-500 truncate">
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key Attributes Table-Grid (Alibaba B2B Style) */}
          <div className="space-y-2.5 pt-1">
            <h2 className="text-sm font-semibold text-[#111318]">Key attributes</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200">
              {keyAttributes.map((attr) => (
                <div key={attr.label} className="bg-[#F8FAFC] p-3 min-w-0">
                  <p className="text-[11px] font-medium text-neutral-500">{attr.label}</p>
                  <p className="mt-0.5 text-xs sm:text-[13px] font-semibold text-[#111318] break-words">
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
            <h2 className="text-base font-semibold text-[#111318]">
              Quality &amp; Laboratory Specifications
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Submitted by exporter for commercial inspection and phytosanitary clearance.
            </p>
          </div>

          {props.qualitySpecs.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <tbody>
                  {props.qualitySpecs.map(([k, v]) => (
                    <tr key={k} className="border-b border-slate-100 last:border-0">
                      <th className="w-2/5 bg-[#F7F8FA] px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-neutral-600">
                        {k}
                      </th>
                      <td className="px-4 py-2.5 text-xs sm:text-sm font-medium text-[#111318]">
                        {v}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="rounded-xl bg-[#F7F8FA] p-4 text-xs text-neutral-600">
              Detailed COA and moisture/grade specifications are provided by the exporter during
              quotation review.
            </p>
          )}

          {/* Certifications */}
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              <Award strokeWidth={1.75} className="h-4 w-4 text-[#0D99FF]" />
              Certifications &amp; Compliance
            </h3>
            {props.certifications.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {props.certifications.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EFF6FF] to-[#ECFDF5] border border-[#BFDBFE] px-3 py-1 text-xs font-semibold text-[#0F172A]"
                  >
                    <FileCheck2 strokeWidth={1.75} className="h-3.5 w-3.5 text-[#059669]" />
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

          <div className="border-t border-slate-100 pt-4">
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D99FF] hover:underline"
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
