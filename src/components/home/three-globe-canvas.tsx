"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { geoEquirectangular, geoPath } from "d3-geo";
import landAtlas from "world-atlas/land-50m.json";
import type { LiveTradeRoute } from "@/app/api/trade/routes/route";

interface GeoCoord {
  lat: number;
  lon: number;
  weight?: number;
}

const CITY_CLUSTERS: GeoCoord[] = [
  // India & South Asia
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
  // GCC & Middle East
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
  { lat: 40.41, lon: -3.7, weight: 1.4 },
  { lat: 41.38, lon: 2.17, weight: 1.3 },
  { lat: 38.72, lon: -9.13, weight: 1.1 },
  { lat: 48.2, lon: 16.37, weight: 1.2 },
  { lat: 52.22, lon: 21.01, weight: 1.2 },
  { lat: 41.0, lon: 28.97, weight: 1.5 },
  { lat: 30.04, lon: 31.23, weight: 1.5 },
  // North America & East Asia
  { lat: 40.71, lon: -74.0, weight: 2.0 },
  { lat: 42.36, lon: -71.05, weight: 1.4 },
  { lat: 38.9, lon: -77.03, weight: 1.4 },
  { lat: 41.87, lon: -87.62, weight: 1.5 },
  { lat: 43.65, lon: -79.38, weight: 1.4 },
  { lat: 34.05, lon: -118.24, weight: 1.6 },
  { lat: 1.35, lon: 103.81, weight: 1.5 },
  { lat: 35.67, lon: 139.65, weight: 1.8 },
  { lat: 22.31, lon: 114.16, weight: 1.5 },
  // Southern Hemisphere Trade Hubs (South America, Africa, SE Asia, Oceania)
  { lat: -23.55, lon: -46.63, weight: 1.6 },
  { lat: -22.9, lon: -43.17, weight: 1.2 },
  { lat: -34.6, lon: -58.38, weight: 1.4 },
  { lat: -33.44, lon: -70.66, weight: 1.1 },
  { lat: -12.04, lon: -77.04, weight: 1.0 },
  { lat: -26.2, lon: 28.04, weight: 1.3 },
  { lat: -33.92, lon: 18.42, weight: 1.1 },
  { lat: -1.29, lon: 36.82, weight: 1.1 },
  { lat: 6.52, lon: 3.37, weight: 1.3 },
  { lat: -6.2, lon: 106.84, weight: 1.5 },
  { lat: -33.86, lon: 151.2, weight: 1.5 },
  { lat: -37.81, lon: 144.96, weight: 1.3 },
  { lat: -27.47, lon: 153.02, weight: 1.0 },
  { lat: -36.84, lon: 174.76, weight: 1.0 },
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

function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.35, "rgba(226, 232, 240, 0.7)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Renders cartographically accurate Northern & Southern hemispheres using d3-geo
 * equirectangular spherical projection (proper ±180° antimeridian cutting and Antarctica polar cap)
 * plus crisp white & light-grey city dots aligned to the exact same projection.
 */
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

  const projection = geoEquirectangular().fitExtent(
    [
      [0, 0],
      [W, H],
    ],
    { type: "Sphere" }
  );
  const pathGenerator = geoPath(projection, lctx);

  lctx.fillStyle = "#FFFFFF";
  lctx.beginPath();
  pathGenerator(geo);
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
    const projected = projection([hub.lon, hub.lat]);
    if (!projected) continue;
    const [cx, cy] = projected;
    const wt = hub.weight ?? 1.0;

    // Crisp central white hub dot (zero orange/fire bloom)
    cctx.fillStyle = "rgba(255, 255, 255, 0.96)";
    cctx.beginPath();
    cctx.arc(cx, cy, 2.2 * Math.min(1.4, wt), 0, Math.PI * 2);
    cctx.fill();

    // Clean surrounding white and light-grey city dots
    const count = Math.round(32 * wt);
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 1.55) * 52 * wt;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist * 0.72;
      const size = 1.0 + rand() * 1.8;
      cctx.fillStyle =
        rand() > 0.42
          ? `rgba(255, 255, 255, ${(0.65 + rand() * 0.35).toFixed(2)})`
          : `rgba(216, 224, 234, ${(0.5 + rand() * 0.35).toFixed(2)})`;
      cctx.beginPath();
      cctx.arc(px, py, size, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  // Mask city dots cleanly onto accurate landmasses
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
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

// Evenly lit Figma Blue Earth — accurate Northern & Southern hemispheres, crisp white/light-grey city dots
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uLandTex;
  uniform sampler2D uLightsTex;

  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 V = normalize(vViewDir);

    float landMask = texture2D(uLandTex, vUv).r;
    vec3 cityDots = texture2D(uLightsTex, vUv).rgb;

    // Soft uniform spherical shading — zero dark night hemisphere
    vec3 keyDir = normalize(vec3(-0.32, 0.42, 0.85));
    float softLight = 0.64 + 0.36 * max(dot(N, keyDir), 0.0);

    float grainA = hash12(floor(vUv * vec2(2400.0, 1200.0)));
    float grainB = hash12(floor(vUv * vec2(1200.0, 600.0)));
    float stipple = mix(0.88, 1.12, grainA * 0.65 + grainB * 0.35);

    vec3 ocean = vec3(0.022, 0.115, 0.255) * softLight;
    vec3 land = vec3(0.046, 0.48, 0.88) * softLight * stipple;

    vec3 surface = mix(ocean, land, landMask);

    // Crisp white / light-grey city dots across all continents (zero fire/amber glow)
    surface = mix(surface, vec3(0.96, 0.97, 1.0), clamp(cityDots.r * 0.95, 0.0, 0.95));

    // Whisper-thin horizon edge
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 5.0);
    surface += vec3(0.051, 0.60, 1.0) * fresnel * 0.18;

    gl_FragColor = vec4(surface, 1.0);
  }
