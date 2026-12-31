import { AXIS_X, AXIS_Z, type Axis, type Chart } from './types';
import { SpeedMap, TempoMap } from './tempo';

export interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface Segment {
  index: number;
  axis: Axis;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** Song time at which the ideal head enters / leaves this segment. */
  t0: number;
  t1: number;
  halfWidth: number;
  rect: Rect;
}

export interface Corner {
  index: number;
  x: number;
  z: number;
  t: number;
  beat: number;
  /** Axis travelled after this corner. */
  axisAfter: Axis;
  /** Real timing tolerance (s) derived from geometry: lateral room on the next segment / speed. */
  toleranceSec: number;
}

export interface RoutePickup {
  id: number;
  x: number;
  z: number;
  t: number;
  beat: number;
}

export interface RouteObstacle {
  id: number;
  kind: string;
  x: number;
  z: number;
  /** Circle obstacles use radius; gates use the box. */
  radius: number;
  box?: Rect;
  /** Solid while song time < openTime (undefined = always solid). */
  openTime?: number;
  t: number;
  beat: number;
  axis: Axis;
}

export interface RoutePoint {
  x: number;
  z: number;
  axis: Axis;
  segIndex: number;
}

export interface Route {
  chart: Chart;
  tempo: TempoMap;
  speed: SpeedMap;
  segments: Segment[];
  corners: Corner[];
  rects: Rect[];
  pickups: RoutePickup[];
  obstacles: RouteObstacle[];
  headRadius: number;
  startTime: number;
  finishTime: number;
  /** Total ideal distance from start to finish. */
  length: number;
  startPad: number;
  bounds: Rect;
  turnTimes: number[];
  pointAtTime(t: number): RoutePoint;
  /** Polygon (counter-clockwise seen from +Y... a simple closed loop) of the walkable slab between two song times. */
  outlineBetween(tA: number, tB: number, grow?: number): [number, number][];
  toleranceMsAtBeat(beat: number): number;
}

const START_PAD = 2.4;

function lookup<T extends { beat: number }>(list: T[], beat: number): T {
  let cur = list[0];
  for (const p of list) {
    if (p.beat <= beat + 1e-9) cur = p;
    else break;
  }
  return cur;
}

