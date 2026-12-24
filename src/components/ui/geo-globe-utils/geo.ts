"use client";

import * as React from "react";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { geoEquirectangular, geoPath } from "d3-geo";
import landAtlas110 from "world-atlas/land-110m.json";
import { clamp, mixRgb, rgba, smoothstep, TAU, type RGB } from "./math";
import { springStep, type Spring } from "./motion";
import type { GlobeTone } from "../geo-globe";

export const DEG = Math.PI / 180;

export type Vec3 = readonly [number, number, number];

export interface LatLon {
  readonly lat: number;
  readonly lon: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
  z: number;
}

export interface GlobeView {
  cx: number;
  cy: number;
  radius: number;
  rotation: Float64Array;
}

export interface SphereLattice {
  readonly count: number;
  readonly xyz: Float32Array;
  readonly jitter: Float32Array;
}

export interface ArcLengthTable {
  readonly count: number;
  readonly xs: Float32Array;
  readonly ys: Float32Array;
  readonly distances: Float32Array;
  length: number;
}

export interface LabelAnchor {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly priority: number;
  readonly gap?: number;
}

export interface LabelPlacement {
  readonly side: "right" | "left" | "top" | "bottom";
  readonly visible: boolean;
}

export interface GlobeMotion {
  lon: number;
  lat: number;
  zoom: number;
  lonVel: number;
  latVel: number;
  zoomSpring: Spring;
  target: { lon: number; lat: number } | null;
  targetZoom: number | null;
  dragging: boolean;
  autoRotate: number;
  idleTime: number;
  latLimit: number;
  stiffness: number;
  damping: number;
}

export const GEO_TOKENS = [
  "--foreground",
  "--card",
  "--border",
  "--lumesec",
  "--lumesec-info",
  "--lumesec-success",
  "--lumesec-warning",
  "--destructive",
  "--lumesec-shine",
  "--lumesec-glint",
] as const;

export interface GeoInk {
  readonly dark: boolean;
  readonly foreground: RGB;
  readonly card: RGB;
  readonly border: RGB;
  readonly landStrong: RGB;
  readonly coast: RGB;
  readonly accent: RGB;
  readonly info: RGB;
  readonly success: RGB;
  readonly warning: RGB;
  readonly destructive: RGB;
  readonly hot: RGB;
}

export interface DotBatch {
  add(x: number, y: number, radius: number, toneT: number, alpha: number): void;
  flush(ctx: CanvasRenderingContext2D): void;
}

export const ARROW_DIRECTIONS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/* GeoJSON & Land Bitmap Cache (100% accurate Northern & Southern hemispheres via d3-geo) ---------- */

const MASK_W = 1024;
const MASK_H = 512;

let cachedLandMask: Uint8Array | null = null;
let cachedCoastRings: Float32Array[] | null = null;

function getLandFeatures() {
  const topology = landAtlas110 as unknown as Topology<{ land: GeometryCollection }>;
  return feature(topology, topology.objects.land);
}

function getLandMask(): Uint8Array | null {
  if (cachedLandMask) return cachedLandMask;
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = MASK_W;
  canvas.height = MASK_H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, MASK_W, MASK_H);

  const geo = getLandFeatures();
  const projection = geoEquirectangular().fitExtent(
    [
      [0, 0],
      [MASK_W, MASK_H],
    ],
    { type: "Sphere" },
  );
  const path = geoPath(projection, ctx);
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  path(geo);
  ctx.fill();

  const img = ctx.getImageData(0, 0, MASK_W, MASK_H).data;
  const mask = new Uint8Array(MASK_W * MASK_H);
  for (let i = 0; i < mask.length; i++) {
    mask[i] = img[i * 4] > 100 ? 1 : 0;
  }
  cachedLandMask = mask;
  return mask;
}

function isLand(lat: number, lon: number, mask: Uint8Array): boolean {
  const u = ((wrapLongitude(lon) + 180) / 360) * MASK_W;
  const v = ((90 - clamp(lat, -90, 90)) / 180) * MASK_H;
  const ix = Math.min(MASK_W - 1, Math.max(0, Math.floor(u)));
  const iy = Math.min(MASK_H - 1, Math.max(0, Math.floor(v)));
  return mask[iy * MASK_W + ix] === 1;
}

