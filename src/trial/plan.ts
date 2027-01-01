/**
 * The map test field: ways of hiding the road, planned as plain geometry.
 *
 * Nothing here touches the route or the judging. A plan is a list of boxes that stand over or beside
 * the road, plus a few numbers (how far one can see, how far ahead the road exists); the renderer
 * builds exactly these boxes and `measure.ts` casts rays at exactly these boxes, so what is drawn
 * and what is counted as hidden are the same thing.
 */
import { AXIS_X, type Chart, type ChartCue } from '../core/types';
import type { Corner, Rect, Route, Segment } from '../core/route';
import type { RouteProfile } from '../core/profile';

export const OCCL_IDS = ['none', 'bridge', 'arch', 'house', 'roof', 'cutaway', 'glass', 'pillars', 'walls', 'dark', 'reveal', 'decoy'] as const;
export type OcclId = (typeof OCCL_IDS)[number];
export type Strength = 1 | 2 | 3;

export interface Box extends Rect {
  y0: number;
  y1: number;
  /** solid hides; cutaway dissolves around the head; glass only dims. */
  kind: 'solid' | 'cutaway' | 'glass';
  role: 'roof' | 'wall' | 'pillar';
}

export interface OcclPlan {
  id: OcclId;
  strength: Strength;
  boxes: Box[];
  /** Bright marks on top of a roof, one per corner underneath. */
  studs: { x: number; z: number; y: number }[];
  /** Lights on the road at corners (they show through the dark). */
  lamps: { x: number; z: number }[];
  /** Thin posts that carry an open roof (decoration: too thin to hide anything). */
  posts: { x: number; z: number; h: number }[];
  /** World units one can see beyond the head, or null for the level's own air. */
  sight: number | null;
  /** The road exists only this far ahead of the head (world units along the journey), or null. */
  reveal: number | null;
  /** Cues to add to the chart before the world is built (decoy roads). */
  cues: ChartCue[];
  /** Ground the scenery must keep off. */
  clear: Rect[];
  /** Corners that lie under a roof or inside a building. */
  covered: number;
  /** How many devices were placed. */
  count: number;
}

const pick = <T>(s: Strength, a: T, b: T, c: T): T => (s === 1 ? a : s === 2 ? b : c);

/** Height of a low tunnel: the head (top at about 0.65) passes under it. */
export const TUNNEL_H = 1.25;
const WALL_T = 0.16;

function empty(id: OcclId, strength: Strength): OcclPlan {
  return { id, strength, boxes: [], studs: [], lamps: [], posts: [], sight: null, reveal: null, cues: [], clear: [], covered: 0, count: 0 };
}

/** Beats at which a device of `len` beats may start: inside each phrase, clear of its checkpoint. */
export function windows(chart: Chart, route: Route, len: number): { a: number; b: number }[] {
  const out: { a: number; b: number }[] = [];
  const ph = chart.phrases.map((p) => p.beat).filter((b) => b < chart.finishBeat);
  ph.push(chart.finishBeat);
  const cornerBeats = route.corners.map((c) => c.beat);
  const clearOfCorners = (b: number) => cornerBeats.every((c) => Math.abs(c - b) > 0.12);
  for (let i = 0; i + 1 < ph.length; i++) {
    const b0 = ph[i];
    const span = ph[i + 1] - b0;
    // the opening phrase teaches the level and the last one lands it: both stay open
    if (b0 < chart.startBeat + 4 || ph[i + 1] >= chart.finishBeat - 1e-6 || span < len + 6) continue;
    // one device per phrase, a little before its middle
    const base = Math.round(b0 + span * (7 / 16));
    // edges fall between corners, never on one
    const shift = [0.25, 0.1, 0.4, 0.6, -0.15].find((s) => clearOfCorners(base + s) && clearOfCorners(base + s + len));
    if (shift === undefined) continue;
    const a = base + shift;
    // four beats of open road after every checkpoint
    if (a < b0 + 4 || a + len > ph[i + 1] - 0.5) continue;
    out.push({ a, b: a + len });
  }
  return out;
}

function boundsBetween(route: Route, tA: number, tB: number, grow: number): Rect {
  const r: Rect = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
  for (const [x, z] of route.outlineBetween(tA, tB, grow)) {
    r.minX = Math.min(r.minX, x);
    r.maxX = Math.max(r.maxX, x);
    r.minZ = Math.min(r.minZ, z);
    r.maxZ = Math.max(r.maxZ, z);
  }
  return r;
}

/**
 * A low building over a piece of road: four walls and a flat roof. Wherever the road crosses a
 * wall there is an opening, so the way in and the way out are doors by construction and no wall
 * can ever stand on the corridor.
 */
