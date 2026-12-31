import * as THREE from 'three';
import { AXIS_X } from '../core/types';
import { MeshBuilder, bevelBox, blade, growMaterial, lathe, matrix, rng } from '../render/geo';
import { atmosphere } from '../render/atmosphere';
import { buildPathSkirt, buildPathSlab, type PathStyle } from '../render/path';
import { mosaicTexture } from '../render/textures';
import { ChunkedBuilder, ChunkedInstances, Frame, YAW, enhanceWater, groundStrip, scatter, smooth, waterNormalTexture } from './kit';
import { Blobs, Drift, Lamps } from './props';
import type { WorldFactory } from './types';

/**
 * World 5 — Jasmine Waterway / 茉莉水巷.
 * A water town in morning mist: a stone causeway between whitewashed houses with dark tiled roofs,
 * moon gates over the road, jasmine that opens line by line with the song, boats with paper lamps,
 * and a pavilion against ink-wash hills. Everything is a function of song time.
 */
export const build: WorldFactory = (ctx) => {
  const { stage, route, profile, chart, uniforms, quality } = ctx;
  const f = new Frame(route, profile, chart);
  const group = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const density = quality === 'low' ? 0.6 : quality === 'medium' ? 0.85 : 1;
  const m4 = new THREE.Matrix4();
  const rand = rng(1804);
  const uEnd = f.u(chart.finishBeat);
  const lastSeg = route.segments[route.segments.length - 1];
  const endDir = lastSeg.axis === AXIS_X ? [1, 0] : [0, 1];
  const PLAZA_R = 5.6;
  const island = { x: lastSeg.x1 + endDir[0] * (PLAZA_R - 0.5), z: lastSeg.z1 + endDir[1] * (PLAZA_R - 0.5) };
  const nearIsland = (x: number, z: number, pad: number) => Math.hypot(x - island.x, z - island.z) < PLAZA_R + pad;
  const uOf = (x: number, z: number) => (x + z) * Math.SQRT1_2;
  const WATER_Y = -1.25;

  // ------------------------------------------------------------ causeway: grey slabs on a darker footing
  const slabs = mosaicTexture({ base: ['#c9c8bd', '#bdbdb3', '#d3d1c4', '#b3b5ac'], accent: ['#a9b5a4', '#d9cdb8'], grout: '#8b8d84', tiles: 3, accentRate: 0.15, seed: 41 });
  disposables.push(slabs);
  const style: PathStyle = {
    top: new THREE.MeshStandardMaterial({ map: slabs, roughness: 0.62 }),
    side: new THREE.MeshStandardMaterial({ color: 0xb9b8ab, roughness: 0.85 }),
    thickness: 0.42,
    bevel: 0.08,
    uvScale: 0.24,
  };
  group.add(buildPathSlab(route, -Infinity, Infinity, style));
  const footing: PathStyle = { top: style.side, side: new THREE.MeshStandardMaterial({ color: 0x6f756d, roughness: 0.95 }), thickness: 1.4, bevel: 0.04, uvScale: 1 };
  group.add(buildPathSlab(route, -Infinity, Infinity, footing, -0.24, -0.42));
  group.add(buildPathSkirt(route, -Infinity, Infinity, WATER_Y + 0.015, { opacity: 0.5, outer: 2.2, color: 0x0c2a2a }));

  // ------------------------------------------------------------ water
  const normal = waterNormalTexture();
  disposables.push(normal);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x5f9a92, roughness: 0.62, metalness: 0.3, normalMap: normal, normalScale: new THREE.Vector2(0.22, 0.22), envMapIntensity: 1.2 });
  enhanceWater(waterMat, uniforms.uTime, { glint: new THREE.Color(0.05, 0.06, 0.05), deep: new THREE.Color(0.7, 0.84, 0.84), scale: 0.6 });
  {
    const w = new THREE.Mesh(groundStrip(f, profile.uMin - 50, uEnd + 170, 130, 10, () => WATER_Y, (_u, _l, out) => out.set(0xffffff)), waterMat);
    w.receiveShadow = true;
    group.add(w);
  }

  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const statics = new ChunkedBuilder(26);
  const blobs = new Blobs(0x0c2a2a, 0.5);
  const lamps = new Lamps(f, uniforms, { cue: 'bloom', core: new THREE.Color(1.8, 0.75, 0.4), halo: 0.3, pool: 0.22, bulb: lathe([[0.001, -0.2], [0.13, -0.17], [0.2, 0], [0.13, 0.17], [0.001, 0.2]], 10) });
  disposables.push(blobs, lamps);

  // ------------------------------------------------------------ houses along both banks
  /** A pitched tile roof with upturned ends, ridge along local x, resting on y = 0. */
  const roof = (w: number, d: number, h: number): THREE.BufferGeometry => {
    const pos: number[] = [];
    const idx: number[] = [];
    const N = 8;
    const K = 4;
    for (const side of [-1, 1]) {
      const base = pos.length / 3;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * 2 - 1;
        for (let k = 0; k <= K; k++) {
          const s = k / K;
          // concave slope, lifted at the gable ends
          pos.push(t * (w / 2) * (1 + 0.04 * s), h * (1 - s) ** 1.35 + 0.35 * Math.abs(t) ** 4 * (0.4 + 0.6 * (1 - s)), side * (d / 2) * s);
        }
      }
      for (let i = 0; i < N; i++) {
        for (let k = 0; k < K; k++) {
          const a = base + i * (K + 1) + k;
          const b = a + K + 1;
          if (side > 0) idx.push(a, a + 1, b + 1, a, b + 1, b);
          else idx.push(a, b + 1, a + 1, a, b, b + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const roofMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  const roofs = new ChunkedBuilder(26);
  const house = (x: number, z: number, w: number, d: number, h: number, rot: number) => {
    const u = uOf(x, z);
    const b = statics.at(u);
    const r = roofs.at(u);
    b.add(new THREE.BoxGeometry(w + 0.7, 1.7, d + 0.7), 0xa3a499, { p: [x, WATER_Y + 0.2, z], r: [0, rot, 0] }, 0x4d5852);
    b.add(new THREE.BoxGeometry(w, h, d), 0xf4f1e6, { p: [x, h / 2 - 0.2, z], r: [0, rot, 0] }, 0xb9beb2);
    r.add(roof(w + 1.0, d + 1.2, d * 0.36), 0x55605f, { p: [x, h - 0.25, z], r: [0, rot, 0] }, 0x39444a);
    r.add(new THREE.BoxGeometry(w + 0.9, 0.16, 0.2), 0x39444a, { p: [x, h - 0.2 + d * 0.36, z], r: [0, rot, 0] });
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    // timber door and lattice windows on the side that faces the camera
    const face = -sr - cr < 0 ? 1 : -1;
    const n = Math.max(1, Math.floor(w / 1.6));
    for (let i = 0; i < n; i++) {
      const lx = (i + 0.5 - n / 2) * (w / n);
      const lz = -face * (d / 2 + 0.03) * -1;
      const wx = x + lx * cr + lz * sr;
      const wz = z - lx * sr + lz * cr;
      b.add(new THREE.BoxGeometry(0.62, i === 0 ? 1.3 : 0.8, 0.06), 0x7a4a34, { p: [wx, i === 0 ? 0.5 : h * 0.55, wz], r: [0, rot, 0] }, 0x4a2c22);
    }
    if (rand() < 0.6) {
      const lz = face * (d / 2 + 0.5);
      const lx = (rand() - 0.5) * w * 0.7;
      lamps.reflect(x + lx * cr + lz * sr, WATER_Y + 0.02, z - lx * sr + lz * cr, { length: 5, color: 0xff9a60 });
      lamps.add(x + lx * cr + lz * sr, h - 0.75, z - lx * sr + lz * cr, { halo: 1.9, size: 1.3, color: 0xffffff });
    }
    blobs.add(x, WATER_Y + 0.01, z, Math.max(w, d) * 2);
  };
  for (let u = profile.uMin - 4; u < uEnd + 64; u += 6.2) {
    for (const side of [-1, 1]) {
      for (const row of [0, 1]) {
        if (rand() < (row ? 0.3 : 0.38)) continue;
        const lat = side * (f.localSpan(u, 5) + (row ? 17 : 8.5) + rand() * (row ? 9 : 4));
        const [x, z] = f.at(u + rand() * 3, lat);
        const w = 3.4 + rand() * 2.6;
        const d = 2.8 + rand() * 1.2;
        if (profile.distToPath(x, z) < w / 2 + 3.2 || nearIsland(x, z, 6)) continue;
        house(x, z, w, d, 2 + rand() * 1.4 + row * 0.9, YAW + (rand() < 0.65 ? Math.PI / 2 : 0));
      }
    }
  }

  // ------------------------------------------------------------ moon gates at the phrases
  for (const beat of [24, 40, 72, 88, 100]) {
    const u = f.u(beat) + 0.6;
    const R = Math.max(4.4, f.localSpan(u, 3) + 2.6);
    const [x, z] = f.at(u, 0);
    const b = statics.at(u);
    b.add(new THREE.TorusGeometry(R, 0.36, 8, 48), 0xf4f1e6, { p: [x, 1.1, z], r: [0, YAW, 0] }, 0xc3c8bb);
    b.add(new THREE.TorusGeometry(R - 0.34, 0.09, 6, 48), 0x5a6664, { p: [x, 1.1, z], r: [0, YAW, 0] });
    // cap tiles along the top half
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI * 0.8 + Math.PI * 0.1;
      const [px, pz] = f.at(u, Math.cos(a) * (R + 0.42));
      b.add(new THREE.BoxGeometry(0.66, 0.14, 1.1), 0x4a5557, { p: [px, 1.1 + Math.sin(a) * (R + 0.42), pz], r: [0, YAW, a - Math.PI / 2] });
    }
    for (const s of [-1, 1]) {
      const [px, pz] = f.at(u, s * (R + 0.2));
      if (profile.distToPath(px, pz) < 0.9) continue;
      b.add(bevelBox(1.1, 2.6, 1.0, 0.06), 0xd9d8cb, { p: [px, WATER_Y - 0.4, pz], r: [0, YAW, 0] }, 0x737b73);
      blobs.add(px, WATER_Y + 0.01, pz, 3.4);
      const [lx, lz] = f.at(u - 0.5, s * (R - 1.0));
      if (profile.distToPath(lx, lz) > 0.8) lamps.add(lx, 1.1 + Math.sin(Math.acos((R - 1) / R)) * R - 0.5, lz, { size: 1.4, halo: 2.2, at: f.time(beat - 4) });
    }
  }

  // ------------------------------------------------------------ jasmine, reeds, lotus leaves
  const leaf = growMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), uniforms, { sway: 0.025 });
  const petal = growMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.16 }), uniforms, { sway: 0.025, duration: 1.2 });
  const bushGeo = (() => {
    const b = new MeshBuilder();
    const r = rng(3);
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.28;
      const e = r() * 1.3;
      const d = 0.34 + r() * 0.2;
      b.add(blade(0.44, 0.26, 0.5, 2), 0x6fa66a, { p: [Math.cos(a) * Math.cos(e) * d, 0.35 + Math.sin(e) * d * 0.9, Math.sin(a) * Math.cos(e) * d], r: [1.2 - e * 0.7, -a + Math.PI / 2, 0] }, 0x2f5a44);
    }
    b.add(new THREE.IcosahedronGeometry(0.46, 1), 0x3f7350, { p: [0, 0.36, 0] }, 0x1f4236);
    return b.build();
  })();
  const flowersGeo = (() => {
    const b = new MeshBuilder();
    const r = rng(8);
    for (let k = 0; k < 9; k++) {
      const a = r() * 6.28;
      const e = 0.25 + r() * 1.1;
      const c: [number, number, number] = [Math.cos(a) * Math.cos(e) * 0.62, 0.42 + Math.sin(e) * 0.6, Math.sin(a) * Math.cos(e) * 0.62];
      for (let i = 0; i < 5; i++) b.add(blade(0.17, 0.12, 0.3, 1), 0xffffff, { p: c, r: [1.15, (i / 5) * 6.28 + k, 0] }, 0xfdf3d8);
      b.add(new THREE.OctahedronGeometry(0.035, 0), 0xf6d77a, { p: [c[0], c[1] + 0.02, c[2]] });
    }
    return b.build();
  })();
  const bushes = new ChunkedInstances(bushGeo, leaf, 26);
  const flowers = new ChunkedInstances(flowersGeo, petal, 26);
  const pots = new MeshBuilder();
  // planters stand on the footing at the outside of the corners and along the straights
  const plant = (x: number, z: number, s: number, y: number) => {
    const u = uOf(x, z);
    const m = matrix({ p: [x, y, z], r: [0, rand() * 6.28, 0], s }, m4);
    bushes.add(u, m, [0xffffff, 0xe6f4d8, 0xd8ecd8][Math.floor(rand() * 3)]);
    flowers.add(u, m, 0xffffff, lamps.timeAt(u) + rand() * 0.8);
  };
  for (const s of route.segments) {
    const len = s.axis === AXIS_X ? s.x1 - s.x0 : s.z1 - s.z0;
    for (let d = 0.9; d < len - 0.4; d += 1.5) {
      for (const side of [-1, 1]) {
        if (rand() > 0.62 * density + 0.1) continue;
        const off = side * (s.halfWidth + 0.62);
        const x = s.x0 + (s.axis === AXIS_X ? d : off);
        const z = s.z0 + (s.axis === AXIS_X ? off : d);
        if (profile.distToPath(x, z) < 0.5) continue;
        pots.add(bevelBox(1.0, 0.75, 1.0, 0.05), 0x9a9c90, { p: [x, WATER_Y - 0.05, z] }, 0x4a5650);
        plant(x, z, 0.75 + rand() * 0.35, -0.62);
      }
    }
  }
  const padGeo = new THREE.CircleGeometry(0.5, 14, 0.2, 5.9);
  padGeo.rotateX(-Math.PI / 2);
  const pads = new ChunkedInstances(padGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide }), 26, false);
  scatter(f, { u0: profile.uMin - 10, u1: uEnd + 30, lateral: 24, step: 1.9, seed: 12 }, (p) => {
    if (p.d < 1.6 || p.rand() > 0.3 * density || nearIsland(p.x, p.z, 1)) return;
    pads.add(p.u, matrix({ p: [p.x, WATER_Y + 0.03, p.z], r: [0, p.rand() * 6.28, 0], s: 0.5 + p.rand() * 0.9 }, m4), [0x5f9a72, 0x7bb286, 0x4f8468][Math.floor(p.rand() * 3)]);
  });
  // ------------------------------------------------------------ boats with paper lamps
  const boats: { mesh: THREE.Group; x: number; z: number; phase: number }[] = [];
  const boatGeo = (() => {
    const b = new MeshBuilder();
    const hull = new THREE.CylinderGeometry(0.62, 0.42, 0.42, 4, 1);
    hull.rotateY(Math.PI / 4);
    b.add(hull, 0x8a5a3c, { p: [0, 0.12, 0], s: [3.0, 1, 0.9] }, 0x3f2a22);
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.7, 0.1, 0.7), 0x9a6a48, { p: [s * 1.45, 0.4, 0], r: [0, 0, s * 0.35] });
    const hood = new THREE.CylinderGeometry(0.58, 0.58, 1.5, 12, 1, true, -Math.PI / 2, Math.PI);
    hood.rotateZ(Math.PI / 2);
    hood.rotateX(Math.PI);
    b.add(hood, 0xcaa56a, { p: [0, 0.32, 0], r: [Math.PI / 2 + Math.PI / 2, 0, 0] }, 0x7a5c38);
    b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 4), 0x5a3a28, { p: [1.3, 0.95, 0] });
    b.add(lathe([[0.001, -0.2], [0.13, -0.17], [0.2, 0], [0.13, 0.17], [0.001, 0.2]], 10), 0xff8a5a, { p: [1.3, 1.5, 0] });
    return b.build();
  })();
  disposables.push(boatGeo);
  const boatMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
  for (let u = profile.uMin + 9; u < uEnd; u += 17) {
    const side = rand() < 0.5 ? 1 : -1;
    const [x, z] = f.at(u, side * (f.localSpan(u, 5) + 4 + rand() * 2));
    if (profile.distToPath(x, z) < 3 || nearIsland(x, z, 3)) continue;
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(boatGeo, boatMat);
    mesh.castShadow = true;
    g.add(mesh);
    g.rotation.y = -YAW + (rand() - 0.5) * 0.9 + Math.PI / 2;
    g.position.set(x, WATER_Y, z);
    group.add(g);
    blobs.add(x, WATER_Y + 0.012, z, 4.6);
    lamps.reflect(x, WATER_Y + 0.02, z, { length: 3.6, color: 0xff9a60 });
    boats.push({ mesh: g, x, z, phase: rand() * 6 });
  }

  // ------------------------------------------------------------ hero: a two-tiered pavilion
  const hero = new THREE.Group();
  hero.position.set(island.x, 0, island.z);
  group.add(hero);
  {
    const b = new MeshBuilder();
    b.add(lathe([[0.001, 0], [PLAZA_R - 0.4, 0], [PLAZA_R - 0.3, -0.1], [PLAZA_R - 0.3, -0.42], [PLAZA_R, -0.42], [PLAZA_R + 0.1, -2.4]], 48), 0xc9c8bd, undefined, 0x5f6962);
    b.add(lathe([[3.3, 0], [3.3, 0.24], [3.0, 0.26], [0.001, 0.26]], 6), 0xd9d8cb, undefined, 0x9a9c90);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      b.add(new THREE.CylinderGeometry(0.13, 0.15, 3.0, 8), 0xb04a38, { p: [Math.cos(a) * 2.6, 1.7, Math.sin(a) * 2.6] }, 0x6a2a24);
      const a2 = a + Math.PI / 6;
      const span = 2.6;
      b.add(new THREE.BoxGeometry(span, 0.3, 0.08), 0x8a3a2e, { p: [Math.cos(a2) * 2.25, 3.0, Math.sin(a2) * 2.25], r: [0, -a2 + Math.PI / 2, 0] });
    }
    const m = new THREE.Mesh(b.build(), paint);
    m.castShadow = true;
    m.receiveShadow = true;
    hero.add(m);
    // hexagonal roofs: concave slopes with lifted corners
    const hex = (R: number, h: number): THREE.BufferGeometry => {
      const pos: number[] = [];
      const idx: number[] = [];
      const A = 36;
      const K = 7;
      for (let k = 0; k <= K; k++) {
        const s = k / K;
        for (let i = 0; i <= A; i++) {
          const a = (i / A) * Math.PI * 2;
          const sector = ((a + Math.PI / 6) % (Math.PI / 3)) - Math.PI / 6;
          const edge = Math.cos(Math.PI / 6) / Math.cos(Math.PI / 6 - Math.abs(sector));
          const corner = 1 - Math.min(1, Math.abs(sector) / (Math.PI / 6));
          const r = R * s * edge * (1 + 0.12 * corner ** 3 * s);
          pos.push(Math.cos(a + Math.PI / 6) * r, h * (1 - s) ** 1.6 + 0.7 * corner ** 3 * s ** 4, Math.sin(a + Math.PI / 6) * r);
        }
      }
      for (let k = 0; k < K; k++) for (let i = 0; i < A; i++) {
        const a = k * (A + 1) + i;
        const c = a + A + 1;
        idx.push(a, a + 1, c + 1, a, c + 1, c);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    const r = new MeshBuilder();
    r.add(hex(4.1, 1.9), 0x5f6c6a, { p: [0, 3.1, 0] }, 0x36424a);
    r.add(hex(2.7, 2.1), 0x5f6c6a, { p: [0, 5.0, 0] }, 0x36424a);
    r.add(lathe([[0.001, 0.9], [0.16, 0.7], [0.1, 0.5], [0.26, 0.25], [0.12, 0], [0.12, -0.4]], 10), 0xe6b35a, { p: [0, 7.2, 0] });
    r.add(new THREE.CylinderGeometry(1.5, 1.6, 1.4, 6), 0xb04a38, { p: [0, 4.6, 0], r: [0, 0, 0] }, 0x7a3028);
    const rm = new THREE.Mesh(r.build(), roofMat);
    rm.castShadow = true;
    hero.add(rm);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      lamps.add(island.x + Math.cos(a) * 3.5, 3.0, island.z + Math.sin(a) * 3.5, { size: 1.6, halo: 2.4, at: f.time(112) + i * 0.16 });
      for (let k = 0; k < 3; k++) {
        const b2 = a + 0.3 + k * 0.24;
        const x = island.x + Math.cos(b2) * (PLAZA_R - 0.9);
        const z = island.z + Math.sin(b2) * (PLAZA_R - 0.9);
        if (profile.distToPath(x, z) > 0.5) plant(x, z, 1.0, -0.02);
      }
    }
    lamps.add(island.x, 2.4, island.z, { size: 0.001, halo: 9, poolY: 0.3, pool: 8, at: f.time(112) });
  }

  bushes.build(group);
  flowers.build(group, false, false);
  pads.build(group, false, true);
  {
    const m = new THREE.Mesh(pots.build(), paint);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }
  statics.build(group, paint);
  roofs.build(group, roofMat);
  blobs.build(group);
  lamps.build(group);
  const petals = new Drift({ count: Math.round(130 * density), box: [40, 11, 40], y0: -1.2, velocity: [-0.7, -0.55, 0.35], size: 0.17, color: 0xffffff, opacity: 0.95, sway: 0.8 }, 6);
  disposables.push(petals);
  group.add(petals.points);

  // ------------------------------------------------------------ light: a low morning sun behind the hills
  const c = (hex: number) => new THREE.Color(hex);
  const top = [c(0x7fa0a8), c(0x8fbccc)];
  const hor = [c(0xc9d3cc), c(0xffe0bc)];
  const sun = [c(0xe6ead8), c(0xffd9a0)];
  stage.setSunAngles(42, 32);
  stage.setBackdrop({ style: 'hills', near: 0x4f7a78, back: 0xa6bdb8, height: 0.085, freq: 2.2, clouds: 0.5, cloudColor: 0xf6ecdc, disc: { az: 9, el: 4.4, radius: 1.7, color: 0xfff2d4 } });
  atmosphere.glow.set(0xffb878);
  atmosphere.rim.set(0xfff0d0);
  atmosphere.mid.set(0x9fbab6);
  const applyLight = (L: number) => {
    stage.skyColors.top.copy(top[0]).lerp(top[1], L);
    stage.skyColors.horizon.copy(hor[0]).lerp(hor[1], L);
    stage.skyColors.bottom.copy(stage.skyColors.horizon).multiplyScalar(0.7);
    stage.sun.color.copy(sun[0]).lerp(sun[1], L);
    stage.sun.intensity = 1.5 + 1.9 * L;
    stage.hemi.color.set(0xd6e6ea);
    stage.hemi.groundColor.set(0x587068);
    stage.hemi.intensity = 1.0 - 0.1 * L;
    const fog = stage.scene.fog as THREE.Fog;
    fog.near = 36 + 6 * L;
    fog.far = 112 + 32 * L;
    atmosphere.glowAmount = 0.1 + 0.4 * L;
    atmosphere.rimAmount = 0.3 + 0.3 * L;
    atmosphere.midAmount = 0.55;
    atmosphere.ground = 0.3 - 0.08 * L;
    atmosphere.baseY = WATER_Y;
    atmosphere.falloff = 0.32;
    atmosphere.patches = 0.24;
    atmosphere.patchSize = 15;
    stage.renderer.toneMappingExposure = 0.92;
  };
  applyLight(0.7);
  stage.bakeEnvironment();
  applyLight(0);

  return {
    group,
    ribbonColors: [0xe0543a, 0xf0a03c],
    headColor: 0xffd0a0,
    pickupColor: 0x3fd0b0,
    markerColor: 0xffffff,
    cameraScale: 1,
    camera: [
      { beat: -8, pitch: -5, dist: 0.96, yaw: 0 },
      { beat: 22, pitch: -2, dist: 1.0, yaw: -5 },
      { beat: 38, pitch: -6, dist: 1.03, yaw: 5 },
      { beat: 50, pitch: -3, dist: 1.0, yaw: -4 },
      { beat: 62, pitch: 0, dist: 1.0, yaw: 0 },
      { beat: 70, pitch: -7, dist: 1.06, yaw: -6 },
      { beat: 86, pitch: -4, dist: 1.03, yaw: 6 },
      { beat: 98, pitch: -7, dist: 1.07, yaw: -5 },
      { beat: 110, pitch: -5, dist: 1.0, yaw: 0 },
    ],
    hero: { x: island.x, z: island.z, radius: PLAZA_R + 1, height: 8.6 },
    update(fr) {
      const t = fr.songTime;
      applyLight(THREE.MathUtils.clamp(f.cue('light', t), 0, 1));
      atmosphere.drift = fr.time * 0.01;
      normal.offset.set(fr.time * 0.008, fr.time * 0.005);
      petals.update(fr.headX + 6, fr.headZ + 6, fr.time);
      for (const b of boats) {
        const k = fr.reducedMotion ? 0 : 1;
        b.mesh.position.y = WATER_Y + Math.sin(fr.time * 0.9 + b.phase) * 0.05 * k;
        b.mesh.rotation.z = Math.sin(fr.time * 0.7 + b.phase) * 0.03 * k;
      }
      lamps.haloMat.opacity = 0.34 - 0.12 * smooth(0, 1, f.cue('light', t));
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
};