function getCoastRings(): Float32Array[] {
  if (cachedCoastRings) return cachedCoastRings;
  const geo = getLandFeatures();
  const rings: Float32Array[] = [];

  const pushRing = (coords: number[][]) => {
    if (coords.length < 3) return;
    const arr = new Float32Array(coords.length * 3);
    for (let i = 0; i < coords.length; i++) {
      const [lon, lat] = coords[i];
      const v = latLonToVector(lat, lon);
      arr[i * 3] = v[0];
      arr[i * 3 + 1] = v[1];
      arr[i * 3 + 2] = v[2];
    }
    rings.push(arr);
  };

  for (const f of geo.features) {
    const g = f.geometry;
    if (g.type === "Polygon") {
      for (const ring of g.coordinates) pushRing(ring);
    } else if (g.type === "MultiPolygon") {
      for (const poly of g.coordinates) {
        for (const ring of poly) pushRing(ring);
      }
    }
  }
  cachedCoastRings = rings;
  return rings;
}

/* Coordinates & Projection ----------------------------------------------------------------------- */

export function isValidLatLon(p: LatLon | null | undefined): p is LatLon {
  return (
    Boolean(p) &&
    Number.isFinite(p!.lat) &&
    Number.isFinite(p!.lon) &&
    p!.lat >= -90 &&
    p!.lat <= 90
  );
}

export function wrapLongitude(lon: number): number {
  let x = ((lon + 180) % 360 + 360) % 360 - 180;
  if (x === -180 && lon > 0) x = 180;
  return x;
}

export function angleDelta(fromDeg: number, toDeg: number): number {
  return wrapLongitude(toDeg - fromDeg);
}

export function latLonToVector(lat: number, lon: number): Vec3 {
  const latR = lat * DEG;
  const lonR = lon * DEG;
  const cosLat = Math.cos(latR);
  return [cosLat * Math.sin(lonR), Math.sin(latR), cosLat * Math.cos(lonR)];
}

export function rotationFromView(
  centerLon: number,
  centerLat: number,
  out?: Float64Array,
): Float64Array {
  const m = out ?? new Float64Array(9);
  const lonR = centerLon * DEG;
  const latR = centerLat * DEG;
  const cosL = Math.cos(lonR);
  const sinL = Math.sin(lonR);
  const cosP = Math.cos(latR);
  const sinP = Math.sin(latR);

  m[0] = cosL;
  m[1] = 0;
  m[2] = -sinL;
  m[3] = -sinP * sinL;
  m[4] = cosP;
  m[5] = -sinP * cosL;
  m[6] = cosP * sinL;
  m[7] = sinP;
  m[8] = cosP * cosL;
  return m;
}

export function createScreenPoint(): ScreenPoint {
  return { x: 0, y: 0, z: 0 };
}

export function projectLatLonGlobe(
  view: GlobeView,
  lat: number,
  lon: number,
  out: ScreenPoint,
): boolean {
  const v = latLonToVector(lat, lon);
  const m = view.rotation;
  const vx = m[0] * v[0] + m[1] * v[1] + m[2] * v[2];
  const vy = m[3] * v[0] + m[4] * v[1] + m[5] * v[2];
  const vz = m[6] * v[0] + m[7] * v[1] + m[8] * v[2];
  out.x = view.cx + vx * view.radius;
  out.y = view.cy - vy * view.radius;
  out.z = vz;
  return vz > 0;
}

/** True when a lifted 3D point lies behind the unit globe sphere along the orthographic view ray. */
export function isOccluded(vx: number, vy: number, vz: number): boolean {
  return vz < 0 && vx * vx + vy * vy < 0.995;
}

/* Dotted Land Lattice & Coastlines --------------------------------------------------------------- */

export function spacingForRadius(radius: number, pitchPx: number): number {
  if (radius <= 0) return 2;
  return clamp((pitchPx / radius) * (180 / Math.PI), 0.75, 4.5);
}

const latticeCache = new Map<string, SphereLattice>();

