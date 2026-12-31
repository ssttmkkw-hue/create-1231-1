import * as THREE from 'three';
import { InstanceSet, matrix, rng, type SharedUniforms } from '../render/geo';
import { glowTexture } from '../render/textures';
import type { Frame } from './kit';

/** Small shared building blocks: billboard glows, lamp sets, blob shadows, drifting particles, light shafts. */

const CHUNK = 26;

/** One InstanceSet per stretch of the journey, so far stretches are culled. */
class Chunks {
  private sets = new Map<number, InstanceSet>();
  constructor(private geometry: THREE.BufferGeometry, private material: THREE.Material, private grow: boolean) {}
  add(u: number, m: THREE.Matrix4, color: THREE.ColorRepresentation, at: number): void {
    const key = Math.floor(u / CHUNK);
    let s = this.sets.get(key);
    if (!s) this.sets.set(key, (s = new InstanceSet(this.geometry.clone(), this.material, this.grow)));
    s.add(m, color, at);
  }
  build(parent: THREE.Object3D, order = 0): void {
    for (const s of this.sets.values()) {
      const mesh = s.build(false, false);
      mesh.frustumCulled = true;
      if (mesh.boundingSphere) mesh.boundingSphere.radius += 4;
      mesh.renderOrder = order;
      parent.add(mesh);
    }
    this.geometry.dispose();
  }
}

/** Instanced additive glow that always faces the camera; switches on at each instance's time. */
export function billboardGlow(map: THREE.Texture, uniforms: SharedUniforms, opacity: number): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uSong = uniforms.uSong;
    sh.uniforms.uPulse = uniforms.uPulse;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aGrow;\nuniform float uSong;\nuniform float uPulse;')
      .replace(
        '#include <project_vertex>',
        `float gT = clamp((uSong - aGrow) / 0.5, 0.0, 1.0);
        float size = length(instanceMatrix[0].xyz) * gT * (1.0 + 0.35 * sin(gT * 3.14159) + 0.07 * uPulse);
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mvPosition.xy += position.xy * size;
        gl_Position = projectionMatrix * mvPosition;`,
      );
  };
  mat.customProgramCacheKey = () => 'billboard-glow';
  return mat;
}

/** Lamps along the way: a bright core, a halo facing the viewer and a pool of light on the ground. */
export class Lamps {
  readonly bulbMat: THREE.MeshBasicMaterial;
  readonly haloMat: THREE.MeshBasicMaterial;
  readonly poolMat: THREE.MeshBasicMaterial;
  private bulbs: Chunks;
  private halos: Chunks;
  private pools: Chunks;
  private m = new THREE.Matrix4();
  private tex = glowTexture();
  private cues: { u: number; t: number }[];

  constructor(f: Frame, uniforms: SharedUniforms, opts: { cue: string; core: THREE.Color; halo?: number; pool?: number; bulb?: THREE.BufferGeometry; wave?: number }) {
    this.cues = f.chart.cues.filter((c) => c.type === opts.cue).map((c) => ({ u: f.u(c.beat), t: f.time(c.beat) }));
    this.wave = opts.wave ?? 15;
    const on = (mat: THREE.MeshBasicMaterial): THREE.MeshBasicMaterial => {
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uSong = uniforms.uSong;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float aGrow;\nuniform float uSong;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= smoothstep(0.0, 0.45, uSong - aGrow);');
      };
      mat.customProgramCacheKey = () => 'lamp-on';
      return mat;
    };
    this.bulbMat = on(new THREE.MeshBasicMaterial({ color: opts.core, toneMapped: false }));
    this.haloMat = billboardGlow(this.tex, uniforms, opts.halo ?? 0.5);
    this.poolMat = on(new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, opacity: opts.pool ?? 0.4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    const flat = new THREE.PlaneGeometry(1, 1);
    flat.rotateX(-Math.PI / 2);
    this.bulbs = new Chunks(opts.bulb ?? new THREE.SphereGeometry(0.12, 10, 8), this.bulbMat, true);
    this.halos = new Chunks(new THREE.PlaneGeometry(1, 1), this.haloMat, true);
    this.pools = new Chunks(flat, this.poolMat, true);
  }
  private wave: number;

  /** The lights come on as a wave that runs ahead of the head from each cue. */
  timeAt(u: number): number {
    let cur = this.cues[0];
    if (!cur) return -1e6;
    for (const c of this.cues) if (c.u <= u + 0.01) cur = c;
    return u < cur.u ? cur.t : cur.t + (u - cur.u) / this.wave;
  }

  /** A lamp's broken reflection: a long soft streak on the water, drawn out towards the viewer. */
  reflect(x: number, y: number, z: number, opts: { length?: number; width?: number; color?: THREE.ColorRepresentation } = {}): void {
    const u = (x + z) * Math.SQRT1_2;
    const len = opts.length ?? 4.5;
    const k = len * 0.42 * Math.SQRT1_2;
    this.pools.add(u, matrix({ p: [x - k, y, z - k], r: [0, Math.PI / 4, 0], s: [opts.width ?? 0.9, 1, len] }, this.m), opts.color ?? 0xffffff, this.timeAt(u));
  }

  add(x: number, y: number, z: number, opts: { color?: THREE.ColorRepresentation; size?: number; halo?: number; poolY?: number; pool?: number; at?: number; rot?: number } = {}): void {
    const u = (x + z) * Math.SQRT1_2;
    const t = opts.at ?? this.timeAt(u);
    const col = opts.color ?? 0xffffff;
    this.bulbs.add(u, matrix({ p: [x, y, z], r: [0, opts.rot ?? 0, 0], s: opts.size ?? 1 }, this.m), col, t);
    if (opts.halo !== 0) this.halos.add(u, matrix({ p: [x, y, z], s: opts.halo ?? 2.4 }, this.m), col, t);
    if (opts.poolY !== undefined) this.pools.add(u, matrix({ p: [x, opts.poolY, z], s: opts.pool ?? 4 }, this.m), col, t);
  }

