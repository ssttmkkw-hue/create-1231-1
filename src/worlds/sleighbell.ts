import * as THREE from 'three';
import { AXIS_X } from '../core/types';
import { MeshBuilder, bevelBox, lathe, matrix, rng } from '../render/geo';
import { atmosphere } from '../render/atmosphere';
import { buildPathSkirt, buildPathSlab, type PathStyle } from '../render/path';
import { plankTexture } from '../render/textures';
import { ChunkedBuilder, ChunkedInstances, Frame, YAW, groundStrip, scatter, smooth } from './kit';
import { Blobs, Drift, Lamps } from './props';
import type { WorldFactory } from './types';

/**
 * World 6 — Sleighbell Valley / 雪谷铃程.
 * A timber sledge road through a snowed-in valley, from the last gold of the afternoon into blue
 * dusk. Cabin windows and lamps light with each chorus; the road ends at a lit tree in the village
 * square. Everything is a function of song time.
 */
export const build: WorldFactory = (ctx) => {
  const { stage, route, profile, chart, uniforms, quality } = ctx;
  const f = new Frame(route, profile, chart);
  const group = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const density = quality === 'low' ? 0.55 : quality === 'medium' ? 0.8 : 1;
  const m4 = new THREE.Matrix4();
  const rand = rng(1857);
  const uOf = (x: number, z: number) => (x + z) * Math.SQRT1_2;
  const uEnd = f.u(chart.finishBeat);
  const lastSeg = route.segments[route.segments.length - 1];
  const endDir = lastSeg.axis === AXIS_X ? [1, 0] : [0, 1];
  const PLAZA_R = 6;
  const island = { x: lastSeg.x1 + endDir[0] * (PLAZA_R - 0.5), z: lastSeg.z1 + endDir[1] * (PLAZA_R - 0.5) };
  const nearIsland = (x: number, z: number, pad: number) => Math.hypot(x - island.x, z - island.z) < PLAZA_R + pad;

  // ------------------------------------------------------------ road: dark timber on a snow bank
  const planks = plankTexture({ base: ['#a8653f', '#9a5a38', '#b57048', '#8d5133'], seam: '#5a3222', planks: 6, seed: 57 });
  disposables.push(planks);
  const style: PathStyle = {
    top: new THREE.MeshStandardMaterial({ map: planks, roughness: 0.7 }),
    side: new THREE.MeshStandardMaterial({ color: 0xf6e8dc, roughness: 0.8 }),
    thickness: 0.5,
    bevel: 0.13,
    uvScale: 0.34,
  };
  group.add(buildPathSlab(route, -Infinity, Infinity, style));
  const bank: PathStyle = { top: new THREE.MeshStandardMaterial({ color: 0xf2f4ff, roughness: 0.9 }), side: new THREE.MeshStandardMaterial({ color: 0xdfe6fb, roughness: 0.95 }), thickness: 1.1, bevel: 0.2, uvScale: 1 };
  group.add(buildPathSlab(route, -Infinity, Infinity, bank, 0.34, -0.34));
  const GROUND = -1.0;
  /** Snow surface: flat by the road, rolling further out, rising into slopes at the sides. */
  const height = (u: number, lat: number) => {
    const [x, z] = f.at(u, lat);
    const d = Math.min(30, profile.distToPath(x, z));
    const k = smooth(1.2, 8, d);
    return GROUND + k * (0.55 * Math.sin(u * 0.23 + Math.sin(lat * 0.2) * 1.4) + 0.45 * Math.sin(lat * 0.33 + u * 0.09)) + Math.max(0, d - 15) ** 1.35 * 0.09;
  };
  const heightAt = (x: number, z: number) => height(uOf(x, z), (x - z) * Math.SQRT1_2 - profile.centerAt(uOf(x, z)));
  {
    const a = new THREE.Color(0xf4f6ff);
    const b = new THREE.Color(0xd3dcf6);
    const geo = groundStrip(f, profile.uMin - 40, uEnd + 110, 84, quality === 'low' ? 3 : 2.1, height, (u, l, out) => out.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(u * 0.31 + l * 0.17)));
    const snow = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
    snow.receiveShadow = true;
    group.add(snow);
  }
  group.add(buildPathSkirt(route, -Infinity, Infinity, GROUND + 0.05, { opacity: 0.34, inner: 0.1, outer: 2.4, color: 0x26366e }));

  // ------------------------------------------------------------ pines with snow on every tier
  const pineGeo = (() => {
    const b = new MeshBuilder();
    b.add(new THREE.CylinderGeometry(0.11, 0.15, 0.7, 6), 0x6a4632, { p: [0, 0.3, 0] }, 0x3a2620);
    for (let i = 0; i < 4; i++) {
      const r = 0.95 - i * 0.2;
      const y = 0.55 + i * 0.62;
      b.add(new THREE.ConeGeometry(r, 0.95, 9), 0x3f7a66, { p: [0, y + 0.42, 0], r: [0, i * 0.7, 0] }, 0x16382f);
      // snow: a shorter, slightly wider cap over the upper part of the tier
      b.add(new THREE.ConeGeometry(r * 0.72, 0.68, 9), 0xffffff, { p: [0, y + 0.6, 0], r: [0, i * 0.7, 0] }, 0xc6d4f6);
    }
    return b.build();
  })();
  const pines = new ChunkedInstances(pineGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }), 24, false);
  const rockGeo = (() => {
    const b = new MeshBuilder();
    const g = new THREE.IcosahedronGeometry(0.6, 1);
    b.add(g, 0xffffff, { s: [1.3, 0.6, 1] }, 0x9fb0dc);
    return b.build();
  })();
  const mounds = new ChunkedInstances(rockGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), 24, false);
  const blobs = new Blobs(0x26366e, 0.42);
  disposables.push(blobs);
  scatter(f, { u0: profile.uMin - 12, u1: uEnd + 60, lateral: 40, step: 2.7, seed: 25 }, (p) => {
    const r = p.rand;
    if (p.d < 1.9 || nearIsland(p.x, p.z, 1.6)) return;
    const y = heightAt(p.x, p.z);
    // clearings and woods alternate along the way
    const wood = 0.5 + 0.5 * Math.sin(p.u * 0.11 + (p.lateral > 0 ? 0 : 2.2));
    const chance = (p.d < 5 ? 0.16 : 0.18 + wood * 0.5) * density;
    if (r() < chance) {
      const s = Math.min(0.75 + r() * 0.8 + Math.max(0, p.d - 8) * 0.035, p.d * 0.3);
      pines.add(p.u, matrix({ p: [p.x, y - 0.05, p.z], r: [0, r() * 6.28, 0], s: [s, s * (0.95 + r() * 0.4), s] }, m4), [0xffffff, 0xe6f0ff, 0xf6fff4][Math.floor(r() * 3)]);
      if (p.d < 18) blobs.add(p.x, y + 0.06, p.z, s * 3.2);
    } else if (r() < 0.12) {
      mounds.add(p.u, matrix({ p: [p.x, y, p.z], r: [0, r() * 6, 0], s: 0.5 + r() * 0.9 }, m4), 0xffffff);
    }
  });
  pines.build(group);
  mounds.build(group);

  // ------------------------------------------------------------ cabins, lamps, fences
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const statics = new ChunkedBuilder(24);
  const lamps = new Lamps(f, uniforms, { cue: 'lamps', core: new THREE.Color(1.9, 1.25, 0.55), halo: 0.5, pool: 0.5 });
  disposables.push(lamps);
  const AMBER = 0xffc070;
  const cabin = (x: number, z: number, w: number, d: number, h: number, rot: number) => {
    const u = uOf(x, z);
    const y = heightAt(x, z) - 0.1;
    const b = statics.at(u);
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    b.add(new THREE.BoxGeometry(w, h, d), [0x9a5a3c, 0x86503a, 0xa86a44][Math.floor(rand() * 3)], { p: [x, y + h / 2, z], r: [0, rot, 0] }, 0x3f2620);
    for (let k = 1; k < 4; k++) b.add(new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.06), 0x5a3426, { p: [x, y + (h * k) / 4, z], r: [0, rot, 0] });
    // gable and a thick snow roof: two slabs leaning on the ridge
    const rise = d * 0.5;
    const gable = new THREE.CylinderGeometry(d / 2 / Math.cos(Math.PI / 6), d / 2 / Math.cos(Math.PI / 6), w, 3);
    gable.rotateZ(Math.PI / 2);
    gable.rotateX(-Math.PI / 2);
    gable.scale(1, rise / ((d / 2 / Math.cos(Math.PI / 6)) * 1.5), 1);
    b.add(gable, 0x86503a, { p: [x, y + h + rise / 3, z], r: [0, rot, 0] });
    const len = Math.hypot(d / 2 + 0.35, rise + 0.2);
    const ang = Math.atan2(rise, d / 2);
    for (const s of [-1, 1]) {
      const q = new THREE.BoxGeometry(w + 0.7, 0.26, len);
      q.rotateX(s * ang);
      q.translate(0, h + rise / 2 + 0.1, (s * (d / 2 + 0.2)) / 2);
      b.add(q, 0xffffff, { p: [x, y, z], r: [0, rot, 0] }, 0xc3d2f6);
    }
    b.add(new THREE.BoxGeometry(0.45, 1.3, 0.45), 0x8a7a78, { p: [x + w * 0.28 * cr, y + h + rise * 0.8, z - w * 0.28 * sr], r: [0, rot, 0] });
    b.add(new THREE.BoxGeometry(0.58, 0.16, 0.58), 0xffffff, { p: [x + w * 0.28 * cr, y + h + rise * 0.8 + 0.7, z - w * 0.28 * sr], r: [0, rot, 0] });
    const at = lamps.timeAt(u) + 0.3 + rand() * 1.4;
    // windows on whichever long wall and gable face back down the road
    const longFace = -(sr + cr) > 0 ? 1 : -1;
    const n = Math.max(1, Math.floor(w / 1.3));
    for (let i = 0; i < n; i++) {
      const lx = (i + 0.5 - n / 2) * (w / n);
      const lz = longFace * (d / 2 + 0.04);
      win(b, x + lx * cr + lz * sr, y + h * 0.52, z - lx * sr + lz * cr, rot, at + i * 0.2, i === 0);
    }
    const endFace = -(cr - sr) > 0 ? 1 : -1;
    win(b, x + endFace * (w / 2 + 0.04) * cr, y + h * 0.55, z - endFace * (w / 2 + 0.04) * sr, rot + Math.PI / 2, at + 0.5, true);
    blobs.add(x, y + 0.2, z, Math.max(w, d) * 1.9);
  };
  const winGeo = new THREE.BoxGeometry(1, 1, 0.09); // proud of the frame on both faces
  const panes: { u: number; m: THREE.Matrix4; at: number }[] = [];
  const win = (b: MeshBuilder, x: number, y: number, z: number, rot: number, at: number, glow: boolean) => {
    b.add(new THREE.BoxGeometry(0.62, 0.72, 0.05), 0xf0e6da, { p: [x, y, z], r: [0, rot, 0] });
    panes.push({ u: uOf(x, z), m: matrix({ p: [x, y, z], r: [0, rot, 0], s: [0.46, 0.56, 1] }), at });
    if (glow) lamps.add(x, y, z, { size: 0.001, halo: 2.5, color: AMBER, at });
  };
  for (let u = profile.uMin + 3; u < uEnd + 34; u += 8) {
    for (const side of [-1, 1]) {
      const village = u > f.u(76) && u < f.u(114);
      if (rand() > (village ? 0.95 : 0.5)) continue;
      const lat = side * (f.localSpan(u, 5) + 6 + rand() * (village ? 3.5 : 8));
      const [x, z] = f.at(u + rand() * 3, lat);
      const w = 2.4 + rand() * 1.4;
      if (profile.distToPath(x, z) < w / 2 + 2.6 || nearIsland(x, z, 4)) continue;
      cabin(x, z, w, 2.1 + rand() * 0.6, 1.5 + rand() * 0.6, YAW + (rand() < 0.5 ? 0 : Math.PI / 2) + (rand() - 0.5) * 0.4);
    }
  }
  route.corners.forEach((c, i) => {
    if (i % 3 || c.t > route.finishTime - 1) return;
    const w = route.segments[i + 1].halfWidth + 0.5;
    const sgn = c.axisAfter === AXIS_X ? 1 : -1;
    const x = c.x - sgn * w;
    const z = c.z + sgn * w;
    if (profile.distToPath(x, z) < 0.3) return;
    const b = statics.at(uOf(x, z));
    b.add(new THREE.CylinderGeometry(0.05, 0.07, 2.9, 6), 0x4a3a44, { p: [x, 0.3, z] }, 0x2a2434);
    b.add(new THREE.BoxGeometry(0.3, 0.05, 0.3), 0x2a2434, { p: [x, 1.7, z] });
    b.add(new THREE.ConeGeometry(0.3, 0.24, 4), 0xffffff, { p: [x, 2.16, z], r: [0, YAW, 0] }, 0xc3d2f6);
    lamps.add(x, 1.88, z, { size: 1.15, halo: 2.8, color: AMBER, poolY: 0.02, pool: 5 });
  });
  // snow-capped rail posts along the straights
  for (const s of route.segments) {
    const len = s.axis === AXIS_X ? s.x1 - s.x0 : s.z1 - s.z0;
    for (let d = 1.6; d < len - 1.2; d += 1.7) {
      for (const side of [-1, 1]) {
        const off = side * (s.halfWidth + 0.24);
        const x = s.x0 + (s.axis === AXIS_X ? d : off);
        const z = s.z0 + (s.axis === AXIS_X ? off : d);
        if (profile.distToPath(x, z) < 0.15 || nearIsland(x, z, 0)) continue;
        const b = statics.at(uOf(x, z));
        b.add(new THREE.BoxGeometry(0.13, 0.62, 0.13), 0x8a5238, { p: [x, -0.05, z] }, 0x4a2c22);
        b.add(new THREE.SphereGeometry(0.12, 7, 5), 0xffffff, { p: [x, 0.28, z], s: [1, 0.65, 1] });
      }
    }
  }

  // ------------------------------------------------------------ hero: the tree in the square
  const hero = new THREE.Group();
  hero.position.set(island.x, 0, island.z);
  group.add(hero);
  const TIERS = 6;
  const tierR = (i: number) => 2.7 - i * 0.4;
  const tierY = (i: number) => 0.9 + i * 1.12;
  {
    const b = new MeshBuilder();
    b.add(lathe([[0.001, 0], [PLAZA_R - 0.2, 0], [PLAZA_R, -0.14], [PLAZA_R + 0.3, -0.4], [PLAZA_R + 1.6, -1.3]], 44), 0xf4f6ff, undefined, 0xc3d0f2);
    for (const r of [PLAZA_R - 0.8, 3.5]) b.add(new THREE.TorusGeometry(r, 0.07, 4, 56), 0xb06a44, { p: [0, 0.01, 0], r: [Math.PI / 2, 0, 0] });
    b.add(new THREE.CylinderGeometry(0.34, 0.44, 1.4, 8), 0x6a4632, { p: [0, 0.5, 0] }, 0x3a2620);
    for (let i = 0; i < TIERS; i++) {
      b.add(new THREE.ConeGeometry(tierR(i), 1.9, 14), 0x3f7a66, { p: [0, tierY(i) + 0.8, 0], r: [0, i * 0.5, 0] }, 0x123028);
      b.add(new THREE.ConeGeometry(tierR(i) * 0.6, 1.2, 14), 0xffffff, { p: [0, tierY(i) + 1.17, 0], r: [0, i * 0.5, 0] }, 0xc6d4f6);
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const d = 2.1 + (i % 3) * 0.55;
      const s = 0.45 + (i % 4) * 0.12;
      b.add(bevelBox(s, s, s, 0.03), [0xd05a50, 0x4f8ac0, 0xe6b24a][i % 3], { p: [Math.cos(a) * d, 0, Math.sin(a) * d], r: [0, a, 0] });
      b.add(new THREE.BoxGeometry(s * 1.03, s * 1.03, s * 0.2), 0xfff4e0, { p: [Math.cos(a) * d, s / 2, Math.sin(a) * d], r: [0, a, 0] });
    }
    const m = new THREE.Mesh(b.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }));
    m.castShadow = true;
    m.receiveShadow = true;
    hero.add(m);
  }
  const tTree = f.time(160);
  const bulbCols = [0xffd890, 0xff9a80, 0x9fd8ff, 0xfff4d0];
  for (let i = 0; i < TIERS; i++) {
    const n = 12 - i;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i * 0.4;
      const r = tierR(i) * 0.97;
      lamps.add(island.x + Math.cos(a) * r, tierY(i) - 0.1 + 0.08 * Math.sin(k * 3), island.z + Math.sin(a) * r, { size: 0.75, halo: 0.9, color: bulbCols[(k + i) % 4], at: tTree + i * 0.14 + k * 0.02 });
    }
  }
  const topStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 0.8), toneMapped: false }));
  topStar.scale.set(0.8, 1.4, 0.8);
  topStar.position.y = tierY(TIERS - 1) + 2.2;
  hero.add(topStar);
  lamps.add(island.x, topStar.position.y, island.z, { size: 0.001, halo: 6, poolY: 0.04, pool: 14, color: AMBER, at: tTree + 1 });

  statics.build(group, paint);
  blobs.build(group);
  {
    // window panes share the lamps' switch-on material
    const inst = new ChunkedInstances(winGeo, lamps.bulbMat, 24);
    for (const p of panes) inst.add(p.u, p.m, AMBER, p.at);
    lamps.bulbMat.side = THREE.DoubleSide;
    inst.build(group, false, false);
  }
  lamps.build(group);
  const snowfall = new Drift({ count: Math.round(620 * density), box: [46, 18, 46], y0: -1, velocity: [-0.6, -1.5, 0.3], size: 0.17, color: 0xffffff, opacity: 0.9, sway: 0.45 }, 7);
  disposables.push(snowfall);
  group.add(snowfall.points);

  // ------------------------------------------------------------ light: a low sun on the right, going down
  const c = (hex: number) => new THREE.Color(hex);
  const top = [c(0x5f8fd0), c(0x14204e)];
  const hor = [c(0xffc79a), c(0x8a6a9e)];
  const sunC = [c(0xffc890), c(0x9fb4ff)];
  const hemiC = [c(0x9fb8f4), c(0x5a72c8)];
  const farNear = [c(0x7f8cc4), c(0x2c3a78)];
  const farBack = [c(0xd6a8b4), c(0x5c5c9c)];
  const capC = [c(0xffe6d0), c(0x9fb0e8)];
  stage.setSunAngles(58, 26);
  stage.setBackdrop({ style: 'ridges', near: 0x7f8cc4, back: 0xd6a8b4, cap: 0xffffff, height: 0.27, freq: 1.25, clouds: 0.4, cloudColor: 0xffd8c0, stars: 0, disc: { az: 15, el: 4.5, radius: 1.8, color: 0xffe8c0 } });
  const sky = stage.skyUniforms;
  const applyLight = (D: number) => {
    stage.skyColors.top.copy(top[0]).lerp(top[1], D);
    stage.skyColors.horizon.copy(hor[0]).lerp(hor[1], D);
    stage.skyColors.bottom.copy(stage.skyColors.horizon).multiplyScalar(0.6);
    stage.sun.color.copy(sunC[0]).lerp(sunC[1], D);
    stage.sun.intensity = 3.1 - 1.7 * D;
    stage.hemi.color.copy(hemiC[0]).lerp(hemiC[1], D);
    stage.hemi.groundColor.set(0x6a6a9a);
    stage.hemi.intensity = 0.95 - 0.25 * D;
    (sky.uFarNear.value as THREE.Color).copy(farNear[0]).lerp(farNear[1], D);
    (sky.uFarBack.value as THREE.Color).copy(farBack[0]).lerp(farBack[1], D);
    (sky.uFarCap.value as THREE.Color).copy(capC[0]).lerp(capC[1], D);
    sky.uStars.value = smooth(0.55, 1, D) * 0.9;
    (sky.uCloudCol.value as THREE.Color).copy(hor[0]).lerp(hor[1], D);
    // the sun slips behind the ridge as dusk deepens
    (sky.uDisc.value as THREE.Vector4).w = THREE.MathUtils.degToRad(1.8) * (1 - smooth(0.4, 0.7, D));
    const fog = stage.scene.fog as THREE.Fog;
    fog.near = 34 - 6 * D;
    fog.far = 135 - 10 * D;
    atmosphere.glow.set(0xff9a58);
    atmosphere.glowAmount = 0.5 - 0.3 * D;
    atmosphere.rim.copy(sunC[0]).lerp(sunC[1], D);
    atmosphere.rimAmount = 0.5;
    atmosphere.mid.set(0x8a9ad8).lerp(top[1], D * 0.5);
    atmosphere.midAmount = 0.5;
    atmosphere.ground = 0.25;
    atmosphere.baseY = GROUND;
    atmosphere.falloff = 0.35;
    atmosphere.patches = 0.22;
    atmosphere.patchSize = 17;
    lamps.haloMat.opacity = 0.26 + 0.34 * D;
    lamps.poolMat.opacity = 0.16 + 0.42 * D;
    stage.renderer.toneMappingExposure = 0.86 + 0.14 * D;
  };
  applyLight(0.4);
  stage.bakeEnvironment();
  applyLight(0);
  const tFinale = f.cueTime('finale');

  return {
    group,
    ribbonColors: [0xff5a4a, 0xffb040],
    headColor: 0xffd8a0,
    pickupColor: 0xffd24a,
    markerColor: 0xffffff,
    cameraScale: 1,
    camera: [
      { beat: -8, pitch: -4, dist: 0.97, yaw: 0 },
      { beat: 14, pitch: -6, dist: 1.0, yaw: -5 },
      { beat: 30, pitch: -3, dist: 1.02, yaw: 5 },
      { beat: 46, pitch: -7, dist: 1.04, yaw: -6 },
      { beat: 62, pitch: -4, dist: 1.02, yaw: 6 },
      { beat: 78, pitch: -6, dist: 1.05, yaw: -5 },
      { beat: 94, pitch: -3, dist: 1.02, yaw: 5 },
      { beat: 110, pitch: 0, dist: 1.0, yaw: 0 },
      { beat: 126, pitch: -7, dist: 1.08, yaw: -7 },
      { beat: 142, pitch: -5, dist: 1.05, yaw: 6 },
      { beat: 158, pitch: -5, dist: 1.0, yaw: 0 },
    ],
    hero: { x: island.x, z: island.z, radius: PLAZA_R + 0.6, height: 9.6 },
    update(fr) {
      const t = fr.songTime;
      applyLight(THREE.MathUtils.clamp(f.cue('dusk', t), 0, 1));
      atmosphere.drift = fr.time * 0.009;
      snowfall.update(fr.headX + 7, fr.headZ + 7, fr.reducedMotion ? fr.time * 0.4 : fr.time);
      const k = smooth(0, 1.2, t - tTree - 1);
      topStar.scale.set(0.8 * k, 1.4 * k, 0.8 * k).addScalar(0.02 + 0.12 * smooth(0, 1.5, t - tFinale));
      topStar.rotation.y = fr.time * 0.6;
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
};
