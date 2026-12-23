"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import landAtlas from "world-atlas/land-110m.json";

interface GeoCoord {
  lat: number;
  lon: number;
  weight?: number;
}

// Major real agricultural trade & urban clusters for authentic golden night-lights
const CITY_CLUSTERS: GeoCoord[] = [
  // India (primary supply hubs)
  { lat: 9.93, lon: 76.26, weight: 1.3 }, // Kochi
  { lat: 19.07, lon: 72.87, weight: 1.7 }, // Mumbai
  { lat: 28.61, lon: 77.2, weight: 1.6 }, // Delhi
  { lat: 12.97, lon: 77.59, weight: 1.3 }, // Bengaluru
  { lat: 13.08, lon: 80.27, weight: 1.2 }, // Chennai
  { lat: 23.02, lon: 72.57, weight: 1.1 }, // Ahmedabad
  { lat: 22.57, lon: 88.36, weight: 1.2 }, // Kolkata
  // GCC (launch demand hubs)
  { lat: 25.2, lon: 55.27, weight: 1.6 }, // Dubai / Jebel Ali
  { lat: 24.45, lon: 54.37, weight: 1.1 }, // Abu Dhabi
  { lat: 24.71, lon: 46.67, weight: 1.4 }, // Riyadh
  { lat: 21.48, lon: 39.19, weight: 1.3 }, // Jeddah
  { lat: 26.42, lon: 50.08, weight: 1.0 }, // Dammam
  { lat: 25.28, lon: 51.53, weight: 1.0 }, // Doha
  // Europe & UK (launch demand hubs + Shopify reference silhouette)
  { lat: 51.5, lon: -0.12, weight: 1.9 }, // London
  { lat: 53.48, lon: -2.24, weight: 1.3 }, // Manchester
  { lat: 51.92, lon: 4.47, weight: 1.7 }, // Rotterdam
  { lat: 52.36, lon: 4.9, weight: 1.5 }, // Amsterdam
  { lat: 53.55, lon: 9.99, weight: 1.6 }, // Hamburg
  { lat: 52.52, lon: 13.4, weight: 1.4 }, // Berlin
  { lat: 50.11, lon: 8.68, weight: 1.4 }, // Frankfurt
  { lat: 48.85, lon: 2.35, weight: 1.6 }, // Paris
  { lat: 50.85, lon: 4.35, weight: 1.4 }, // Brussels
  { lat: 45.46, lon: 9.19, weight: 1.5 }, // Milan
  { lat: 41.9, lon: 12.49, weight: 1.2 }, // Rome
  { lat: 40.41, lon: -3.7, weight: 1.3 }, // Madrid
  { lat: 41.38, lon: 2.17, weight: 1.2 }, // Barcelona
  { lat: 41.0, lon: 28.97, weight: 1.4 }, // Istanbul
  { lat: 30.04, lon: 31.23, weight: 1.3 }, // Cairo
  { lat: 59.32, lon: 18.06, weight: 1.0 }, // Stockholm
  { lat: 52.22, lon: 21.01, weight: 1.1 }, // Warsaw
  // Americas & Asia-Pacific
  { lat: 40.71, lon: -74.0, weight: 1.9 }, // New York
  { lat: 42.36, lon: -71.05, weight: 1.3 }, // Boston
  { lat: 38.9, lon: -77.03, weight: 1.3 }, // Washington DC
  { lat: 41.87, lon: -87.62, weight: 1.4 }, // Chicago
  { lat: 43.65, lon: -79.38, weight: 1.3 }, // Toronto
  { lat: 34.05, lon: -118.24, weight: 1.5 }, // Los Angeles
  { lat: 1.35, lon: 103.81, weight: 1.4 }, // Singapore
  { lat: 35.67, lon: 139.65, weight: 1.7 }, // Tokyo
  { lat: 22.31, lon: 114.16, weight: 1.4 }, // Hong Kong
  { lat: -23.55, lon: -46.63, weight: 1.3 }, // Sao Paulo
];