  build(parent: THREE.Object3D): void {
    this.bulbs.build(parent);
    this.pools.build(parent, 2);
    this.halos.build(parent, 5);
  }

  dispose(): void {
    this.tex.dispose();
  }
}

/** Soft dark discs under scattered objects: contact shade that needs no shadow map. */
export class Blobs {
  private set: Chunks;
  private tex = glowTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
  readonly mat: THREE.MeshBasicMaterial;
  private m = new THREE.Matrix4();
  constructor(color: THREE.ColorRepresentation, opacity: number) {
    const g = new THREE.PlaneGeometry(1, 1);
    g.rotateX(-Math.PI / 2);
    this.mat = new THREE.MeshBasicMaterial({ color, map: this.tex, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    this.set = new Chunks(g, this.mat, false);
  }
  add(x: number, y: number, z: number, size: number): void {
    this.set.add((x + z) * Math.SQRT1_2, matrix({ p: [x, y, z], s: size }, this.m), 0xffffff, 0);
  }
  build(parent: THREE.Object3D): void {
    this.set.build(parent, 1);
  }
  dispose(): void {
    this.tex.dispose();
  }
}

export interface DriftOptions {
  count: number;
  /** Size of the wrapped box of particles that travels with the head. */
  box: [number, number, number];
  y0: number;
  /** World units per second. */
  velocity: [number, number, number];
  size: number;
  color: THREE.ColorRepresentation;
  opacity?: number;
  sway?: number;
  additive?: boolean;
  map?: THREE.Texture;
  twinkle?: number;
}

/** Snow, petals, dust or fireflies: a box of points that wraps around the head, moved in the shader. */
export class Drift {
  readonly points: THREE.Points;
  readonly material: THREE.PointsMaterial;
  private centre = { value: new THREE.Vector3() };
  private time = { value: 0 };
  private tex: THREE.Texture | null = null;

  constructor(o: DriftOptions, seed = 5) {
    const r = rng(seed);
    const pos = new Float32Array(o.count * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = r();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (!o.map) this.tex = glowTexture();
    this.material = new THREE.PointsMaterial({ size: o.size, color: o.color, map: o.map ?? this.tex, transparent: true, opacity: o.opacity ?? 0.9, depthWrite: false, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending, alphaTest: 0.01 });
    this.material.defines = { ATMOS_KEEP: '' };
    const box = new THREE.Vector3(...o.box);
    const vel = new THREE.Vector3(...o.velocity);
    this.material.onBeforeCompile = (sh) => {
      sh.uniforms.uCentre = this.centre;
      sh.uniforms.uDT = this.time;
      sh.uniforms.uBox = { value: box };
      sh.uniforms.uVel = { value: vel };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uCentre;\nuniform vec3 uBox;\nuniform vec3 uVel;\nuniform float uDT;')
        .replace(
          '#include <begin_vertex>',
          `vec3 w = position * uBox + uVel * uDT * (0.7 + 0.6 * position.x);
          w.x += sin(uDT * 0.9 + position.y * 40.0) * ${(o.sway ?? 0).toFixed(2)};
          w.z += cos(uDT * 0.7 + position.x * 40.0) * ${(o.sway ?? 0).toFixed(2)};
          vec3 transformed = mod(w - uCentre, uBox) - uBox * 0.5 + uCentre;
          transformed.y = mod(w.y, uBox.y) + ${o.y0.toFixed(2)};`,
        )
        .replace('#include <logdepthbuf_vertex>', 'gl_PointSize = min(gl_PointSize, 11.0);\n#include <logdepthbuf_vertex>')
        .replace('gl_PointSize = size;', `gl_PointSize = size * (0.5 + position.z) * (1.0 - ${(o.twinkle ?? 0).toFixed(2)} * (0.5 + 0.5 * sin(uDT * 2.3 + position.x * 90.0)));`);
    };
    this.material.customProgramCacheKey = () => `drift-${o.sway ?? 0}-${o.y0}-${o.twinkle ?? 0}`;
    this.points = new THREE.Points(g, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 6;
  }

  update(x: number, z: number, time: number): void {
    this.centre.value.set(x, 0, z);
    this.time.value = time;
  }

  dispose(): void {
    this.tex?.dispose();
  }
}

/** Slanted shafts of light: crossed gradient quads leaning away from the sun. Opacity is the caller's. */
export function lightShafts(places: { x: number; y: number; z: number; h: number; w: number }[], sun: THREE.Vector3, color: THREE.ColorRepresentation): THREE.Mesh {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const c = new THREE.Color(color);
  // sideways to the journey, so the quads face the camera
  const sx = Math.SQRT1_2;
  const sz = -Math.SQRT1_2;
  for (const p of places) {
    const k = p.h / Math.max(0.25, sun.y);
    const top = [p.x + sun.x * k, p.y + p.h, p.z + sun.z * k];
    for (const [f0, f1, a] of [[-0.5, 0, 0], [0, 0.5, 1]]) {
      const b = pos.length / 3;
      for (const [f, a1] of [[f0, a ? 1 : 0], [f1, a ? 0 : 1]] as [number, number][]) {
        pos.push(p.x + sx * f * p.w * 1.7, p.y, p.z + sz * f * p.w * 1.7);
        col.push(0, 0, 0);
        pos.push(top[0] + sx * f * p.w, top[1], top[2] + sz * f * p.w);
        col.push(c.r * a1, c.g * a1, c.b * a1);
      }
      idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }));
  mesh.renderOrder = 6;
  mesh.frustumCulled = false;
  return mesh;
}