export function buildRoute(chart: Chart): Route {
  const tempo = new TempoMap(chart.tempoMap, chart.beatZeroSec);
  const speed = new SpeedMap(
    chart.speedMap.map((p) => ({ sec: tempo.beatToSec(p.beat), speed: p.unitsPerSec })),
  );
  const headRadius = chart.meta.headRadius ?? 0.2;
  const startTime = tempo.beatToSec(chart.startBeat);
  const finishTime = tempo.beatToSec(chart.finishBeat);
  const padBeats = chart.meta.finishPadBeats ?? 3;
  const endTime = tempo.beatToSec(chart.finishBeat + padBeats);
  const tolList = [...chart.tolerance].sort((a, b) => a.beat - b.beat);
  const toleranceMsAtBeat = (beat: number) => lookup(tolList, beat).ms;

  const turnBeats = chart.turns.map((t) => t.beat);
  const turnTimes = turnBeats.map((b) => tempo.beatToSec(b));
  const boundsT = [startTime, ...turnTimes, endTime];
  const boundsBeat = [chart.startBeat, ...turnBeats, chart.finishBeat + padBeats];

  const segments: Segment[] = [];
  let axis: Axis = chart.initialAxis === 'x' ? AXIS_X : AXIS_Z;
  let x = 0;
  let z = 0;
  for (let i = 0; i < boundsT.length - 1; i++) {
    const len = speed.distanceAt(boundsT[i + 1]) - speed.distanceAt(boundsT[i]);
    const x1 = axis === AXIS_X ? x + len : x;
    const z1 = axis === AXIS_Z ? z + len : z;
    const tolSec = toleranceMsAtBeat(boundsBeat[i]) / 1000;
    const halfWidth = Math.max(headRadius * 1.5, speed.speedAt(boundsT[i]) * tolSec);
    segments.push({
      index: i,
      axis,
      x0: x,
      z0: z,
      x1,
      z1,
      t0: boundsT[i],
      t1: boundsT[i + 1],
      halfWidth,
      rect: { minX: 0, maxX: 0, minZ: 0, maxZ: 0 },
    });
    x = x1;
    z = z1;
    axis = (1 - axis) as Axis;
  }

  // Corridor rectangles with square corner joins: each rectangle is extended by the
  // neighbouring segment's half-width so the corner pad is exactly as wide as the next lane.
  segments.forEach((s, i) => {
    const back = i === 0 ? START_PAD : segments[i - 1].halfWidth;
    const front = i === segments.length - 1 ? s.halfWidth : segments[i + 1].halfWidth;
    s.rect =
      s.axis === AXIS_X
        ? { minX: s.x0 - back, maxX: s.x1 + front, minZ: s.z0 - s.halfWidth, maxZ: s.z0 + s.halfWidth }
        : { minX: s.x0 - s.halfWidth, maxX: s.x0 + s.halfWidth, minZ: s.z0 - back, maxZ: s.z1 + front };
  });

  const corners: Corner[] = turnTimes.map((t, i) => {
    const next = segments[i + 1];
    return {
      index: i,
      x: next.x0,
      z: next.z0,
      t,
      beat: turnBeats[i],
      axisAfter: next.axis,
      toleranceSec: next.halfWidth / speed.speedAt(t),
    };
  });

  const pointAtTime = (t: number): RoutePoint => {
    const tc = Math.min(Math.max(t, startTime), endTime);
    let lo = 0;
    let hi = segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (segments[mid].t1 <= tc) lo = mid + 1;
      else hi = mid;
    }
    const s = segments[lo];
    const d = speed.distanceAt(tc) - speed.distanceAt(s.t0);
    return {
      x: s.axis === AXIS_X ? s.x0 + d : s.x0,
      z: s.axis === AXIS_Z ? s.z0 + d : s.z0,
      axis: s.axis,
      segIndex: lo,
    };
  };

  const pickups: RoutePickup[] = chart.pickups.map((p, id) => {
    const t = tempo.beatToSec(p.beat);
    const pt = pointAtTime(t);
    return { id, x: pt.x, z: pt.z, t, beat: p.beat };
  });

  const obstacles: RouteObstacle[] = (chart.obstacles ?? []).map((o, id) => {
    const t = tempo.beatToSec(o.beat);
    const pt = pointAtTime(t);
    const ox = pt.axis === AXIS_Z ? pt.x + o.lateral : pt.x;
    const oz = pt.axis === AXIS_X ? pt.z + o.lateral : pt.z;
    const out: RouteObstacle = { id, kind: o.kind, x: ox, z: oz, radius: o.radius, t, beat: o.beat, axis: pt.axis };
    if (o.opensAtBeat !== undefined) out.openTime = tempo.beatToSec(o.opensAtBeat);
    if (o.halfDepth !== undefined && o.halfSpan !== undefined) {
      out.box =
        pt.axis === AXIS_X
          ? { minX: ox - o.halfDepth, maxX: ox + o.halfDepth, minZ: oz - o.halfSpan, maxZ: oz + o.halfSpan }
          : { minX: ox - o.halfSpan, maxX: ox + o.halfSpan, minZ: oz - o.halfDepth, maxZ: oz + o.halfDepth };
    }
    return out;
  });

  const bounds: Rect = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
  for (const s of segments) {
    bounds.minX = Math.min(bounds.minX, s.rect.minX);
    bounds.maxX = Math.max(bounds.maxX, s.rect.maxX);
    bounds.minZ = Math.min(bounds.minZ, s.rect.minZ);
    bounds.maxZ = Math.max(bounds.maxZ, s.rect.maxZ);
  }

  /**
   * Outline of the corridor union between two song times. The route only ever travels
   * +X or +Z, so the union of the rectangles is a staircase polygon with two monotone chains:
   * the "high-Z / low-X" side and the "low-Z / high-X" side.
   */
  const outlineBetween = (tA: number, tB: number, grow = 0): [number, number][] => {
    const a = pointAtTime(tA);
    const b = pointAtTime(tB);
    const fullStart = tA <= startTime;
    const fullEnd = tB >= endTime;
    const sa = segments[a.segIndex];
    const sb = segments[b.segIndex];
    const upper: [number, number][] = [];
    const lower: [number, number][] = [];
    // start cap
    {
      const along = fullStart ? -START_PAD - grow : 0;
      const w = sa.halfWidth + grow;
      if (sa.axis === AXIS_X) {
        upper.push([a.x + along, a.z + w]);
        lower.push([a.x + along, a.z - w]);
      } else {
        upper.push([a.x - w, a.z + along]);
        lower.push([a.x + w, a.z + along]);
      }
    }
    for (let i = a.segIndex; i < b.segIndex; i++) {
      const s = segments[i];
      const n = segments[i + 1];
      const wX = (s.axis === AXIS_X ? s.halfWidth : n.halfWidth) + grow;
      const wZ = (s.axis === AXIS_Z ? s.halfWidth : n.halfWidth) + grow;
      upper.push([n.x0 - wZ, n.z0 + wX]);
      lower.push([n.x0 + wZ, n.z0 - wX]);
    }
    // end cap
    {
      const along = fullEnd ? sb.halfWidth + grow : 0;
      const w = sb.halfWidth + grow;
      if (sb.axis === AXIS_X) {
        upper.push([b.x + along, b.z + w]);
        lower.push([b.x + along, b.z - w]);
      } else {
        upper.push([b.x - w, b.z + along]);
        lower.push([b.x + w, b.z + along]);
      }
    }
    return [...lower, ...upper.reverse()];
  };

  return {
    chart,
    tempo,
    speed,
    segments,
    corners,
    rects: segments.map((s) => s.rect),
    pickups,
    obstacles,
    headRadius,
    startTime,
    finishTime,
    length: speed.distanceAt(finishTime),
    startPad: START_PAD,
    bounds,
    turnTimes,
    pointAtTime,
    outlineBetween,
    toleranceMsAtBeat,
  };
}

