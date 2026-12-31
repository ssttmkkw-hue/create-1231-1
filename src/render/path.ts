import * as THREE from 'three';
import type { Route } from '../core/route';

export interface PathStyle {
  /** Material for the walkable top (index 0) and for the chamfer + sides (index 1). */
  top: THREE.Material;
  side: THREE.Material;
  thickness: number;
  bevel: number;
  /** Brightness of the side just under the chamfer (glowing edges use less, so only the lip shines). */
  sideTop?: number;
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
  // sides darken towards the foot, so the slab reads as a solid standing in air
  const col: number[] = [];
  const idxTop: number[] = [];
  const idxSide: number[] = [];

  // --- top face (triangulated inner outline)
  const contour = inner.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  for (const [x, z] of inner) {
    pos.push(x, yTop, z);
    nor.push(0, 1, 0);
    col.push(1, 1, 1);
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
      const wall = normal[1] === 0 ? (style.sideTop ?? 1) : 1;
      const g = wall * (1 - 0.72 * Math.min(1, Math.max(0, (yTop - b - v[1]) / Math.max(1e-6, style.thickness - b))));
      col.push(g, g, g);
      uv.push(v[0] * style.uvScale, v[2] * style.uvScale);
    }
    // counter-clockwise seen from outside, so the faces towards the camera are the ones drawn
    if (flip > 0) idxSide.push(base, base + 1, base + 2, base, base + 2, base + 3);
    else idxSide.push(base, base + 2, base + 1, base, base + 3, base + 2);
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
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  style.side.vertexColors = true;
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

/**
 * Contact shade: a soft dark band on the surface below the path, following its outline. It grounds
 * the path where the shadow map is off or too coarse, and is one draw call.
 */
export function buildPathSkirt(route: Route, tA: number, tB: number, y: number, opts: { inner?: number; outer?: number; opacity?: number; color?: THREE.ColorRepresentation } = {}): THREE.Mesh {
  const rings = [opts.inner ?? -0.35, 0.1, (opts.outer ?? 1.5) * 0.45, opts.outer ?? 1.5].map((g) => route.outlineBetween(tA, tB, g));
  const alpha = [1, 0.85, 0.32, 0];
  const n = rings[0].length;
  const c = new THREE.Color(opts.color ?? 0x000000);
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  rings.forEach((ring, r) => {
    for (const [x, z] of ring) {
      pos.push(x, y, z);
      col.push(c.r, c.g, c.b, alpha[r]);
    }
  });
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = r * n + i;
      const b = r * n + j;
      idx.push(a, b, b + n, a, b + n, a + n);
    }
  }
  // the band under the slab itself
  const contour = rings[0].map(([x, z]) => new THREE.Vector2(x, z));
  for (const t of THREE.ShapeUtils.triangulateShape(contour, [])) idx.push(t[0], t[1], t[2]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: opts.opacity ?? 0.5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 1;
  return mesh;
}