function house(r: Rect, road: Rect[], boxes: Box[], height = TUNNEL_H): void {
  const g = 0.2;
  const wall = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    if (maxX - minX > 0.05 && maxZ - minZ > 0.05) boxes.push({ minX, maxX, minZ, maxZ, y0: 0, y1: height, kind: 'solid', role: 'wall' });
  };
  /** A wall along x at z = fixed (or along z at x = fixed), from `from` to `to`. */
  const face = (alongX: boolean, fixed: number, from: number, to: number) => {
    const a = fixed - WALL_T / 2;
    const b = fixed + WALL_T / 2;
    const piece = (p: number, q: number) => (alongX ? wall(p, q, a, b) : wall(a, b, p, q));
    const gaps: [number, number][] = [];
    for (const q of road) {
      const lo = alongX ? q.minZ : q.minX;
      const hi = alongX ? q.maxZ : q.maxX;
      if (b <= lo - g || a >= hi + g) continue;
      gaps.push(alongX ? [q.minX - g, q.maxX + g] : [q.minZ - g, q.maxZ + g]);
    }
    gaps.sort((x, y) => x[0] - y[0]);
    let at = from;
    for (const [p, q] of gaps) {
      if (p > at) piece(at, Math.min(p, to));
      at = Math.max(at, q);
      if (at >= to) break;
    }
    if (at < to) piece(at, to);
  };
  const inset = WALL_T / 2;
  // west (minX) and east (maxX) faces run along z; south (minZ) and north (maxZ) run along x
  face(false, r.minX + inset, r.minZ, r.maxZ);
  face(false, r.maxX - inset, r.minZ, r.maxZ);
  face(true, r.minZ + inset, r.minX, r.maxX);
  face(true, r.maxZ - inset, r.minX, r.maxX);
  boxes.push({ ...r, y0: height - 0.18, y1: height, kind: 'solid', role: 'roof' });
}

function segLength(s: Segment): number {
  return Math.abs(s.x1 - s.x0) + Math.abs(s.z1 - s.z0);
}

/** Every n-th item, starting a little way in. */
function everyNth<T>(list: T[], n: number, first = 1): T[] {
  return list.filter((_, i) => i >= first && (i - first) % n === 0);
}

