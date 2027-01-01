import * as THREE from 'three';
import { fromUV, type RouteProfile } from '../core/profile';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Rect, Route } from '../core/route';
import type { Chart } from '../core/types';
import { InstanceSet, MeshBuilder, rng } from '../render/geo';

export const S = Math.SQRT1_2;
/** Rotation about Y that maps local +X to the sideways axis (+v) and local +Z to the journey axis (+u). */
export const YAW = Math.PI / 4;

/** Helpers shared by all worlds for placing things along the journey. */
export class Frame {
  constructor(
    readonly route: Route,
    readonly profile: RouteProfile,
    readonly chart: Chart,
  ) {}

  time(beat: number): number {
    return this.route.tempo.beatToSec(beat);
  }

  /** Journey distance (u) reached at a beat. */
  u(beat: number): number {
    return this.profile.uAtTime(this.time(beat));
  }

  /** Song time at which the head reaches journey distance u. */
  timeAtU(u: number): number {
    return this.route.speed.timeAtDistance((u - this.profile.uMin) * Math.SQRT2);
  }

  /** World position at journey distance u, `lateral` units to the side of the smoothed spine. */
  at(u: number, lateral = 0): [number, number] {
    return fromUV(u, this.profile.centerAt(u) + lateral);
  }

  /** Piecewise-linear value of a cue track (e.g. 'light') at a song time. */
  cue(type: string, songTime: number, fallback = 0): number {
    let prevT = -Infinity;
    let prevV = fallback;
    for (const c of this.chart.cues) {
      if (c.type !== type || c.value === undefined) continue;
      const t = this.time(c.beat);
      if (t > songTime) {
        if (prevT === -Infinity) return c.value;
        const f = (songTime - prevT) / (t - prevT);
        return prevV + (c.value - prevV) * f;
      }
      prevT = t;
      prevV = c.value;
    }
    return prevV;
  }

  /** Song time of the first cue of a type (Infinity if none). */
  cueTime(type: string, zone?: number): number {
    for (const c of this.chart.cues) {
      if (c.type === type && (zone === undefined || c.zone === zone)) return this.time(c.beat);
    }
    return Infinity;
  }

  /** Largest sideways distance of the path from the spine within +/-reach of u. */
  localSpan(u: number, reach = 3): number {
    let m = 0;
    for (let d = -reach; d <= reach; d += 0.5) {
      m = Math.max(m, Math.abs(this.profile.routeV(u + d) - this.profile.centerAt(u)));
    }
    return m;
  }
}

export interface ScatterPoint {
  x: number;
  z: number;
  u: number;
  lateral: number;
  /** Distance to the walkable corridor. */
  d: number;
  rand: () => number;
}

/** Jittered-grid scatter over a band around the spine. */
export function scatter(
  f: Frame,
  opts: { u0: number; u1: number; lateral: number; step: number; seed: number; jitter?: number },
  cb: (p: ScatterPoint) => void,
): void {
  const rand = rng(opts.seed);
  const j = opts.jitter ?? 0.9;
  for (let u = opts.u0; u < opts.u1; u += opts.step) {
    for (let lat = -opts.lateral; lat <= opts.lateral; lat += opts.step) {
      const uu = u + (rand() - 0.5) * opts.step * j;
      const ll = lat + (rand() - 0.5) * opts.step * j;
      const [x, z] = f.at(uu, ll);
      cb({ x, z, u: uu, lateral: ll, d: f.profile.distToPath(x, z), rand });
    }
  }
}

/** Instance sets split into chunks along the journey so whole chunks can be frustum-culled. */
export class ChunkedInstances {
  private sets = new Map<number, InstanceSet>();

  constructor(
    private geometry: THREE.BufferGeometry,
    private material: THREE.Material,
    private chunk = 48,
    private grow = true,
  ) {}

  add(u: number, m: THREE.Matrix4, color?: THREE.ColorRepresentation, growAt = -1e6): void {
    const key = Math.floor(u / this.chunk);
    let set = this.sets.get(key);
    if (!set) {
      set = new InstanceSet(this.geometry.clone(), this.material, this.grow);
      this.sets.set(key, set);
    }
    set.add(m, color, growAt);
  }

  build(parent: THREE.Object3D, castShadow = true, receiveShadow = true): number {
    let n = 0;
    for (const set of this.sets.values()) {
      const mesh = set.build(castShadow, receiveShadow);
      mesh.frustumCulled = true;
      parent.add(mesh);
      n += set.count;
    }
    this.geometry.dispose();
    return n;
  }
}

