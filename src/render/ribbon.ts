import * as THREE from 'three';

interface P2 {
  x: number;
  z: number;
}

/**
 * Cross-section of the ribbon: (sideways -1..1, height 0..1, brightness). A low square bar with a
 * chamfer: dim walls, bright top, so it reads as a solid line laid on the road.
 */
const PROFILE: [number, number, number][] = [
  [-1, 0, 0.34],
  [-1, 0.8, 0.6],
  [-0.76, 1, 1.3],
  [0.76, 1, 1.3],
  [1, 0.8, 0.6],
  [1, 0, 0.34],
];
const BEND_STEPS = 6;
const MAX_CORNERS = 140;

/**
 * The luminous trail: one continuous mesh with stable width and swept, rounded corners.
 * Finished legs live in a static buffer that is rebuilt only when the player turns; the
 * leg under the head is a tiny dynamic buffer. Old geometry is dropped beyond MAX_CORNERS.
 */
export class Ribbon {
  readonly group = new THREE.Group();
  readonly halfWidth: number;
  private height: number;
  private y: number;
  private staticGeo = new THREE.BufferGeometry();
  private liveGeo = new THREE.BufferGeometry();
  private staticPos: Float32Array;
  private staticCol: Float32Array;
  private livePos: Float32Array;
  private liveCol: Float32Array;
  private builtCorners = -1;
  private builtFirst: P2 | null = null;
  private lastStart: { x: number; z: number; dist: number } | null = null;
  private colA = new THREE.Color();
  private colB = new THREE.Color();
  private tmp = new THREE.Color();
  private light: THREE.Vector3;

