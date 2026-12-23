"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

// Real lat/lon coordinates for Wezten launch trade hubs
const HUBS = [
  { name: "India (Kochi)", lat: 10.0, lon: 76.2 },
  { name: "UAE (Dubai)", lat: 25.2, lon: 55.3 },
  { name: "Saudi Arabia (Riyadh)", lat: 24.7, lon: 46.7 },
  { name: "Germany (Hamburg)", lat: 53.5, lon: 10.0 },
  { name: "Netherlands (Rotterdam)", lat: 51.9, lon: 4.5 },
];

function latLonToVec3(lat: number, lon: number) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return {
    x: -Math.sin(phi) * Math.cos(theta),
    y: Math.cos(phi),
    z: Math.sin(phi) * Math.sin(theta),
  };
}

export function BlueGlobeSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Pre-generate Fibonacci sphere dots
    const NUM_POINTS = 1150;
    const points: Array<{ x: number; y: number; z: number; bright: boolean }> = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NUM_POINTS; i++) {
      const y = 1 - (i / (NUM_POINTS - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;
      // Pseudo-land clustering pattern for visual richness
      const wave = Math.sin(x * 3.4 + z * 2.1) * Math.cos(y * 3.2 - x * 1.7);
      points.push({ x, y, z, bright: wave > 0.08 });
    }

    const hubVecs = HUBS.map((h) => ({ ...h, v: latLonToVec3(h.lat, h.lon) }));

    let rotY = -1.9; // Start facing India / GCC / Europe corridor
    let rafId = 0;
    let isVisible = true;
    let pulse = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(280, Math.floor(rect.width * dpr));
      canvas.height = Math.max(280, Math.floor(rect.height * dpr));
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function project(v: { x: number; y: number; z: number }, r: number, cx: number, cy: number) {
      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);
      const x1 = v.x * cosR - v.z * sinR;
      const z1 = v.x * sinR + v.z * cosR;
      // Gentle axial tilt
      const tilt = 0.28;
      const y2 = v.y * Math.cos(tilt) - z1 * Math.sin(tilt);
      const z2 = v.y * Math.sin(tilt) + z1 * Math.cos(tilt);
      return { sx: cx + x1 * r, sy: cy - y2 * r, z: z2 };
    }

    function drawFrame() {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const cx = w * 0.5;
      const cy = h * 0.52;
      const r = Math.min(w, h) * 0.42;

      ctx.clearRect(0, 0, w, h);

      // Outer atmospheric blue halo
      const halo = ctx.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.24);
      halo.addColorStop(0, "rgba(37, 99, 235, 0.28)");
      halo.addColorStop(0.65, "rgba(56, 189, 248, 0.14)");
      halo.addColorStop(1, "rgba(2, 10, 24, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Core dark ocean sphere
      const sphereGrad = ctx.createRadialGradient(
        cx - r * 0.3,
        cy - r * 0.3,
        r * 0.1,
        cx,
        cy,
        r
      );
      sphereGrad.addColorStop(0, "#0F3878");
      sphereGrad.addColorStop(0.55, "#071E45");
      sphereGrad.addColorStop(1, "#020A18");
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Render dotted surface points in vibrant sky/royal blue
      for (const p of points) {
        const proj = project(p, r, cx, cy);
        if (proj.z < -0.15) continue;
        const depthAlpha = Math.max(0.12, (proj.z + 0.15) / 1.15);
        ctx.fillStyle = p.bright
          ? `rgba(56, 189, 248, ${(depthAlpha * 0.92).toFixed(2)})`
          : `rgba(37, 99, 235, ${(depthAlpha * 0.4).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, p.bright ? 1.55 : 1.0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw glowing trade arcs from India (hubVecs[0]) to UAE, SA, DE, NL
      const origin = project(hubVecs[0].v, r, cx, cy);
      for (let i = 1; i < hubVecs.length; i++) {
        const dest = project(hubVecs[i].v, r, cx, cy);
        if (origin.z > -0.25 || dest.z > -0.25) {
          const midX = (origin.sx + dest.sx) / 2;
          const midY = (origin.sy + dest.sy) / 2 - r * 0.28;

          const grad = ctx.createLinearGradient(origin.sx, origin.sy, dest.sx, dest.sy);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          grad.addColorStop(0.5, "rgba(125, 211, 252, 0.95)");
          grad.addColorStop(1, "rgba(56, 189, 248, 0.45)");

          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(origin.sx, origin.sy);
          ctx.quadraticCurveTo(midX, midY, dest.sx, dest.sy);
          ctx.stroke();

          // Traveling trade pulse dot along curve
          const t = (pulse + i * 0.23) % 1;
          const inv = 1 - t;
          const px = inv * inv * origin.sx + 2 * inv * t * midX + t * t * dest.sx;
          const py = inv * inv * origin.sy + 2 * inv * t * midY + t * t * dest.sy;
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Hub city beacons
      for (const hub of hubVecs) {
        const pt = project(hub.v, r, cx, cy);
        if (pt.z < 0) continue;
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 7.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function loop() {
      if (isVisible) {
        if (!prefersReduced) {
          rotY += 0.0032;
          pulse += 0.0055;
        }
        drawFrame();
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(loop);
      }
    }

    drawFrame();
    if (!prefersReduced) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden bg-gradient-to-b from-[#04142E] via-[#030D21] to-black text-white py-20 sm:py-28"
    >
      <div className="container-page relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left/Center: Interactive 3D Blue Globe */}
        <div className="lg:col-span-7 relative flex flex-col items-center">
          <div className="relative w-full max-w-[540px] aspect-square">
            <canvas
              ref={canvasRef}
              aria-label="Interactive rotating blue globe displaying Wezten agricultural trade corridors from India to UAE, Saudi Arabia, Germany, and the Netherlands"
              className="h-full w-full"
            />
          </div>

          {/* Floating Glass Telemetry Badge (exact Shopify Screenshot 5 card) */}
          <div className="-mt-10 relative z-10 rounded-xl border border-sky-400/25 bg-[#04142E]/85 px-4 py-3 backdrop-blur-md shadow-xl max-w-md">
            <p className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              INDIA → UAE · SAUDI ARABIA · GERMANY · NETHERLANDS
            </p>
            <p className="mt-1 text-xs text-blue-100/80">
              Database-enforced PostgreSQL Row-Level Security protects every private RFQ &amp; quote.
            </p>
          </div>
        </div>

        {/* Right Column: Monumental Typography (mirrors Shopify Screenshot 5) */}
        <div className="lg:col-span-5 space-y-5">
          <Reveal>
            <h2 className="text-[40px] sm:text-[56px] lg:text-[64px] font-normal leading-[1.04] tracking-[-0.025em] text-white">
              Rock steady.
              <br />
              Blazing fast.
            </h2>
          </Reveal>
          <Reveal delayMs={100}>
            <p className="text-base sm:text-lg text-blue-100/75 leading-relaxed max-w-md">
              Server-rendered SEO catalogues, atomic quotation transactions, and zero physical
              inventory overhead—engineered for international agricultural trade.
            </p>
          </Reveal>
          <Reveal delayMs={160}>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/suppliers"
                className="inline-flex h-11 items-center justify-center rounded-full bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
              >
                Explore Verified Suppliers
              </Link>
              <Link
                href="/guides"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Read Export Guides
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