// Trade corridor 3D arcs (origin -> destination)
const TRADE_ARCS: Array<[GeoCoord, GeoCoord, number]> = [
  // India -> Launch Markets
  [{ lat: 9.93, lon: 76.26 }, { lat: 25.2, lon: 55.27 }, 0.24], // Kochi -> Dubai
  [{ lat: 19.07, lon: 72.87 }, { lat: 24.71, lon: 46.67 }, 0.26], // Mumbai -> Riyadh
  [{ lat: 9.93, lon: 76.26 }, { lat: 53.55, lon: 9.99 }, 0.42], // Kochi -> Hamburg
  [{ lat: 19.07, lon: 72.87 }, { lat: 51.92, lon: 4.47 }, 0.44], // Mumbai -> Rotterdam
  [{ lat: 28.61, lon: 77.2 }, { lat: 51.5, lon: -0.12 }, 0.4], // Delhi -> London
  [{ lat: 13.08, lon: 80.27 }, { lat: 1.35, lon: 103.81 }, 0.24], // Chennai -> Singapore
  // Global connecting corridors for rich Shopify-style horizon arcs
  [{ lat: 51.92, lon: 4.47 }, { lat: 40.71, lon: -74.0 }, 0.38], // Rotterdam -> New York
  [{ lat: 53.55, lon: 9.99 }, { lat: 40.71, lon: -74.0 }, 0.42], // Hamburg -> New York
  [{ lat: 51.5, lon: -0.12 }, { lat: 25.2, lon: 55.27 }, 0.34], // London -> Dubai
  [{ lat: 25.2, lon: 55.27 }, { lat: 51.92, lon: 4.47 }, 0.32], // Dubai -> Rotterdam
  [{ lat: 21.48, lon: 39.19 }, { lat: 45.46, lon: 9.19 }, 0.26], // Jeddah -> Milan
  [{ lat: 51.5, lon: -0.12 }, { lat: 43.65, lon: -79.38 }, 0.35], // London -> Toronto
  [{ lat: 19.07, lon: 72.87 }, { lat: 35.67, lon: 139.65 }, 0.36], // Mumbai -> Tokyo
];