  constructor(opts: { halfWidth?: number; height?: number; y?: number; colorA: THREE.ColorRepresentation; colorB: THREE.ColorRepresentation; light?: THREE.Vector3 }) {
    this.light = opts.light ?? new THREE.Vector3(0, 1, 0);
    this.halfWidth = opts.halfWidth ?? 0.17;
    this.height = opts.height ?? 0.2;
    this.y = opts.y ?? 0.012;
    this.colA.set(opts.colorA);
    this.colB.set(opts.colorB);
    const quadsPerCorner = (PROFILE.length - 1) * (BEND_STEPS + 1);
    const maxVerts = MAX_CORNERS * quadsPerCorner * 6 + 64;
    this.staticPos = new Float32Array(maxVerts * 3);
    this.staticCol = new Float32Array(maxVerts * 3);
    this.livePos = new Float32Array((PROFILE.length - 1) * 6 * 3);
    this.liveCol = new Float32Array((PROFILE.length - 1) * 6 * 3);
    this.staticGeo.setAttribute('position', new THREE.BufferAttribute(this.staticPos, 3).setUsage(THREE.DynamicDrawUsage));
    this.staticGeo.setAttribute('color', new THREE.BufferAttribute(this.staticCol, 3).setUsage(THREE.DynamicDrawUsage));
    this.liveGeo.setAttribute('position', new THREE.BufferAttribute(this.livePos, 3).setUsage(THREE.DynamicDrawUsage));
    this.liveGeo.setAttribute('color', new THREE.BufferAttribute(this.liveCol, 3).setUsage(THREE.DynamicDrawUsage));
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
    // freshest near the head: the line glows where it is being drawn and calms down behind it
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        `#ifdef USE_FOG
          float trail = length(vAir.xz - uAtmos[8].xz);
          outgoingLight *= 0.86 + 0.75 * exp(-trail * 0.42);
        #endif
        #include <opaque_fragment>`,
      );
    };
    mat.customProgramCacheKey = () => 'ribbon';
    // Slight polygon offset: the ribbon rests on the path without z-fighting.
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -2;
    mat.polygonOffsetUnits = -2;
    for (const g of [this.staticGeo, this.liveGeo]) {
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      m.renderOrder = 2;
      m.castShadow = true;
      this.group.add(m);
    }
    this.staticGeo.setDrawRange(0, 0);
    this.liveGeo.setDrawRange(0, 0);
  }

  private colorAt(dist: number, brightness: number, out: Float32Array, o: number): void {
    const f = 0.5 + 0.5 * Math.sin(dist * 0.045);
    this.tmp.copy(this.colA).lerp(this.colB, f).multiplyScalar(brightness);
    out[o] = this.tmp.r;
    out[o + 1] = this.tmp.g;
    out[o + 2] = this.tmp.b;
  }

  /** Emit the quads between two cross-sections given as arrays of world points. */
  private emit(
    pos: Float32Array,
    col: Float32Array,
    v: number,
    a: [number, number, number][],
    b: [number, number, number][],
    distA: number,
    distB: number,
  ): number {
    // the wall on the light's side is brighter than the one in shade
    const last = PROFILE.length - 1;
    const wx = a[last][0] - a[0][0];
    const wz = a[last][2] - a[0][2];
    const side = ((wx * this.light.x + wz * this.light.z) / (Math.hypot(wx, wz) || 1)) * 0.55;
    for (let i = 0; i < PROFILE.length - 1; i++) {
      const lit = i === 0 ? 1 - side : i === last - 1 ? 1 + side : 1;
      const quad: [[number, number, number], number, number][] = [
        [a[i], distA, PROFILE[i][2]],
        [a[i + 1], distA, PROFILE[i + 1][2]],
        [b[i + 1], distB, PROFILE[i + 1][2]],
        [a[i], distA, PROFILE[i][2]],
        [b[i + 1], distB, PROFILE[i + 1][2]],
        [b[i], distB, PROFILE[i][2]],
      ];
      for (const [p, d, br] of quad) {
        pos[v * 3] = p[0];
        pos[v * 3 + 1] = p[1];
        pos[v * 3 + 2] = p[2];
        this.colorAt(d, br * lit, col, v * 3);
        v++;
      }
    }
    return v;
  }

  /** Cross-section centred at (x,z), spanning along the sideways unit vector (sx,sz). */
  private section(x: number, z: number, sx: number, sz: number): [number, number, number][] {
    const w = this.halfWidth;
    return PROFILE.map(([s, h]) => [x + sx * s * w, this.y + h * this.height, z + sz * s * w]);
  }

  /**
   * Update from the simulation trail (start point + every turn) and the rendered head position.
   */
  update(trail: P2[], head: P2, axis: 0 | 1): void {
    const first = trail[0];
    if (trail.length !== this.builtCorners || first !== this.builtFirst) {
      this.rebuildStatic(trail);
      this.builtCorners = trail.length;
      this.builtFirst = first;
    }
    // live leg: from just after the last bend to the head
    const ls = this.lastStart;
    if (!ls) return;
    const alongX = axis === 0;
    const len = alongX ? head.x - ls.x : head.z - ls.z;
    if (len <= 1e-4) {
      this.liveGeo.setDrawRange(0, 0);
      return;
    }
    // sideways vector: +Z for an X leg, -X for a Z leg (keeps the profile orientation continuous)
    const sx = alongX ? 0 : -1;
    const sz = alongX ? 1 : 0;
    const a = this.section(ls.x, ls.z, sx, sz);
    const b = this.section(alongX ? ls.x + len : ls.x, alongX ? ls.z : ls.z + len, sx, sz);
    const v = this.emit(this.livePos, this.liveCol, 0, a, b, ls.dist, ls.dist + len);
    this.liveGeo.attributes.position.needsUpdate = true;
    this.liveGeo.attributes.color.needsUpdate = true;
    this.liveGeo.setDrawRange(0, v);
  }

  private rebuildStatic(trail: P2[]): void {
    const w = this.halfWidth;
    const startIndex = Math.max(0, trail.length - MAX_CORNERS);
    let v = 0;
    let dist = 0;
    // Direction of leg i (from trail[i] to trail[i+1]) alternates; infer from the points.
    const legAlongX = (i: number): boolean => {
      const a = trail[i];
      const b = trail[i + 1];
      return Math.abs(b.x - a.x) >= Math.abs(b.z - a.z);
    };
    let sx0 = trail[startIndex].x;
    let sz0 = trail[startIndex].z;
    for (let i = startIndex; i < trail.length - 1; i++) {
      const c = trail[i + 1]; // corner at the end of this leg
      const alongX = legAlongX(i);
      const legLen = alongX ? c.x - sx0 : c.z - sz0;
      const next = trail[i + 2];
      // bend radius: the ribbon pivots about its inner edge; shrink on very short legs
      const nextLen = next ? Math.abs(next.x - c.x) + Math.abs(next.z - c.z) : Infinity;
      const r = Math.max(0, Math.min(w, legLen - 1e-3, nextLen / 2));
      const straight = Math.max(0, legLen - r);
      const sxv = alongX ? 0 : -1;
      const szv = alongX ? 1 : 0;
      if (straight > 1e-4) {
        const a = this.section(sx0, sz0, sxv, szv);
        const b = this.section(alongX ? sx0 + straight : sx0, alongX ? sz0 : sz0 + straight, sxv, szv);
        v = this.emit(this.staticPos, this.staticCol, v, a, b, dist, dist + straight);
      }
      dist += straight;
      // swept bend about the inner corner point
      // X leg -> Z leg: inner corner is (c.x - r, c.z + r); Z leg -> X leg: (c.x + r, c.z - r)
      const ix = alongX ? c.x - r : c.x + r;
      const iz = alongX ? c.z + r : c.z - r;
      // A point at sideways coordinate s (in the incoming leg's frame) sits (r/w)*(w - s*sign) from the pivot.
      let prev: [number, number, number][] | null = null;
      for (let k = 0; k <= BEND_STEPS; k++) {
        const ang = (k / BEND_STEPS) * (Math.PI / 2);
        // incoming X leg: sideways = +Z, inner side is +Z (s = +1); rotate from -Z toward +X around the pivot
        // incoming Z leg: sideways = -X, inner side is +X (s = -1); rotate from -X toward +Z around the pivot
        const sec: [number, number, number][] = PROFILE.map(([s, h]) => {
          const rad = alongX ? (r / w) * (w - s * w) : (r / w) * (w + s * w);
          const dx = alongX ? Math.sin(ang) * rad : -Math.cos(ang) * rad;
          const dz = alongX ? -Math.cos(ang) * rad : Math.sin(ang) * rad;
          return [ix + dx, this.y + h * this.height, iz + dz];
        });
        if (prev) v = this.emit(this.staticPos, this.staticCol, v, prev, sec, dist, dist + (r * Math.PI) / 2 / BEND_STEPS);
        if (k > 0) dist += (r * Math.PI) / 2 / BEND_STEPS;
        prev = sec;
      }
      // the next leg starts r beyond the corner
      sx0 = alongX ? c.x : c.x + r;
      sz0 = alongX ? c.z + r : c.z;
      if (!next) break;
    }
    if (trail.length === 1) {
      sx0 = trail[0].x;
      sz0 = trail[0].z;
    }
    this.lastStart = { x: sx0, z: sz0, dist };
    this.staticGeo.attributes.position.needsUpdate = true;
    this.staticGeo.attributes.color.needsUpdate = true;
    this.staticGeo.setDrawRange(0, v);
  }

  reset(): void {
    this.builtCorners = -1;
    this.builtFirst = null;
    this.lastStart = null;
    this.staticGeo.setDrawRange(0, 0);
    this.liveGeo.setDrawRange(0, 0);
  }

  dispose(): void {
    this.staticGeo.dispose();
    this.liveGeo.dispose();
    const mesh = this.group.children[0] as THREE.Mesh;
    (mesh.material as THREE.Material).dispose();
  }
}
