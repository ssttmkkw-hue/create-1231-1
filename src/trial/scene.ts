/**
 * The map test field, third axis: the scene itself takes part. The road is put together in front of
 * the head, the ground drops away and the head jumps, the zigzag opens and closes, the route curves.
 * None of it changes a rule: the route, the corridor and the timing are the level's own, and the
 * picture is drawn through a one-to-one map of it (render/bend.ts).
 */
import type { RouteProfile } from '../core/profile';
import type { Rect, Route } from '../core/route';
import type { Chart } from '../core/types';
import { MAX_BENDS, type BendEvent, type TileMotion } from '../render/bend';
import type { Strength } from './plan';

export const SCENE_IDS = ['flat', 'rise', 'fall', 'sides', 'steps', 'hills', 'angles', 'curve', 'mix'] as const;
export type SceneId = (typeof SCENE_IDS)[number];

export interface ScenePlan {
  id: SceneId;
  strength: Strength;
  bends: BendEvent[];
  /** The road is drawn as separate tiles (needed whenever the ground changes height). */
  tileRoad: boolean;
  /** How the tiles arrive, or null when they simply lie there. */
  tiles: TileMotion | null;
  /** The road is complete this far ahead of the head (journey units); tiles beyond are on their way. */
  lead: number;
  /** The camera turns with the route by this fraction of its heading. */
  follow: number;
  /** Jumps across a gap. */
  jumps: number;
  /** Changes of any kind the player meets. */
  count: number;
}

const pick = <T>(s: Strength, a: T, b: T, c: T): T => (s === 1 ? a : s === 2 ? b : c);
const S = Math.SQRT1_2;

export interface Tile extends Rect {
  cx: number;
  cz: number;
  /** Which side it slides in from. */
  side: 1 | -1;
  /** 0–1, fixed per tile: small differences in timing. */
  seed: number;
}

/**
 * The corridor cut into tiles of about `len` along each straight. Every point of the corridor is in
 * exactly one tile: a corner square belongs to the straight that ends there.
 */
export function sliceTiles(route: Route, len = 1.4): Tile[] {
  const out: Tile[] = [];
  const segs = route.segments;
  segs.forEach((s, i) => {
    const r = s.rect;
    const alongX = s.axis === 0;
    let a0 = alongX ? r.minX : r.minZ;
    const a1 = alongX ? r.maxX : r.maxZ;
    // the square shared with the straight before is that one's
    if (i > 0) a0 += 2 * segs[i - 1].halfWidth;
    if (a1 - a0 < 1e-6) return;
    const n = Math.max(1, Math.round((a1 - a0) / len));
    for (let k = 0; k < n; k++) {
      const b0 = a0 + ((a1 - a0) * k) / n;
      const b1 = a0 + ((a1 - a0) * (k + 1)) / n;
      const t: Rect = alongX ? { minX: b0, maxX: b1, minZ: r.minZ, maxZ: r.maxZ } : { minX: r.minX, maxX: r.maxX, minZ: b0, maxZ: b1 };
      const id = out.length;
      const h = Math.sin(id * 127.1 + i * 311.7) * 43758.5453;
      out.push({ ...t, cx: (t.minX + t.maxX) / 2, cz: (t.minZ + t.maxZ) / 2, side: id % 2 ? 1 : -1, seed: h - Math.floor(h) });
    }
  });
  return out;
}

/** Straights long enough to jump on: the gap keeps clear of both corners. */
function jumpSites(route: Route, need: number): { u: number; t: number }[] {
  const sites: { u: number; t: number }[] = [];
  for (const s of route.segments.slice(1, -1)) {
    const u0 = (s.x0 + s.z0) * S;
    const u1 = (s.x1 + s.z1) * S;
    if (u1 - u0 >= need) sites.push({ u: (u0 + u1) / 2, t: (s.t0 + s.t1) / 2 });
  }
  return sites;
}

/** One site in each of `n` equal parts of the journey (the one nearest the middle of its part), skipping the very start and end. */
function spread<T extends { u: number }>(sites: T[], n: number, uA: number, uB: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < n; i++) {
    const lo = uA + ((uB - uA) * i) / n;
    const hi = uA + ((uB - uA) * (i + 1)) / n;
    const mid = (lo + hi) / 2;
    const inside = sites.filter((s) => s.u >= lo && s.u < hi);
    if (!inside.length) continue;
    out.push(inside.reduce((a, b) => (Math.abs(a.u - mid) <= Math.abs(b.u - mid) ? a : b)));
  }
  return out;
}

