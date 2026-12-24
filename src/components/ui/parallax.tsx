"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface ParallaxProps {
  children: React.ReactNode;
  /** Vertical parallax factor. Positive moves slower than scroll (background depth); negative moves slightly faster (foreground float). */
  speed?: number;
  /** Clamp maximum pixel translation to prevent overlapping adjacent sections. */
  maxOffset?: number;
  className?: string;
}

/**
 * Hardware-accelerated scroll parallax using passive scroll + rAF + translate3d.
 * Automatically disables when the user prefers reduced motion.
 */
export function Parallax({
  children,
  speed = 0.12,
  maxOffset = 72,
  className,
}: ParallaxProps) {
  const outerRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || typeof window === "undefined") return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      inner.style.transform = "translate3d(0,0,0)";
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Skip off-screen elements to save CPU
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      // Distance of element's center from viewport center
      const elementCenter = rect.top + rect.height * 0.5;
      const deltaFromCenter = elementCenter - vh * 0.5;
      const rawOffset = -deltaFromCenter * speed;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, rawOffset));
      inner.style.transform = `translate3d(0, ${clamped.toFixed(2)}px, 0)`;
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [speed, maxOffset]);

  return (
    <div ref={outerRef} className={cn("will-change-transform", className)}>
      <div ref={innerRef} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
