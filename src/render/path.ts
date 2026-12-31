import * as THREE from 'three';
import type { Route } from '../core/route';

export interface PathStyle {
  /** Material for the walkable top (index 0) and for the chamfer + sides (index 1). */
  top: THREE.Material;
  side: THREE.Material;
  thickness: number;
  bevel: number;
  /** World-space UV scale for the top texture. */
  uvScale: number;
}

/**
 * Build the walkable slab for [tA, tB] from the exact corridor outline, so what the
 * player sees is precisely what the simulation supports. Top is y = 0.
 */
export function buildPathSlab(route: Route, tA: number, tB: number, style: PathStyle, grow = 0, yTop = 0): THREE.Mesh {
  const b = style.bevel;
  const outer = route.outlineBetween(tA, tB, grow);
  const inner = route.outlineBetween(tA, tB, grow - b);
  const n = outer.length;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idxTop: number[] = [];
  const idxSide: number[] = [];

  // --- top face (triangulated inner outline)
  const contour = inner.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  for (const [x, z] of inner) {
    pos.push(x, yTop, z);
    nor.push(0, 1, 0);
    uv.push(x * style.uvScale, z * style.uvScale);
  }
  for (const [a, c, d] of tris) {
    // ensure the face points up (+Y): cross product of (c-a) x (d-a) must have +Y
    const ax = inner[c][0] - inner[a][0];
    const az = inner[c][1] - inner[a][1];
    const bx = inner[d][0] - inner[a][0];
    const bz = inner[d][1] - inner[a][1];
    if (az * bx - ax * bz > 0) idxTop.push(a, c, d);
    else idxTop.push(a, d, c);
  }

  // --- chamfer and vertical sides, one flat-shaded quad pair per outline edge
  const signedArea = outer.reduce((acc, p, i) => {
    const q = outer[(i + 1) % n];
    return acc + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const flip = signedArea > 0 ? 1 : -1;
  const yb = yTop - b;
  const y0 = yTop - style.thickness;
  const quad = (p: number[][], normal: [number, number, number]) => {
    const base = pos.length / 3;
    for (const v of p) {
      pos.push(v[0], v[1], v[2]);
      nor.push(...normal);
      uv.push(v[0] * style.uvScale, v[2] * style.uvScale);
    }
    if (flip > 0) idxSide.push(base, base + 2, base + 1, base, base + 3, base + 2);
    else idxSide.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ex = outer[j][0] - outer[i][0];
    const ez = outer[j][1] - outer[i][1];
    const len = Math.hypot(ex, ez) || 1;
    // outward normal in XZ
    const nx = (flip * ez) / len;
    const nz = (-flip * ex) / len;
    const k = Math.SQRT1_2;
    quad(
      [
        [inner[i][0], yTop, inner[i][1]],
        [inner[j][0], yTop, inner[j][1]],
        [outer[j][0], yb, outer[j][1]],
        [outer[i][0], yb, outer[i][1]],
      ],
      [nx * k, k, nz * k],
    );
    quad(
      [
        [outer[i][0], yb, outer[i][1]],
        [outer[j][0], yb, outer[j][1]],
        [outer[j][0], y0, outer[j][1]],
        [outer[i][0], y0, outer[i][1]],
      ],
      [nx, 0, nz],
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([...idxTop, ...idxSide]);
  geo.addGroup(0, idxTop.length, 0);
  geo.addGroup(idxTop.length, idxSide.length, 1);
  const mesh = new THREE.Mesh(geo, [style.top, style.side]);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}

/** A cut time near `beat` that sits in the middle of a straight (never on a corner pad). */
export function safeCutTime(route: Route, beat: number): number {
  const t = route.tempo.beatToSec(beat);
  let best = route.segments[0];
  let bestScore = -Infinity;
  for (const s of route.segments) {
    const mid = (s.t0 + s.t1) / 2;
    const score = (s.t1 - s.t0) - Math.abs(mid - t) * 1.5;
    if (score > bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return (best.t0 + best.t1) / 2;
}
