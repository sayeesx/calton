export interface DemoRegion {
  readonly id: string;
  readonly label: string;
  readonly city: string;
  readonly lat: number;
  readonly lon: number;
}

export interface DemoCity {
  readonly name: string;
  readonly weight: number;
}

/**
 * Wezten global agricultural export & import hubs (India supply ports -> GCC, Europe & global corridors).
 */
export const DEMO_REGIONS: readonly DemoRegion[] = [
  { id: "in-cok", label: "Kochi Port, IN", city: "Kochi", lat: 9.93, lon: 76.26 },
  { id: "in-nsa", label: "Nhava Sheva, IN", city: "Mumbai", lat: 18.95, lon: 72.95 },
  { id: "in-maa", label: "Chennai Port, IN", city: "Chennai", lat: 13.08, lon: 80.27 },
  { id: "in-tut", label: "Tuticorin, IN", city: "Tuticorin", lat: 8.76, lon: 78.13 },
  { id: "ae-dxb", label: "Jebel Ali, AE", city: "Dubai", lat: 25.01, lon: 55.06 },
  { id: "sa-jed", label: "Jeddah Port, SA", city: "Jeddah", lat: 21.48, lon: 39.17 },
  { id: "sa-dmm", label: "Dammam, SA", city: "Dammam", lat: 26.43, lon: 50.1 },
  { id: "de-ham", label: "Hamburg Port, DE", city: "Hamburg", lat: 53.54, lon: 9.96 },
  { id: "nl-rtm", label: "Rotterdam, NL", city: "Rotterdam", lat: 51.92, lon: 4.47 },
  { id: "gb-lon", label: "London Gateway, UK", city: "London", lat: 51.5, lon: 0.45 },
  { id: "sg-sin", label: "Singapore Hub, SG", city: "Singapore", lat: 1.26, lon: 103.82 },
  { id: "us-nyc", label: "New York Port, US", city: "New York", lat: 40.68, lon: -74.04 },
  { id: "au-syd", label: "Port Botany, AU", city: "Sydney", lat: -33.97, lon: 151.22 },
  { id: "br-ssz", label: "Santos Port, BR", city: "Santos", lat: -23.96, lon: -46.33 },
];

export const DEMO_CITIES: readonly DemoCity[] = [
  { name: "Kochi", weight: 2.0 },
  { name: "Mumbai", weight: 1.9 },
  { name: "Chennai", weight: 1.4 },
  { name: "Tuticorin", weight: 1.2 },
  { name: "Dubai", weight: 1.9 },
  { name: "Jeddah", weight: 1.5 },
  { name: "Dammam", weight: 1.1 },
  { name: "Hamburg", weight: 1.7 },
  { name: "Rotterdam", weight: 1.8 },
  { name: "London", weight: 1.2 },
  { name: "Singapore", weight: 1.3 },
  { name: "New York", weight: 1.2 },
  { name: "Sydney", weight: 0.9 },
  { name: "Santos", weight: 0.8 },
];

/** Deterministic seeded PRNG (FNV-1a hash -> Mulberry32). */
export function createRandom(seed: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let state = h >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWeighted<T>(
  random: () => number,
  items: readonly T[],
  weight: (item: T) => number,
): T {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += Math.max(0, weight(items[i]));
  }
  if (total <= 0) return items[0];
  let r = random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= Math.max(0, weight(items[i]));
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}