/** Tileable ripple normal map for water, generated from summed sine waves. */
export function waterNormalTexture(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const waves: [number, number, number, number][] = [
    [1, 2, 0.5, 0.0],
    [3, -1, 0.3, 1.3],
    [-2, 4, 0.22, 2.1],
    [5, 3, 0.14, 0.7],
    [-6, -5, 0.1, 4.2],
    [9, -7, 0.06, 3.3],
  ];
  const h = (x: number, y: number) => {
    let s = 0;
    for (const [kx, ky, a, ph] of waves) s += a * Math.sin((kx * x + ky * y) * Math.PI * 2 + ph);
    return s;
  };
  const e = 1 / size;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = i / size;
      const y = j / size;
      const dx = (h(x + e, y) - h(x - e, y)) / (2 * e) * 0.012;
      const dy = (h(x, y + e) - h(x, y - e)) / (2 * e) * 0.012;
      const n = new THREE.Vector3(-dx, -dy, 1).normalize();
      const o = (j * size + i) * 4;
      data[o] = Math.round((n.x * 0.5 + 0.5) * 255);
      data[o + 1] = Math.round((n.y * 0.5 + 0.5) * 255);
      data[o + 2] = Math.round((n.z * 0.5 + 0.5) * 255);
      data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** A long ground strip in the (u, lateral) frame with per-vertex height and colour callbacks. */
export function groundStrip(
  f: Frame,
  u0: number,
  u1: number,
  halfWidth: number,
  step: number,
  height: (u: number, lat: number) => number,
  color: (u: number, lat: number, out: THREE.Color) => void,
): THREE.BufferGeometry {
  const nu = Math.ceil((u1 - u0) / step);
  const nl = Math.ceil((halfWidth * 2) / step);
  const pos = new Float32Array((nu + 1) * (nl + 1) * 3);
  const col = new Float32Array((nu + 1) * (nl + 1) * 3);
  const uv = new Float32Array((nu + 1) * (nl + 1) * 2);
  const c = new THREE.Color();
  let k = 0;
  for (let i = 0; i <= nu; i++) {
    const u = u0 + (i / nu) * (u1 - u0);
    for (let j = 0; j <= nl; j++) {
      const lat = -halfWidth + (j / nl) * halfWidth * 2;
      const [x, z] = f.at(u, lat);
      pos[k * 3] = x;
      pos[k * 3 + 1] = height(u, lat);
      pos[k * 3 + 2] = z;
      color(u, lat, c);
      col[k * 3] = c.r;
      col[k * 3 + 1] = c.g;
      col[k * 3 + 2] = c.b;
      uv[k * 2] = x * 0.08;
      uv[k * 2 + 1] = z * 0.08;
      k++;
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nl; j++) {
      const a = i * (nl + 1) + j;
      const b = a + nl + 1;
      idx.push(a, b + 1, a + 1, a, b, b + 1); // counter-clockwise seen from above
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const lerpColor = (a: THREE.Color, b: THREE.Color, t: number, out: THREE.Color): THREE.Color => out.copy(a).lerp(b, t);

/** Static painted parts merged into one mesh per journey chunk (cheap to draw, cullable). */
export class ChunkedBuilder {
  private chunks = new Map<number, MeshBuilder>();

  constructor(private chunk = 24) {}

  at(u: number): MeshBuilder {
    const key = Math.floor(u / this.chunk);
    let b = this.chunks.get(key);
    if (!b) {
      b = new MeshBuilder();
      this.chunks.set(key, b);
    }
    return b;
  }

  build(parent: THREE.Object3D, material: THREE.Material, castShadow = true, receiveShadow = true): void {
    for (const b of this.chunks.values()) {
      const mesh = new THREE.Mesh(b.build(), material);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      parent.add(mesh);
    }
  }
}

/**
 * A toothed wheel lying in the XZ plane (axis = Y), centred on the origin, resting on y = 0.
 * Tooth size is set by `module` so wheels with different tooth counts mesh: radius = teeth * module / 2.
 */
export function gearGeometry(teeth: number, module = 0.2, thickness = 0.18, spokes = 5): THREE.BufferGeometry {
  const pitch = (teeth * module) / 2;
  const tip = pitch + module * 0.55;
  const root = pitch - module * 0.6;
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const pt = (r: number, a: number, first = false) => {
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (first) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  };
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    pt(root, a - step * 0.3, i === 0);
    pt(tip, a - step * 0.16);
    pt(tip, a + step * 0.16);
    pt(root, a + step * 0.3);
  }
  shape.closePath();
  if (spokes > 0 && root > 0.5) {
    // lightening holes between the spokes
    const rh = Math.min(root * 0.24, (root * 0.58 * Math.PI) / spokes * 0.62);
    for (let i = 0; i < spokes; i++) {
      const a = ((i + 0.5) / spokes) * Math.PI * 2;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(a) * root * 0.58, Math.sin(a) * root * 0.58, rh, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); // extrusion axis -> +Y
  return g;
}

/**
 * Stylised water on top of a standard material: slow two-tone depth mottling and a drifting
 * network of light lines (the caustic glints of a shallow, sunlit surface). Everything is a
 * function of world position and ambient time, so it costs no geometry and no textures.
 */
export function enhanceWater(
  mat: THREE.MeshStandardMaterial,
  time: { value: number },
  opts: { glint: THREE.Color; deep: THREE.Color; scale?: number },
): { glint: THREE.Color; deep: THREE.Color } {
  const u = { glint: opts.glint.clone(), deep: opts.deep.clone() };
  const scale = (opts.scale ?? 1).toFixed(3);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = time;
    shader.uniforms.uGlint = { value: u.glint };
    shader.uniforms.uDeep = { value: u.deep };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWaterPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWaterPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWaterPos;
        uniform float uWaterTime;
        uniform vec3 uGlint;
        uniform vec3 uDeep;
        float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float wNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(wHash(i), wHash(i + vec2(1.0, 0.0)), f.x), mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), f.x), f.y);
        }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 wp = vWaterPos.xz * ${scale};
        float wBig = wNoise(wp * 0.07 + uWaterTime * 0.015) * 0.6 + wNoise(wp * 0.21 - uWaterTime * 0.02) * 0.4;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uDeep, smoothstep(0.3, 0.72, wBig));`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float wA = wNoise(wp * 1.1 + vec2(uWaterTime * 0.17, uWaterTime * 0.11));
        float wB = wNoise(wp * 1.6 - vec2(uWaterTime * 0.14, -uWaterTime * 0.16));
        float wLine = smoothstep(0.55, 1.0, 1.0 - abs(wA - wB) * 5.0);
        wLine *= wLine;
        float wPatch = smoothstep(0.42, 0.8, wNoise(wp * 0.33 + uWaterTime * 0.04));
        vec3 wV = vWaterPos - cameraPosition;
        float wDist = length(wV);
        wV /= wDist;
        // the light network belongs to the shallows underfoot: it thins out with distance
        totalEmissiveRadiance += uGlint * wLine * wPatch * (1.0 - smoothstep(18.0, 46.0, wDist));
        #ifdef USE_FOG
        {
          // at a low angle water shows the sky, brightest towards the sun, broken up by ripples
          float ripple = (wA - 0.5) * 0.16 + (wB - 0.5) * 0.12;
          float wF = pow(1.0 - clamp(-wV.y + ripple, 0.0, 1.0), 4.2);
          vec3 sky = airColor(normalize(vec3(wV.x, 0.12, wV.z)));
          totalEmissiveRadiance += sky * wF * 0.4;
          diffuseColor.rgb *= 1.0 - 0.4 * wF;
          vec2 sh = uAtmos[7].yz;
          float lane = pow(max(dot(normalize(wV.xz), sh), 0.0), 26.0);
          // glitter: short dashes lying across the line of sight, finer and denser with distance
          vec2 gp = vec2(dot(vWaterPos.xz, vec2(sh.y, -sh.x)) * 1.5, dot(vWaterPos.xz, sh) * 5.0);
          float spark = wNoise(gp + uWaterTime * vec2(0.3, 0.9)) * wNoise(gp * 1.7 - uWaterTime * vec2(0.4, 0.7));
          totalEmissiveRadiance += uAtmos[2].rgb * uAtmos[0].w * lane * (smoothstep(0.42, 0.6, spark) * 1.7 + 0.1);
        }
        #endif`,
      );
  };
  mat.customProgramCacheKey = () => `water-${scale}`;
  return u;
}

