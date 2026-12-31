import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Procedural mesh toolkit: paint vertex colours, transform, merge, instance. */

export type ColorLike = THREE.ColorRepresentation;

const _c = new THREE.Color();
const _c2 = new THREE.Color();

/** Give a geometry per-vertex colour, optionally a vertical gradient (cheap baked AO / light). */
export function paint(geo: THREE.BufferGeometry, top: ColorLike, bottom?: ColorLike, jitter = 0): THREE.BufferGeometry {
  const pos = geo.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  _c.set(top);
  let y0 = 0;
  let y1 = 1;
  if (bottom !== undefined) {
    geo.computeBoundingBox();
    y0 = geo.boundingBox!.min.y;
    y1 = geo.boundingBox!.max.y;
    _c2.set(bottom);
  }
  for (let i = 0; i < pos.count; i++) {
    let r = _c.r;
    let g = _c.g;
    let b = _c.b;
    if (bottom !== undefined) {
      const f = y1 > y0 ? (pos.getY(i) - y0) / (y1 - y0) : 1;
      r = _c2.r + (_c.r - _c2.r) * f;
      g = _c2.g + (_c.g - _c2.g) * f;
      b = _c2.b + (_c.b - _c2.b) * f;
    }
    if (jitter) {
      const j = 1 + (hash(i * 12.9898 + pos.getX(i) * 78.233 + pos.getZ(i) * 37.719) - 0.5) * jitter;
      r *= j;
      g *= j;
      b *= j;
    }
    colors[i * 3] = r;
    colors[i * 3 + 1] = g;
    colors[i * 3 + 2] = b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

export function hash(n: number): number {
  const s = Math.sin(n) * 43758.5453123;
  return s - Math.floor(s);
}

/** Deterministic PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

export interface Xf {
  p?: [number, number, number];
  r?: [number, number, number];
  s?: number | [number, number, number];
}

export function matrix(x: Xf, out = new THREE.Matrix4()): THREE.Matrix4 {
  _p.set(...(x.p ?? [0, 0, 0]));
  _e.set(...(x.r ?? [0, 0, 0]));
  _q.setFromEuler(_e);
  if (typeof x.s === 'number') _s.setScalar(x.s);
  else _s.set(...(x.s ?? [1, 1, 1]));
  return out.compose(_p, _q, _s);
}

export function xform(geo: THREE.BufferGeometry, x: Xf): THREE.BufferGeometry {
  return geo.applyMatrix4(matrix(x, _m));
}

/** Collects painted parts and merges them into one geometry (position, normal, color). */
export class MeshBuilder {
  private parts: THREE.BufferGeometry[] = [];

  add(geo: THREE.BufferGeometry, color: ColorLike, x?: Xf, bottom?: ColorLike, jitter = 0): this {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (g === geo) g = geo.clone();
    if (x) xform(g, x);
    paint(g, color, bottom, jitter);
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'color') g.deleteAttribute(name);
    }
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    this.parts.push(g);
    return this;
  }

  /** Add an already painted geometry (must have position, normal, color). */
  addRaw(geo: THREE.BufferGeometry, x?: Xf): this {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (x) xform(g, x);
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'color') g.deleteAttribute(name);
    }
    this.parts.push(g);
    return this;
  }

  get empty(): boolean {
    return this.parts.length === 0;
  }

  build(): THREE.BufferGeometry {
    if (!this.parts.length) return new THREE.BufferGeometry();
    const merged = mergeGeometries(this.parts, false);
    for (const p of this.parts) p.dispose();
    this.parts = [];
    return merged;
  }
}

/** Collects instance transforms for one geometry/material and builds an InstancedMesh. */
export class InstanceSet {
  private mats: number[] = [];
  private cols: number[] = [];
  private grow: number[] = [];
  count = 0;

  constructor(
    readonly geometry: THREE.BufferGeometry,
    readonly material: THREE.Material,
    private useGrow = false,
  ) {}

  add(x: Xf | THREE.Matrix4, color?: ColorLike, growAt = -1e6): void {
    const m = x instanceof THREE.Matrix4 ? x : matrix(x, _m);
    for (let i = 0; i < 16; i++) this.mats.push(m.elements[i]);
    _c.set(color ?? 0xffffff);
    this.cols.push(_c.r, _c.g, _c.b);
    this.grow.push(growAt);
    this.count++;
  }

