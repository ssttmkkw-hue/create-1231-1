import type { RouteProfile } from '../core/profile';
import type { Corner, Rect, Route } from '../core/route';
import { AXIS_X, type Chart } from '../core/types';

/**
 * Where the scenery that misleads the eye goes (worlds 10 and 11). Pure geometry, no rendering:
 * the rectangles are drawn by worlds/simple.ts and checked by tests/unit/deceive.test.ts.
 * Nothing here touches the corridor or the judging.
 */

export const growRect = (r: Rect, g: number): Rect => ({ minX: r.minX - g, maxX: r.maxX + g, minZ: r.minZ - g, maxZ: r.maxZ + g });
export const inRect = (r: Rect, x: number, z: number): boolean => x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ;

/** How far a decoy road is tucked under the real one, so that the join shows no gap. */
export const DECOY_TUCK = 0.12;
/** Clear ground kept between the side of a decoy and any real road it passes. */
export const DECOY_CLEARANCE = 0.3;

/**
 * Decoy roads from the chart's 'decoy' cues. A cue on a corner gives a road that carries straight on
 * past it; a cue between corners gives a side road out of the middle of that straight. Each is as
 * long as its cue asks, but stops short of the real road, of another decoy and of anything `avoid`
 * names; one that would be shorter than 2.5 units is left out.
 */
export function decoyRects(chart: Chart, route: Route, profile: RouteProfile, avoid: (x: number, z: number) => boolean = () => false): Rect[] {
  const out: Rect[] = [];
  for (const cue of chart.cues) {
    if (cue.type !== 'decoy') continue;
    const t = route.tempo.beatToSec(cue.beat);
    const corner = route.corners.find((c) => Math.abs(c.t - t) < 1e-4);
    const at = corner ?? route.pointAtTime(t);
    const seg = corner ? route.segments[corner.index] : route.segments[route.pointAtTime(t).segIndex];
    const along = corner ? seg.axis : seg.axis === AXIS_X ? 1 : 0;
    const w = seg.halfWidth;
    const dx = along === AXIS_X ? 1 : 0;
    const dz = 1 - dx;
    // where the real road ends in that direction
    const edge = along === AXIS_X ? seg.rect.maxX - at.x : seg.rect.maxZ - at.z;
    const x0 = at.x + dx * edge;
    const z0 = at.z + dz * edge;
    let len = 0;
    const want = cue.value ?? 8;
    for (let d = 0.5; d <= want; d += 0.5) {
      const x = x0 + dx * d;
      const z = z0 + dz * d;
      // the first unit still touches the road it leaves
      const clear = d < 1 || [-1, 0, 1].every((k) => profile.distToPath(x + dz * k * (w + 0.05), z + dx * k * (w + 0.05)) > DECOY_CLEARANCE);
      if (!clear || avoid(x, z) || out.some((r) => inRect(growRect(r, w + 0.5), x, z))) break;
      len = d;
    }
    if (len < 2.5) continue;
    out.push({
      minX: dx ? x0 - DECOY_TUCK : x0 - w,
      maxX: dx ? x0 + len : x0 + w,
      minZ: dz ? z0 - DECOY_TUCK : z0 - w,
      maxZ: dz ? z0 + len : z0 + w,
    });
  }
  return out;
}

/** Roofs from the chart's 'cover' cues: one rectangle over everything the route does in that time, and the corners it hides. */
export function coverRects(chart: Chart, route: Route): { rect: Rect; corners: Corner[] }[] {
  const out: { rect: Rect; corners: Corner[] }[] = [];
  for (const cue of chart.cues) {
    if (cue.type !== 'cover') continue;
    const tA = route.tempo.beatToSec(cue.beat);
    const tB = route.tempo.beatToSec(cue.beat + (cue.value ?? 2));
    const rect: Rect = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
    for (const [x, z] of route.outlineBetween(tA, tB, 0.45)) {
      rect.minX = Math.min(rect.minX, x);
      rect.maxX = Math.max(rect.maxX, x);
      rect.minZ = Math.min(rect.minZ, z);
      rect.maxZ = Math.max(rect.maxZ, z);
    }
    out.push({ rect, corners: route.corners.filter((c) => c.t >= tA - 0.02 && c.t <= tB + 0.02) });
  }
  return out;
}
