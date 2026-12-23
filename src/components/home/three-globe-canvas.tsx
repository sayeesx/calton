"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import landAtlas from "world-atlas/land-50m.json";
import type { LiveTradeRoute } from "@/app/api/trade/routes/route";

interface GeoCoord {
  lat: number;
  lon: number;
  weight?: number;
}

const CITY_CLUSTERS: GeoCoord[] = [
  // India
  { lat: 9.93, lon: 76.26, weight: 1.4 },
  { lat: 11.25, lon: 75.78, weight: 0.9 },
  { lat: 19.07, lon: 72.87, weight: 1.8 },
  { lat: 18.52, lon: 73.85, weight: 1.1 },
  { lat: 21.17, lon: 72.83, weight: 1.1 },
  { lat: 23.02, lon: 72.57, weight: 1.2 },
  { lat: 28.61, lon: 77.2, weight: 1.7 },
  { lat: 12.97, lon: 77.59, weight: 1.4 },
  { lat: 13.08, lon: 80.27, weight: 1.3 },
  { lat: 17.38, lon: 78.48, weight: 1.2 },
  { lat: 22.57, lon: 88.36, weight: 1.3 },
  // GCC
  { lat: 25.2, lon: 55.27, weight: 1.7 },
  { lat: 24.45, lon: 54.37, weight: 1.1 },
  { lat: 24.71, lon: 46.67, weight: 1.5 },
  { lat: 21.48, lon: 39.19, weight: 1.4 },
  { lat: 26.42, lon: 50.08, weight: 1.0 },
  { lat: 25.28, lon: 51.53, weight: 1.1 },
  { lat: 29.37, lon: 47.97, weight: 1.0 },
  // Europe & UK
  { lat: 51.5, lon: -0.12, weight: 2.0 },
  { lat: 53.48, lon: -2.24, weight: 1.4 },
  { lat: 52.48, lon: -1.89, weight: 1.2 },
  { lat: 55.86, lon: -4.25, weight: 1.0 },
  { lat: 53.34, lon: -6.26, weight: 1.0 },
  { lat: 51.92, lon: 4.47, weight: 1.8 },
  { lat: 52.36, lon: 4.9, weight: 1.6 },
  { lat: 50.85, lon: 4.35, weight: 1.5 },
  { lat: 53.55, lon: 9.99, weight: 1.7 },
  { lat: 52.52, lon: 13.4, weight: 1.5 },
  { lat: 51.22, lon: 6.77, weight: 1.5 },
  { lat: 50.11, lon: 8.68, weight: 1.5 },
  { lat: 48.13, lon: 11.58, weight: 1.3 },
  { lat: 48.85, lon: 2.35, weight: 1.8 },
  { lat: 45.76, lon: 4.83, weight: 1.1 },
  { lat: 43.29, lon: 5.36, weight: 1.1 },
  { lat: 45.46, lon: 9.19, weight: 1.7 },
  { lat: 41.9, lon: 12.49, weight: 1.3 },
  { lat: 40.85, lon: 14.26, weight: 1.1 },
  { lat: 40.41, lon: -3.7, weight: 1.4 },
  { lat: 41.38, lon: 2.17, weight: 1.3 },
  { lat: 38.72, lon: -9.13, weight: 1.1 },
  { lat: 48.2, lon: 16.37, weight: 1.2 },
  { lat: 50.07, lon: 14.43, weight: 1.1 },
  { lat: 52.22, lon: 21.01, weight: 1.2 },
  { lat: 41.0, lon: 28.97, weight: 1.5 },
  { lat: 37.98, lon: 23.72, weight: 1.0 },
  { lat: 30.04, lon: 31.23, weight: 1.5 },
  { lat: 36.75, lon: 3.05, weight: 1.0 },
  { lat: 33.57, lon: -7.58, weight: 1.0 },
  // Americas & APAC
  { lat: 40.71, lon: -74.0, weight: 2.0 },
  { lat: 42.36, lon: -71.05, weight: 1.4 },
  { lat: 38.9, lon: -77.03, weight: 1.4 },
  { lat: 41.87, lon: -87.62, weight: 1.5 },
  { lat: 43.65, lon: -79.38, weight: 1.4 },
  { lat: 34.05, lon: -118.24, weight: 1.6 },
  { lat: 1.35, lon: 103.81, weight: 1.5 },
  { lat: 35.67, lon: 139.65, weight: 1.8 },
  { lat: 22.31, lon: 114.16, weight: 1.5 },
  { lat: -23.55, lon: -46.63, weight: 1.4 },
];