  build(castShadow = true, receiveShadow = true): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(this.geometry, this.material, Math.max(1, this.count));
    mesh.count = this.count;
    mesh.instanceMatrix.array.set(this.mats);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.cols.length ? this.cols : [1, 1, 1]), 3);
    if (this.useGrow) {
      this.geometry.setAttribute('aGrow', new THREE.InstancedBufferAttribute(new Float32Array(this.grow.length ? this.grow : [0]), 1));
    }
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.computeBoundingSphere();
    mesh.frustumCulled = false;
    return mesh;
  }
}

export interface SharedUniforms {
  uSong: { value: number };
  uTime: { value: number };
  uSway: { value: number };
  uPulse: { value: number };
}

export function sharedUniforms(): SharedUniforms {
  return { uSong: { value: -1e6 }, uTime: { value: 0 }, uSway: { value: 1 }, uPulse: { value: 0 } };
}

/**
 * Patch a standard material so instances grow in at their `aGrow` song time and
 * (optionally) sway gently. Collision never depends on any of this.
 */
export function growMaterial<T extends THREE.Material>(
  mat: T,
  uniforms: SharedUniforms,
  opts: { duration?: number; minScale?: number; sway?: number; rise?: number } = {},
): T {
  const dur = (opts.duration ?? 1.2).toFixed(3);
  const minScale = (opts.minScale ?? 0.0).toFixed(3);
  const sway = (opts.sway ?? 0).toFixed(3);
  const rise = (opts.rise ?? 0).toFixed(3);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSong = uniforms.uSong;
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uSway = uniforms.uSway;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aGrow;\nuniform float uSong;\nuniform float uTime;\nuniform float uSway;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float gT = clamp((uSong - aGrow) / ${dur}, 0.0, 1.0);
        float gE = 1.0 - pow(1.0 - gT, 3.0);
        gE += sin(gT * 3.14159) * 0.12 * (1.0 - gT);
        transformed *= mix(${minScale}, 1.0, gE);
        transformed.y -= (1.0 - gE) * ${rise};
        #ifdef USE_INSTANCING
        float swPh = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.29;
        transformed.x += sin(uTime * 1.1 + swPh) * ${sway} * uSway * max(position.y, 0.0);
        transformed.z += cos(uTime * 0.9 + swPh * 1.3) * ${sway} * uSway * 0.6 * max(position.y, 0.0);
        #endif`,
      );
  };
  mat.customProgramCacheKey = () => `grow-${dur}-${minScale}-${sway}-${rise}`;
  return mat;
}

/** Tube along a smooth curve through points. */
export function tube(points: [number, number, number][], radius: number, segments = 24, radial = 6, closed = false): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.5);
  return new THREE.TubeGeometry(curve, segments, radius, radial, closed);
}

/** Surface of revolution from a [radius, height] profile. */
export function lathe(profile: [number, number][], segments = 20): THREE.BufferGeometry {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments);
}

/** Box with a small chamfer (via rounded-rectangle extrusion) lying on y=0. */
export function bevelBox(w: number, h: number, d: number, bevel = 0.06): THREE.BufferGeometry {
  const b = Math.min(bevel, w / 2 - 1e-3, d / 2 - 1e-3, h / 2 - 1e-3);
  const shape = new THREE.Shape();
  const x = w / 2 - b;
  const z = d / 2 - b;
  shape.moveTo(-x, -z);
  shape.lineTo(x, -z);
  shape.lineTo(x, z);
  shape.lineTo(-x, z);
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: h - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 1,
    steps: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, b, 0);
  return g;
}

/** A flat leaf / petal blade: a bent diamond in the XY plane, base at the origin, tip at +Y. */
export function blade(length: number, width: number, bend = 0.25, segments = 4): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const w = width * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)) * (1 - t * 0.35);
    const y = length * t;
    const z = bend * length * t * t;
    pos.push(-w / 2, y, z, 0, y, z - w * 0.18, w / 2, y, z);
  }
  for (let i = 0; i < segments; i++) {
    const a = i * 3;
    const b = a + 3;
    idx.push(a, a + 1, b + 1, a, b + 1, b, a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function disposeObject(root: THREE.Object3D): void {
  const seenGeo = new Set<THREE.BufferGeometry>();
  const seenMat = new Set<THREE.Material>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry && !seenGeo.has(m.geometry)) {
      seenGeo.add(m.geometry);
      m.geometry.dispose();
    }
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    for (const mat of mats) {
      if (seenMat.has(mat)) continue;
      seenMat.add(mat);
      for (const v of Object.values(mat)) {
        if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose();
      }
      mat.dispose();
    }
  });
}