export function planScene(id: SceneId, strength: Strength, chart: Chart, route: Route, profile: RouteProfile): ScenePlan {
  const plan: ScenePlan = { id, strength, bends: [], tileRoad: false, tiles: null, lead: 0, follow: 0, jumps: 0, count: 0 };
  const uOf = (beat: number) => profile.uAtTime(route.tempo.beatToSec(beat));
  const uStart = uOf(chart.startBeat);
  const uEnd = uOf(chart.finishBeat);
  const uA = uStart + (uEnd - uStart) * 0.1;
  const uB = uEnd - (uEnd - uStart) * 0.08;
  /** Where the music's phrases begin, as journey distances (the first is the start itself). */
  const phrases = chart.phrases
    .map((p) => uOf(p.beat))
    .filter((u) => u > uA && u < uB);
  const assemble = (style: number) => {
    plan.tileRoad = true;
    plan.lead = pick(strength, 9, 7.5, 6.5);
    plan.tiles = { span: 6, style, amount: pick(strength, 3, 5, 8) };
  };
  const jumps = (n: number, dH: number) => {
    // a deeper drop needs a longer flight
    const GAP = { before: 0.95, w: 0.35, after: 0.3 + Math.abs(dH) * 0.12 };
    const need = GAP.before + GAP.w + GAP.after + 2.6;
    for (const s of spread(jumpSites(route, need), n, uA, uB)) {
      plan.bends.push({ u: s.u - GAP.w / 2 + 0.2, w: GAP.w, dH, gapBefore: GAP.before, gapAfter: GAP.after });
      plan.jumps++;
    }
    plan.tileRoad = true;
  };
  /** One change per phrase, at most `n`, evenly thinned. */
  const atPhrases = (n: number): number[] => {
    if (phrases.length <= n) return phrases;
    return Array.from({ length: n }, (_, i) => phrases[Math.round((i * (phrases.length - 1)) / (n - 1))]);
  };

  switch (id) {
    case 'flat':
      break;
    case 'rise':
      assemble(0);
      break;
    case 'fall':
      assemble(1);
      break;
    case 'sides':
      assemble(2);
      break;
    case 'steps':
      jumps(pick(strength, 2, 4, 6), -pick(strength, 2.2, 3.4, 4.6));
      break;
    case 'hills': {
      const dH = pick(strength, 1.6, 2.6, 3.8);
      atPhrases(6).forEach((u, i) => plan.bends.push({ u: u - 5, w: 10, dH: i % 2 ? dH : -dH }));
      plan.tileRoad = true;
      break;
    }
    case 'angles': {
      // sideways scale by section: plain, wide corners, plain, sharp corners, …
      const wide = pick(strength, 0.8, 0.7, 0.6);
      const sharp = pick(strength, 1.25, 1.4, 1.6);
      const targets = [wide, 1, sharp, 1];
      let cur = 1;
      atPhrases(MAX_BENDS).forEach((u, i) => {
        const to = targets[i % 4];
        plan.bends.push({ u: u - 3, w: 6, dS: to - cur });
        cur = to;
      });
      break;
    }
    case 'curve': {
      const k = pick(strength, 0.22, 0.36, 0.52);
      let cur = 0;
      atPhrases(6).forEach((u, i) => {
        const to = i % 2 ? -k : k;
        plan.bends.push({ u: u - 6, w: 12, dK: to - cur });
        cur = to;
      });
      plan.follow = 0.7;
      break;
    }
    case 'mix': {
      // a little of each, as a level might use them: the road arrives, the route opens, drops once or twice, and swings
      assemble(0);
      plan.tiles!.amount = pick(strength, 2.5, 4, 6);
      const ph = atPhrases(4);
      const k = pick(strength, 0.16, 0.26, 0.36);
      const wide = pick(strength, 0.85, 0.75, 0.65);
      if (ph[0] !== undefined) plan.bends.push({ u: ph[0] - 3, w: 6, dS: wide - 1 });
      if (ph[1] !== undefined) plan.bends.push({ u: ph[1] - 6, w: 12, dS: 1 - wide, dK: k });
      if (ph[2] !== undefined) plan.bends.push({ u: ph[2] - 6, w: 12, dK: -2 * k });
      if (ph[3] !== undefined) plan.bends.push({ u: ph[3] - 6, w: 12, dK: k });
      jumps(pick(strength, 1, 2, 3), -pick(strength, 2.2, 3, 3.8));
      plan.follow = 0.6;
      break;
    }
  }
  if (plan.bends.length > MAX_BENDS) plan.bends.length = MAX_BENDS;
  plan.bends.sort((a, b) => a.u - b.u);
  plan.jumps = plan.bends.filter((b) => (b.gapBefore ?? 0) > 0).length;
  plan.count = plan.bends.length + (plan.tiles ? 1 : 0);
  return plan;
}
