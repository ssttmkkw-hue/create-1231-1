/**
 * The bent world: every vertex is moved, in the vertex shader, by a function of where it stands along
 * the journey. The game itself stays flat — route, collision and timing know nothing of it — so a
 * drop, a slope, a wider or narrower zigzag or a curving route cost no rule anything. What the player
 * sees is the flat level drawn through a continuous one-to-one map, so "on the road" means the same
 * in both.
 *
 * In journey coordinates (u forward, v sideways, y up) a point is drawn at
 *   u' = u,   v' = v · s(u) + c(u),   y' = y + h(u)
 * where s, the slope of c, and h each change by a step, smoothed over a width, at every event:
 *   h  the ground level                       (a step down = a drop; a wide one = a slope)
 *   s  how far the zigzag reaches sideways    (1 = right-angle corners; <1 wider corners; >1 sharper)
 *   c' the heading of the whole route         (the journey curves left or right)
 *
 * This file is the single source of those formulas: the shader text and the same arithmetic in
 * TypeScript (for the camera, the head's jump and the tests).
 */

export interface BendEvent {
  /** Journey distance at which the change begins. */
  u: number;
  /** Length over which it happens (world units along the journey). */
  w: number;
  /** Change of ground level. */
  dH?: number;
  /** Change of the sideways scale. */
  dS?: number;
  /** Change of the heading (sideways units per unit forward). */
  dK?: number;
  /** The road is missing this far before the change … */
  gapBefore?: number;
  /** … and this far after it (a jump). */
  gapAfter?: number;
}

export const MAX_BENDS = 8;
const SLOTS = 1 + MAX_BENDS * 2;
const data = new Float32Array(SLOTS * 4);
export const bendUniform = { value: data };

/** The road of the test field, assembled from tiles: how they arrive. */
export interface TileMotion {
  /** Journey distance over which a tile travels into place. */
  span: number;
  /** 0 rises from below, 1 falls from above, 2 slides in from the sides. */
  style: number;
  /** How far away it starts (world units). */
  amount: number;
}

let events: BendEvent[] = [];

export function setBend(list: BendEvent[], tiles: TileMotion | null = null): void {
  if (list.length > MAX_BENDS) throw new Error(`at most ${MAX_BENDS} bends`);
  events = list.map((e) => ({ ...e }));
  data.fill(0);
  data.set([events.length, tiles?.span ?? 1, tiles?.style ?? 0, tiles?.amount ?? 0], 0);
  events.forEach((e, i) => {
    data.set([e.u, Math.max(e.w, 1e-3), e.dH ?? 0, e.dS ?? 0], 4 + i * 8);
    data.set([e.dK ?? 0, e.gapBefore ?? 0, e.gapAfter ?? 0, 0], 8 + i * 8);
  });
}

export function resetBend(): void {
  setBend([]);
}

export function bendEvents(): readonly BendEvent[] {
  return events;
}

export interface Bent {
  /** Ground level. */
  h: number;
  /** Sideways scale. */
  s: number;
  /** Sideways offset of the route's axis. */
  c: number;
  /** Slope of that offset: the heading of the journey, as tan(angle). */
  k: number;
}

/** The map at journey distance u (same arithmetic as BEND_VERTEX). */
export function bendAt(u: number, list: readonly BendEvent[] = events): Bent {
  let h = 0;
  let s = 1;
  let c = 0;
  let k = 0;
  for (const e of list) {
    const w = Math.max(e.w, 1e-3);
    const x = (u - e.u) / w;
    const t = Math.min(1, Math.max(0, x));
    const sm = t * t * (3 - 2 * t);
    h += (e.dH ?? 0) * sm;
    s += (e.dS ?? 0) * sm;
    k += (e.dK ?? 0) * sm;
    c += (e.dK ?? 0) * w * (x < 1 ? t * t * t * (1 - 0.5 * t) : x - 0.5);
  }
  return { h, s, c, k };
}

const S = Math.SQRT1_2;

/** Where a point of the flat level is drawn: the displacement to add to it. */
export function bendPoint(x: number, z: number, list: readonly BendEvent[] = events): { dx: number; dy: number; dz: number } {
  if (!list.length) return { dx: 0, dy: 0, dz: 0 };
  const u = (x + z) * S;
  const v = (x - z) * S;
  const b = bendAt(u, list);
  const dv = v * (b.s - 1) + b.c;
  return { dx: dv * S, dy: b.h, dz: -dv * S };
}

/** Is the road missing at journey distance u (inside the gap of a jump)? */
export function inGap(u: number, list: readonly BendEvent[] = events): boolean {
  for (const e of list) {
    const before = e.gapBefore ?? 0;
    if (before > 0 && u > e.u - before && u < e.u + e.w + (e.gapAfter ?? 0)) return true;
  }
  return false;
}

/**
 * How far above the ground under it the head is while it jumps a gap: it leaves the edge, rises a
 * little, and comes down on the far side. Zero everywhere else.
 */