const FALLBACK_ROUTES: LiveTradeRoute[] = [
  { id: "fb-1", from: { lat: 9.93, lon: 76.26, label: "Kochi" }, to: { lat: 25.2, lon: 55.27, label: "Dubai" }, commodity: "Black Pepper", altitude: 0.16, isLiveRfq: false },
  { id: "fb-2", from: { lat: 19.07, lon: 72.87, label: "Mumbai" }, to: { lat: 24.71, lon: 46.67, label: "Riyadh" }, commodity: "Cardamom", altitude: 0.18, isLiveRfq: false },
  { id: "fb-3", from: { lat: 9.93, lon: 76.26, label: "Kochi" }, to: { lat: 53.55, lon: 9.99, label: "Hamburg" }, commodity: "Cashew W320", altitude: 0.28, isLiveRfq: false },
  { id: "fb-4", from: { lat: 19.07, lon: 72.87, label: "Mumbai" }, to: { lat: 51.92, lon: 4.47, label: "Rotterdam" }, commodity: "Coconut", altitude: 0.3, isLiveRfq: false },
  { id: "fb-5", from: { lat: 28.61, lon: 77.2, label: "Delhi" }, to: { lat: 51.5, lon: -0.12, label: "London" }, commodity: "Spices", altitude: 0.27, isLiveRfq: false },
  { id: "fb-6", from: { lat: 51.92, lon: 4.47, label: "Rotterdam" }, to: { lat: 40.71, lon: -74.0, label: "New York" }, commodity: "Spices", altitude: 0.26, isLiveRfq: false },
];

const GLOBE_RADIUS = 0.86;

function latLonToVector3(lat: number, lon: number, radius = GLOBE_RADIUS): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Computes real-time astronomical subsolar unit vector in Earth-local space from UTC time.
 * Produces authentic live day/night hemispheres matching where the Sun is right now.
 */
function getRealTimeSunLocalDir(date: Date): THREE.Vector3 {
  const startOfYear = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const dayOfYear = (date.getTime() - startOfYear.getTime()) / 86400000;
  // Approximate solar declination in degrees (-23.44 to +23.44)
  const declinationDeg = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  // Subsolar longitude: 0° at 12:00 UTC, moves west at 15°/hour
  const subsolarLonDeg = (12 - utcHours) * 15;
  return latLonToVector3(declinationDeg, subsolarLonDeg, 1).normalize();
}

function createSoftGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.28, "rgba(235, 244, 255, 0.82)");
  g.addColorStop(0.62, "rgba(13, 153, 255, 0.18)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function buildEarthTextures(): {
  landTex: THREE.CanvasTexture;
  lightsTex: THREE.CanvasTexture;
} {
  const W = 4096;
  const H = 2048;

  const landCanvas = document.createElement("canvas");
  landCanvas.width = W;
  landCanvas.height = H;
  const lctx = landCanvas.getContext("2d")!;
  lctx.fillStyle = "#000000";
  lctx.fillRect(0, 0, W, H);

  const topology = landAtlas as unknown as Topology<{ land: GeometryCollection }>;
  const geo = feature(topology, topology.objects.land);

  const drawRing = (ring: number[][]) => {
    if (!ring.length) return;
    lctx.moveTo(((ring[0][0] + 180) / 360) * W, ((90 - ring[0][1]) / 180) * H);
    for (let i = 1; i < ring.length; i++) {
      lctx.lineTo(((ring[i][0] + 180) / 360) * W, ((90 - ring[i][1]) / 180) * H);
    }
    lctx.closePath();
  };

  lctx.fillStyle = "#FFFFFF";
  lctx.beginPath();
  for (const feat of geo.features) {
    const g = feat.geometry;
    if (g.type === "Polygon") {
      g.coordinates.forEach(drawRing);
    } else if (g.type === "MultiPolygon") {
      g.coordinates.forEach((poly) => poly.forEach(drawRing));
    }
  }
  lctx.fill();

  const lightsCanvas = document.createElement("canvas");
  lightsCanvas.width = W;
  lightsCanvas.height = H;
  const cctx = lightsCanvas.getContext("2d")!;
  cctx.fillStyle = "#000000";
  cctx.fillRect(0, 0, W, H);

  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (const hub of CITY_CLUSTERS) {
    const cx = ((hub.lon + 180) / 360) * W;
    const cy = ((90 - hub.lat) / 180) * H;
    const wt = hub.weight ?? 1.0;

    const grad = cctx.createRadialGradient(cx, cy, 0, cx, cy, 30 * wt);
    grad.addColorStop(0, "rgba(255, 246, 210, 1)");
    grad.addColorStop(0.22, "rgba(255, 206, 114, 0.78)");
    grad.addColorStop(0.55, "rgba(235, 148, 48, 0.22)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    cctx.fillStyle = grad;
    cctx.beginPath();
    cctx.arc(cx, cy, 30 * wt, 0, Math.PI * 2);
    cctx.fill();

    const count = Math.round(40 * wt);
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 1.65) * 62 * wt;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist * 0.72;
      const size = 1.2 + rand() * 2.6;
      cctx.fillStyle =
        rand() > 0.35
          ? `rgba(255, 236, 178, ${(0.55 + rand() * 0.45).toFixed(2)})`
          : `rgba(255, 190, 95, ${(0.45 + rand() * 0.4).toFixed(2)})`;
      cctx.beginPath();
      cctx.arc(px, py, size, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  cctx.globalCompositeOperation = "destination-in";
  cctx.drawImage(landCanvas, 0, 0);
  cctx.globalCompositeOperation = "source-over";

  const landTex = new THREE.CanvasTexture(landCanvas);
  landTex.colorSpace = THREE.NoColorSpace;
  landTex.anisotropy = 8;

  const lightsTex = new THREE.CanvasTexture(lightsCanvas);
  lightsTex.colorSpace = THREE.SRGBColorSpace;
  lightsTex.anisotropy = 8;

  return { landTex, lightsTex };
}

const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalLocal;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vNormalLocal = normalize(normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

// Real-time astronomical Day/Night shader in Figma Blue + Golden City Lights + Reduced Ozone Rim
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uLandTex;
  uniform sampler2D uLightsTex;
  uniform vec3 uSunLocalDir;

  varying vec2 vUv;
  varying vec3 vNormalLocal;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 Nlocal = normalize(vNormalLocal);
    vec3 Nworld = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);
    vec3 Llocal = normalize(uSunLocalDir);

    float landMask = texture2D(uLandTex, vUv).r;
    vec3 cityLights = texture2D(uLightsTex, vUv).rgb;

    // True astronomical day/night factor in Earth-fixed coordinates
    float ndotl = dot(Nlocal, Llocal);
    float dayFactor = smoothstep(-0.14, 0.28, ndotl);
    float nightFactor = 1.0 - smoothstep(-0.18, 0.16, ndotl);
    // Subtle natural twilight terminator glow
    float twilight = exp(-pow(ndotl * 6.5, 2.0));

    float grainA = hash12(floor(vUv * vec2(2400.0, 1200.0)));
    float grainB = hash12(floor(vUv * vec2(1200.0, 600.0)));
    float stipple = mix(0.86, 1.14, grainA * 0.65 + grainB * 0.35);

    // Day side: crisp Figma Blue continents + deep realistic cobalt ocean
    vec3 oceanDay = mix(vec3(0.015, 0.08, 0.19), vec3(0.04, 0.30, 0.62), pow(max(ndotl, 0.0), 0.72));
    vec3 landDay = mix(vec3(0.03, 0.32, 0.62), vec3(0.051, 0.60, 1.0), pow(max(ndotl, 0.0), 0.5));
    landDay *= stipple;

    // Night side: deep realistic night ocean + subtly visible dark landmass
    vec3 oceanNight = vec3(0.004, 0.008, 0.016);
    vec3 landNight = vec3(0.018, 0.038, 0.068) * stipple;

    vec3 dayColor = mix(oceanDay, landDay, landMask);
    vec3 nightColor = mix(oceanNight, landNight, landMask);
    vec3 surface = mix(nightColor, dayColor, dayFactor);

    // Subtle twilight band along the live day/night terminator
    surface += vec3(0.06, 0.18, 0.36) * twilight * 0.32;

    // Warm golden city lights strictly illuminating the night & twilight hemisphere
    surface += cityLights * mix(0.08, 2.15, nightFactor);

    // Reduced, natural whisper-thin atmospheric edge (no heavy ozone ring)
    float fresnel = pow(1.0 - max(dot(Nworld, V), 0.0), 4.6);
    float rimLit = mix(0.05, 0.55, dayFactor);
    surface += vec3(0.051, 0.60, 1.0) * fresnel * rimLit * 0.26;

    gl_FragColor = vec4(surface, 1.0);
  }
`;

export function ThreeGlobeCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      60
    );
    camera.position.set(0, 0.04, 3.95);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.x = 0.38;
    globeGroup.rotation.y = -2.02;
    scene.add(globeGroup);

    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);

    const { landTex, lightsTex } = buildEarthTextures();
    const glowSpriteTex = createSoftGlowSpriteTexture();

    const sunUniform = { value: getRealTimeSunLocalDir(new Date()) };

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 112, 112);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uLandTex: { value: landTex },
        uLightsTex: { value: lightsTex },
        uSunLocalDir: sunUniform,
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

    // Whisper-thin reduced ozone rim (barely perceptible crisp horizon line)
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.022, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(mat3(modelMatrix) * normal);
          vView = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float rim = pow(0.58 - dot(vNormal, vView), 4.2);
          gl_FragColor = vec4(0.051, 0.60, 1.0, clamp(rim * 0.16, 0.0, 0.14));
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmoGeo, atmoMat));

    interface AnimatedArc {
      curve: THREE.CatmullRomCurve3;
      trailMesh: THREE.Points;
      trailPositions: Float32Array;
      phase: number;
      speed: number;
    }

    let animatedArcs: AnimatedArc[] = [];
    let arcGeos: THREE.BufferGeometry[] = [];
    let arcMats: THREE.Material[] = [];

    function rebuildArcs(routes: LiveTradeRoute[]) {
      // Clean previous arcs
      while (arcsGroup.children.length > 0) {
        arcsGroup.remove(arcsGroup.children[0]);
      }
      arcGeos.forEach((g) => g.dispose());
      arcMats.forEach((m) => m.dispose());
      arcGeos = [];
      arcMats = [];
      animatedArcs = [];

      routes.forEach((route, idx) => {
        const p0 = latLonToVector3(route.from.lat, route.from.lon, GLOBE_RADIUS * 1.004);
        const p3 = latLonToVector3(route.to.lat, route.to.lon, GLOBE_RADIUS * 1.004);
        const peakR = GLOBE_RADIUS + route.altitude;
        const mid1 = p0.clone().lerp(p3, 0.32).normalize().multiplyScalar(peakR);
        const mid2 = p0.clone().lerp(p3, 0.68).normalize().multiplyScalar(peakR);
        const curve = new THREE.CatmullRomCurve3([p0, mid1, mid2, p3]);

        const tubeGeo = new THREE.TubeGeometry(curve, 72, route.isLiveRfq ? 0.0034 : 0.0024, 6, false);
        const tubeMat = new THREE.MeshBasicMaterial({
          color: route.isLiveRfq ? 0xffffff : 0xd8f0ff,
          transparent: true,
          opacity: route.isLiveRfq ? 0.42 : 0.24,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        arcsGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
        arcGeos.push(tubeGeo);
        arcMats.push(tubeMat);

        const TRAIL_LEN = 28;
        const trailPositions = new Float32Array(TRAIL_LEN * 3);
        const trailGeo = new THREE.BufferGeometry();
        trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
        const trailMat = new THREE.PointsMaterial({
          map: glowSpriteTex,
          color: 0xffffff,
          size: route.isLiveRfq ? 0.042 : 0.032,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const trailMesh = new THREE.Points(trailGeo, trailMat);
        arcsGroup.add(trailMesh);
        arcGeos.push(trailGeo);
        arcMats.push(trailMat);

        animatedArcs.push({
          curve,
          trailMesh,
          trailPositions,
          phase: (idx * 0.17) % 1,
          speed: 0.0022 + (idx % 4) * 0.00045,
        });
      });
    }

    // Seed immediately with fallback routes, then hydrate & poll real-time routes from PostgreSQL API
    rebuildArcs(FALLBACK_ROUTES);

    let disposed = false;
    async function syncLiveRoutes() {
      try {
        const res = await fetch("/api/trade/routes");
        if (!res.ok || disposed) return;
        const data = (await res.json()) as { routes?: LiveTradeRoute[] };
        if (!disposed && Array.isArray(data.routes) && data.routes.length > 0) {
          rebuildArcs(data.routes);
        }
      } catch {
        // Keep current routes if offline
      }
    }
    syncLiveRoutes();
    const routeTimer = setInterval(syncLiveRoutes, 30_000);
    const sunTimer = setInterval(() => {
      sunUniform.value.copy(getRealTimeSunLocalDir(new Date()));
    }, 30_000);

    // Subtle deep-space starfield
    const STAR_COUNT = 180;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 7 + Math.random() * 11;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      map: glowSpriteTex,
      color: 0xffffff,
      size: 0.075,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;

    const domEl = renderer.domElement;
    domEl.style.cursor = "grab";

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      domEl.style.cursor = "grabbing";
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = dx * 0.0045;
      velX = dy * 0.0028;
      globeGroup.rotation.y += velY;
      globeGroup.rotation.x = Math.max(-0.7, Math.min(0.8, globeGroup.rotation.x + velX));
    };
    const onPointerUp = () => {
      isDragging = false;
      domEl.style.cursor = "grab";
    };

    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const tmpPt = new THREE.Vector3();
    let rafId = 0;

    const updateArcs = (step: boolean) => {
      for (const arc of animatedArcs) {
        if (step) {
          arc.phase = (arc.phase + arc.speed) % 1;
        }
        const posAttr = arc.trailMesh.geometry.getAttribute("position") as THREE.BufferAttribute;
        const arr = arc.trailPositions;
        const len = arr.length / 3;
        for (let i = 0; i < len; i++) {
          const t = Math.max(0, Math.min(1, arc.phase - i * 0.009));
          arc.curve.getPoint(t, tmpPt);
          arr[i * 3] = tmpPt.x;
          arr[i * 3 + 1] = tmpPt.y;
          arr[i * 3 + 2] = tmpPt.z;
        }
        posAttr.needsUpdate = true;
      }
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      if (!isDragging) {
        if (!prefersReduced) {
          globeGroup.rotation.y += 0.0013 + velY;
        } else {
          globeGroup.rotation.y += velY;
        }
        globeGroup.rotation.x = Math.max(-0.7, Math.min(0.8, globeGroup.rotation.x + velX));
        velX *= 0.92;
        velY *= 0.92;
      }

      updateArcs(!prefersReduced);
      renderer.render(scene, camera);
    };

    updateArcs(false);
    renderer.render(scene, camera);
    animate();

    return () => {
      disposed = true;
      clearInterval(routeTimer);
      clearInterval(sunTimer);
      cancelAnimationFrame(rafId);
      observer.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      landTex.dispose();
      lightsTex.dispose();
      glowSpriteTex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      arcGeos.forEach((g) => g.dispose());
      arcMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label="Interactive 3D Earth globe with real-time day and night lighting and live agricultural trade routes"
      className="h-full w-full touch-pan-y select-none"
    />
  );
}