`;

// Smooth GPU laser/comet beam shader directly along TubeGeometry UV.x (zero blocky dots/origin blobs)
const BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uPhase;
  uniform float uIsLive;
  varying vec2 vUv;

  void main() {
    float t = vUv.x;
    // Soft fade right at the origin and destination port anchors
    float edgeFade = smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.94, t);

    // Distance behind the moving beam head (with seamless wrap-around)
    float d = mod(uPhase - t + 1.0, 1.0);

    // Sharp glowing head + silky tapering tail
    float head = exp(-pow(d / 0.022, 2.0));
    float tail = exp(-d * 7.5) * smoothstep(0.42, 0.0, d);
    float pulse = clamp(head * 1.15 + tail * 0.82, 0.0, 1.0);

    float baseTrack = mix(0.12, 0.22, uIsLive);
    float alpha = (baseTrack + pulse * 0.88) * edgeFade;

    vec3 railColor = vec3(0.38, 0.78, 1.0);
    vec3 beamColor = mix(vec3(0.051, 0.60, 1.0), vec3(1.0, 1.0, 1.0), clamp(head + tail * 0.55, 0.0, 1.0));
    vec3 color = mix(railColor, beamColor, pulse);

    gl_FragColor = vec4(color, alpha);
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
    globeGroup.rotation.x = 0.34;
    globeGroup.rotation.y = -2.02;
    scene.add(globeGroup);

    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);

    const { landTex, lightsTex } = buildEarthTextures();
    const starSpriteTex = createStarSpriteTexture();

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 112, 112);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uLandTex: { value: landTex },
        uLightsTex: { value: lightsTex },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

    // Whisper-thin reduced ozone rim
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.018, 64, 64);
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
          float rim = pow(0.56 - dot(vNormal, vView), 4.6);
          gl_FragColor = vec4(0.051, 0.60, 1.0, clamp(rim * 0.14, 0.0, 0.12));
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmoGeo, atmoMat));

    interface AnimatedBeam {
      uniformPhase: { value: number };
      speed: number;
    }

    let animatedBeams: AnimatedBeam[] = [];
    let arcGeos: THREE.BufferGeometry[] = [];
    let arcMats: THREE.Material[] = [];

    const pinGeo = new THREE.SphereGeometry(0.009, 12, 12);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    function rebuildArcs(routes: LiveTradeRoute[]) {
      while (arcsGroup.children.length > 0) {
        arcsGroup.remove(arcsGroup.children[0]);
      }
      arcGeos.forEach((g) => g.dispose());
      arcMats.forEach((m) => m.dispose());
      arcGeos = [];
      arcMats = [];
      animatedBeams = [];

      const seenPins = new Set<string>();

      routes.forEach((route, idx) => {
        const p0 = latLonToVector3(route.from.lat, route.from.lon, GLOBE_RADIUS * 1.003);
        const p3 = latLonToVector3(route.to.lat, route.to.lon, GLOBE_RADIUS * 1.003);
        const dist = p0.distanceTo(p3);
        const peakR = GLOBE_RADIUS + Math.max(route.altitude, dist * 0.18);
        const mid1 = p0.clone().lerp(p3, 0.33).normalize().multiplyScalar(peakR);
        const mid2 = p0.clone().lerp(p3, 0.67).normalize().multiplyScalar(peakR);
        const curve = new THREE.CatmullRomCurve3([p0, mid1, mid2, p3]);

        // Crisp slender beam tube with smooth GLSL traveling comet shader
        const tubeGeo = new THREE.TubeGeometry(
          curve,
          96,
          route.isLiveRfq ? 0.0046 : 0.0034,
          8,
          false
        );
        const uniformPhase = { value: (idx * 0.19) % 1 };
        const tubeMat = new THREE.ShaderMaterial({
          uniforms: {
            uPhase: uniformPhase,
            uIsLive: { value: route.isLiveRfq ? 1.0 : 0.0 },
          },
          vertexShader: BEAM_VERTEX_SHADER,
          fragmentShader: BEAM_FRAGMENT_SHADER,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        arcsGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
        arcGeos.push(tubeGeo);
        arcMats.push(tubeMat);

        // Clean white port anchor pins
        for (const pt of [
          { key: `${route.from.lat},${route.from.lon}`, vec: p0 },
          { key: `${route.to.lat},${route.to.lon}`, vec: p3 },
        ]) {
          if (!seenPins.has(pt.key)) {
            seenPins.add(pt.key);
            const pin = new THREE.Mesh(pinGeo, pinMat);
            pin.position.copy(pt.vec);
            arcsGroup.add(pin);
          }
        }

        animatedBeams.push({
          uniformPhase,
          speed: 0.0026 + (idx % 4) * 0.0005,
        });
      });
    }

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

    // Subtle deep-space starfield
    const STAR_COUNT = 160;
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
      map: starSpriteTex,
      color: 0xffffff,
      size: 0.07,
      transparent: true,
      opacity: 0.62,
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
      globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, globeGroup.rotation.x + velX));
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

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      if (!isDragging) {
        if (!prefersReduced) {
          globeGroup.rotation.y += 0.0013 + velY;
        } else {
          globeGroup.rotation.y += velY;
        }
        globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, globeGroup.rotation.x + velX));
        velX *= 0.92;
        velY *= 0.92;
      }

      if (!prefersReduced) {
        for (const beam of animatedBeams) {
          beam.uniformPhase.value = (beam.uniformPhase.value + beam.speed) % 1;
        }
      }

      renderer.render(scene, camera);
    };

    renderer.render(scene, camera);
    animate();

    return () => {
      disposed = true;
      clearInterval(routeTimer);
      cancelAnimationFrame(rafId);
      observer.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      landTex.dispose();
      lightsTex.dispose();
      starSpriteTex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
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
      aria-label="Interactive 3D Earth globe with accurate Northern and Southern hemispheres, white city light dots, and smooth real-time agricultural trade route beams"
      className="h-full w-full touch-pan-y select-none"
    />
  );
}