export function sphereLattice(options: {
  spacingDeg: number;
  method?: "rows";
  landOnly?: boolean;
}): SphereLattice {
  const spacing = clamp(options.spacingDeg, 0.7, 5);
  const key = `${spacing.toFixed(3)}:${options.landOnly ? 1 : 0}`;
  const cached = latticeCache.get(key);
  if (cached) return cached;

  const mask = options.landOnly ? getLandMask() : null;
  const pts: number[] = [];
  const jits: number[] = [];

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let lat = -86; lat <= 86; lat += spacing) {
    const cosLat = Math.max(0.08, Math.cos(lat * DEG));
    const lonStep = spacing / cosLat;
    const count = Math.max(1, Math.round(360 / lonStep));
    const actualStep = 360 / count;

    for (let j = 0; j < count; j++) {
      const lon = -180 + (j + 0.5) * actualStep;
      if (mask && !isLand(lat, lon, mask)) continue;
      const v = latLonToVector(lat, lon);
      pts.push(v[0], v[1], v[2]);
      jits.push((rand() - 0.5) * 2);
    }
  }

  const lattice: SphereLattice = {
    count: pts.length / 3,
    xyz: new Float32Array(pts),
    jitter: new Float32Array(jits),
  };
  if (latticeCache.size > 16) latticeCache.clear();
  latticeCache.set(key, lattice);
  return lattice;
}

export function traceGlobeCoastlines(
  ctx: CanvasRenderingContext2D,
  view: GlobeView,
): void {
  const rings = getCoastRings();
  const m = view.rotation;
  const { cx, cy, radius } = view;

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    const n = ring.length / 3;
    let penDown = false;
    let prevX = 0;
    let prevY = 0;

    for (let i = 0; i < n; i++) {
      const x = ring[i * 3];
      const y = ring[i * 3 + 1];
      const z = ring[i * 3 + 2];
      const vz = m[6] * x + m[7] * y + m[8] * z;
      if (vz < 0.02) {
        penDown = false;
        continue;
      }
      const sx = cx + (m[0] * x + m[1] * y + m[2] * z) * radius;
      const sy = cy - (m[3] * x + m[4] * y + m[5] * z) * radius;

      if (!penDown || Math.hypot(sx - prevX, sy - prevY) > radius * 0.35) {
        ctx.moveTo(sx, sy);
        penDown = true;
      } else {
        ctx.lineTo(sx, sy);
      }
      prevX = sx;
      prevY = sy;
    }
  }
}

export function graticuleSvgPath(options: {
  size: number;
  centerLon: number;
  centerLat: number;
  step?: number;
}): string {
  const { size, centerLon, centerLat, step = 30 } = options;
  const half = size / 2;
  const view: GlobeView = {
    cx: half,
    cy: half,
    radius: half,
    rotation: rotationFromView(centerLon, centerLat),
  };
  const pt = createScreenPoint();
  const parts: string[] = [];

  for (let lat = -60; lat <= 60; lat += step) {
    let drawing = false;
    for (let lon = -180; lon <= 180; lon += 6) {
      if (projectLatLonGlobe(view, lat, lon, pt)) {
        parts.push(`${drawing ? "L" : "M"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
        drawing = true;
      } else {
        drawing = false;
      }
    }
  }
  for (let lon = -180; lon < 180; lon += step) {
    let drawing = false;
    for (let lat = -84; lat <= 84; lat += 6) {
      if (projectLatLonGlobe(view, lat, lon, pt)) {
        parts.push(`${drawing ? "L" : "M"}${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
        drawing = true;
      } else {
        drawing = false;
      }
    }
  }
  return parts.join(" ");
}

/* Arcs, Ripples & Dot Batching ------------------------------------------------------------------- */

export function centralAngle(a: LatLon, b: LatLon): number {
  const va = latLonToVector(a.lat, a.lon);
  const vb = latLonToVector(b.lat, b.lon);
  return Math.acos(clamp(va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2], -1, 1));
}

export function arcLift(angle: number, scale = 0.7): number {
  return clamp((angle / Math.PI) * scale, 0.08, 0.58);
}

export function globeArc(
  from: LatLon,
  to: LatLon,
  options: { segments?: number; lift?: number } = {},
): Float32Array {
  const segments = options.segments ?? 64;
  const lift = options.lift ?? 0.35;
  const a = latLonToVector(from.lat, from.lon);
  const b = latLonToVector(to.lat, to.lon);
  const dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1);
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  const out = new Float32Array((segments + 1) * 3);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let x: number;
    let y: number;
    let z: number;

    if (sinOmega < 1e-4) {
      x = a[0] + (b[0] - a[0]) * t;
      y = a[1] + (b[1] - a[1]) * t;
      z = a[2] + (b[2] - a[2]) * t;
      const len = Math.hypot(x, y, z) || 1;
      x /= len;
      y /= len;
      z /= len;
    } else {
      const s0 = Math.sin((1 - t) * omega) / sinOmega;
      const s1 = Math.sin(t * omega) / sinOmega;
      x = s0 * a[0] + s1 * b[0];
      y = s0 * a[1] + s1 * b[1];
      z = s0 * a[2] + s1 * b[2];
    }

    const r = 1 + Math.sin(t * Math.PI) * lift;
    out[i * 3] = x * r;
    out[i * 3 + 1] = y * r;
    out[i * 3 + 2] = z * r;
  }
  return out;
}