/** Is the point on walkable geometry? (centre-of-mass support test) */
export function isSupported(rects: Rect[], x: number, z: number, eps = 1e-9): boolean {
  for (const r of rects) {
    if (x >= r.minX - eps && x <= r.maxX + eps && z >= r.minZ - eps && z <= r.maxZ + eps) return true;
  }
  return false;
}

/**
 * Continuous support sweep for an axis-aligned move. Returns the distance that can be
 * travelled before support is lost (Infinity if the whole move is supported).
 * Exact for a union of axis-aligned rectangles, so the result does not depend on frame rate.
 */
export function supportedDistance(rects: Rect[], x: number, z: number, axis: Axis, len: number): number {
  const eps = 1e-7;
  const start = axis === AXIS_X ? x : z;
  const perp = axis === AXIS_X ? z : x;
  const end = start + len;
  const spans: [number, number][] = [];
  for (const r of rects) {
    const pMin = axis === AXIS_X ? r.minZ : r.minX;
    const pMax = axis === AXIS_X ? r.maxZ : r.maxX;
    if (perp < pMin - eps || perp > pMax + eps) continue;
    const a = axis === AXIS_X ? r.minX : r.minZ;
    const b = axis === AXIS_X ? r.maxX : r.maxZ;
    if (b < start - eps || a > end + eps) continue;
    spans.push([a, b]);
  }
  spans.sort((p, q) => p[0] - q[0]);
  let cur = start;
  let covered = false;
  for (const [a, b] of spans) {
    if (a > cur + eps) break;
    covered = true;
    if (b > cur) cur = b;
    if (cur >= end) return Infinity;
  }
  if (!covered) return 0;
  return cur >= end ? Infinity : cur - start;
}
