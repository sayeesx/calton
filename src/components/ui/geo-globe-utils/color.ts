"use client";

import * as React from "react";
import type { RGB } from "./math";

export type PaletteMap<T extends readonly string[]> = Record<T[number], RGB>;

const FALLBACK_RGB: RGB = [13, 153, 255];

let probeCtx: CanvasRenderingContext2D | null = null;

function parseCssColor(value: string, fallback: RGB = FALLBACK_RGB): RGB {
  const raw = value.trim();
  if (!raw) return fallback;

  // Fast path: #rgb or #rrggbb
  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    }
    if (hex.length >= 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
  }

  // Fast path: rgb(...) / rgba(...)
  const rgbMatch = raw.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (rgbMatch) {
    return [
      Math.round(Number(rgbMatch[1])),
      Math.round(Number(rgbMatch[2])),
      Math.round(Number(rgbMatch[3])),
    ];
  }

  // Fallback via 1x1 canvas pixel probe for oklch/hsl/named colors
  if (typeof document !== "undefined") {
    if (!probeCtx) {
      const c = document.createElement("canvas");
      c.width = 1;
      c.height = 1;
      probeCtx = c.getContext("2d", { willReadFrequently: true });
    }
    if (probeCtx) {
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = raw;
      probeCtx.fillRect(0, 0, 1, 1);
      const data = probeCtx.getImageData(0, 0, 1, 1).data;
      return [data[0], data[1], data[2]];
    }
  }

  return fallback;
}

export function usePalette<T extends readonly string[]>(
  rootRef: React.RefObject<HTMLElement | null>,
  tokens: T,
  onChange?: () => void,
): React.RefObject<PaletteMap<T> | null> {
  const paletteRef = React.useRef<PaletteMap<T> | null>(null);
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof window === "undefined") return;

    const read = () => {
      const styles = getComputedStyle(el);
      const map = {} as Record<string, RGB>;
      for (const token of tokens) {
        const val = styles.getPropertyValue(token);
        map[token] = parseCssColor(val);
      }
      paletteRef.current = map as PaletteMap<T>;
      onChangeRef.current?.();
    };

    read();

    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    if (el !== document.documentElement) {
      observer.observe(el, {
        attributes: true,
        attributeFilter: ["class", "style"],
      });
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", read);

    return () => {
      observer.disconnect();
      mq.removeEventListener("change", read);
    };
  }, [rootRef, tokens]);

  return paletteRef;
}