export function buildArcLength(
  xs: Float32Array,
  ys: Float32Array,
  count: number,
  reuse?: ArcLengthTable,
): ArcLengthTable {
  const distances =
    reuse && reuse.distances.length === count
      ? reuse.distances
      : new Float32Array(count);
  distances[0] = 0;
  let total = 0;
  for (let i = 1; i < count; i++) {
    total += Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
    distances[i] = total;
  }
  if (reuse) {
    reuse.length = total;
    return reuse;
  }
  return { count, xs, ys, distances, length: total };
}

export function pointAtDistance(
  table: ArcLengthTable,
  s: number,
  out: { x: number; y: number; angle: number },
): void {
  const { count, xs, ys, distances } = table;
  if (count < 2 || table.length <= 0) {
    out.x = xs[0] ?? 0;
    out.y = ys[0] ?? 0;
    out.angle = 0;
    return;
  }
  const target = clamp(s, 0, table.length);
  let lo = 0;
  let hi = count - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (distances[mid] <= target) lo = mid;
    else hi = mid - 1;
  }
  const d0 = distances[lo];
  const d1 = distances[lo + 1];
  const span = d1 - d0;
  const f = span > 1e-6 ? (target - d0) / span : 0;
  out.x = xs[lo] + (xs[lo + 1] - xs[lo]) * f;
  out.y = ys[lo] + (ys[lo + 1] - ys[lo]) * f;
  out.angle = Math.atan2(ys[lo + 1] - ys[lo], xs[lo + 1] - xs[lo]);
}

export function forEachDot(
  table: ArcLengthTable,
  spacing: number,
  startDist: number,
  endDist: number,
  visit: (x: number, y: number, s: number) => void,
): void {
  if (table.length <= 0 || endDist <= startDist || spacing <= 0) return;
  const { count, xs, ys, distances } = table;
  let seg = 0;
  const first = Math.ceil(startDist / spacing) * spacing;
  for (let s = Math.max(0, first); s <= Math.min(endDist, table.length); s += spacing) {
    while (seg < count - 2 && distances[seg + 1] < s) seg++;
    const d0 = distances[seg];
    const d1 = distances[seg + 1];
    const span = d1 - d0;
    const f = span > 1e-6 ? (s - d0) / span : 0;
    visit(xs[seg] + (xs[seg + 1] - xs[seg]) * f, ys[seg] + (ys[seg + 1] - ys[seg]) * f, s);
  }
}

export function cubicBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (t: number) => number {
  return (t: number) => {
    const u = clamp(t, 0, 1);
    if (u === 0 || u === 1) return u;
    // Newton-Raphson solve for cubic Bezier parameter
    let x = u;
    for (let i = 0; i < 6; i++) {
      const inv = 1 - x;
      const bx = 3 * inv * inv * x * x1 + 3 * inv * x * x * x2 + x * x * x;
      const dx = 3 * inv * inv * x1 + 6 * inv * x * (x2 - x1) + 3 * x * x * (1 - x2);
      if (Math.abs(dx) < 1e-5) break;
      x = clamp(x - (bx - u) / dx, 0, 1);
    }
    const inv = 1 - x;
    return 3 * inv * inv * x * y1 + 3 * inv * x * x * y2 + x * x * x;
  };
}

export function ringFront(
  distance: number,
  radius: number,
  width: number,
  jitter: number,
  jitterAmount: number,
): number {
  const delta = Math.abs(distance - (radius + jitter * jitterAmount));
  if (delta >= width) return 0;
  return smoothstep(width, 0, delta);
}

