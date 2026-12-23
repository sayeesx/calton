"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, Award, FileCheck2, ArrowUpRight } from "lucide-react";

const INCOTERMS = ["FOB India", "CIF Destination", "CFR Port"] as const;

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
  const [selectedIncoterm, setSelectedIncoterm] = useState<(typeof INCOTERMS)[number]>("FOB India");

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
    <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      {/* Alibaba-inspired 2-Tab Header in Figma Blue */}
      <div className="grid grid-cols-2 border-b border-slate-200/80">
        <button
          type="button"
          onClick={() => setTab("wholesale")}
          className={`relative py-3.5 text-sm font-semibold transition-colors ${
            tab === "wholesale"
              ? "bg-white text-[#111318]"
              : "bg-[#F7F8FA] text-neutral-500 hover:text-[#111318]"
          }`}
        >
          {tab === "wholesale" && (
            <span className="absolute inset-x-0 top-0 h-[3px] bg-[#0D99FF]" />
          )}
          Wholesale
        </button>
        <button
          type="button"
          onClick={() => setTab("specs")}
          className={`relative py-3.5 text-sm font-semibold transition-colors border-l border-slate-200/80 ${
            tab === "specs"
              ? "bg-white text-[#111318]"
              : "bg-[#F7F8FA] text-neutral-500 hover:text-[#111318]"
          }`}
        >
          {tab === "specs" && (
            <span className="absolute inset-x-0 top-0 h-[3px] bg-[#0D99FF]" />
          )}
          Export Specifications
        </button>
      </div>

      {tab === "wholesale" ? (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Product Title & Meta Line */}
          <div>
            <h1 className="text-xl sm:text-[23px] font-semibold leading-snug tracking-[-0.02em] text-[#111318]">
              {props.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-neutral-500">
              <Link
                href={`/categories/${props.categorySlug}`}
                className="font-medium text-[#0D99FF] hover:underline"
              >
                {props.categoryName}
              </Link>
              {props.hsCode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>HS {props.hsCode}</span>
                </>
              )}
              {props.grade && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Grade {props.grade}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{props.originDisplay}</span>
            </div>
          </div>

          {/* Indicative Wholesale Pricing Block */}
          <div className="border-t border-slate-100 pt-4 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-[#EBF7FF] px-2.5 py-1 text-[11px] font-semibold text-[#0062B8]">
              Indicative Export Benchmark · {selectedIncoterm}
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-2xl sm:text-[30px] font-bold tracking-[-0.02em] text-[#111318]">
                {props.priceDisplay}
              </span>
              {props.priceDisplay !== "Upon RFQ" && (
                <span className="text-sm font-medium text-neutral-500">/ {props.unit}</span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-neutral-600">
              Minimum order quantity:{" "}
              <span className="font-semibold text-[#111318]">
                {props.moq} {props.unit}
              </span>
            </p>
          </div>

          {/* Packaging & Sample Inquiry Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <Package strokeWidth={1.75} className="h-4 w-4 text-neutral-500 shrink-0" />
              <p className="text-xs sm:text-sm text-[#111318] truncate">
                <span className="text-neutral-500">Packaging: </span>
                <span className="font-medium">
                  {props.packagingInfo || "Standard export multi-wall packaging"}
                </span>
              </p>
            </div>
            <Link
              href={props.rfqHref}
              className="shrink-0 rounded-full border border-[#111318] px-3.5 py-1 text-xs font-semibold text-[#111318] hover:bg-[#111318] hover:text-white transition-colors"
            >
              Request sample / RFQ
            </Link>
          </div>

          {/* Preferred Trade Terms Selector (Incoterms) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Preferred Incoterms
              </span>
              <span className="text-xs text-neutral-500">Selected: {selectedIncoterm}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {INCOTERMS.map((term) => {
                const active = selectedIncoterm === term;
                return (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSelectedIncoterm(term)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition-all ${
                      active
                        ? "border-[#0D99FF] bg-[#EBF7FF] text-[#0062B8]"
                        : "border-slate-200 bg-white text-neutral-700 hover:border-slate-300"
                    }`}
                  >
                    {term}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key Attributes Grid (Alibaba B2B Style) */}
          <div className="space-y-3 pt-1">
            <h2 className="text-sm font-semibold text-[#111318]">Key attributes</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4 rounded-xl bg-[#F7F8FA] p-4 border border-slate-100">
              {keyAttributes.map((attr) => (
                <div key={attr.label} className="min-w-0">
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
              Submitted by exporter for B2B inspection and phytosanitary clearance.
            </p>
          </div>

          {props.qualitySpecs.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <tbody>
                  {props.qualitySpecs.map(([k, v]) => (
                    <tr key={k} className="border-b border-slate-100 last:border-0">
                      <th className="w-2/5 bg-[#F7F8FA] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-600">
                        {k}
                      </th>
                      <td className="px-4 py-3 text-xs sm:text-sm font-medium text-[#111318]">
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF7FF] px-3 py-1 text-xs font-semibold text-[#0062B8]"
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