/** A stand-in route whose only walkable piece is one rectangle: lets the road builders draw detached pieces of road. */
export function rectRoute(r: Rect): Route {
  const outlineBetween = (_a: number, _b: number, g = 0): [number, number][] => [
    [r.minX - g, r.minZ - g],
    [r.maxX + g, r.minZ - g],
    [r.maxX + g, r.maxZ + g],
    [r.minX - g, r.maxZ + g],
  ];
  return { outlineBetween } as unknown as Route;
}

/**
 * Merge meshes that share a material list into one mesh per material (the road builders return one
 * mesh per piece with two material groups; twenty pieces should not be forty draw calls).
 */
export function mergeByMaterial(meshes: THREE.Mesh[]): THREE.Mesh[] {
  const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const mesh of meshes) {
    const geo = mesh.geometry;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const index = geo.index;
    const groups = geo.groups.length ? geo.groups : [{ start: 0, count: index ? index.count : geo.attributes.position.count, materialIndex: 0 }];
    for (const g of groups) {
      const part = new THREE.BufferGeometry();
      for (const name of Object.keys(geo.attributes)) part.setAttribute(name, geo.attributes[name]);
      if (index) part.setIndex(Array.from(index.array as ArrayLike<number>).slice(g.start, g.start + g.count));
      const list = byMat.get(mats[g.materialIndex ?? 0]) ?? [];
      list.push(index ? part.toNonIndexed() : part);
      byMat.set(mats[g.materialIndex ?? 0], list);
    }
  }
  const out: THREE.Mesh[] = [];
  for (const [mat, parts] of byMat) {
    const merged = mergeGeometries(parts, false);
    if (merged) out.push(new THREE.Mesh(merged, mat));
  }
  for (const mesh of meshes) mesh.geometry.dispose();
  return out;
}