/** Fast palette-bucketed dot batcher: minimizes Canvas fillStyle state changes per frame. */
export function createDotBatch(
  capacity: number,
  stops: readonly RGB[],
  options: { tones?: number; levels?: number } = {},
): DotBatch {
  const toneBuckets = Math.max(1, options.tones ?? 12);
  const alphaLevels = Math.max(2, options.levels ?? 12);
  const totalBuckets = toneBuckets * alphaLevels;

  const bucketStyles = new Array<string>(totalBuckets);
  const sampleStop = (t: number): RGB => {
    if (stops.length === 1) return stops[0];
    const scaled = clamp(t, 0, 1) * (stops.length - 1);
    const idx = Math.min(stops.length - 2, Math.floor(scaled));
    return mixRgb(stops[idx], stops[idx + 1], scaled - idx);
  };

  for (let ti = 0; ti < toneBuckets; ti++) {
    const rgb = sampleStop(toneBuckets === 1 ? 0 : ti / (toneBuckets - 1));
    for (let ai = 0; ai < alphaLevels; ai++) {
      const a = (ai + 1) / alphaLevels;
      bucketStyles[ti * alphaLevels + ai] = rgba(rgb, a);
    }
  }

  let cap = Math.max(64, capacity);
  let xs = new Float32Array(cap);
  let ys = new Float32Array(cap);
  let rs = new Float32Array(cap);
  let buckets = new Uint16Array(cap);
  let count = 0;

  const bucketLists: number[][] = Array.from({ length: totalBuckets }, () => []);

  return {
    add(x: number, y: number, radius: number, toneT: number, alpha: number) {
      if (alpha <= 0.015 || radius <= 0.1) return;
      if (count >= cap) {
        cap *= 2;
        const nxs = new Float32Array(cap);
        const nys = new Float32Array(cap);
        const nrs = new Float32Array(cap);
        const nb = new Uint16Array(cap);
        nxs.set(xs);
        nys.set(ys);
        nrs.set(rs);
        nb.set(buckets);
        xs = nxs;
        ys = nys;
        rs = nrs;
        buckets = nb;
      }
      const ti =
        toneBuckets === 1
          ? 0
          : Math.min(toneBuckets - 1, Math.max(0, Math.round(clamp(toneT, 0, 1) * (toneBuckets - 1))));
      const ai = Math.min(
        alphaLevels - 1,
        Math.max(0, Math.round(clamp(alpha, 0, 1) * (alphaLevels - 1))),
      );
      xs[count] = x;
      ys[count] = y;
      rs[count] = radius;
      buckets[count] = ti * alphaLevels + ai;
      count++;
    },
    flush(ctx: CanvasRenderingContext2D) {
      if (count === 0) return;
      for (let i = 0; i < count; i++) {
        bucketLists[buckets[i]].push(i);
      }
      for (let b = 0; b < totalBuckets; b++) {
        const list = bucketLists[b];
        if (list.length === 0) continue;
        ctx.fillStyle = bucketStyles[b];
        ctx.beginPath();
        for (let k = 0; k < list.length; k++) {
          const idx = list[k];
          const x = xs[idx];
          const y = ys[idx];
          const r = rs[idx];
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, TAU);
        }
        ctx.fill();
        list.length = 0;
      }
      count = 0;
    },
  };
}

/* Ink & Tone Helpers ----------------------------------------------------------------------------- */

export function geoInk(colors: Record<(typeof GEO_TOKENS)[number], RGB>): GeoInk {
  const card = colors["--card"];
  const fg = colors["--foreground"];
  const luma = (card[0] * 0.299 + card[1] * 0.587 + card[2] * 0.114) / 255;
  const dark = luma < 0.5;
  const accent = colors["--lumesec"];
  return {
    dark,
    foreground: fg,
    card,
    border: colors["--border"],
    landStrong: mixRgb(card, fg, dark ? 0.44 : 0.48),
    coast: mixRgb(fg, accent, 0.25),
    accent,
    info: colors["--lumesec-info"],
    success: colors["--lumesec-success"],
    warning: colors["--lumesec-warning"],
    destructive: colors["--destructive"],
    hot: dark ? colors["--lumesec-glint"] : colors["--lumesec-shine"],
  };
}