export function jumpLift(u: number, list: readonly BendEvent[] = events): number {
  for (const e of list) {
    const before = e.gapBefore ?? 0;
    if (before <= 0) continue;
    const u0 = e.u - before;
    const u1 = e.u + e.w + (e.gapAfter ?? 0);
    if (u <= u0 || u >= u1) continue;
    const x = (u - u0) / (u1 - u0);
    const dH = e.dH ?? 0;
    const hop = 0.45 + Math.abs(dH) * 0.12;
    // height above the take-off level: falling faster and faster for a drop, a rise that levels off for a step up
    const path = (dH <= 0 ? dH * x * x : dH * (1 - (1 - x) * (1 - x))) + hop * 4 * x * (1 - x);
    const t = Math.min(1, Math.max(0, (u - e.u) / Math.max(e.w, 1e-3)));
    return path - dH * t * t * (3 - 2 * t);
  }
  return 0;
}

export const BEND_PARS_VERTEX = /* glsl */ `
  uniform vec4 uBend[${SLOTS}];
  #ifdef ATMOS_TILES
    uniform vec4 uAtmos[10];
    attribute vec4 aTile;
  #endif`;

/** After `vAir` (the flat world position) is known; rewrites mvPosition and gl_Position. */
export const BEND_VERTEX = /* glsl */ `
  {
    bool bMoved = false;
    #ifdef ATMOS_TILES
    {
      // a tile of the road travels into place as the front (a little ahead of the head) reaches it
      float tp = ((aTile.x + aTile.y) * 0.70710678 - uAtmos[7].w) / uBend[0].y + aTile.z * 0.3;
      if (tp >= 1.0) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      } else if (tp > 0.0) {
        float te = tp * tp * (2.7 * tp - 1.7);
        vec3 td = vec3(aTile.x - vAir.x, 0.0, aTile.y - vAir.z) * tp * tp;
        if (uBend[0].z < 0.5) td.y -= te * uBend[0].w;
        else if (uBend[0].z < 1.5) td.y += te * uBend[0].w * 1.2;
        else {
          td.x += te * uBend[0].w * aTile.w * 0.70710678;
          td.z -= te * uBend[0].w * aTile.w * 0.70710678;
          td.y -= tp * tp * 1.2;
        }
        mvPosition.xyz += mat3(viewMatrix) * td;
        bMoved = true;
      }
      if (tp < 1.0) {
    #endif
    if (uBend[0].x > 0.5) {
      float bu = (vAir.x + vAir.z) * 0.70710678;
      float bv = (vAir.x - vAir.z) * 0.70710678;
      float bh = 0.0;
      float bs = 1.0;
      float bc = 0.0;
      for (int i = 0; i < ${MAX_BENDS}; i++) {
        if (float(i) >= uBend[0].x) break;
        vec4 ba = uBend[1 + 2 * i];
        vec4 bb = uBend[2 + 2 * i];
        float bx = (bu - ba.x) / ba.y;
        float bt = clamp(bx, 0.0, 1.0);
        float bm = bt * bt * (3.0 - 2.0 * bt);
        bh += ba.z * bm;
        bs += ba.w * bm;
        bc += bb.x * ba.y * (bx < 1.0 ? bt * bt * bt * (1.0 - 0.5 * bt) : bx - 0.5);
      }
      float bdv = (bv * (bs - 1.0) + bc) * 0.70710678;
      mvPosition.xyz += mat3(viewMatrix) * vec3(bdv, bh, -bdv);
      bMoved = true;
    }
    if (bMoved) gl_Position = projectionMatrix * mvPosition;
    #ifdef ATMOS_TILES
      }
    }
    #endif
  }`;

export const BEND_PARS_FRAGMENT = /* glsl */ `
  uniform vec4 uBend[${SLOTS}];`;

/**
 * Before the air is mixed in. The road and the trail are not drawn across the gap of a jump; and a
 * drop is shaded, because from behind and above its face cannot be seen: the ground just below the
 * edge lies in its shade, and the edge itself catches a little light.
 */
export const BEND_FRAGMENT = /* glsl */ `
  if (uBend[0].x > 0.5) {
    float gu = (vAir.x + vAir.z) * 0.70710678;
    for (int i = 0; i < ${MAX_BENDS}; i++) {
      if (float(i) >= uBend[0].x) break;
      vec4 ga = uBend[1 + 2 * i];
      vec4 gb = uBend[2 + 2 * i];
      #ifdef ATMOS_GAPS
        if (gb.y > 0.0 && gu > ga.x - gb.y && gu < ga.x + ga.y + gb.z) discard;
      #endif
      float gh = abs(ga.z);
      if (gh > ga.y) {
        float gx = gu - ga.x;
        float face = step(0.0, gx) * step(gx, ga.y);
        float below = step(ga.y, gx) * (1.0 - smoothstep(0.0, 1.5 * gh, gx - ga.y));
        float rim = step(gx, 0.0) * smoothstep(-0.4, 0.0, gx);
        outgoingLight *= 1.0 - 0.45 * face - (ga.z < 0.0 ? 0.36 * below : 0.0);
        outgoingLight += vec3(0.07) * rim;
      }
    }
  }`;
