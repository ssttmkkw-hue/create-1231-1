import type { Rect, Route } from './route';

const S2 = Math.SQRT2;

/** Diagonal frame: u runs along the journey (x+z), v is sideways (x-z). */
export const toUV = (x: number, z: number): [number, number] => [(x + z) / S2, (x - z) / S2];
export const fromUV = (u: number, v: number): [number, number] => [(u + v) / S2, (u - v) / S2];

export interface RouteProfile {
  uMin: number;
  uMax: number;
  /** Sideways position of the ideal route at journey distance u. */
  routeV(u: number): number;
  /** Smoothed centre of the look-ahead window (camera and scenery spine). */
  centerAt(u: number): number;
  /** Largest sideways excursion of the route from the centre inside the window. */
  spanAt(u: number): number;
  uAtTime(t: number): number;
  /** Shortest distance from a point to the walkable corridor (0 if on it). */
  distToPath(x: number, z: number): number;
}

export function buildProfile(route: Route, back = 8, ahead = 26): RouteProfile {
  const pts: [number, number][] = [];
  const s0 = route.segments[0];
  pts.push(toUV(s0.x0, s0.z0));
  for (const s of route.segments) pts.push(toUV(s.x1, s.z1));
  const uMin = pts[0][0];
  const uMax = pts[pts.length - 1][0];

  const routeV = (u: number): number => {
    if (u <= uMin) return pts[0][1];
    if (u >= uMax) return pts[pts.length - 1][1];
    let lo = 0;
    let hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid][0] <= u) lo = mid;
      else hi = mid;
    }
    const f = (u - pts[lo][0]) / (pts[hi][0] - pts[lo][0] || 1);
    return pts[lo][1] + (pts[hi][1] - pts[lo][1]) * f;
  };

  const du = 0.5;
  const pad = 80;
  const n = Math.ceil((uMax - uMin + pad * 2) / du) + 1;
  const base = uMin - pad;
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) raw[i] = routeV(base + i * du);
  // windowed mean over [u-back, u+ahead], then a second box blur for a smooth spine
  const prefix = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) prefix[i + 1] = prefix[i] + raw[i];
  const mean = (arr: Float64Array, a: number, b: number) => {
    const i0 = Math.max(0, a);
    const i1 = Math.min(n - 1, b);
    return (arr[i1 + 1] - arr[i0]) / (i1 - i0 + 1);
  };
  const kb = Math.round(back / du);
  const ka = Math.round(ahead / du);
  const c1 = new Float32Array(n);
  for (let i = 0; i < n; i++) c1[i] = mean(prefix, i - kb, i + ka);
  const prefix2 = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) prefix2[i + 1] = prefix2[i] + c1[i];
  const ks = Math.round(7 / du);
  const center = new Float32Array(n);
  for (let i = 0; i < n; i++) center[i] = mean(prefix2, i - ks, i + ks);
  const span = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let m = 0;
    for (let j = Math.max(0, i - kb); j <= Math.min(n - 1, i + ka); j++) m = Math.max(m, Math.abs(raw[j] - center[i]));
    span[i] = m;
  }
  const sample = (arr: Float32Array, u: number): number => {
    const f = Math.min(n - 1.001, Math.max(0, (u - base) / du));
    const i = Math.floor(f);
    return arr[i] + (arr[i + 1] - arr[i]) * (f - i);
  };

  const rects: Rect[] = route.rects;
  const distToPath = (x: number, z: number): number => {
    let best = Infinity;
    for (const r of rects) {
      const dx = Math.max(r.minX - x, 0, x - r.maxX);
      const dz = Math.max(r.minZ - z, 0, z - r.maxZ);
      const d = Math.hypot(dx, dz);
      if (d < best) best = d;
      if (best === 0) break;
    }
    return best;
  };

  return {
    uMin,
    uMax,
    routeV,
    centerAt: (u) => sample(center, u),
    spanAt: (u) => sample(span, u),
    uAtTime: (t) => uMin + route.speed.distanceAt(Math.min(t, route.segments[route.segments.length - 1].t1)) / S2,
    distToPath,
  };
}