export function toneColor(ink: GeoInk, tone: GlobeTone): RGB {
  switch (tone) {
    case "info":
      return ink.info;
    case "success":
      return ink.success;
    case "warning":
      return ink.warning;
    case "destructive":
      return ink.destructive;
    case "accent":
    default:
      return ink.accent;
  }
}

/* Motion, Drag & Navigation ---------------------------------------------------------------------- */

export function createGlobeMotion(options: {
  lon: number;
  lat: number;
  stiffness?: number;
  damping?: number;
  latLimit?: number;
}): GlobeMotion {
  return {
    lon: wrapLongitude(options.lon),
    lat: clamp(options.lat, -(options.latLimit ?? 35), options.latLimit ?? 35),
    zoom: 1,
    lonVel: 0,
    latVel: 0,
    zoomSpring: { position: 1, velocity: 0 },
    target: null,
    targetZoom: null,
    dragging: false,
    autoRotate: 0,
    idleTime: 99,
    latLimit: options.latLimit ?? 35,
    stiffness: options.stiffness ?? 120,
    damping: options.damping ?? 0.85,
  };
}

export function flyTo(
  motion: GlobeMotion,
  point: LatLon,
  zoom?: number,
): void {
  motion.target = {
    lon: wrapLongitude(point.lon),
    lat: clamp(point.lat, -motion.latLimit, motion.latLimit),
  };
  if (zoom !== undefined) {
    motion.targetZoom = clamp(zoom, 0.85, 2.2);
  }
  motion.lonVel = 0;
  motion.latVel = 0;
  motion.idleTime = 0;
}

export function nudgeGlobe(
  motion: GlobeMotion,
  dLon: number,
  dLat: number,
  dZoom = 0,
): void {
  motion.target = null;
  motion.lon = wrapLongitude(motion.lon + dLon);
  motion.lat = clamp(motion.lat + dLat, -motion.latLimit, motion.latLimit);
  if (dZoom !== 0) {
    const nextZ = clamp((motion.targetZoom ?? motion.zoom) + dZoom, 0.85, 2.2);
    motion.targetZoom = nextZ;
  }
  motion.idleTime = 0;
}

export function stepGlobeMotion(
  motion: GlobeMotion,
  dt: number,
  reduced: boolean,
): boolean {
  let moving = false;

  if (motion.dragging) {
    motion.idleTime = 0;
    return true;
  }

  motion.idleTime += dt;

  if (motion.target) {
    const dLon = angleDelta(motion.lon, motion.target.lon);
    const dLat = motion.target.lat - motion.lat;
    if (reduced || (Math.abs(dLon) < 0.05 && Math.abs(dLat) < 0.05)) {
      motion.lon = motion.target.lon;
      motion.lat = motion.target.lat;
      motion.target = null;
    } else {
      const k = 1 - Math.exp(-dt * 6.5);
      motion.lon = wrapLongitude(motion.lon + dLon * k);
      motion.lat = clamp(motion.lat + dLat * k, -motion.latLimit, motion.latLimit);
      moving = true;
    }
  } else {
    if (Math.abs(motion.lonVel) > 0.05 || Math.abs(motion.latVel) > 0.05) {
      motion.lon = wrapLongitude(motion.lon + motion.lonVel * dt);
      motion.lat = clamp(motion.lat + motion.latVel * dt, -motion.latLimit, motion.latLimit);
      const decay = Math.exp(-dt * 4.8);
      motion.lonVel *= decay;
      motion.latVel *= decay;
      moving = true;
    } else {
      motion.lonVel = 0;
      motion.latVel = 0;
      if (motion.autoRotate !== 0 && !reduced && motion.idleTime > 2.5) {
        motion.lon = wrapLongitude(motion.lon + motion.autoRotate * dt);
        moving = true;
      }
    }
  }

  if (motion.targetZoom !== null) {
    if (reduced) {
      motion.zoom = motion.targetZoom;
      motion.zoomSpring.position = motion.targetZoom;
      motion.zoomSpring.velocity = 0;
      motion.targetZoom = null;
    } else {
      springStep(motion.zoomSpring, motion.targetZoom, dt, motion.stiffness, motion.damping);
      motion.zoom = motion.zoomSpring.position;
      if (
        Math.abs(motion.zoomSpring.position - motion.targetZoom) < 0.002 &&
        Math.abs(motion.zoomSpring.velocity) < 0.005
      ) {
        motion.zoom = motion.targetZoom;
        motion.zoomSpring.position = motion.targetZoom;
        motion.zoomSpring.velocity = 0;
        motion.targetZoom = null;
      } else {
        moving = true;
      }
    }
  }

  return moving;
}