export function planOcclusion(id: OcclId, strength: Strength, chart: Chart, route: Route, profile: RouteProfile): OcclPlan {
  const plan = empty(id, strength);
  const tempo = route.tempo;
  const tStart = tempo.beatToSec(chart.startBeat + 6);
  const tEnd = tempo.beatToSec(chart.finishBeat - 6);
  const inPlay = (t: number) => t > tStart && t < tEnd;
  const segs = route.segments.filter((s) => inPlay(s.t0) && inPlay(s.t1));
  const corners = route.corners.filter((c) => inPlay(c.t));
  const hwAt = (c: Corner) => Math.max(route.segments[c.index].halfWidth, route.segments[Math.min(route.segments.length - 1, c.index + 1)].halfWidth);

  switch (id) {
    case 'none':
      break;

    // ---------------------------------------------------------------- a short tunnel on a straight
    case 'bridge': {
      const len = pick(strength, 1.2, 1.6, 2.0);
      // the same straights at every strength; the camera sways, so keep well clear of both corners
      const eligible = segs.filter((s) => segLength(s) >= 2.0 + 2 * (s.halfWidth + 1.1));
      for (const s of everyNth(eligible, pick(strength, 4, 3, 2), 0)) {
        const mx = (s.x0 + s.x1) / 2;
        const mz = (s.z0 + s.z1) / 2;
        const w = s.halfWidth + 0.45;
        const r: Rect = s.axis === AXIS_X ? { minX: mx - len / 2, maxX: mx + len / 2, minZ: mz - w, maxZ: mz + w } : { minX: mx - w, maxX: mx + w, minZ: mz - len / 2, maxZ: mz + len / 2 };
        house(r, route.rects, plan.boxes);
        plan.clear.push(r);
        plan.count++;
      }
      break;
    }

    // ---------------------------------------------------------------- a gatehouse right on a corner
    case 'arch': {
      const chosen = everyNth(corners, pick(strength, 5, 3, 2), 2);
      for (const c of chosen) {
        const before = route.segments[c.index];
        const after = route.segments[c.index + 1];
        if (!after) continue;
        const r0 = hwAt(c) + 0.5;
        // the building must not swallow the corners next to this one
        if (segLength(before) < r0 + before.halfWidth + 0.5 || segLength(after) < r0 + after.halfWidth + 0.5) continue;
        const r: Rect = { minX: c.x - r0, maxX: c.x + r0, minZ: c.z - r0, maxZ: c.z + r0 };
        house(r, route.rects, plan.boxes);
        plan.studs.push({ x: c.x, z: c.z, y: TUNNEL_H });
        plan.clear.push(r);
        plan.covered++;
        plan.count++;
      }
      break;
    }

    // ---------------------------------------------------------------- roofs and buildings over a few beats
    case 'house':
    case 'roof':
    case 'cutaway':
    case 'glass': {
      const len = pick(strength, 1.5, 2.5, 4);
      for (const w of windows(chart, route, len)) {
        const tA = tempo.beatToSec(w.a);
        const tB = tempo.beatToSec(w.b);
        const r = boundsBetween(route, tA, tB, 0.45);
        const under = route.corners.filter((c) => c.t > tA && c.t < tB);
        if (id === 'house') {
          house(r, route.rects, plan.boxes);
          for (const c of under) plan.studs.push({ x: c.x, z: c.z, y: TUNNEL_H });
        } else {
          // an open roof on posts: high enough that the ribbon's sparks pass under it
          const y1 = id === 'cutaway' ? 2.8 : 2.05;
          plan.boxes.push({ ...r, y0: y1 - 0.15, y1, kind: id === 'roof' ? 'solid' : id === 'cutaway' ? 'cutaway' : 'glass', role: 'roof' });
          for (const [x, z] of [[r.minX, r.minZ], [r.maxX, r.minZ], [r.maxX, r.maxZ], [r.minX, r.maxZ]]) {
            const px = x + Math.sign((r.minX + r.maxX) / 2 - x) * 0.2;
            const pz = z + Math.sign((r.minZ + r.maxZ) / 2 - z) * 0.2;
            if (profile.distToPath(px, pz) > 0.4) plan.posts.push({ x: px, z: pz, h: y1 - 0.15 });
          }
          if (id === 'roof') for (const c of under) plan.studs.push({ x: c.x, z: c.z, y: y1 });
        }
        plan.clear.push(r);
        plan.covered += under.length;
        plan.count++;
      }
      break;
    }

    // ---------------------------------------------------------------- columns between the camera and the road
    case 'pillars': {
      // A column hides what lies behind it as the camera sees it: up the screen, along the diagonal.
      // To cover the head at a point P of a straight it stands beside the road, one road-width
      // towards the camera; on this staircase of a route that only fits late in a straight.
      const half = 0.3;
      const long = segs.filter((s) => segLength(s) >= (route.segments[s.index - 1]?.halfWidth ?? s.halfWidth) + s.halfWidth * 2 + 2.6);
      for (const s of everyNth(long, pick(strength, 3, 2, 1), 0)) {
        const prev = route.segments[s.index - 1];
        const next = route.segments[s.index + 1];
        const off = s.halfWidth + half + 0.12;
        const need = (prev?.halfWidth ?? s.halfWidth) + half + 0.3 + off;
        const len = segLength(s);
        // the hidden spot lies between corners, clear of the next corner's pad
        const d = Math.max(need, len * 0.55);
        if (d > len - (next?.halfWidth ?? s.halfWidth) - 0.5) continue;
        const px = s.axis === AXIS_X ? s.x0 + d : s.x0;
        const pz = s.axis === AXIS_X ? s.z0 : s.z0 + d;
        const x = px - off;
        const z = pz - off;
        if (profile.distToPath(x, z) < half + 0.08) continue;
        plan.boxes.push({ minX: x - half, maxX: x + half, minZ: z - half, maxZ: z + half, y0: -0.4, y1: pick(strength, 2.6, 3.0, 3.4), kind: 'solid', role: 'pillar' });
        plan.clear.push({ minX: x - half - 0.3, maxX: x + half + 0.3, minZ: z - half - 0.3, maxZ: z + half + 0.3 });
        plan.count++;
      }
      break;
    }

    // ---------------------------------------------------------------- walls along both edges of every straight
    case 'walls': {
      const h = pick(strength, 0.5, 0.7, 0.9);
      for (const s of segs) {
        const prev = route.segments[s.index - 1];
        const next = route.segments[s.index + 1];
        const padA = (prev?.halfWidth ?? s.halfWidth) + 0.15;
        const padB = (next?.halfWidth ?? s.halfWidth) + 0.15;
        const off = s.halfWidth + 0.14;
        if (s.axis === AXIS_X) {
          const a = s.x0 + padA;
          const b = s.x1 - padB;
          if (b - a < 0.6) continue;
          for (const k of [-1, 1]) plan.boxes.push({ minX: a, maxX: b, minZ: s.z0 + k * off - 0.07, maxZ: s.z0 + k * off + 0.07, y0: -0.3, y1: h, kind: 'solid', role: 'wall' });
        } else {
          const a = s.z0 + padA;
          const b = s.z1 - padB;
          if (b - a < 0.6) continue;
          for (const k of [-1, 1]) plan.boxes.push({ minX: s.x0 + k * off - 0.07, maxX: s.x0 + k * off + 0.07, minZ: a, maxZ: b, y0: -0.3, y1: h, kind: 'solid', role: 'wall' });
        }
        plan.count++;
      }
      break;
    }

    // ---------------------------------------------------------------- less to see, nothing in the way
    case 'dark':
      plan.sight = pick(strength, 12, 9, 6.5);
      for (const c of route.corners) plan.lamps.push({ x: c.x, z: c.z });
      plan.count = 1;
      break;

    case 'reveal':
      plan.reveal = pick(strength, 9, 6.5, 4.5);
      plan.count = 1;
      break;

    // ---------------------------------------------------------------- roads that lead nowhere
    case 'decoy':
      for (const c of everyNth(corners, pick(strength, 6, 4, 2), 2)) {
        plan.cues.push({ beat: c.beat, type: 'decoy', value: 6 });
        plan.count++;
      }
      break;
  }
  return plan;
}
