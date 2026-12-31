import * as THREE from 'three';
import { AXIS_X } from '../core/types';
import { MeshBuilder, bevelBox, blade, growMaterial, lathe, matrix, tube } from '../render/geo';
import { atmosphere } from '../render/atmosphere';
import { buildPathSkirt, buildPathSlab, safeCutTime, type PathStyle } from '../render/path';
import { mosaicTexture, noiseTexture, glowTexture } from '../render/textures';
import { ChunkedInstances, Frame, YAW, enhanceWater, groundStrip, scatter, smooth, waterNormalTexture } from './kit';
import { Blobs, Drift, lightShafts } from './props';
import type { WorldFactory } from './types';

/**
 * World 1 — Dewglass Conservatory / 晨露温室.
 * A miniature botanical glasshouse at dawn. Three compositions:
 *   1. the fern gallery (pergola ribs, mosaic walk, hanging planters),
 *   2. the mirror pool (open water, lilies, a pale causeway),
 *   3. the great nave whose glass roof opens, leading over a bridge to the seed sculpture.
 * All choreography is a pure function of song time (see chart cues).
 */
export const build: WorldFactory = (ctx) => {
  const { stage, route, profile, chart, uniforms, quality } = ctx;
  const f = new Frame(route, profile, chart);
  const group = new THREE.Group();
  const density = quality === 'low' ? 0.55 : quality === 'medium' ? 0.8 : 1;
  const disposables: { dispose(): void }[] = [];

  // ------------------------------------------------------------ landmarks
  const uPool0 = f.u(64) - 4;
  const uPool1 = f.u(80) + 2;
  const uLake = f.u(108) - 3;
  const uEnd = f.u(chart.finishBeat);
  const lastSeg = route.segments[route.segments.length - 1];
  const endDir = lastSeg.axis === AXIS_X ? [1, 0] : [0, 1];
  const ISLAND_R = 6.2;
  const island = { x: lastSeg.x1 + endDir[0] * (ISLAND_R - 0.6), z: lastSeg.z1 + endDir[1] * (ISLAND_R - 0.6) };
  const inWater = (u: number) => (u > uPool0 && u < uPool1) || u > uLake;
  const bankBlend = (u: number) =>
    Math.max(smooth(uPool0 - 1.5, uPool0 + 1.5, u) * (1 - smooth(uPool1 - 1.5, uPool1 + 1.5, u)), smooth(uLake - 1.5, uLake + 1.5, u));

  // ------------------------------------------------------------ materials
  const mosaicA = mosaicTexture({ base: ['#efe3c8', '#e6d6b4', '#f3ead4', '#dccaa6'], accent: ['#c9785a', '#5fa39a', '#e9b96a'], grout: '#a8987a', tiles: 6, accentRate: 0.12, seed: 4 });
  const mosaicPool = mosaicTexture({ base: ['#f4f3ee', '#e8ecea', '#f8f6f0'], accent: ['#8cc6c8', '#b9dcd6'], grout: '#b9c2c0', tiles: 4, accentRate: 0.16, seed: 8 });
  const mosaicNave = mosaicTexture({ base: ['#f3e2bd', '#ecd3a0', '#f7ecd0'], accent: ['#d99a4a', '#c9785a', '#7fb7a4'], grout: '#b09468', tiles: 6, accentRate: 0.2, seed: 12 });
  const soil = noiseTexture(['#c9d2b0', '#b7c49c', '#d6dcc0', '#a9b890', '#c0c9a4', '#9fb086'], 6, 300);
  disposables.push(mosaicA, mosaicPool, mosaicNave, soil);
  const stoneSide = new THREE.MeshStandardMaterial({ color: 0xcdbb98, roughness: 0.85 });
  const stoneDark = new THREE.MeshStandardMaterial({ color: 0x7b7462, roughness: 0.95 });
  const marbleSide = new THREE.MeshStandardMaterial({ color: 0xdfe6e2, roughness: 0.6 });
  const topMat = (map: THREE.Texture, rough = 0.78) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0.0 });
  const styleGarden: PathStyle = { top: topMat(mosaicA), side: stoneSide, thickness: 0.34, bevel: 0.07, uvScale: 0.42 };
  const stylePool: PathStyle = { top: topMat(mosaicPool, 0.5), side: marbleSide, thickness: 0.3, bevel: 0.07, uvScale: 0.5 };
  const styleNave: PathStyle = { top: topMat(mosaicNave), side: stoneSide, thickness: 0.34, bevel: 0.07, uvScale: 0.42 };
  const styleBase: PathStyle = { top: stoneDark, side: stoneDark, thickness: 1.0, bevel: 0.05, uvScale: 1 };

  // ------------------------------------------------------------ path slabs
  const cutPool0 = safeCutTime(route, 64.5);
  const cutPool1 = safeCutTime(route, 80.5);
  const cutLake = safeCutTime(route, 109);
  const sections: [number, number, PathStyle, boolean][] = [
    [-Infinity, cutPool0, styleGarden, true],
    [cutPool0, cutPool1, stylePool, false],
    [cutPool1, cutLake, styleNave, true],
    [cutLake, Infinity, stylePool, false],
  ];
  for (const [a, b, style, founded] of sections) {
    group.add(buildPathSlab(route, a, b, style));
    if (founded) {
      // foundation wall under the garden walk: slightly inset, down to the beds
      const base = buildPathSlab(route, a, b, styleBase, -0.1, -0.3);
      base.castShadow = false;
      group.add(base);
    }
  }
  // contact shade where the walk meets the beds and where the causeway hangs over the water
  group.add(buildPathSkirt(route, -Infinity, cutPool0, -1.2, { opacity: 0.6, outer: 1.6, color: 0x0c1a10 }));
  group.add(buildPathSkirt(route, cutPool0, cutPool1, -0.765, { opacity: 0.4, outer: 1.7, color: 0x05262c }));
  group.add(buildPathSkirt(route, cutPool1, cutLake, -1.2, { opacity: 0.6, outer: 1.6, color: 0x0c1a10 }));
  group.add(buildPathSkirt(route, cutLake, Infinity, -0.765, { opacity: 0.4, outer: 1.7, color: 0x05262c }));
  const blobs = new Blobs(0x0a160c, 0.5);
  disposables.push(blobs);
  // piers under the causeways (water sections)
  {
    const piers = new MeshBuilder();
    const pier = (x: number, z: number, r: number) => {
      piers.add(new THREE.CylinderGeometry(r, r * 1.15, 2.3, 10), 0xd6ddd8, { p: [x, -1.42, z] }, 0x8b9a98);
      piers.add(new THREE.CylinderGeometry(r * 1.25, r * 1.25, 0.12, 10), 0xe8ecea, { p: [x, -0.33, z] });
    };
    for (const c of route.corners) {
      const [u] = [(c.x + c.z) * Math.SQRT1_2];
      if (inWater(u) && (c.t > cutPool0 + 0.2) && !(c.t > cutPool1 && c.t < cutLake)) pier(c.x, c.z, 0.45);
    }
    for (const s of route.segments) {
      const len = Math.abs(s.x1 - s.x0) + Math.abs(s.z1 - s.z0);
      const n = Math.floor(len / 5.5);
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1);
        const x = s.x0 + (s.x1 - s.x0) * t;
        const z = s.z0 + (s.z1 - s.z0) * t;
        const mid = (s.t0 + s.t1) / 2;
        if ((mid > cutPool0 && mid < cutPool1) || mid > cutLake) pier(x, z, 0.4);
      }
    }
    const m = new THREE.Mesh(piers.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }));
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // ------------------------------------------------------------ ground & water
  {
    const cA = new THREE.Color(0x4c7648);
    const cB = new THREE.Color(0x355c42);
    const cBed = new THREE.Color(0x2c4c50);
    const geo = groundStrip(
      f,
      profile.uMin - 46,
      uEnd + 90,
      74,
      3,
      (u, lat) => -1.3 - bankBlend(u) * 1.5 + Math.sin(u * 0.31 + lat * 0.27) * 0.08,
      (u, lat, out) => {
        const n = 0.5 + 0.5 * Math.sin(u * 0.17 + Math.sin(lat * 0.21) * 2.0);
        out.copy(cA).lerp(cB, n).lerp(cBed, bankBlend(u));
      },
    );
    const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map: soil, roughness: 1 }));
    ground.receiveShadow = true;
    group.add(ground);
  }
  const waterNormal = waterNormalTexture();
  disposables.push(waterNormal);
  waterNormal.repeat.set(1, 1);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2a8c92,
    roughness: 0.62,
    metalness: 0.25,
    normalMap: waterNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    transparent: true,
    opacity: 0.9,
    envMapIntensity: 1.0,
  });
  const waterFx = enhanceWater(waterMat, uniforms.uTime, { glint: new THREE.Color(0.2, 0.3, 0.26), deep: new THREE.Color(0.62, 0.78, 0.86) });
  const glintDim = new THREE.Color(0.04, 0.09, 0.12);
  const glintLit = new THREE.Color(0.17, 0.25, 0.21);
  const waterMeshes: THREE.Mesh[] = [];
  const addWater = (u0: number, u1: number) => {
    const g = groundStrip(f, u0, u1, 74, 8, () => -0.78, (_u, _l, out) => out.set(0xffffff));
    const uvs = g.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uvs.count; i++) uvs.setXY(i, uvs.getX(i) * 0.9, uvs.getY(i) * 0.9);
    const m = new THREE.Mesh(g, waterMat);
    m.receiveShadow = true;
    waterMeshes.push(m);
    group.add(m);
  };
  addWater(uPool0, uPool1);
  addWater(uLake, uEnd + 90);
  // stone embankments where garden meets water
  {
    const banks = new MeshBuilder();
    for (const [u, dir] of [[uPool0, 1], [uPool1, -1], [uLake, 1]] as [number, number][]) {
      for (let lat = -72; lat < 72; lat += 4) {
        const [x, z] = f.at(u - dir * 0.2, lat + 2);
        if (profile.distToPath(x, z) < 1.2) continue;
        banks.add(bevelBox(4.04, 0.9, 0.9, 0.08), 0xcfc3a6, { p: [x, -1.05, z], r: [0, YAW, 0] }, 0x8f866e, 0.08);
      }
    }
    const m = new THREE.Mesh(banks.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // ------------------------------------------------------------ plants
  const plantMat = (sway: number, minScale = 0, dur = 1.4) =>
    growMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), uniforms, { sway, minScale, duration: dur });
  const leafMat = plantMat(0.035);
  const flowerMat = plantMat(0.03, 0.22, 1.6);
  const solidMat = growMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), uniforms, {});

  const fernGeo = (() => {
    const b = new MeshBuilder();
    const n = 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (i % 2) * 0.3;
      const len = 0.9 + (i % 3) * 0.14;
      b.add(blade(len, 0.36, 0.6, 3), 0xffffff, { r: [0.55 + (i % 2) * 0.25, a, 0] }, 0x55705a);
    }
    return b.build();
  })();
  const broadGeo = (() => {
    const b = new MeshBuilder();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      b.add(blade(1.25, 0.62, 0.35, 3), 0xffffff, { r: [0.62, a, 0] }, 0x4f6a52);
    }
    b.add(blade(1.5, 0.5, 0.12, 3), 0xffffff, { r: [0.08, 0.6, 0] }, 0x4f6a52);
    return b.build();
  })();
  const flowerGeo = (() => {
    const b = new MeshBuilder();
    for (let i = 0; i < 6; i++) {
      b.add(blade(0.3, 0.2, 0.5, 2), 0xffffff, { p: [0, 0.34, 0], r: [1.05, (i / 6) * Math.PI * 2, 0] }, 0xf2e6d8);
    }
    b.add(new THREE.OctahedronGeometry(0.085, 0), 0xffd76a, { p: [0, 0.37, 0] });
    b.add(new THREE.CylinderGeometry(0.018, 0.022, 0.36, 3, 1, true), 0x6a9a62, { p: [0, 0.17, 0] });
    return b.build();
  })();
  const shrubGeo = (() => {
    const g = new THREE.IcosahedronGeometry(0.62, 1);
    const p = g.getAttribute('position');
    // The geometry is non-indexed: displace by a hash of the position so shared corners stay welded.
    const hash = (x: number, y: number, z: number) => {
      const n = Math.sin(Math.round(x * 50) * 12.9898 + Math.round(y * 50) * 78.233 + Math.round(z * 50) * 37.719) * 43758.5453;
      return n - Math.floor(n);
    };
    for (let i = 0; i < p.count; i++) {
      const k = 0.84 + hash(p.getX(i), p.getY(i), p.getZ(i)) * 0.32;
      p.setXYZ(i, p.getX(i) * k, (p.getY(i) * k + 0.5) * 0.8, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    const b = new MeshBuilder();
    b.add(g, 0xffffff, undefined, 0x4c6650, 0.12);
    return b.build();
  })();
  const palmGeo = (() => {
    const b = new MeshBuilder();
    b.add(new THREE.CylinderGeometry(0.09, 0.14, 2.4, 6), 0x9a8563, { p: [0, 1.2, 0] }, 0x5d5140);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      b.add(blade(1.9, 0.5, 0.55, 4), 0xffffff, { p: [0, 2.35, 0], r: [0.75 + (i % 2) * 0.25, a, 0] }, 0x5f8a66);
    }
    return b.build();
  })();
  const rockGeo = (() => {
    const g = new THREE.DodecahedronGeometry(0.4, 0);
    g.scale(1.2, 0.6, 0.9);
    const b = new MeshBuilder();
    b.add(g, 0xffffff, { p: [0, 0.12, 0] }, 0x8a8a7c, 0.1);
    return b.build();
  })();
  const dewGeo = new THREE.SphereGeometry(0.06, 8, 6);
  const dewMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0.2, envMapIntensity: 3, emissive: 0x99d8e6, emissiveIntensity: 0.25 });

  const CH = 22;
  const ferns = new ChunkedInstances(fernGeo, leafMat, CH);
  const broads = new ChunkedInstances(broadGeo, leafMat, CH);
  const flowers = new ChunkedInstances(flowerGeo, flowerMat, CH);
  const shrubs = new ChunkedInstances(shrubGeo, solidMat, CH);
  const palms = new ChunkedInstances(palmGeo, leafMat, CH);
  const rocks = new ChunkedInstances(rockGeo, solidMat, CH);
  const dew = new ChunkedInstances(dewGeo, dewMat, CH, false);

  const greens = [0x7fc68f, 0x5fae7a, 0x9ad68a, 0x4f9c74, 0xb5e09a, 0x6bbf9c];
  const flowerCols = [0xff8a8a, 0xffc2d4, 0xfff0a8, 0xf7a072, 0xe8b7ff, 0xffffff, 0xff9fb8];
  const bloomCues = chart.cues.filter((c) => c.type === 'bloom').map((c) => ({ u: f.u(c.beat), t: f.time(c.beat) }));
  const WAVE = 12; // bloom wave speed along the journey (u per second), ~3x the head
  const bloomTime = (u: number): number => {
    let cur: { u: number; t: number } | null = null;
    for (const b of bloomCues) if (b.u <= u + 0.01) cur = b;
    return cur ? cur.t + (u - cur.u) / WAVE : -1e6;
  };
  const m4 = new THREE.Matrix4();
  const yBed = -1.28;
  scatter(f, { u0: profile.uMin - 14, u1: uLake - 1, lateral: 25, step: 1.25, seed: 77 }, (p) => {
    if (inWater(p.u) || p.d < 0.75) return;
    const r = p.rand;
    // beds thin out away from the walk: full planting by the path, sparse big shapes beyond
    if (r() > density * (p.d < 6 ? 1 : p.d < 12 ? 0.42 : 0.26)) return;
    if (p.d > 2 && p.d < 14) blobs.add(p.x, yBed + 0.06, p.z, 2.6 + r() * 1.2);
    const rot = r() * Math.PI * 2;
    const col = greens[Math.floor(r() * greens.length)];
    // Keep tall things away from the path so nothing can sit between camera and head.
    if (p.d < 2.2) {
      const k = r();
      if (k < 0.42) {
        ferns.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 0.9 + r() * 0.5 }, m4), col);
        if (r() < 0.3) dew.add(p.u, matrix({ p: [p.x + (r() - 0.5) * 0.7, yBed + 0.75 + r() * 0.2, p.z + (r() - 0.5) * 0.7], s: 0.7 + r() * 0.7 }, m4));
      } else if (k < 0.8) {
        const s = 1.5 + r() * 0.9;
        flowers.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: [s, s * (1.5 + r() * 0.6), s] }, m4), flowerCols[Math.floor(r() * flowerCols.length)], bloomTime(p.u));
      } else if (k < 0.9) {
        rocks.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 0.8 + r() * 0.9 }, m4), 0xb9b4a2);
      }
    } else if (p.d < 6) {
      const k = r();
      if (k < 0.34) ferns.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 1.3 + r() * 0.9 }, m4), col);
      else if (k < 0.56) broads.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 1.0 + r() * 0.8 }, m4), col);
      else if (k < 0.72) shrubs.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 1.0 + r() * 1.0 }, m4), col);
      else if (k < 0.86) {
        const s = 1.8 + r() * 1.2;
        flowers.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: [s, s * 1.9, s] }, m4), flowerCols[Math.floor(r() * flowerCols.length)], bloomTime(p.u));
      }
    } else {
      const k = r();
      const far = p.d > 16;
      if (k < (far ? 0.12 : 0.2)) palms.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: Math.min(0.9 + r() * 1.3 + (far ? 0.6 : 0), p.d * 0.3) }, m4), col);
      else if (k < (far ? 0.3 : 0.5)) shrubs.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 1.6 + r() * 1.8 }, m4), col);
      else if (k < (far ? 0.4 : 0.7)) broads.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 1.6 + r() * 1.2 }, m4), col);
      else if (k < 0.78 && !far) ferns.add(p.u, matrix({ p: [p.x, yBed, p.z], r: [0, rot, 0], s: 1.8 + r() * 1.0 }, m4), col);
    }
  });
  blobs.build(group);
  ferns.build(group);
  broads.build(group);
  flowers.build(group, false, true);
  shrubs.build(group);
  palms.build(group);
  rocks.build(group);
  dew.build(group, false, false);

  // lily pads and lotus on both waters
  {
    const padGeo = (() => {
      const g = new THREE.CircleGeometry(0.55, 14, 0.25, Math.PI * 2 - 0.5);
      g.rotateX(-Math.PI / 2);
      const b = new MeshBuilder();
      b.add(g, 0xffffff);
      return b.build();
    })();
    const lotusGeo = (() => {
      const b = new MeshBuilder();
      for (let ring = 0; ring < 2; ring++) {
        const n = ring === 0 ? 7 : 5;
        for (let i = 0; i < n; i++) {
          b.add(blade(0.42 - ring * 0.1, 0.24, 0.35, 2), 0xffffff, { r: [0.95 - ring * 0.5, (i / n) * Math.PI * 2 + ring * 0.4, 0] }, 0xfff4f0);
        }
      }
      b.add(new THREE.SphereGeometry(0.09, 6, 5), 0xffdf80, { p: [0, 0.08, 0] });
      return b.build();
    })();
    const padMat = growMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }), uniforms, {});
    const pads = new ChunkedInstances(padGeo, padMat);
    const lotus = new ChunkedInstances(lotusGeo, flowerMat);
    const padCols = [0x4f9c74, 0x6bbf7c, 0x3f8a6a, 0x86c98a];
    const lotusCols = [0xffd0dc, 0xffffff, 0xffb6c8, 0xfff0b0];
    scatter(f, { u0: uPool0 + 1, u1: uEnd + 40, lateral: 30, step: 2.1, seed: 31 }, (p) => {
      if (!inWater(p.u) || p.d < 1.1) return;
      if (p.u > uLake && Math.hypot(p.x - island.x, p.z - island.z) < ISLAND_R + 1.2) return;
      const r = p.rand;
      if (r() > 0.42 * density) return;
      const s = 0.7 + r() * 0.9;
      pads.add(p.u, matrix({ p: [p.x, -0.74, p.z], r: [0, r() * 6.28, 0], s }, m4), padCols[Math.floor(r() * padCols.length)]);
      if (r() < 0.34) {
        const ls = 1.0 + r() * 0.7;
        lotus.add(p.u, matrix({ p: [p.x + 0.1, -0.72, p.z], r: [0, r() * 6.28, 0], s: ls }, m4), lotusCols[Math.floor(r() * lotusCols.length)], bloomTime(p.u) - 0.4);
      }
    });
    pads.build(group, false, true);
    lotus.build(group, false, false);
  }

  // ------------------------------------------------------------ ribs, glass, planters
  const ironMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xd8f3ec,
    roughness: 0.04,
    metalness: 0.1,
    transparent: true,
    opacity: 0.07,
    side: THREE.DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.0,
  });
  interface Arch {
    u: number;
    R: number;
    H: number;
    zone: 'gallery' | 'nave';
    pt(a: number): THREE.Vector3;
  }
  const arches: Arch[] = [];
  const iron = new MeshBuilder();
  const stone = new MeshBuilder();
  const addArch = (beat: number, zone: 'gallery' | 'nave') => {
    const u = f.u(beat) - 0.4;
    if (inWater(u)) return;
    let R = Math.max(zone === 'nave' ? 8.5 : 6.5, f.localSpan(u, 4) + 3.6);
    for (let k = 0; k < 6; k++) {
      const a = f.at(u, R);
      const b = f.at(u, -R);
      if (profile.distToPath(a[0], a[1]) > 1.3 && profile.distToPath(b[0], b[1]) > 1.3) break;
      R += 0.8;
    }
    const H = (zone === 'nave' ? 8.4 : 6.2) + R * 0.22;
    const c = f.at(u, 0);
    const pt = (a: number) => {
      const lat = Math.cos(a) * R;
      const [x, z] = f.at(u, lat);
      return new THREE.Vector3(x, -0.3 + Math.sin(a) * H, z);
    };
    const local: [number, number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI;
      local.push([Math.cos(a) * R, -0.3 + Math.sin(a) * H, 0]);
    }
    for (const dz of [-0.28, 0.28]) {
      iron.add(tube(local.map(([x, y]) => [x, y, dz]), zone === 'nave' ? 0.11 : 0.085, 36, 6), 0xf1f5ea, { p: [c[0], 0, c[1]], r: [0, YAW, 0] }, 0xbfd3c2);
    }
    for (let i = 1; i < 14; i += 2) {
      const [x, y] = local[i];
      iron.add(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 5), 0xe4ecde, { p: [c[0], 0, c[1]], r: [0, YAW, 0] });
      // move the strut to its place on the arch (apply after rotation): rebuild with explicit position
      const [wx, wz] = f.at(u, x);
      iron.add(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 5), 0xe4ecde, { p: [wx, y, wz], r: [Math.PI / 2, YAW, 0] });
    }
    // finial and stone footings
    const apex = pt(Math.PI / 2);
    iron.add(new THREE.OctahedronGeometry(0.2, 0), 0xf7e7b0, { p: [apex.x, apex.y + 0.22, apex.z], s: [1, 1.8, 1] });
    for (const side of [-1, 1]) {
      const [x, z] = f.at(u, side * R);
      stone.add(bevelBox(1.0, 1.3, 1.0, 0.1), 0xd9cdb0, { p: [x, -1.3, z], r: [0, YAW, 0] }, 0x8f866e);
      stone.add(lathe([[0.34, 0], [0.38, 0.1], [0.24, 0.2], [0.2, 0.9], [0.3, 1.0], [0.3, 1.1]], 10), 0xf1f5ea, { p: [x, 0, z] }, 0xbfd3c2);
    }
    arches.push({ u, R, H, zone, pt });
  };
  for (let beat = 4; beat <= 60; beat += 4) addArch(beat, 'gallery');
  for (let beat = 84; beat <= 104; beat += 4) addArch(beat, 'nave');

  // ridge and shoulder purlins tie consecutive ribs together
  const tieRuns = (list: Arch[], angles: number[], radius: number) => {
    for (const a of angles) {
      if (list.length < 2) continue;
      const pts = list.map((ar) => ar.pt(a)).map((v) => [v.x, v.y, v.z] as [number, number, number]);
      iron.add(tube(pts, radius, list.length * 6, 5), 0xe9efe2, undefined, 0xc4d6c6);
    }
  };
  const gallery = arches.filter((a) => a.zone === 'gallery');
  const nave = arches.filter((a) => a.zone === 'nave');
  // no ridge bar: from the low camera it would run straight up the middle of the road
  tieRuns(gallery, [0.62, Math.PI - 0.62], 0.06);
  tieRuns(nave, [0.5, Math.PI - 0.5], 0.08);
  {
    const m = new THREE.Mesh(iron.build(), ironMat);
    m.castShadow = true;
    group.add(m);
    const s = new THREE.Mesh(stone.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
    s.castShadow = true;
    s.receiveShadow = true;
    group.add(s);
  }

  /** Curved glass panel between two neighbouring ribs, from arch angle a0 to a1. */
  const glassPanel = (A: Arch, B: Arch, a0: number, a1: number, origin: THREE.Vector3): THREE.BufferGeometry => {
    const steps = 5;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      const p = A.pt(a).sub(origin);
      const q = B.pt(a).sub(origin);
      pos.push(p.x, p.y, p.z, q.x, q.y, q.z);
      if (i < steps) {
        const k = i * 2;
        idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  // fixed glass over the gallery (two strips per bay, ridge left open)
  for (let i = 0; i < gallery.length - 1; i++) {
    if (i % 3 === 2) continue; // leave some bays open for rhythm and air
    for (const [a0, a1] of [[0.66, 1.42], [Math.PI - 1.42, Math.PI - 0.66]]) {
      const mesh = new THREE.Mesh(glassPanel(gallery[i], gallery[i + 1], a0, a1, new THREE.Vector3()), glassMat);
      mesh.renderOrder = 4;
      group.add(mesh);
    }
  }
  // the nave roof: hinged wings that swing open on the 'roof' cue
  const wings: { mesh: THREE.Mesh; axis: THREE.Vector3; sign: number; delay: number }[] = [];
  for (let i = 0; i < nave.length - 1; i++) {
    for (const side of [1, -1]) {
      const eave = side > 0 ? 0.52 : Math.PI - 0.52;
      const ridge = side > 0 ? 1.5 : Math.PI - 1.5;
      const A = nave[i];
      const B = nave[i + 1];
      const origin = A.pt(eave).add(B.pt(eave)).multiplyScalar(0.5);
      const axis = B.pt(eave).sub(A.pt(eave)).normalize();
      const mesh = new THREE.Mesh(glassPanel(A, B, eave, ridge, origin), glassMat);
      mesh.position.copy(origin);
      mesh.renderOrder = 4;
      group.add(mesh);
      wings.push({ mesh, axis, sign: side, delay: i * 0.22 });
    }
  }
  const tRoof = f.cueTime('roof');

  // hanging planters under every other gallery rib
  {
    const basket = (() => {
      const b = new MeshBuilder();
      b.add(lathe([[0.02, -0.5], [0.3, -0.42], [0.46, -0.2], [0.5, 0]], 10), 0xa8794f, undefined, 0x6d4a2f);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        b.add(new THREE.CylinderGeometry(0.012, 0.012, 1.7, 3), 0xdfe6d8, { p: [Math.cos(a) * 0.24, 0.82, Math.sin(a) * 0.24], r: [Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28] });
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        b.add(blade(0.9 + (i % 3) * 0.25, 0.2, -0.9, 3), 0x8fd08a, { p: [Math.cos(a) * 0.3, -0.02, Math.sin(a) * 0.3], r: [1.2, a, 0] }, 0x4f8f66);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        b.add(new THREE.SphereGeometry(0.1, 5, 4), [0xffb0c0, 0xfff0a0, 0xffffff][i % 3], { p: [Math.cos(a) * 0.26, 0.12, Math.sin(a) * 0.26] });
      }
      return b.build();
    })();
    const set = new ChunkedInstances(basket, growMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), uniforms, { sway: 0.0 }));
    arches.forEach((ar, i) => {
      for (const side of [-1, 1]) {
        if ((i + (side > 0 ? 1 : 0)) % 2) continue;
        const lat = side * (ar.R * 0.55);
        const [x, z] = f.at(ar.u, lat);
        if (profile.distToPath(x, z) < 2.6) continue;
        const a = Math.acos(Math.min(1, Math.abs(lat) / ar.R));
        const yTop = -0.3 + Math.sin(a) * ar.H;
        set.add(ar.u, matrix({ p: [x, Math.min(yTop - 1.75, 3.6), z], r: [0, i, 0], s: 1.25 }, m4));
      }
    });
    set.build(group);
  }

  // ------------------------------------------------------------ hero: island + seed sculpture
  const hero = new THREE.Group();
  hero.position.set(island.x, 0, island.z);
  group.add(hero);
  {
    const b = new MeshBuilder();
    b.add(lathe([[0, 0], [ISLAND_R - 0.5, 0], [ISLAND_R - 0.35, -0.12], [ISLAND_R - 0.35, -0.3], [ISLAND_R + 0.2, -0.3], [ISLAND_R + 0.3, -0.42], [ISLAND_R + 0.3, -0.62], [ISLAND_R + 0.9, -0.62], [ISLAND_R + 1.0, -0.74], [ISLAND_R + 1.0, -2.6]], 40), 0xefe7d2, undefined, 0x9a9484);
    const m = new THREE.Mesh(b.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    m.receiveShadow = true;
    m.castShadow = true;
    hero.add(m);
    // mosaic sun-disc inlay on the plaza
    const disc = new THREE.Mesh(new THREE.CircleGeometry(ISLAND_R - 0.55, 48), new THREE.MeshStandardMaterial({ map: mosaicNave, roughness: 0.7 }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.004;
    const duv = disc.geometry.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < duv.count; i++) duv.setXY(i, duv.getX(i) * 5, duv.getY(i) * 5);
    disc.receiveShadow = true;
    hero.add(disc);
    // open rotunda: slender ribs rising to an oculus ring
    const ribs = new MeshBuilder();
    const RR = ISLAND_R + 0.55;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.31;
      const pts: [number, number, number][] = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const rad = RR * (1 - 0.72 * t * t);
        pts.push([Math.cos(a) * rad, -0.6 + 12.5 * Math.sin((t * Math.PI) / 2), Math.sin(a) * rad]);
      }
      // keep the approach open: skip ribs that would stand on the bridge
      const wx = island.x + Math.cos(a) * RR;
      const wz = island.z + Math.sin(a) * RR;
      if (profile.distToPath(wx, wz) < 1.6) continue;
      ribs.add(tube(pts, 0.1, 20, 6), 0xf6f3e4, undefined, 0xc4d6c6);
      ribs.add(lathe([[0.36, 0], [0.4, 0.12], [0.2, 0.28], [0.16, 1.0]], 8), 0xf6f3e4, { p: [Math.cos(a) * RR, -0.62, Math.sin(a) * RR] }, 0xc4d6c6);
    }
    ribs.add(new THREE.TorusGeometry(RR * 0.28, 0.12, 6, 28), 0xf7e7b0, { p: [0, 11.9, 0], r: [Math.PI / 2, 0, 0] });
    ribs.add(new THREE.TorusGeometry(RR * 0.74, 0.07, 5, 40), 0xeef2e6, { p: [0, 6.6, 0], r: [Math.PI / 2, 0, 0] });
    const rm = new THREE.Mesh(ribs.build(), ironMat);
    rm.castShadow = true;
    hero.add(rm);
  }
  // the seed
  const seed = new THREE.Group();
  seed.position.y = 0;
  hero.add(seed);
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c46a, roughness: 0.22, metalness: 0.95, emissive: 0xffb84a, emissiveIntensity: 0.0, envMapIntensity: 1.6 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2c, roughness: 0.4, metalness: 0.8 });
  const SEED_H = 4.6;
  const seedR = (t: number) => 1.45 * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, t))), 0.75) * (1 - 0.32 * t);
  {
    const prof: [number, number][] = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      prof.push([Math.max(0.001, seedR(t)), 1.5 + t * SEED_H]);
    }
    const body = new THREE.Mesh(lathe(prof, 36), goldMat);
    body.castShadow = true;
    seed.add(body);
    // spiral seams
    const seams = new MeshBuilder();
    for (let s = 0; s < 5; s++) {
      const pts: [number, number, number][] = [];
      for (let i = 2; i <= 24; i++) {
        const t = i / 26;
        const a = (s / 5) * Math.PI * 2 + t * 2.6;
        const rr = seedR(t) + 0.02;
        pts.push([Math.cos(a) * rr, 1.5 + t * SEED_H, Math.sin(a) * rr]);
      }
      seams.add(tube(pts, 0.035, 40, 5), 0xffffff);
    }
    const sm = new THREE.Mesh(seams.build(), bronzeMat);
    seed.add(sm);
    // cradle: three bronze arms and a stepped plinth
    const cradle = new MeshBuilder();
    cradle.add(lathe([[1.9, 0], [1.9, 0.18], [1.5, 0.22], [1.5, 0.5], [1.1, 0.56], [1.1, 0.9], [0.5, 1.0], [0.3, 1.5]], 28), 0xe9dfc6, undefined, 0xa59c86);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const pts: [number, number, number][] = [
        [Math.cos(a) * 1.05, 0.9, Math.sin(a) * 1.05],
        [Math.cos(a) * 1.55, 1.7, Math.sin(a) * 1.55],
        [Math.cos(a) * 1.6, 2.7, Math.sin(a) * 1.6],
        [Math.cos(a) * 1.25, 3.5, Math.sin(a) * 1.25],
      ];
      cradle.add(tube(pts, 0.07, 14, 6), 0x9a6a36);
    }
    const cm = new THREE.Mesh(cradle.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 }));
    cm.castShadow = true;
    cm.receiveShadow = true;
    seed.add(cm);
  }
  // great petals that open on the 'seed' cue
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xffe9c9, roughness: 0.5, side: THREE.DoubleSide, emissive: 0xffc68a, emissiveIntensity: 0.05 });
  const petals: THREE.Group[] = [];
  {
    const pg = blade(4.4, 2.1, 0.16, 6);
    for (let i = 0; i < 8; i++) {
      const pivot = new THREE.Group();
      const a = (i / 8) * Math.PI * 2;
      pivot.position.set(Math.cos(a) * 1.75, 0.95, Math.sin(a) * 1.75);
      pivot.rotation.y = -a + Math.PI / 2;
      const hinge = new THREE.Group();
      const mesh = new THREE.Mesh(pg, petalMat);
      mesh.castShadow = true;
      hinge.add(mesh);
      pivot.add(hinge);
      seed.add(pivot);
      petals.push(hinge);
    }
  }
  const glowTex = glowTexture('rgba(255,236,190,1)', 'rgba(255,236,190,0)');
  disposables.push(glowTex);
  const seedGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  seedGlow.position.y = 4.2;
  seedGlow.scale.setScalar(14);
  seed.add(seedGlow);
  // sun shafts through the oculus (soft additive cones), revealed at the finale
  const shaftMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const shafts: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.3 + i * 0.35, 1.5 + i * 0.9, 13, 20, 1, true), shaftMat);
    cone.position.y = 6.2;
    seed.add(cone);
    shafts.push(cone);
  }
  const tSeed = f.cueTime('seed');
  const tFinale = f.cueTime('finale');

  // ------------------------------------------------------------ light & sky
  const c = (hex: number) => new THREE.Color(hex);
  const skyTop = [c(0x1c3150), c(0x6fb0dc)];
  const skyHor = [c(0xb598a8), c(0xffdca6)];
  const skyBot = [c(0x14232e), c(0x3c6a66)];
  const sunCol = [c(0xffb48a), c(0xfff0d0)];
  const hemiSky = [c(0x8ea4cc), c(0xfff3dc)];
  const hemiGround = [c(0x1e2c36), c(0x5a6a4a)];
  // dawn light comes over the far end of the house from the left, so ribs and leaves are lit from
  // behind and shadows fall towards the viewer
  stage.setSunAngles(-48, 33);
  stage.setBackdrop({ style: 'canopy', near: 0x2c5a4c, back: 0x9fb0a8, height: 0.075, freq: 1.6, clouds: 0.5, cloudColor: 0xffd9b8, disc: { az: -13, el: 6, radius: 2.1, color: 0xfff0cc } });
  atmosphere.glow.set(0xffa862);
  atmosphere.rim.set(0xffe2b0);
  atmosphere.mid.set(0x7fa694);
  const shaftSpots: { x: number; y: number; z: number; h: number; w: number }[] = [];
  arches.forEach((ar, i) => {
    for (const side of [-1, 1]) {
      const [x, z] = f.at(ar.u + 1.5, side * (ar.R * 0.45 + (i % 3) * 0.7));
      shaftSpots.push({ x, y: -1.2, z, h: ar.H, w: 1.5 + (i % 2) * 0.8 });
    }
  });
  const rays = lightShafts(shaftSpots, stage.sunDir, 0xffdca0);
  group.add(rays);
  const pollen = new Drift({ count: Math.round(200 * density), box: [40, 9, 40], y0: -1, velocity: [0.18, 0.1, -0.12], size: 0.15, color: 0xffe9b0, opacity: 0.75, sway: 0.5, additive: true, twinkle: 0.7 }, 3);
  disposables.push(pollen);
  group.add(pollen.points);
  const applyLight = (L: number) => {
    stage.skyColors.top.copy(skyTop[0]).lerp(skyTop[1], L);
    stage.skyColors.horizon.copy(skyHor[0]).lerp(skyHor[1], L);
    stage.skyColors.bottom.copy(skyBot[0]).lerp(skyBot[1], L);
    stage.sun.color.copy(sunCol[0]).lerp(sunCol[1], L);
    stage.sun.intensity = 1.5 + 2.3 * L;
    stage.hemi.color.copy(hemiSky[0]).lerp(hemiSky[1], L);
    stage.hemi.groundColor.copy(hemiGround[0]).lerp(hemiGround[1], L);
    stage.hemi.intensity = 0.68 + 0.22 * L;
    stage.skyUniforms.uSunSize.value = 0.25 + 0.75 * L;
    const fog = stage.scene.fog as THREE.Fog;
    fog.near = 40 + 8 * L;
    fog.far = 128 + 34 * L;
    atmosphere.glowAmount = 0.22 + 0.36 * L;
    atmosphere.rimAmount = 0.35 + 0.35 * L;
    atmosphere.midAmount = 0.5;
    atmosphere.ground = 0.16 - 0.06 * L;
    atmosphere.baseY = -1.2;
    atmosphere.falloff = 0.3;
    atmosphere.patches = 0.34;
    atmosphere.patchSize = 10;
    (rays.material as THREE.MeshBasicMaterial).opacity = 0.05 + 0.13 * L;
    stage.renderer.toneMappingExposure = 0.92 + 0.06 * L;
  };
  applyLight(0.6);
  stage.bakeEnvironment();
  applyLight(0);

  const q = new THREE.Quaternion();
  return {
    group,
    ribbonColors: [0x22d9c0, 0x3aa8f0],
    headColor: 0xfff0c0,
    pickupColor: 0xff7aa8,
    markerColor: 0xffffff,
    cameraScale: 1,
    // Close and steep while the player learns; flatter and wider as the house wakes, widest when the roof opens.
    camera: [
      { beat: -8, pitch: -2, dist: 0.97, yaw: 0 },
      { beat: 14, pitch: -4, dist: 1.0, yaw: 5 },
      { beat: 30, pitch: -5, dist: 1.04, yaw: -5 },
      { beat: 46, pitch: -4, dist: 1.0, yaw: 4 },
      { beat: 62, pitch: -2, dist: 1.06, yaw: 0 },
      { beat: 78, pitch: -6, dist: 1.1, yaw: -7 },
      { beat: 94, pitch: -7, dist: 1.14, yaw: 7 },
      { beat: 106, pitch: -4, dist: 1.05, yaw: 0 },
    ],
    hero: { x: island.x, z: island.z, radius: ISLAND_R + 1.2, height: 12.5 },
    update(fr) {
      const t = fr.songTime;
      atmosphere.drift = fr.time * 0.012;
      pollen.update(fr.headX + 6, fr.headZ + 6, fr.time);
      applyLight(Math.min(1, Math.max(0, f.cue('light', t))));
      // water drifts; the surface never affects collision
      waterNormal.offset.set(fr.time * 0.012, fr.time * 0.008);
      waterFx.glint.copy(glintDim).lerp(glintLit, Math.min(1, Math.max(0, f.cue('light', t))));
      // roof wings swing open bay by bay, starting on the cue
      for (const w of wings) {
        const k = smooth(0, 3.2, t - tRoof - w.delay);
        w.mesh.quaternion.copy(q.setFromAxisAngle(w.axis, -w.sign * k * 1.25));
      }
      // seed: petals open on the coda, glow and shafts arrive with the final chord
      const open = smooth(0, 4.5, t - tSeed);
      petals.forEach((p, i) => {
        const sway = fr.reducedMotion ? 0 : Math.sin(fr.time * 0.8 + i) * 0.02;
        p.rotation.x = -0.12 + open * 1.18 + sway;
      });
      const fin = smooth(0, 2.2, t - tFinale);
      const pre = smooth(0, 6, t - tSeed) * 0.35;
      seedGlow.material.opacity = Math.min(0.95, pre + fin * 0.6) * (0.9 + 0.1 * Math.sin(fr.time * 2));
      goldMat.emissiveIntensity = pre * 0.5 + fin * 0.9;
      shaftMat.opacity = fin * 0.022 + pre * 0.008;
      shafts.forEach((s, i) => (s.rotation.y = fr.time * (0.05 + i * 0.03)));
      if (!fr.reducedMotion) seed.rotation.y = fin * 0.0 + fr.time * 0.04 * fin;
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
};