function latLonToVector3(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function buildEarthTextures(): {
  landTex: THREE.CanvasTexture;
  lightsTex: THREE.CanvasTexture;
} {
  const W = 2048;
  const H = 1024;

  // 1. Landmask canvas from genuine Natural Earth 110m vector polygons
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

  // Subtle bright coastline outline for crisp continental edges
  lctx.strokeStyle = "rgba(255,255,255,0.6)";
  lctx.lineWidth = 1.2;
  lctx.stroke();

  // 2. City lights canvas (golden glowing trade clusters + coastal sparkle)
  const lightsCanvas = document.createElement("canvas");
  lightsCanvas.width = W;
  lightsCanvas.height = H;
  const cctx = lightsCanvas.getContext("2d")!;
  cctx.fillStyle = "#000000";
  cctx.fillRect(0, 0, W, H);

  // Deterministic pseudo-random for crisp consistent sparkle clusters
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (const hub of CITY_CLUSTERS) {
    const cx = ((hub.lon + 180) / 360) * W;
    const cy = ((90 - hub.lat) / 180) * H;
    const wt = hub.weight ?? 1.0;

    // Warm golden ambient glow halo
    const grad = cctx.createRadialGradient(cx, cy, 0, cx, cy, 18 * wt);
    grad.addColorStop(0, "rgba(255, 244, 200, 0.98)");
    grad.addColorStop(0.28, "rgba(255, 205, 110, 0.72)");
    grad.addColorStop(0.65, "rgba(240, 155, 55, 0.2)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    cctx.fillStyle = grad;
    cctx.beginPath();
    cctx.arc(cx, cy, 18 * wt, 0, Math.PI * 2);
    cctx.fill();

    // Surrounding pinpoint city/suburb lights (Shopify Europe/UK dense sparkle aesthetic)
    const count = Math.round(28 * wt);
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 1.65) * 34 * wt;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist * 0.75;
      const size = 0.8 + rand() * 1.9;
      cctx.fillStyle =
        rand() > 0.35
          ? `rgba(255, 232, 168, ${(0.55 + rand() * 0.45).toFixed(2)})`
          : `rgba(255, 188, 92, ${(0.45 + rand() * 0.4).toFixed(2)})`;
      cctx.beginPath();
      cctx.arc(px, py, size, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  // Mask city lights strictly onto actual land so no stray dots appear in ocean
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

// Stippled Shopify-style day/night Earth shader in crisp Figma Blue (#0D99FF) + Golden City Lights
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
    float dayFactor = smoothstep(-0.18, 0.42, ndotl);
    float nightFactor = 1.0 - smoothstep(-0.22, 0.25, ndotl);

    // Tactile Shopify-style high-frequency stipple grain
    float grain = hash12(floor(vUv * vec2(1900.0, 950.0)));
    float fineGrain = mix(0.84, 1.16, grain);

    // Figma Blue sunlit continents (#0D99FF -> #42B6FF) & deep cobalt ocean (#041C3A -> #0A3A70)
    vec3 oceanDay = mix(vec3(0.02, 0.11, 0.25), vec3(0.05, 0.34, 0.68), pow(max(ndotl, 0.0), 0.7));
    vec3 landDay = mix(vec3(0.04, 0.36, 0.66), vec3(0.051, 0.60, 1.0), pow(max(ndotl, 0.0), 0.55));
    landDay *= fineGrain;

    // Night hemisphere: obsidian ocean + subtly textured dark slate-blue land
    vec3 oceanNight = vec3(0.006, 0.012, 0.024);
    vec3 landNight = vec3(0.025, 0.055, 0.095) * mix(0.85, 1.15, grain);

    vec3 dayColor = mix(oceanDay, landDay, landMask);
    vec3 nightColor = mix(oceanNight, landNight, landMask);

    vec3 surface = mix(nightColor, dayColor, dayFactor);

    // Subtle specular sheen on sunlit ocean only
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0) * (1.0 - landMask) * dayFactor * 0.32;
    surface += vec3(0.28, 0.72, 1.0) * spec;

    // Glowing golden-white city lights on night side & twilight terminator
    float lightBoost = mix(0.35, 1.75, nightFactor);
    surface += cityLights * lightBoost;

    // Thin crisp Figma Blue atmospheric Fresnel rim
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
    float rimLit = mix(0.18, 0.95, smoothstep(-0.25, 0.55, ndotl));
    surface += vec3(0.051, 0.60, 1.0) * fresnel * rimLit * 0.68;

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
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.12, 3.15);

    const globeGroup = new THREE.Group();
    // Tilt and orient initially to showcase Europe, UK, Middle East & India (exact Reference Image 2 angle)
    globeGroup.rotation.x = 0.42;
    globeGroup.rotation.y = -2.02;
    scene.add(globeGroup);

    const { landTex, lightsTex } = buildEarthTextures();

    const earthGeo = new THREE.SphereGeometry(1, 96, 96);
    const earthMat = new THREE.ShaderMaterial({
      uniforms: {
        uLandTex: { value: landTex },
        uLightsTex: { value: lightsTex },
        uSunDir: { value: new THREE.Vector3(-0.55, 0.78, 0.42).normalize() },
      },
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // Subtle outer atmospheric rim halo mesh
    const atmoGeo = new THREE.SphereGeometry(1.045, 64, 64);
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
          float rim = pow(0.62 - dot(vNormal, vView), 3.2);
          gl_FragColor = vec4(0.051, 0.60, 1.0, clamp(rim * 0.48, 0.0, 0.45));
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Build 3D elevated glowing luminous white fiber-optic trade arcs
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
      const p0 = latLonToVector3(start.lat, start.lon, 1.003);
      const p3 = latLonToVector3(end.lat, end.lon, 1.003);
      const mid1 = p0.clone().lerp(p3, 0.33).normalize().multiplyScalar(1 + altitude);
      const mid2 = p0.clone().lerp(p3, 0.67).normalize().multiplyScalar(1 + altitude);
      const curve = new THREE.CatmullRomCurve3([p0, mid1, mid2, p3]);

      // Base luminous arc line
      const arcPoints = curve.getPoints(72);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xd6efff,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
      });
      globeGroup.add(new THREE.Line(lineGeo, lineMat));
      disposableGeos.push(lineGeo);
      disposableMats.push(lineMat);

      // Animated bright white stardust pulse streaming along each 3D arc
      const TRAIL_LEN = 26;
      const trailPositions = new Float32Array(TRAIL_LEN * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
      const trailMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.022,
        transparent: true,
        opacity: 0.95,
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
        phase: (idx * 0.19) % 1,
        speed: 0.0022 + (idx % 4) * 0.0005,
      });
    });

    // Subtle deep-space background starfield
    const STAR_COUNT = 220;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 6 + Math.random() * 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe6f2ff,
      size: 0.05,
      transparent: true,
      opacity: 0.72,
    });
    scene.add(new THREE.Points(starGeo, starMat));
    disposableGeos.push(starGeo);
    disposableMats.push(starMat);

    // Interactive pointer drag-to-spin with smooth inertia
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
      velX = dy * 0.003;
      globeGroup.rotation.y += velY;
      globeGroup.rotation.x = Math.max(-0.75, Math.min(0.85, globeGroup.rotation.x + velX));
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
          const t = Math.max(0, Math.min(1, arc.phase - i * 0.011));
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
          globeGroup.rotation.y += 0.0014 + velY;
        } else {
          globeGroup.rotation.y += velY;
        }
        globeGroup.rotation.x = Math.max(-0.75, Math.min(0.85, globeGroup.rotation.x + velX));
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
      className="h-full w-full touch-none select-none"
    />
  );
}
