"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Share2, Check, Maximize2, X } from "lucide-react";

export interface GalleryImageItem {
  id: string;
  url: string;
  altText: string;
}

export function ProductDetailGallery({
  images,
  productName,
  isSample,
}: {
  images: GalleryImageItem[];
  productName: string;
  isSample?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  const safeImages =
    images.length > 0
      ? images
      : [{ id: "fallback", url: "/images/product-black-pepper.jpg", altText: productName }];

  const active = safeImages[activeIndex] ?? safeImages[0];

  function prev() {
    setActiveIndex((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  }

  function next() {
    setActiveIndex((i) => (i === safeImages.length - 1 ? 0 : i + 1));
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <div className="space-y-3">
      {/* Crisp Studio Showcase Image Frame — zero shadows */}
      <div className="group relative aspect-square w-full overflow-hidden rounded-2xl bg-[#F7F8FA] border border-slate-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={active.url}
          alt={active.altText}
          width={800}
          height={800}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {isSample && (
          <span className="absolute top-3 left-3 rounded-full bg-gradient-to-r from-[#FF6A00] to-[#F59E0B] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Sample Listing
          </span>
        )}

        {/* Top-Right Compact Circular Controls */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={copyLink}
            aria-label="Copy product link"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#111318] border border-slate-200 hover:border-[#0D99FF] hover:text-[#0D99FF] transition-colors"
          >
            {copied ? (
              <Check strokeWidth={2} className="h-3.5 w-3.5 text-[#0D99FF]" />
            ) : (
              <Share2 strokeWidth={1.75} className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label="Inspect full-size product image"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#111318] border border-slate-200 hover:border-[#0D99FF] hover:text-[#0D99FF] transition-colors"
          >
            <Maximize2 strokeWidth={1.75} className="h-3.5 w-3.5" />
          </button>
        </div>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#111318] border border-slate-200 hover:bg-white transition-colors"
            >
              <ChevronLeft strokeWidth={2} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#111318] border border-slate-200 hover:bg-white transition-colors"
            >
              <ChevronRight strokeWidth={2} className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {safeImages.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-colors ${
                i === activeIndex
                  ? "border-[#0D99FF]"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.altText} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {zoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full size view of ${productName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            aria-label="Close image preview"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={active.url}
            alt={active.altText}
            className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