export function useGlobeDrag(
  surfaceRef: React.RefObject<HTMLElement | null>,
  motionRef: React.MutableRefObject<GlobeMotion>,
  options: {
    radius: () => number;
    axis?: "x" | "xy";
    onChange?: () => void;
    onTap?: () => void;
  },
): void {
  const optRef = React.useRef(options);
  optRef.current = options;

  React.useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let moved = false;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      el.setPointerCapture(pointerId);
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      lastT = performance.now();
      moved = false;

      const m = motionRef.current;
      m.dragging = true;
      m.target = null;
      m.lonVel = 0;
      m.latVel = 0;
      optRef.current.onChange?.();
    };

    const onMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > 4) {
        moved = true;
      }
      const now = performance.now();
      const dt = Math.max(0.004, (now - lastT) / 1000);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;

      const radius = Math.max(60, optRef.current.radius());
      const degPerPx = (180 / Math.PI) / radius;
      const m = motionRef.current;
      const dLon = -dx * degPerPx;
      const dLat = optRef.current.axis === "x" ? 0 : dy * degPerPx;

      m.lon = wrapLongitude(m.lon + dLon);
      if (dLat !== 0) {
        m.lat = clamp(m.lat + dLat, -m.latLimit, m.latLimit);
      }
      m.lonVel = clamp(dLon / dt, -260, 260);
      m.latVel = clamp(dLat / dt, -140, 140);
      optRef.current.onChange?.();
    };

    const onUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
      pointerId = null;
      const m = motionRef.current;
      m.dragging = false;
      m.idleTime = 0;
      optRef.current.onChange?.();
      if (!moved) optRef.current.onTap?.();
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);

    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [surfaceRef, motionRef]);
}

export function spatialNavigate(
  points: readonly { x: number; y: number }[],
  currentIndex: number,
  direction: readonly [number, number],
): number {
  const origin = points[currentIndex];
  if (!origin) return currentIndex;
  const [dx, dy] = direction;
  let bestIndex = currentIndex;
  let bestScore = Infinity;

  for (let i = 0; i < points.length; i++) {
    if (i === currentIndex) continue;
    const vx = points[i].x - origin.x;
    const vy = points[i].y - origin.y;
    const along = vx * dx + vy * dy;
    if (along <= 0.5) continue;
    const perp = Math.abs(vx * dy - vy * dx);
    const score = along + perp * 2.2;
    if (score < bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }
  return bestIndex;
}

export function placeLabels(
  anchors: readonly LabelAnchor[],
  stageWidth: number,
  stageHeight: number,
): LabelPlacement[] {
  const sides: readonly LabelPlacement["side"][] = ["right", "left", "top", "bottom"];
  return anchors.map((anchor, idx) => {
    if (anchor.width <= 0 || anchor.height <= 0) {
      return { side: "right", visible: false };
    }
    const gap = anchor.gap ?? 12;
    for (const side of sides) {
      const bx =
        side === "right"
          ? anchor.x + gap
          : side === "left"
          ? anchor.x - gap - anchor.width
          : anchor.x - anchor.width / 2;
      const by =
        side === "top"
          ? anchor.y - gap - anchor.height
          : side === "bottom"
          ? anchor.y + gap
          : anchor.y - anchor.height / 2;

      if (bx < 0 || by < 0 || bx + anchor.width > stageWidth || by + anchor.height > stageHeight) {
        continue;
      }

      let collides = false;
      for (let j = 0; j < anchors.length; j++) {
        if (j === idx) continue;
        const p = anchors[j];
        if (p.x > bx - 4 && p.x < bx + anchor.width + 4 && p.y > by - 4 && p.y < by + anchor.height + 4) {
          collides = true;
          break;
        }
      }
      if (!collides) return { side, visible: true };
    }
    return { side: "right", visible: true };
  });
}
