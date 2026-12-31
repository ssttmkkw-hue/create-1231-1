import * as THREE from 'three';
import { AXIS_X } from '../core/types';
import { MeshBuilder, bevelBox, growMaterial, lathe, matrix, rng, tube } from '../render/geo';
import { atmosphere } from '../render/atmosphere';
import { buildPathSkirt, buildPathSlab, safeCutTime, type PathStyle } from '../render/path';
import { glowTexture, noiseTexture, plankTexture } from '../render/textures';
import { ChunkedBuilder, ChunkedInstances, Frame, YAW, enhanceWater, gearGeometry, groundStrip, smooth, waterNormalTexture } from './kit';
import { Blobs, Drift, billboardGlow } from './props';
import type { WorldFactory } from './types';

/**
 * World 2 — Clockwork Estuary / 潮汐工坊.
 * A harbour workshop at dusk. Three compositions:
 *   1. the lamp-lit plank quay with cargo pontoons,
 *   2. the gear arcade, where horizontal gear trains tick one tooth per beat under iron gantries,
 *   3. the tide gates on open water, where the tide ebbs and returns,
 * then a brass bridge to the hero vista: a tidal armillary on a great ring gear.
 * Everything that moves is a function of song time, so it is always in step with the track.
 */
export const build: WorldFactory = (ctx) => {
  const { stage, route, profile, chart, uniforms, quality } = ctx;
  const f = new Frame(route, profile, chart);
  const group = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const density = quality === 'low' ? 0.7 : 1;
  const rand = rng(1160);
  const m4 = new THREE.Matrix4();

  // ------------------------------------------------------------ landmarks
  const uBridge0 = f.u(80) - 1;
  const uBridge1 = f.u(96) + 1;
  const uCoda = f.u(144);
  const uEnd = f.u(chart.finishBeat);
  const tEbb0 = f.time(80);
  const tEbb1 = f.time(96);
  const lastSeg = route.segments[route.segments.length - 1];
  const endDir = lastSeg.axis === AXIS_X ? [1, 0] : [0, 1];
  const PLAZA_R = 5.4;
  const island = { x: lastSeg.x1 + endDir[0] * (PLAZA_R - 0.5), z: lastSeg.z1 + endDir[1] * (PLAZA_R - 0.5) };
  const inBridge = (u: number) => u > uBridge0 && u < uBridge1;
  const nearIsland = (x: number, z: number, pad: number) => Math.hypot(x - island.x, z - island.z) < PLAZA_R + pad;

  const WATER_Y = -1.15;
  const DECK_UNDER = -0.3;

  // ------------------------------------------------------------ palette
  const C = {
    copper: 0xc47a45,
    copperDark: 0x7a4426,
    brass: 0xe0b055,
    verdigris: 0x58a394,
    iron: 0x33383f,
    ironLight: 0x565d66,
    wood: 0x9a6a44,
    woodDark: 0x5a3b28,
    brick: 0xa5533f,
    brickDark: 0x6a3328,
    slate: 0x3d4650,
    lamp: 0xffc670,
  };

  // ------------------------------------------------------------ path
  const planks = plankTexture({ base: ['#a7754c', '#96673f', '#b58355', '#8b5d3a', '#a06d45'], seam: '#4a2f1e', rivet: '#e6c070', planks: 7, seed: 5 });
  const plates = plankTexture({ base: ['#5aa596', '#4d9486', '#68b3a2', '#58a08f'], seam: '#274a44', rivet: '#e8c880', planks: 4, seed: 11 });
  const brassPlates = plankTexture({ base: ['#e2b862', '#d6a851', '#ecc674'], seam: '#7a5a22', rivet: '#fff0c0', planks: 5, seed: 17 });
  disposables.push(planks, plates, brassPlates);
  const sideWood = new THREE.MeshStandardMaterial({ color: C.woodDark, roughness: 0.9 });
  const sideMetal = new THREE.MeshStandardMaterial({ color: 0x2f5a54, roughness: 0.5, metalness: 0.6 });
  const sideBrass = new THREE.MeshStandardMaterial({ color: 0x9a7030, roughness: 0.4, metalness: 0.8 });
  const styleWood: PathStyle = { top: new THREE.MeshStandardMaterial({ map: planks, roughness: 0.8 }), side: sideWood, thickness: 0.3, bevel: 0.05, uvScale: 0.36 };
  const styleMetal: PathStyle = { top: new THREE.MeshStandardMaterial({ map: plates, roughness: 0.45, metalness: 0.5 }), side: sideMetal, thickness: 0.26, bevel: 0.05, uvScale: 0.4 };
  const styleBrass: PathStyle = { top: new THREE.MeshStandardMaterial({ map: brassPlates, roughness: 0.4, metalness: 0.6 }), side: sideBrass, thickness: 0.26, bevel: 0.05, uvScale: 0.4 };
  const cut0 = safeCutTime(route, 80.5);
  const cut1 = safeCutTime(route, 96.5);
  const cut2 = safeCutTime(route, 145);
  for (const [a, b, style] of [
    [-Infinity, cut0, styleWood],
    [cut0, cut1, styleMetal],
    [cut1, cut2, styleWood],
    [cut2, Infinity, styleBrass],
  ] as [number, number, PathStyle][]) {
    group.add(buildPathSlab(route, a, b, style));
  }

  const blobs = new Blobs(0x02141a, 0.6);
  disposables.push(blobs);
  const statics = new ChunkedBuilder(26);
  const uOf = (x: number, z: number) => (x + z) * Math.SQRT1_2;

  // timber piles and cross beams under the deck
  for (const s of route.segments) {
    const len = Math.abs(s.x1 - s.x0) + Math.abs(s.z1 - s.z0);
    const n = Math.max(1, Math.round(len / 3.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = s.x0 + (s.x1 - s.x0) * t;
      const z = s.z0 + (s.z1 - s.z0) * t;
      if (i === 0 && s !== route.segments[0]) continue; // the previous segment's last pile stands here
      const metal = s.t0 >= cut0 - 0.01 && s.t0 < cut1;
      const b = statics.at(uOf(x, z));
      for (const side of [-1, 1]) {
        const off = side * (s.halfWidth - 0.16);
        const px = s.axis === AXIS_X ? x : x + off;
        const pz = s.axis === AXIS_X ? z + off : z;
        b.add(new THREE.CylinderGeometry(0.1, 0.12, 3.2, 6), metal ? C.ironLight : C.wood, { p: [px, DECK_UNDER - 1.6, pz] }, metal ? C.iron : 0x2c1e16);
      }
      b.add(new THREE.BoxGeometry(s.axis === AXIS_X ? 0.14 : s.halfWidth * 2, 0.14, s.axis === AXIS_X ? s.halfWidth * 2 : 0.14), metal ? C.iron : C.woodDark, { p: [x, DECK_UNDER - 0.08, z] });
    }
  }

  // ------------------------------------------------------------ water & bed
  const waterGroup = new THREE.Group();
  group.add(waterGroup);
  const waterNormal = waterNormalTexture();
  disposables.push(waterNormal);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x1f6a78,
    roughness: 0.62,
    metalness: 0.35,
    normalMap: waterNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    transparent: true,
    opacity: 0.9,
    envMapIntensity: 1.3,
  });
  const waterFx = enhanceWater(waterMat, uniforms.uTime, { glint: new THREE.Color(0.7, 0.75, 0.6), deep: new THREE.Color(0.6, 0.74, 0.84), scale: 0.8 });
  {
    const g = groundStrip(f, profile.uMin - 50, uEnd + 150, 110, 10, () => 0, (_u, _l, out) => out.set(0xffffff));
    const water = new THREE.Mesh(g, waterMat);
    water.receiveShadow = true;
    waterGroup.add(water);
    // the quay's shade lies on the water, so it sinks and rises with the tide
    waterGroup.add(buildPathSkirt(route, -Infinity, Infinity, 0.012, { opacity: 0.5, outer: 1.9, color: 0x02141a }));
    const mud = noiseTexture(['#c9c0a8', '#b8ad94', '#d4ccb6', '#a89f88', '#bfb69e'], 21, 320);
    disposables.push(mud);
    const cA = new THREE.Color(0x3d5a5c);
    const cB = new THREE.Color(0x6a6450);
    const bedGeo = groundStrip(
      f,
      profile.uMin - 50,
      uEnd + 150,
      110,
      4,
      (u, lat) => -2.75 + Math.sin(u * 0.23 + lat * 0.31) * 0.14 + (inBridge(u) ? 0.45 * Math.sin((u - uBridge0) * 0.5) * Math.cos(lat * 0.35) : 0),
      (u, lat, out) => out.copy(cA).lerp(cB, 0.5 + 0.5 * Math.sin(u * 0.13 + Math.sin(lat * 0.17) * 2)),
    );
    const bed = new THREE.Mesh(bedGeo, new THREE.MeshStandardMaterial({ vertexColors: true, map: mud, roughness: 1 }));
    bed.receiveShadow = true;
    group.add(bed);
  }

  // ------------------------------------------------------------ materials
  const paintMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.1 });
  const metalMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.85, envMapIntensity: 1.3 });
  const metals = new ChunkedBuilder(26);
  const gearMats = [
    new THREE.MeshStandardMaterial({ color: C.brass, roughness: 0.46, metalness: 0.9, envMapIntensity: 1.4 }),
    new THREE.MeshStandardMaterial({ color: C.copper, roughness: 0.48, metalness: 0.9, envMapIntensity: 1.4 }),
    new THREE.MeshStandardMaterial({ color: 0x8f989f, roughness: 0.4, metalness: 0.9, envMapIntensity: 1.3 }),
    new THREE.MeshStandardMaterial({ color: C.verdigris, roughness: 0.5, metalness: 0.7, envMapIntensity: 1.2 }),
  ];
  const MODULE = 0.17;
  const gearGeos = new Map<number, THREE.BufferGeometry>();
  const gearGeo = (teeth: number) => {
    let g = gearGeos.get(teeth);
    if (!g) {
      g = gearGeometry(teeth, MODULE, 0.16, teeth >= 14 ? 5 : teeth >= 10 ? 4 : 0);
      gearGeos.set(teeth, g);
    }
    return g;
  };
  const pitchR = (teeth: number) => (teeth * MODULE) / 2;

  /** A turning wheel: angle = sign * ratio * tick(beat) + phase, one tooth of the driver per beat. */
  interface Wheel {
    mesh: THREE.Object3D;
    u: number;
    rate: number; // radians per driver tooth step, signed
    phase: number;
    axis: 'y' | 'z';
  }
  const wheels: Wheel[] = [];
  const addGear = (teeth: number, x: number, y: number, z: number, rate: number, phase: number, mat: number, u: number) => {
    const mesh = new THREE.Mesh(gearGeo(teeth), gearMats[mat % gearMats.length]);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    wheels.push({ mesh, u, rate, phase, axis: 'y' });
    return mesh;
  };

  /** A gear train on the top of a pontoon: a driver, two meshing satellites and a stacked pinion. */
  const gearTrain = (cx: number, cz: number, y: number, u: number, big: number, turn: number) => {
    const dir = rand() < 0.5 ? 1 : -1;
    const stepM = (Math.PI * 2) / big;
    const mx = cx - Math.cos(turn) * 0.45;
    const mz = cz + Math.sin(turn) * 0.45;
    const b = metals.at(u);
    addGear(big, mx, y, mz, dir * stepM, 0, Math.floor(rand() * 2), u);
    b.add(new THREE.CylinderGeometry(0.16, 0.2, 0.34, 10), C.brass, { p: [mx, y + 0.12, mz] });
    // stacked pinion on the driver's arbor
    addGear(8, mx, y + 0.24, mz, dir * stepM, 0.2, 2, u);
    b.add(new THREE.SphereGeometry(0.13, 8, 6), 0xfff0c0, { p: [mx, y + 0.5, mz] });
    for (const [teeth, theta, mat] of [
      [12, turn + 0.35, 3],
      [9, turn - 1.9, 0],
    ] as [number, number, number][]) {
      const d = pitchR(big) + pitchR(teeth);
      const sx = mx + Math.cos(theta) * d;
      const sz = mz - Math.sin(theta) * d;
      const stepS = (Math.PI * 2) / teeth;
      // phase so that a driver tooth always meets a satellite gap on the line of centres
      const phase = theta + Math.PI - stepS * (0.5 - theta / stepM);
      addGear(teeth, sx, y, sz, -dir * stepS, phase, mat, u);
      b.add(new THREE.CylinderGeometry(0.1, 0.13, 0.3, 8), C.copper, { p: [sx, y + 0.1, sz] });
    }
  };

  // ------------------------------------------------------------ lamps
  const lampCues = chart.cues.filter((c) => c.type === 'lamps').map((c) => ({ u: f.u(c.beat), t: f.time(c.beat) }));
  const WAVE = 15;
  const lampTime = (u: number): number => {
    if (!lampCues.length) return -1e6;
    let cur = lampCues[0];
    for (const c of lampCues) if (c.u <= u + 0.01) cur = c;
    return u < cur.u ? cur.t + (cur.u - u) * 0.01 : cur.t + (u - cur.u) / WAVE;
  };
  const bulbMat = growMaterial(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.8), toneMapped: false }), uniforms, { duration: 0.35, minScale: 0 });
  const bulbs = new ChunkedInstances(new THREE.SphereGeometry(0.1, 10, 8), bulbMat, 26);
  const glow = glowTexture('rgba(255,205,130,1)', 'rgba(255,190,110,0)');
  disposables.push(glow);
  const poolGeo = new THREE.PlaneGeometry(1, 1);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = growMaterial(
    new THREE.MeshBasicMaterial({ map: glow, color: 0xffc070, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    uniforms,
    { duration: 0.5, minScale: 0 },
  );
  const pools = new ChunkedInstances(poolGeo, poolMat, 26);
  const haloGeo = new THREE.PlaneGeometry(2.3, 2.3);
  const haloMat = billboardGlow(glow, uniforms, 0.4);
  const halos = new ChunkedInstances(haloGeo, haloMat, 26);
  const streaks = new ChunkedInstances(poolGeo.clone(), poolMat, 26);
  const addLamp = (x: number, y: number, z: number, u: number, poolY: number | null, poolSize = 2.4) => {
    const t = lampTime(u);
    statics.at(u).add(new THREE.SphereGeometry(0.085, 8, 6), 0x4a3a2a, { p: [x, y, z] });
    bulbs.add(u, matrix({ p: [x, y, z] }, m4), 0xffffff, t);
    halos.add(u, matrix({ p: [x, y, z] }, m4), 0xffffff, t);
    // the lamp's broken reflection, drawn out towards the viewer; it rides on the tide
    streaks.add(u, matrix({ p: [x - 1.5, 0.02, z - 1.5], r: [0, YAW, 0], s: [0.9, 1, 5] }, m4), 0xffb070, t);
    if (poolY !== null) pools.add(u, matrix({ p: [x, poolY, z], s: poolSize }, m4), 0xffffff, t);
  };

  // lamp posts along the quay, alternating sides
  {
    let side = 1;
    for (const s of route.segments) {
      const len = Math.abs(s.x1 - s.x0) + Math.abs(s.z1 - s.z0);
      const sx = Math.sign(s.x1 - s.x0);
      const sz = Math.sign(s.z1 - s.z0);
      for (let d = 1.9; d < len - 1.2; d += 5.2) {
        side = -side;
        const off = side * (s.halfWidth + 0.34);
        const x = s.x0 + sx * d + (s.axis === AXIS_X ? 0 : off);
        const z = s.z0 + sz * d + (s.axis === AXIS_X ? off : 0);
        const u = uOf(x, z);
        if (profile.distToPath(x, z) < 0.25 || nearIsland(x, z, 0.6)) continue;
        if (route.obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < 2.6)) continue;
        const b = statics.at(u);
        b.add(new THREE.CylinderGeometry(0.045, 0.07, 4.6, 6), C.ironLight, { p: [x, -1.0, z] }, C.iron);
        b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 8), C.brass, { p: [x, 1.31, z] });
        b.add(new THREE.ConeGeometry(0.16, 0.14, 8), C.copper, { p: [x, 1.6, z] });
        addLamp(x, 1.45, z, u, 0.03);
      }
    }
  }

  // ------------------------------------------------------------ pontoons
  const pontoon = (x: number, z: number, R: number, u: number, top: number) => {
    blobs.add(x, 0.014, z, R * 3.4);
    const b = statics.at(u);
    b.add(
      lathe([[R * 0.86, -3.2], [R, -1.4], [R, top - 0.2], [R + 0.1, top - 0.14], [R + 0.1, top - 0.02], [R - 0.12, top], [0.001, top]], 26),
      C.slate,
      { p: [x, 0, z] },
      0x1c2a2c,
    );
    metals.at(u).add(new THREE.TorusGeometry(R + 0.06, 0.05, 5, 30), C.copper, { p: [x, top - 0.08, z], r: [Math.PI / 2, 0, 0] });
  };
  const crate = (b: MeshBuilder, x: number, y: number, z: number, s: number, rot: number) => {
    b.add(bevelBox(s, s * 0.8, s, 0.04), [0xb98a58, 0xa5774a, 0xc79a66][Math.floor(rand() * 3)], { p: [x, y, z], r: [0, rot, 0] }, 0x6f4a2c);
    b.add(new THREE.BoxGeometry(s * 1.02, 0.05, s * 1.02), 0x5a3b28, { p: [x, y + s * 0.4, z], r: [0, rot, 0] });
  };
  const barrel = (b: MeshBuilder, x: number, y: number, z: number, s: number) => {
    b.add(lathe([[0.26, 0], [0.33, 0.25], [0.33, 0.45], [0.26, 0.7], [0.001, 0.7]], 10), 0x8a5a3a, { p: [x, y, z], s }, 0x4a2f1e);
    b.add(new THREE.TorusGeometry(0.335 * s, 0.022, 4, 12), C.brass, { p: [x, y + 0.24 * s, z], r: [Math.PI / 2, 0, 0] });
    b.add(new THREE.TorusGeometry(0.335 * s, 0.022, 4, 12), C.brass, { p: [x, y + 0.46 * s, z], r: [Math.PI / 2, 0, 0] });
  };

  interface Pump {
    beam: THREE.Object3D;
    u: number;
    phase: number;
  }
  const pumps: Pump[] = [];
  const beamGeo = (() => {
    const b = new MeshBuilder();
    b.add(bevelBox(3.4, 0.2, 0.22, 0.04), C.copper, { p: [0, -0.1, 0] }, C.copperDark);
    b.add(lathe([[0.001, -0.5], [0.3, -0.4], [0.36, 0], [0.3, 0.4], [0.001, 0.5]], 10), C.brass, { p: [1.75, -0.25, 0], r: [0, 0, 0] });
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 5), C.ironLight, { p: [-1.6, -0.85, 0] });
    return b.build();
  })();
  disposables.push(beamGeo);
  const pump = (x: number, z: number, y: number, u: number, yaw: number) => {
    const b = statics.at(u);
    for (const s of [-1, 1]) {
      b.add(new THREE.CylinderGeometry(0.06, 0.08, 2.1, 6), C.ironLight, { p: [x + Math.cos(yaw) * 0 + Math.sin(yaw) * s * 0.32, y + 1.0, z + Math.cos(yaw) * s * 0.32], r: [s * 0.3 * Math.cos(yaw), 0, -s * 0.3 * Math.sin(yaw)] }, C.iron);
    }
    const beam = new THREE.Group();
    beam.position.set(x, y + 2.0, z);
    beam.rotation.y = yaw;
    const arm = new THREE.Mesh(beamGeo, metalMat);
    arm.castShadow = true;
    beam.add(arm);
    group.add(beam);
    pumps.push({ beam: arm, u, phase: rand() < 0.5 ? 0 : Math.PI });
  };

  {
    let side = 1;
    const stepU = 6.2 / density;
    for (let u = profile.uMin + 5; u < uCoda - 3; u += stepU * (0.85 + rand() * 0.3)) {
      side = -side;
      if (inBridge(u)) continue;
      const R = 2.5 + rand() * 0.9;
      let lat = side * (f.localSpan(u, 4) + R + 1.9 + rand() * 2.2);
      let pos = f.at(u, lat);
      for (let k = 0; k < 8 && profile.distToPath(pos[0], pos[1]) < R + 1.2; k++) {
        lat += side * 0.8;
        pos = f.at(u, lat);
      }
      if (profile.distToPath(pos[0], pos[1]) < R + 1.2 || nearIsland(pos[0], pos[1], R + 1.5)) continue;
      const [x, z] = pos;
      const top = -0.34 - rand() * 0.25;
      pontoon(x, z, R, u, top);
      const beat = (f.timeAtU(u) - chart.beatZeroSec) / (60 / chart.tempoMap[0].bpm);
      const zone = beat < 48 ? 0 : beat < 96 ? 1 : 2;
      const roll = rand();
      const b = statics.at(u);
      if (zone === 0 ? roll < 0.45 : roll < 0.8) {
        gearTrain(x, z, top + 0.08, u, R > 3.0 ? 22 : 18, rand() * Math.PI * 2);
      } else if (zone === 2 && roll < 0.95) {
        pump(x, z, top, u, rand() * Math.PI);
        barrel(b, x + 1.1, top, z - 0.9, 1);
        crate(b, x - 1.2, top, z + 0.8, 0.7, rand());
      } else {
        // cargo: crates, barrels and a harbour lamp
        const n = 3 + Math.floor(rand() * 3);
        for (let i = 0; i < n; i++) {
          const a = rand() * Math.PI * 2;
          const d = rand() * (R - 0.9);
          const s = 0.6 + rand() * 0.45;
          if (rand() < 0.6) {
            crate(b, x + Math.cos(a) * d, top, z + Math.sin(a) * d, s, rand());
            if (rand() < 0.4) crate(b, x + Math.cos(a) * d, top + s * 0.8 + 0.05, z + Math.sin(a) * d, s * 0.75, rand());
          } else barrel(b, x + Math.cos(a) * d, top, z + Math.sin(a) * d, 0.9 + rand() * 0.3);
        }
        b.add(new THREE.CylinderGeometry(0.05, 0.07, 2.4, 6), C.ironLight, { p: [x, top + 1.2, z] }, C.iron);
        addLamp(x, top + 2.5, z, u, top + 0.03, R * 2);
      }
    }
  }

  // ------------------------------------------------------------ gantries over the arcade and the reprise
  for (const beat of [52, 56, 60, 64, 68, 72, 76, 100, 104, 108, 112, 116, 120, 124, 132, 136, 140]) {
    const u = f.u(beat) - 0.5;
    let R = f.localSpan(u, 4) + 3.0;
    for (let k = 0; k < 8; k++) {
      const a = f.at(u, R);
      const bpos = f.at(u, -R);
      if (profile.distToPath(a[0], a[1]) > 1.3 && profile.distToPath(bpos[0], bpos[1]) > 1.3) break;
      R += 0.7;
    }
    const H = 4.6;
    const b = statics.at(u);
    const mb = metals.at(u);
    for (const side of [-1, 1]) {
      const [x, z] = f.at(u, side * R);
      b.add(bevelBox(0.8, 7.4, 0.8, 0.06), C.brick, { p: [x, -3.0, z], r: [0, YAW, 0] }, C.brickDark);
      b.add(bevelBox(1.0, 0.24, 1.0, 0.05), 0xd9c9a8, { p: [x, H - 0.25, z], r: [0, YAW, 0] });
    }
    const [ax, az] = f.at(u, -R);
    const [bx, bz] = f.at(u, R);
    for (const [dy, r] of [[0.1, 0.07], [0.62, 0.05]] as [number, number][]) {
      mb.add(tube([[ax, H + dy, az], [(ax + bx) / 2, H + dy, (az + bz) / 2], [bx, H + dy, bz]], r, 6, 6), dy < 0.3 ? C.copper : C.ironLight);
    }
    const ties = Math.max(4, Math.round(R));
    for (let i = 0; i <= ties; i++) {
      const t = i / ties;
      const x = ax + (bx - ax) * t;
      const z = az + (bz - az) * t;
      mb.add(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 4), C.ironLight, { p: [x, H + 0.36, z], r: [0, 0, i % 2 ? 0.5 : -0.5] });
    }
    for (const side of [-1, 1]) {
      const lat = side * R * 0.5;
      const [x, z] = f.at(u, lat);
      if (profile.distToPath(x, z) < 1.4) continue;
      mb.add(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 3), C.ironLight, { p: [x, H - 0.5, z] });
      mb.add(new THREE.ConeGeometry(0.2, 0.16, 8), C.copper, { p: [x, H - 1.0, z] });
      addLamp(x, H - 1.14, z, u, null);
    }
  }

  // far chimney stacks with slow steam
  const steamTex = glowTexture('rgba(255,236,214,0.9)', 'rgba(255,220,190,0)');
  disposables.push(steamTex);
  const puffs: { sprite: THREE.Sprite; x: number; y: number; z: number; phase: number }[] = [];
  for (let u = profile.uMin + 20; u < uCoda; u += 34) {
    for (const side of [-1, 1]) {
      const lat = side * (17 + rand() * 9);
      const [x, z] = f.at(u + rand() * 12, lat);
      if (profile.distToPath(x, z) < 9) continue;
      const h = 9 + rand() * 6;
      const b = statics.at(uOf(x, z));
      b.add(lathe([[1.5, -3.2], [1.2, 0], [0.8, h - 0.6], [0.95, h - 0.5], [0.95, h], [0.7, h]], 12), C.brick, { p: [x, 0, z] }, C.brickDark);
      metals.at(uOf(x, z)).add(new THREE.TorusGeometry(1.0, 0.07, 5, 16), C.copper, { p: [x, h * 0.55, z], r: [Math.PI / 2, 0, 0] });
      b.add(lathe([[2.6, -3.2], [2.6, -0.5], [2.4, -0.4], [0.001, -0.4]], 14), C.slate, { p: [x, 0, z] }, 0x1c2a2c);
      for (let i = 0; i < 3; i++) {
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }));
        group.add(sprite);
        puffs.push({ sprite, x, y: h, z, phase: i / 3 + rand() });
      }
    }
  }

  // far shore: warehouses, a clock tower now and then, cranes. Big simple shapes that the haze
  // turns into a skyline; their windows light up with the quay lamps as dusk falls.
  {
    const winGeo = new THREE.PlaneGeometry(1, 1);
    const winMat = growMaterial(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.7), toneMapped: false, side: THREE.DoubleSide }), uniforms, { duration: 0.6, minScale: 0 });
    const windows = new ChunkedInstances(winGeo, winMat, 26);
    const sr = rng(4417);
    const wallCols = [C.brick, 0x8c6a58, 0x6e5a52, 0x7d7468, C.brickDark];
    for (let u = profile.uMin - 6; u < uEnd + 70; u += 11) {
      for (const side of [-1, 1]) {
        if (sr() < 0.18) continue;
        const lat = side * (25 + sr() * 22);
        const [x, z] = f.at(u + sr() * 6, lat);
        if (profile.distToPath(x, z) < 19 || nearIsland(x, z, 15)) continue;
        const cu = uOf(x, z);
        const b = statics.at(cu);
        const w = 5 + sr() * 6;
        const d = 4 + sr() * 4;
        const h = 3.5 + sr() * 5.5;
        const rot = YAW + (sr() < 0.5 ? 0 : Math.PI / 2);
        const col = wallCols[Math.floor(sr() * wallCols.length)];
        // quay block it stands on, wall, pitched roof
        b.add(new THREE.BoxGeometry(w + 1.6, 3.4, d + 1.6), C.slate, { p: [x, -1.9, z], r: [0, rot, 0] }, 0x1c2a2c);
        b.add(new THREE.BoxGeometry(w, h, d), col, { p: [x, h / 2 - 0.2, z], r: [0, rot, 0] }, 0x3a2a26);
        b.add(new THREE.CylinderGeometry(d * 0.74, d * 0.74, w * 1.02, 3, 1, false, Math.PI / 2), 0x3d4650, { p: [x, h - 0.2 + d * 0.18, z], r: [0, rot, Math.PI / 2], s: [0.5, 1, 1] }, 0x2a3038);
        const lit = lampTime(cu) + 0.4 + sr() * 2.5;
        const cosR = Math.cos(rot);
        const sinR = Math.sin(rot);
        // one row of tall windows on the two long walls
        const n = Math.max(2, Math.floor(w / 1.5));
        for (const face of [-1, 1]) {
          for (let i = 0; i < n; i++) {
            if (sr() < 0.3) continue;
            const lx = (i + 0.5 - n / 2) * (w / n);
            const lz = face * (d / 2 + 0.03);
            windows.add(cu, matrix({ p: [x + lx * cosR + lz * sinR, h * 0.55, z - lx * sinR + lz * cosR], r: [0, rot, 0], s: [0.5, Math.min(1.6, h * 0.34), 1] }, m4), 0xffffff, lit + sr() * 1.5);
          }
        }
        const extra = sr();
        if (extra < 0.22) {
          // clock tower
          const th = h + 5 + sr() * 5;
          const tx = x + (w / 2 - 1.1) * cosR;
          const tz = z - (w / 2 - 1.1) * sinR;
          b.add(new THREE.BoxGeometry(2.2, th, 2.2), col, { p: [tx, th / 2 - 0.2, tz], r: [0, rot, 0] }, 0x3a2a26);
          b.add(new THREE.ConeGeometry(1.9, 2.6, 4), C.verdigris, { p: [tx, th + 1.1, tz], r: [0, rot + Math.PI / 4, 0] }, 0x2f5a52);
          for (const face of [0, 1, 2, 3]) {
            const a = rot + (face * Math.PI) / 2;
            windows.add(cu, matrix({ p: [tx + Math.sin(a) * 1.13, th - 1.5, tz + Math.cos(a) * 1.13], r: [0, a, 0], s: [1.25, 1.25, 1] }, m4), 0xffffff, lit);
          }
        } else if (extra < 0.42) {
          // dockside crane: mast, jib, counterweight
          const mh = h + 4 + sr() * 4;
          const jib = 5 + sr() * 3;
          const a = sr() * Math.PI * 2;
          metals.at(cu).add(new THREE.BoxGeometry(0.5, mh, 0.5), C.ironLight, { p: [x, mh / 2 + h * 0.3, z], r: [0, rot, 0] }, C.iron);
          metals.at(cu).add(new THREE.BoxGeometry(jib, 0.35, 0.35), C.copper, { p: [x + Math.cos(a) * jib * 0.3, mh + h * 0.3, z + Math.sin(a) * jib * 0.3], r: [0, -a, 0.12] }, C.copperDark);
          metals.at(cu).add(new THREE.BoxGeometry(1.1, 0.9, 0.9), C.iron, { p: [x - Math.cos(a) * jib * 0.22, mh + h * 0.3 - 0.2, z - Math.sin(a) * jib * 0.22], r: [0, -a, 0] });
        }
      }
    }
    windows.build(group, false, false);
  }

  // ------------------------------------------------------------ tide flats: rocks, stranded wheels, tide posts
  {
    const rock = new THREE.DodecahedronGeometry(0.6, 0);
    for (let i = 0; i < 46 * density; i++) {
      const u = uBridge0 + rand() * (uBridge1 - uBridge0);
      const lat = (rand() - 0.5) * 44;
      const [x, z] = f.at(u, lat);
      if (profile.distToPath(x, z) < 1.0) continue;
      const s = 0.5 + rand() * 0.8;
      statics.at(u).add(rock.clone(), 0x6c6a5c, { p: [x, -2.5 + rand() * 0.5, z], r: [rand() * 3, rand() * 3, 0], s: [s * 1.3, s * 0.7, s] }, 0x3d4a48, 0.1);
    }
    for (let i = 0; i < 5; i++) {
      const u = uBridge0 + 3 + ((uBridge1 - uBridge0 - 6) * i) / 4;
      const [x, z] = f.at(u, (i % 2 ? 1 : -1) * (5 + rand() * 4));
      if (profile.distToPath(x, z) < 2.5) continue;
      // a wheel left by the tide, leaning in the mud; it turns only while the water is out
      const mesh = new THREE.Mesh(gearGeo(22), gearMats[3]);
      mesh.position.set(x, -2.0, z);
      mesh.rotation.set(0.5 + rand() * 0.4, rand() * 3, 0.3);
      mesh.castShadow = true;
      group.add(mesh);
    }
    // tide posts: striped markers that show how far the water has dropped
    for (let u = uBridge0 + 2; u < uBridge1 - 1; u += 5.5) {
      for (const side of [-1, 1]) {
        const [x, z] = f.at(u, side * (f.localSpan(u, 3) + 2.4));
        if (profile.distToPath(x, z) < 1.2) continue;
        const b = statics.at(u);
        for (let k = 0; k < 6; k++) {
          b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), k % 2 ? 0xf2ead8 : 0xc4533c, { p: [x, -2.9 + k * 0.5 + 0.25, z] });
        }
        b.add(new THREE.SphereGeometry(0.14, 8, 6), C.brass, { p: [x, 0.15, z] });
      }
    }
  }

  // ------------------------------------------------------------ obstacles: bollards and tide gates
  interface Gate {
    doors: [THREE.Mesh, THREE.Mesh];
    lamp: THREE.Mesh;
    halo: THREE.Sprite;
    openTime: number;
    half: number;
  }
  const gates: Gate[] = [];
  const doorGeoCache = new Map<number, THREE.BufferGeometry>();
  const whiteGlow = glowTexture();
  disposables.push(whiteGlow);
  const lampOff = new THREE.Color(2.2, 0.35, 0.2);
  const lampOn = new THREE.Color(0.5, 2.2, 1.3);
  for (const o of route.obstacles) {
    const u = uOf(o.x, o.z);
    if (o.kind === 'gate' && o.box && o.openTime !== undefined) {
      const along = o.axis === AXIS_X;
      const half = along ? (o.box.maxZ - o.box.minZ) / 2 : (o.box.maxX - o.box.minX) / 2;
      const g = new THREE.Group();
      g.position.set(o.x, 0, o.z);
      g.rotation.y = along ? Math.PI / 2 : 0; // local X runs across the deck
      let doorGeo = doorGeoCache.get(half);
      if (!doorGeo) {
        const b = new MeshBuilder();
        b.add(bevelBox(half, 1.9, 0.2, 0.04), 0xf0c878, undefined, C.copper);
        b.add(new THREE.BoxGeometry(half * 0.96, 0.08, 0.26), C.brass, { p: [0, 0.35, 0] });
        b.add(new THREE.BoxGeometry(half * 0.96, 0.08, 0.26), C.brass, { p: [0, 1.5, 0] });
        b.add(new THREE.BoxGeometry(half * 1.25, 0.07, 0.24), C.verdigris, { p: [0, 0.93, 0], r: [0, 0, 0.72] });
        for (const sx of [-1, 1]) for (const sy of [0.2, 1.7]) b.add(new THREE.SphereGeometry(0.05, 6, 5), 0xfff0c0, { p: [sx * half * 0.4, sy, 0.11] });
        doorGeo = b.build();
        doorGeoCache.set(half, doorGeo);
        disposables.push(doorGeo);
      }
      const doors = [-1, 1].map((s) => {
        const d = new THREE.Mesh(doorGeo!, metalMat);
        d.position.set((s * half) / 2, 0.02, 0);
        d.castShadow = true;
        g.add(d);
        return d;
      }) as unknown as [THREE.Mesh, THREE.Mesh];
      // frame: inner posts beside the deck, outer posts carry the rails the doors slide on
      const fb = new MeshBuilder();
      for (const s of [-1, 1]) {
        fb.add(new THREE.CylinderGeometry(0.11, 0.14, 6.0, 8), C.ironLight, { p: [s * (half + 0.2), -0.5, 0.34] }, C.iron);
        fb.add(new THREE.CylinderGeometry(0.11, 0.14, 6.0, 8), C.ironLight, { p: [s * (half * 2 + 0.5), -0.5, 0.34] }, C.iron);
        fb.add(new THREE.BoxGeometry(half + 0.5, 0.1, 0.12), C.iron, { p: [s * (half * 1.5 + 0.35), 0.0, 0.2] });
        fb.add(new THREE.ConeGeometry(0.2, 0.3, 8), C.copper, { p: [s * (half + 0.2), 2.65, 0.34] });
      }
      fb.add(new THREE.BoxGeometry(half * 4 + 1.2, 0.16, 0.16), C.iron, { p: [0, 2.42, 0.34] });
      fb.add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), C.brass, { p: [0, 2.56, 0.34] });
      const frame = new THREE.Mesh(fb.build(), metalMat);
      frame.castShadow = true;
      g.add(frame);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), new THREE.MeshBasicMaterial({ color: lampOff.clone(), toneMapped: false }));
      lamp.position.set(0, 2.9, 0.34);
      g.add(lamp);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: whiteGlow, color: lampOff.clone(), transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.scale.setScalar(2.6);
      halo.position.copy(lamp.position);
      g.add(halo);
      group.add(g);
      gates.push({ doors, lamp, halo, openTime: o.openTime, half });
    } else {
      // mooring bollard with a brass cap: its footprint is exactly the collision circle
      const b = metals.at(u);
      b.add(lathe([[o.radius, 0], [o.radius * 0.8, 0.1], [o.radius * 0.72, 0.42], [o.radius * 1.05, 0.5], [o.radius * 1.05, 0.58], [0.001, 0.62]], 12), C.ironLight, { p: [o.x, 0, o.z] }, C.iron);
      b.add(new THREE.SphereGeometry(o.radius * 0.5, 8, 6), C.brass, { p: [o.x, 0.66, o.z] });
      statics.at(u).add(new THREE.CylinderGeometry(o.radius * 1.5, o.radius * 1.5, 0.02, 14), 0xf2d27a, { p: [o.x, 0.012, o.z] });
    }
  }

  // ------------------------------------------------------------ hero: the tidal armillary
  const hero = new THREE.Group();
  hero.position.set(island.x, 0, island.z);
  group.add(hero);
  {
    const b = new MeshBuilder();
    b.add(lathe([[0.001, 0], [PLAZA_R - 0.3, 0], [PLAZA_R - 0.2, -0.1], [PLAZA_R - 0.2, -0.32], [PLAZA_R + 1.5, -0.32], [PLAZA_R + 1.6, -0.45], [PLAZA_R + 1.6, -3.4]], 44), C.slate, undefined, 0x1c2a2c);
    const m = new THREE.Mesh(b.build(), paintMat);
    m.receiveShadow = true;
    m.castShadow = true;
    hero.add(m);
    const inlay = new MeshBuilder();
    for (const [r, w] of [[PLAZA_R - 0.5, 0.07], [PLAZA_R - 1.6, 0.05], [2.6, 0.06]] as [number, number][]) {
      inlay.add(new THREE.TorusGeometry(r, w, 4, 48), C.brass, { p: [0, 0.01, 0], r: [Math.PI / 2, 0, 0] });
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      inlay.add(new THREE.BoxGeometry(0.07, 0.03, 1.0), C.brass, { p: [Math.cos(a) * (PLAZA_R - 1.05), 0.01, Math.sin(a) * (PLAZA_R - 1.05)], r: [0, -a + Math.PI / 2, 0] });
    }
    inlay.add(lathe([[1.5, 0], [1.5, 0.2], [1.1, 0.26], [1.1, 0.5], [0.5, 0.6], [0.34, 1.3], [0.5, 1.4], [0.001, 1.4]], 20), C.copper, undefined, C.copperDark);
    const im = new THREE.Mesh(inlay.build(), metalMat);
    im.castShadow = true;
    im.receiveShadow = true;
    hero.add(im);
  }
  // the great ring gear around the plaza and its pinion: one tooth per beat, like everything else
  const RING_TEETH = 56;
  const ringModule = ((PLAZA_R + 0.75) * 2) / RING_TEETH;
  const ringGeo = (() => {
    const g = gearGeometry(RING_TEETH, ringModule, 0.2, 0);
    return g;
  })();
  const ringGear = new THREE.Mesh(ringGeo, gearMats[1]);
  ringGear.position.y = -0.3;
  ringGear.castShadow = true;
  ringGear.receiveShadow = true;
  hero.add(ringGear);
  const pinionGeo = gearGeometry(12, ringModule, 0.22, 4);
  const pinion = new THREE.Mesh(pinionGeo, gearMats[0]);
  const pinD = (RING_TEETH * ringModule) / 2 + (12 * ringModule) / 2;
  const pinA = Math.atan2(-endDir[1], endDir[0]) + 2.2; // away from the bridge
  pinion.position.set(Math.cos(pinA) * pinD, -0.3, -Math.sin(pinA) * pinD);
  pinion.castShadow = true;
  hero.add(pinion);
  disposables.push(ringGeo, pinionGeo);
  {
    const b = new MeshBuilder();
    b.add(lathe([[1.6, -3.4], [1.6, -0.5], [0.001, -0.5]], 14), C.slate, { p: [pinion.position.x, 0, pinion.position.z] }, 0x1c2a2c);
    b.add(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 10), C.brass, { p: [pinion.position.x, -0.2, pinion.position.z] });
    const m = new THREE.Mesh(b.build(), paintMat);
    m.castShadow = true;
    hero.add(m);
  }
  // armillary rings
  const ringMat = new THREE.MeshStandardMaterial({ color: C.brass, roughness: 0.25, metalness: 0.95, envMapIntensity: 1.6, emissive: 0xff9a3a, emissiveIntensity: 0 });
  const armillary = new THREE.Group();
  armillary.position.y = 4.6;
  hero.add(armillary);
  const rings: { g: THREE.Group; tilt: THREE.Euler; speed: number }[] = [];
  for (const [r, tx, tz, speed] of [
    [3.2, 0.0, 0.0, 0.35],
    [2.75, 1.05, 0.3, -0.5],
    [2.3, 0.5, -1.0, 0.7],
    [1.85, -0.9, 0.6, -0.9],
  ] as [number, number, number, number][]) {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, 0.085, 8, 56), ringMat);
    mesh.rotation.x = Math.PI / 2;
    mesh.castShadow = true;
    g.add(mesh);
    // degree ticks
    const ticks = new MeshBuilder();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ticks.add(new THREE.BoxGeometry(0.05, 0.22, 0.05), 0xffffff, { p: [Math.cos(a) * r, 0, Math.sin(a) * r] });
    }
    g.add(new THREE.Mesh(ticks.build(), ringMat));
    armillary.add(g);
    rings.push({ g, tilt: new THREE.Euler(tx, 0, tz), speed });
  }
  const orbMat = new THREE.MeshStandardMaterial({ color: 0xffe2a8, roughness: 0.2, metalness: 0.3, emissive: 0xffb050, emissiveIntensity: 0.4 });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 3), orbMat);
  armillary.add(orb);
  const orbGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  orbGlow.scale.setScalar(13);
  armillary.add(orbGlow);
  {
    // cradle arms holding the outer ring
    const b = new MeshBuilder();
    for (const s of [-1, 1]) {
      b.add(tube([[s * 0.5, 1.3, 0], [s * 2.2, 2.2, 0], [s * 3.3, 3.6, 0], [s * 3.3, 4.6, 0]], 0.09, 14, 6), C.copper);
      b.add(new THREE.SphereGeometry(0.16, 8, 6), C.brass, { p: [s * 3.3, 4.6, 0] });
    }
    const m = new THREE.Mesh(b.build(), metalMat);
    m.rotation.y = Math.atan2(endDir[0], endDir[1]);
    m.castShadow = true;
    hero.add(m);
  }
  const tSculpt = f.cueTime('sculpture');
  const tFinale = f.cueTime('finale');

  // ------------------------------------------------------------ assemble
  statics.build(group, paintMat);
  metals.build(group, metalMat);
  bulbs.build(group, false, false);
  halos.build(group, false, false);
  blobs.build(waterGroup);
  streaks.build(waterGroup, false, false);
  pools.build(group, false, false);

  // ------------------------------------------------------------ light & sky (dusk deepens as the works power up)
  const c = (hex: number) => new THREE.Color(hex);
  const skyTop = [c(0x4a7a96), c(0x101c38)];
  const skyHor = [c(0xffc890), c(0xc86a5a)];
  const skyBot = [c(0x2e4c58), c(0x0b1622)];
  const sunCol = [c(0xffd9a8), c(0xff9a6c)];
  const hemiSky = [c(0xd6e2ee), c(0x7088b8)];
  const hemiGround = [c(0x4a4038), c(0x1a2028)];
  const waterDay = c(0x2f97a2);
  const waterDusk = c(0x195866);
  const glintDay = new THREE.Color(0.13, 0.16, 0.14);
  const glintDusk = new THREE.Color(0.19, 0.095, 0.055);
  // the sun is going down ahead of the quay, a little to the right: a lane of light on the water
  stage.setSunAngles(34, 27);
  stage.setBackdrop({ style: 'skyline', near: 0x3c4a5c, back: 0xc08a78, cap: 0xffb45a, height: 0.06, freq: 1.5, clouds: 0.75, cloudColor: 0xffc49a, disc: { az: 8, el: 3.6, radius: 2.7, color: 0xffe0a8 } });
  atmosphere.glow.set(0xff9048);
  atmosphere.rim.set(0xffc890);
  const midDay = new THREE.Color(0x9fb0a8);
  const midDusk = new THREE.Color(0x4a4a72);
  const farNear = [new THREE.Color(0x5c6a74), new THREE.Color(0x1c2440)];
  const farBack = [new THREE.Color(0xe0b490), new THREE.Color(0x8a5262)];
  const gulls = new Drift({ count: 90, box: [44, 8, 44], y0: -0.9, velocity: [0.3, 0.12, -0.2], size: 0.16, color: 0xffc880, opacity: 0.8, sway: 0.6, additive: true, twinkle: 0.9 }, 8);
  disposables.push(gulls);
  group.add(gulls.points);
  const applyLight = (P: number) => {
    const k = THREE.MathUtils.clamp((P - 0.25) / 0.75, 0, 1);
    stage.skyColors.top.copy(skyTop[0]).lerp(skyTop[1], k);
    stage.skyColors.horizon.copy(skyHor[0]).lerp(skyHor[1], k);
    stage.skyColors.bottom.copy(skyBot[0]).lerp(skyBot[1], k);
    stage.sun.color.copy(sunCol[0]).lerp(sunCol[1], k);
    stage.sun.intensity = 3.4 - 1.7 * k;
    stage.hemi.color.copy(hemiSky[0]).lerp(hemiSky[1], k);
    stage.hemi.groundColor.copy(hemiGround[0]).lerp(hemiGround[1], k);
    stage.hemi.intensity = 0.95 - 0.35 * k;
    waterMat.color.copy(waterDay).lerp(waterDusk, k);
    waterFx.glint.copy(glintDay).lerp(glintDusk, k);
    stage.skyUniforms.uSunSize.value = 0.8;
    const fog = stage.scene.fog as THREE.Fog;
    fog.near = 42 - 4 * k;
    fog.far = 152 - 14 * k;
    atmosphere.glowAmount = 0.5 + 0.12 * k;
    atmosphere.rimAmount = 0.55;
    atmosphere.mid.copy(midDay).lerp(midDusk, k);
    atmosphere.midAmount = 0.55;
    atmosphere.ground = 0.12;
    atmosphere.baseY = WATER_Y;
    atmosphere.falloff = 0.3;
    atmosphere.patches = 0.2;
    atmosphere.patchSize = 14;
    (stage.skyUniforms.uFarNear.value as THREE.Color).copy(farNear[0]).lerp(farNear[1], k);
    (stage.skyUniforms.uFarBack.value as THREE.Color).copy(farBack[0]).lerp(farBack[1], k);
    (stage.skyUniforms.uCloudCol.value as THREE.Color).copy(skyHor[0]).lerp(skyHor[1], k);
    stage.skyUniforms.uLit.value = k * 1.2;
    stage.skyUniforms.uStars.value = smooth(0.7, 1, k) * 0.6;
    stage.renderer.toneMappingExposure = 1.0 + 0.08 * k;
    poolMat.opacity = 0.18 + 0.42 * k;
    haloMat.opacity = 0.28 + 0.4 * k;
  };
  applyLight(0.5);
  stage.bakeEnvironment();
  applyLight(0.25);

  const spb = 60 / chart.tempoMap[0].bpm;
  /** Escapement motion: every beat the works advance one step, quickly, then rest. */
  const tick = (songTime: number) => {
    const beat = (songTime - chart.beatZeroSec) / spb;
    const whole = Math.floor(beat);
    return whole + smooth(0, 0.3, beat - whole);
  };
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();

  return {
    group,
    ribbonColors: [0x5ff0ff, 0xa6ffcf],
    headColor: 0xe8fbff,
    pickupColor: 0xffc24a,
    markerColor: 0xfff2d0,
    cameraScale: 1,
    // The horizon comes into view as dusk falls; the tide flats are seen from above, where the bed is the picture.
    camera: [
      { beat: -8, pitch: -3, dist: 1.0, yaw: -4 },
      { beat: 14, pitch: -5, dist: 1.02, yaw: 5 },
      { beat: 30, pitch: -6, dist: 1.06, yaw: 8 },
      { beat: 46, pitch: -4, dist: 1.0, yaw: -5 },
      { beat: 62, pitch: -5, dist: 1.04, yaw: -8 },
      { beat: 78, pitch: -2, dist: 1.08, yaw: 0 },
      { beat: 94, pitch: -5, dist: 1.05, yaw: 6 },
      { beat: 110, pitch: -7, dist: 1.1, yaw: 9 },
      { beat: 126, pitch: -5, dist: 1.06, yaw: -6 },
      { beat: 142, pitch: -4, dist: 1.04, yaw: 0 },
    ],
    hero: { x: island.x, z: island.z, radius: PLAZA_R + 2.2, height: 9 },
    update(fr) {
      const t = fr.songTime;
      gulls.update(fr.headX + 6, fr.headZ + 6, fr.time);
      applyLight(f.cue('power', t, 0.25));
      const step = tick(t);

      // tide: the water drains across the bridge section and returns with the reprise
      const ebb = smooth(tEbb0 - 1.0, tEbb0 + 2.2, t) * (1 - smooth(tEbb1 - 1.2, tEbb1 + 1.6, t));
      waterGroup.position.y = WATER_Y - ebb * 1.15;
      waterNormal.offset.set(fr.time * 0.014, fr.time * 0.009);

      // clockwork: only wheels near the action are updated
      for (const w of wheels) {
        if (Math.abs(w.u - fr.headU) > 46) continue;
        w.mesh.rotation.y = w.rate * step + w.phase;
      }
      for (const p of pumps) {
        if (Math.abs(p.u - fr.headU) > 46) continue;
        const beat = (t - chart.beatZeroSec) / spb;
        p.beam.rotation.z = Math.sin(beat * Math.PI * 0.5 + p.phase) * 0.3;
      }

      // gates: red lamp pulses on the beat, then the doors slide apart on the clank
      for (const g of gates) {
        const k = smooth(0, 0.42, t - g.openTime);
        const travel = g.half + 0.14;
        g.doors[0].position.x = -g.half / 2 - k * travel;
        g.doors[1].position.x = g.half / 2 + k * travel;
        const beat = (t - chart.beatZeroSec) / spb;
        const pulse = 0.55 + 0.45 * Math.pow(1 - (beat - Math.floor(beat)), 2);
        const lc = (g.lamp.material as THREE.MeshBasicMaterial).color;
        lc.copy(lampOff).multiplyScalar(pulse).lerp(lampOn, k);
        g.halo.material.color.copy(lc);
      }

      // steam drifting from the stacks (ambient only)
      for (const p of puffs) {
        const life = (fr.time * 0.12 + p.phase) % 1;
        p.sprite.position.set(p.x + life * 2.5, p.y + 0.6 + life * 5.5, p.z + life * 1.2);
        p.sprite.scale.setScalar(2 + life * 5);
        p.sprite.material.opacity = fr.reducedMotion ? 0.12 : Math.sin(life * Math.PI) * 0.3;
      }

      // hero: the ring gear ticks with the works; the armillary spins up on the coda and
      // settles into one plane with the final chord
      ringGear.rotation.y = ((Math.PI * 2) / RING_TEETH) * step;
      pinion.rotation.y = -((Math.PI * 2) / 12) * step + pinA + Math.PI - ((Math.PI * 2) / 12) * (0.5 - pinA / ((Math.PI * 2) / RING_TEETH));
      const wake = smooth(0, 3, t - tSculpt);
      const settle = smooth(0, 3.2, t - tFinale);
      const spin = fr.reducedMotion ? 0.2 : 1;
      rings.forEach((r, i) => {
        const a = (fr.time * 0.25 + Math.max(0, t - tSculpt) * 1.4 * wake) * r.speed * spin;
        e.set(r.tilt.x * (1 - settle), a * (1 - settle * 0.85), r.tilt.z * (1 - settle));
        r.g.quaternion.copy(q.setFromEuler(e));
        r.g.position.y = settle * (i - 1.5) * 0.0;
      });
      ringMat.emissiveIntensity = wake * 0.15 + settle * 0.5;
      orbMat.emissiveIntensity = 0.4 + wake * 0.8 + settle * 1.6;
      orbGlow.material.opacity = Math.min(0.9, wake * 0.3 + settle * 0.5) * (0.92 + 0.08 * Math.sin(fr.time * 2.2));
      orb.rotation.y = fr.time * 0.3;
    },
    dispose() {
      for (const d of disposables) d.dispose();
      for (const g of gearGeos.values()) g.dispose();
    },
  };
};
