"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import landAtlas from "world-atlas/land-50m.json";

interface GeoCoord {
  lat: number;
  lon: number;
  weight?: number;
}

const CITY_CLUSTERS: GeoCoord[] = [
  // India supply corridors
  { lat: 9.93, lon: 76.26, weight: 1.4 }, // Kochi
  { lat: 11.25, lon: 75.78, weight: 0.9 }, // Kozhikode
  { lat: 19.07, lon: 72.87, weight: 1.8 }, // Mumbai
  { lat: 18.52, lon: 73.85, weight: 1.1 }, // Pune
  { lat: 21.17, lon: 72.83, weight: 1.1 }, // Surat
  { lat: 23.02, lon: 72.57, weight: 1.2 }, // Ahmedabad
  { lat: 28.61, lon: 77.2, weight: 1.7 }, // Delhi NCR
  { lat: 12.97, lon: 77.59, weight: 1.4 }, // Bengaluru
  { lat: 13.08, lon: 80.27, weight: 1.3 }, // Chennai
  { lat: 17.38, lon: 78.48, weight: 1.2 }, // Hyderabad
  { lat: 22.57, lon: 88.36, weight: 1.3 }, // Kolkata
  // Middle East / GCC
  { lat: 25.2, lon: 55.27, weight: 1.7 }, // Dubai
  { lat: 24.45, lon: 54.37, weight: 1.1 }, // Abu Dhabi
  { lat: 24.71, lon: 46.67, weight: 1.5 }, // Riyadh
  { lat: 21.48, lon: 39.19, weight: 1.4 }, // Jeddah
  { lat: 26.42, lon: 50.08, weight: 1.0 }, // Dammam
  { lat: 25.28, lon: 51.53, weight: 1.1 }, // Doha
  { lat: 29.37, lon: 47.97, weight: 1.0 }, // Kuwait
  // Europe & UK (high-density golden urban belt)
  { lat: 51.5, lon: -0.12, weight: 2.0 }, // London
  { lat: 53.48, lon: -2.24, weight: 1.4 }, // Manchester
  { lat: 52.48, lon: -1.89, weight: 1.2 }, // Birmingham
  { lat: 55.86, lon: -4.25, weight: 1.0 }, // Glasgow
  { lat: 53.34, lon: -6.26, weight: 1.0 }, // Dublin
  { lat: 51.92, lon: 4.47, weight: 1.8 }, // Rotterdam
  { lat: 52.36, lon: 4.9, weight: 1.6 }, // Amsterdam
  { lat: 50.85, lon: 4.35, weight: 1.5 }, // Brussels
  { lat: 53.55, lon: 9.99, weight: 1.7 }, // Hamburg
  { lat: 52.52, lon: 13.4, weight: 1.5 }, // Berlin
  { lat: 51.22, lon: 6.77, weight: 1.5 }, // Ruhr / Dusseldorf
  { lat: 50.11, lon: 8.68, weight: 1.5 }, // Frankfurt
  { lat: 48.13, lon: 11.58, weight: 1.3 }, // Munich
  { lat: 48.85, lon: 2.35, weight: 1.8 }, // Paris
  { lat: 45.76, lon: 4.83, weight: 1.1 }, // Lyon
  { lat: 43.29, lon: 5.36, weight: 1.1 }, // Marseille
  { lat: 45.46, lon: 9.19, weight: 1.7 }, // Milan / Po Valley
  { lat: 41.9, lon: 12.49, weight: 1.3 }, // Rome
  { lat: 40.85, lon: 14.26, weight: 1.1 }, // Naples
  { lat: 40.41, lon: -3.7, weight: 1.4 }, // Madrid
  { lat: 41.38, lon: 2.17, weight: 1.3 }, // Barcelona
  { lat: 38.72, lon: -9.13, weight: 1.1 }, // Lisbon
  { lat: 48.2, lon: 16.37, weight: 1.2 }, // Vienna
  { lat: 50.07, lon: 14.43, weight: 1.1 }, // Prague
  { lat: 52.22, lon: 21.01, weight: 1.2 }, // Warsaw
  { lat: 41.0, lon: 28.97, weight: 1.5 }, // Istanbul
  { lat: 37.98, lon: 23.72, weight: 1.0 }, // Athens
  { lat: 30.04, lon: 31.23, weight: 1.5 }, // Cairo / Nile
  { lat: 36.75, lon: 3.05, weight: 1.0 }, // Algiers
  { lat: 33.57, lon: -7.58, weight: 1.0 }, // Casablanca
  // Americas & APAC
  { lat: 40.71, lon: -74.0, weight: 2.0 }, // New York
  { lat: 42.36, lon: -71.05, weight: 1.4 }, // Boston
  { lat: 38.9, lon: -77.03, weight: 1.4 }, // Washington
  { lat: 41.87, lon: -87.62, weight: 1.5 }, // Chicago
  { lat: 43.65, lon: -79.38, weight: 1.4 }, // Toronto
  { lat: 34.05, lon: -118.24, weight: 1.6 }, // Los Angeles
  { lat: 1.35, lon: 103.81, weight: 1.5 }, // Singapore
  { lat: 35.67, lon: 139.65, weight: 1.8 }, // Tokyo
  { lat: 22.31, lon: 114.16, weight: 1.5 }, // Hong Kong
  { lat: -23.55, lon: -46.63, weight: 1.4 }, // Sao Paulo
];

// Trade corridor 3D arcs [origin, destination, arcPeakFactor]
const TRADE_ARCS: Array<[GeoCoord, GeoCoord, number]> = [
  [{ lat: 9.93, lon: 76.26 }, { lat: 25.2, lon: 55.27 }, 0.16], // Kochi -> Dubai
  [{ lat: 19.07, lon: 72.87 }, { lat: 24.71, lon: 46.67 }, 0.18], // Mumbai -> Riyadh
  [{ lat: 9.93, lon: 76.26 }, { lat: 53.55, lon: 9.99 }, 0.28], // Kochi -> Hamburg
  [{ lat: 19.07, lon: 72.87 }, { lat: 51.92, lon: 4.47 }, 0.3], // Mumbai -> Rotterdam
  [{ lat: 28.61, lon: 77.2 }, { lat: 51.5, lon: -0.12 }, 0.27], // Delhi -> London
  [{ lat: 13.08, lon: 80.27 }, { lat: 1.35, lon: 103.81 }, 0.16], // Chennai -> Singapore
  [{ lat: 51.92, lon: 4.47 }, { lat: 40.71, lon: -74.0 }, 0.26], // Rotterdam -> New York
  [{ lat: 53.55, lon: 9.99 }, { lat: 40.71, lon: -74.0 }, 0.28], // Hamburg -> New York
  [{ lat: 51.5, lon: -0.12 }, { lat: 25.2, lon: 55.27 }, 0.24], // London -> Dubai
  [{ lat: 25.2, lon: 55.27 }, { lat: 51.92, lon: 4.47 }, 0.22], // Dubai -> Rotterdam
  [{ lat: 21.48, lon: 39.19 }, { lat: 45.46, lon: 9.19 }, 0.18], // Jeddah -> Milan
  [{ lat: 51.5, lon: -0.12 }, { lat: 43.65, lon: -79.38 }, 0.25], // London -> Toronto
  [{ lat: 19.07, lon: 72.87 }, { lat: 35.67, lon: 139.65 }, 0.25], // Mumbai -> Tokyo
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

function createSoftGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.25, "rgba(220, 240, 255, 0.85)");
  g.addColorStop(0.6, "rgba(13, 153, 255, 0.28)");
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

  // Golden city-lights canvas masked strictly to real land polygons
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

// Shopify-style stippled day/night Earth shader in Figma Blue (#0D99FF) + Golden City Lights
const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uLandTex;
  uniform sampler2D uLightsTex;
  uniform vec3 uSunDir;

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
    vec3 L = normalize(uSunDir);

    float landMask = texture2D(uLandTex, vUv).r;
    vec3 cityLights = texture2D(uLightsTex, vUv).rgb;

    float ndotl = dot(N, L);
    float dayFactor = smoothstep(-0.15, 0.45, ndotl);
    float nightFactor = 1.0 - smoothstep(-0.24, 0.24, ndotl);

    // Fine tactile stipple grain across sunlit continents & oceans
    float grainA = hash12(floor(vUv * vec2(2400.0, 1200.0)));
    float grainB = hash12(floor(vUv * vec2(1200.0, 600.0)));
    float stipple = mix(0.84, 1.16, grainA * 0.65 + grainB * 0.35);

    // Figma Blue (#0D99FF) sunlit land + deep midnight cobalt ocean
    vec3 oceanDay = mix(vec3(0.015, 0.08, 0.20), vec3(0.04, 0.32, 0.66), pow(max(ndotl, 0.0), 0.72));
    vec3 landDay = mix(vec3(0.03, 0.30, 0.58), vec3(0.051, 0.60, 1.0), pow(max(ndotl, 0.0), 0.52));
    landDay *= stipple;
    oceanDay *= mix(0.92, 1.08, grainA);

    // Velvet dark night hemisphere
    vec3 oceanNight = vec3(0.005, 0.010, 0.020);
    vec3 landNight = vec3(0.022, 0.050, 0.090) * stipple;

    vec3 dayColor = mix(oceanDay, landDay, landMask);
    vec3 nightColor = mix(oceanNight, landNight, landMask);
    vec3 surface = mix(nightColor, dayColor, dayFactor);

    // Subtle specular sheen on sunlit northern oceans
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 54.0) * (1.0 - landMask) * dayFactor * 0.36;
    surface += vec3(0.32, 0.76, 1.0) * spec;

    // Warm golden city lights glowing intensely across night & twilight belt
    float lightBoost = mix(0.30, 1.95, nightFactor);
    surface += cityLights * lightBoost;

    // Crisp Figma Blue Fresnel atmosphere rim
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.8);
    float rimLit = mix(0.14, 0.92, smoothstep(-0.25, 0.52, ndotl));
    surface += vec3(0.051, 0.60, 1.0) * fresnel * rimLit * 0.62;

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
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Pulled back cleanly (z = 3.95, fov = 34) so entire globe + elevated arcs have generous margin with ZERO cropping
    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      60
    );
    camera.position.set(0, 0.04, 3.95);

    const globeGroup = new THREE.Group();
    globeGroup.rotation.x = 0.4;
    globeGroup.rotation.y = -2.02;
    scene.add(globeGroup);

    const { landTex, lightsTex } = buildEarthTextures();
    const glowSpriteTex = createSoftGlowSpriteTexture();

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 112, 112);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uLandTex: { value: landTex },
        uLightsTex: { value: lightsTex },
        uSunDir: { value: new THREE.Vector3(-0.58, 0.76, 0.44).normalize() },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

    // Soft outer atmospheric Fresnel halo
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.055, 64, 64);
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
          float rim = pow(0.64 - dot(vNormal, vView), 3.4);
          gl_FragColor = vec4(0.051, 0.60, 1.0, clamp(rim * 0.42, 0.0, 0.38));
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Silky luminous 3D TubeGeometry trade arcs + soft circular bloom pulses
    interface AnimatedArc {
      curve: THREE.CatmullRomCurve3;
      trailMesh: THREE.Points;
      trailPositions: Float32Array;
      phase: number;
      speed: number;
    }

    const animatedArcs: AnimatedArc[] = [];
    const disposableGeos: THREE.BufferGeometry[] = [earthGeo, atmoGeo];
    const disposableMats: THREE.Material[] = [earthMat, atmoMat];

    TRADE_ARCS.forEach(([start, end, altitude], idx) => {
      const p0 = latLonToVector3(start.lat, start.lon, GLOBE_RADIUS * 1.004);
      const p3 = latLonToVector3(end.lat, end.lon, GLOBE_RADIUS * 1.004);
      const peakR = GLOBE_RADIUS + altitude;
      const mid1 = p0.clone().lerp(p3, 0.32).normalize().multiplyScalar(peakR);
      const mid2 = p0.clone().lerp(p3, 0.68).normalize().multiplyScalar(peakR);
      const curve = new THREE.CatmullRomCurve3([p0, mid1, mid2, p3]);

      // Smooth 3D luminous ribbon tube (cleaner than 1px WebGL lines)
      const tubeGeo = new THREE.TubeGeometry(curve, 72, 0.0028, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0xd8f0ff,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      globeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
      disposableGeos.push(tubeGeo);
      disposableMats.push(tubeMat);

      // Soft circular glowing stardust particles traveling along the 3D arc
      const TRAIL_LEN = 30;
      const trailPositions = new Float32Array(TRAIL_LEN * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
      const trailMat = new THREE.PointsMaterial({
        map: glowSpriteTex,
        color: 0xffffff,
        size: 0.036,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const trailMesh = new THREE.Points(trailGeo, trailMat);
      globeGroup.add(trailMesh);
      disposableGeos.push(trailGeo);
      disposableMats.push(trailMat);

      animatedArcs.push({
        curve,
        trailMesh,
        trailPositions,
        phase: (idx * 0.17) % 1,
        speed: 0.002 + (idx % 4) * 0.00045,
      });
    });

    // Soft circular deep-space stars
    const STAR_COUNT = 190;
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
      color: 0xe6f2ff,
      size: 0.08,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(starGeo, starMat));
    disposableGeos.push(starGeo);
    disposableMats.push(starMat);

    // Smooth damped drag-to-spin (pan-y preserves vertical scroll on mobile)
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
      cancelAnimationFrame(rafId);
      observer.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      landTex.dispose();
      lightsTex.dispose();
      glowSpriteTex.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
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
      aria-label="Interactive 3D Earth globe showcasing Wezten global agricultural trade routes across India, UAE, Saudi Arabia, Germany, and the Netherlands"
      className="h-full w-full touch-pan-y select-none"
    />
  );
}
