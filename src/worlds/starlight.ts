import * as THREE from 'three';
import { AXIS_X } from '../core/types';
import { MeshBuilder, bevelBox, growMaterial, lathe, matrix, rng, tube } from '../render/geo';
import { atmosphere } from '../render/atmosphere';
import { buildPathSkirt, buildPathSlab, type PathStyle } from '../render/path';
import { mosaicTexture } from '../render/textures';
import { ChunkedBuilder, ChunkedInstances, Frame, YAW, groundStrip, scatter, smooth } from './kit';
import { Drift, Lamps } from './props';
import type { WorldFactory } from './types';

/**
 * World 4 — Paper Moon Sky / 纸月星河.
 * A paper theatre at night: a folded road over a sea of clouds, lanterns that light ahead of the
 * ribbon, stars hung on threads, little houses on cloud banks, and a crescent moon to say good
 * night to. Everything is a function of song time.
 */
export const build: WorldFactory = (ctx) => {
  const { stage, route, profile, chart, uniforms, quality } = ctx;
  const f = new Frame(route, profile, chart);
  const group = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const density = quality === 'low' ? 0.6 : quality === 'medium' ? 0.85 : 1;
  /** Roundness of the cloud puffs: the low tiers get by on a quarter of the triangles. */
  const ROUND = quality === 'high' ? 2 : 1;
  const m4 = new THREE.Matrix4();
  const rand = rng(1761);

  const uEnd = f.u(chart.finishBeat);
  const lastSeg = route.segments[route.segments.length - 1];
  const endDir = lastSeg.axis === AXIS_X ? [1, 0] : [0, 1];
  const PLAZA_R = 5.6;
  const island = { x: lastSeg.x1 + endDir[0] * (PLAZA_R - 0.5), z: lastSeg.z1 + endDir[1] * (PLAZA_R - 0.5) };
  const nearIsland = (x: number, z: number, pad: number) => Math.hypot(x - island.x, z - island.z) < PLAZA_R + pad;

  // ------------------------------------------------------------ path: folded card with a gilt edge
  const card = mosaicTexture({ base: ['#efe6dc', '#e9ddd6', '#f4ecdf', '#e4d8d8'], accent: ['#f3cf8a', '#c9b4e2', '#f0b7a8'], grout: '#cdbfc4', tiles: 4, accentRate: 0.14, seed: 23 });
  disposables.push(card);
  const style: PathStyle = {
    top: new THREE.MeshStandardMaterial({ map: card, roughness: 0.75 }),
    side: new THREE.MeshStandardMaterial({ color: 0xd9a86a, roughness: 0.55, metalness: 0.15 }),
    thickness: 0.7,
    bevel: 0.07,
    uvScale: 0.3,
  };
  group.add(buildPathSlab(route, -Infinity, Infinity, style));
  const keel: PathStyle = { top: style.side, side: new THREE.MeshStandardMaterial({ color: 0x6d5aa0, roughness: 0.8 }), thickness: 0.8, bevel: 0.05, uvScale: 1 };
  group.add(buildPathSlab(route, -Infinity, Infinity, keel, -0.32, -0.7));
  const CLOUD_Y = -2.6;
  group.add(buildPathSkirt(route, -Infinity, Infinity, CLOUD_Y + 0.75, { opacity: 0.42, outer: 2.6, color: 0x140c38 }));

  // ------------------------------------------------------------ the cloud sea
  {
    const a = new THREE.Color(0x8f84cc);
    const b = new THREE.Color(0x4e4794);
    const bump = (u: number, l: number) =>
      Math.sin(u * 0.33 + Math.sin(l * 0.21) * 1.7) * 0.34 + Math.sin(l * 0.41 + u * 0.12) * 0.3 + Math.sin(u * 0.9 + l * 0.7) * 0.12;
    const geo = groundStrip(f, profile.uMin - 50, uEnd + 170, 130, 2.6, (u, l) => CLOUD_Y + bump(u, l) + Math.max(0, Math.abs(l) - 16) * 0.05, (u, l, out) => out.copy(b).lerp(a, 0.5 + bump(u, l) * 0.8));
    const sea = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    sea.receiveShadow = true;
    group.add(sea);
  }
  const puffGeo = (() => {
    const b = new MeshBuilder();
    for (const [x, y, z, r] of [[0, 0, 0, 1], [0.95, -0.15, 0.2, 0.7], [-0.9, -0.2, -0.1, 0.75], [0.35, 0.35, -0.5, 0.62], [-0.3, 0.05, 0.75, 0.66]] as [number, number, number, number][]) {
      const s = new THREE.IcosahedronGeometry(r, ROUND);
      s.scale(1, 0.72, 1);
      b.add(s, 0xffffff, { p: [x, y, z] }, 0x7d74be);
    }
    const g = b.build();
    // smooth normals: point away from the middle of the puff
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.set(p.getX(i) * 0.55, p.getY(i) + 0.35, p.getZ(i) * 0.55).normalize();
      n.setXYZ(i, n.getX(i) * 0.4 + v.x * 0.6, n.getY(i) * 0.4 + v.y * 0.6, n.getZ(i) * 0.4 + v.z * 0.6);
    }
    return g;
  })();
  const puffs = new ChunkedInstances(puffGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 26, false);
  const puffCols = [0xb9aee6, 0xa79ddc, 0xd3b7dc, 0xc4c0ee];
  scatter(f, { u0: profile.uMin - 14, u1: uEnd + 60, lateral: 46, step: 4.2, seed: 9 }, (p) => {
    const s = 0.9 + p.rand() * 1.7 + Math.max(0, p.d - 14) * 0.05;
    if (p.d < s * 1.5 + 0.4 || p.rand() > 0.62 * density || nearIsland(p.x, p.z, s * 1.4)) return;
    puffs.add(p.u, matrix({ p: [p.x, CLOUD_Y + 0.1 - p.rand() * 0.5, p.z], r: [0, p.rand() * 6.28, 0], s }, m4), puffCols[Math.floor(p.rand() * puffCols.length)]);
  });
  puffs.build(group, false, true);

  // ------------------------------------------------------------ lanterns
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  const statics = new ChunkedBuilder(26);
  const lamps = new Lamps(f, uniforms, { cue: 'lanterns', core: new THREE.Color(1.7, 1.25, 0.72), halo: 0.3, pool: 0.34, bulb: lathe([[0.001, -0.24], [0.14, -0.2], [0.22, 0], [0.14, 0.2], [0.001, 0.24]], 10) });
  disposables.push(lamps);
  const warm = [0xffffff, 0xffd8c8, 0xfff0c0];
  route.corners.forEach((c, i) => {
    if (i % 2 || c.t > route.finishTime - 1) return;
    // outside of the corner: on the far side from the turn, so it never hides the road ahead
    const w = route.segments[i + 1].halfWidth + 0.42;
    const sgn = c.axisAfter === AXIS_X ? 1 : -1;
    const x = c.x - sgn * w;
    const z = c.z + sgn * w;
    if (profile.distToPath(x, z) < 0.25) return;
    const b = statics.at((x + z) * Math.SQRT1_2);
    b.add(new THREE.CylinderGeometry(0.035, 0.05, 4.2, 6), 0xe8c890, { p: [x, -0.5, z] }, 0x5a4a88);
    b.add(tube([[0, 1.55, 0], [0, 1.78, 0], [0.16, 1.9, 0], [0.36, 1.84, 0]], 0.03, 8, 5), 0xe8c890, { p: [x, 0, z], r: [0, YAW * (sgn > 0 ? -1 : 3), 0] });
    b.add(new THREE.SphereGeometry(0.15, 8, 6), 0x8a7fae, { p: [x, 1.38, z], s: [1, 1.2, 1] });
    lamps.add(x, 1.38, z, { color: warm[i % 3], halo: 2.3, poolY: 0.02, pool: 4.2 });
  });

  // ------------------------------------------------------------ stars on threads and paper houses
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.42 : 1;
    if (i) starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  /** A folded-paper star: five raised ridges meeting in the middle. */
  const starGeo = (() => {
    const g = new THREE.BufferGeometry();
    const pts = starShape.getPoints(1).slice(0, 10);
    const pos: number[] = [];
    for (const side of [0.28, -0.28]) {
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % 10];
        if (side > 0) pos.push(0, 0, side, p.x, p.y, 0, q.x, q.y, 0);
        else pos.push(0, 0, side, q.x, q.y, 0, p.x, p.y, 0);
      });
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  })();
  const starMat = growMaterial(new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffb860, emissiveIntensity: 0.42, roughness: 0.45, metalness: 0.2, flatShading: true }), uniforms, { duration: 0.8, minScale: 0.0, sway: 0.03 });
  const stars = new ChunkedInstances(starGeo, starMat, 26);
  const threads = new MeshBuilder();
  for (let u = profile.uMin + 4; u < uEnd + 14; u += 3.4) {
    for (const side of [-1, 1]) {
      const lat = side * (f.localSpan(u, 4) + 2.6 + rand() * 9);
      const [x, z] = f.at(u + rand() * 2, lat);
      if (profile.distToPath(x, z) < 1.7 || nearIsland(x, z, 1.5) || rand() < 0.25) continue;
      const s = 0.26 + rand() * 0.42;
      // close to the road the stars hang low, so none crosses the view of the next corner
      const y = -0.3 + rand() * 1.1 + Math.max(0, profile.distToPath(x, z) - 3) * 0.35;
      stars.add(u, matrix({ p: [x, y, z], r: [0, -YAW - Math.PI / 2 + (rand() - 0.5) * 1.2, (rand() - 0.5) * 0.4], s }, m4), [0xffffff, 0xffd0b8, 0xe6d8ff][Math.floor(rand() * 3)], lamps.timeAt(u) + rand() * 0.6);
      threads.add(new THREE.BoxGeometry(0.018, 26, 0.018), 0xcfc4f4, { p: [x, y + s + 13, z] });
    }
  }
  stars.build(group, false, false);
  const threadMesh = new THREE.Mesh(threads.build(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35 }));
  group.add(threadMesh);

  const wallCols = [0xf2dcc4, 0xe9c6c0, 0xd6cdf0, 0xf0e2b8];
  const roofCols = [0xb86a72, 0x7a66b4, 0x5b7ab0, 0xc98a5a];
  for (let u = profile.uMin + 2; u < uEnd + 50; u += 7.5) {
    for (const side of [-1, 1]) {
      if (rand() < 0.3) continue;
      const lat = side * (f.localSpan(u, 5) + 6 + rand() * 13);
      const [x, z] = f.at(u + rand() * 4, lat);
      if (profile.distToPath(x, z) < 4.5 || nearIsland(x, z, 5)) continue;
      const cu = (x + z) * Math.SQRT1_2;
      const b = statics.at(cu);
      const n = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.28;
        const s = new THREE.IcosahedronGeometry(1.1 + rand() * 0.6, ROUND);
        b.add(s, 0xd8cdf4, { p: [x + Math.cos(a) * 2, -1.9 + rand() * 0.3, z + Math.sin(a) * 2], s: [1, 0.6, 1] }, 0x6d63b0);
      }
      for (let i = 0; i < n; i++) {
        const hx = x + (i - (n - 1) / 2) * 1.7 * Math.SQRT1_2;
        const hz = z - (i - (n - 1) / 2) * 1.7 * Math.SQRT1_2;
        const w = 1.1 + rand() * 0.4;
        const h = 1.2 + rand() * 1.5;
        const rot = -YAW + (rand() - 0.5) * 0.5;
        b.add(bevelBox(w, h, w, 0.03), wallCols[Math.floor(rand() * 4)], { p: [hx, -1.5, hz], r: [0, rot, 0] }, 0x5e5290);
        b.add(new THREE.ConeGeometry(w * 0.95, 0.9 + rand() * 0.6, 4), roofCols[Math.floor(rand() * 4)], { p: [hx, -1.5 + h + 0.42, hz], r: [0, rot + YAW, 0] }, 0x3c3270);
        // windows on the two walls that face the camera
        for (const face of [0, 1]) {
          const a = rot + Math.PI + (face * Math.PI) / 2;
          lamps.add(hx + Math.sin(a) * (w / 2 + 0.02), -1.5 + h * 0.6, hz + Math.cos(a) * (w / 2 + 0.02), { size: 0.8, halo: face ? 1.7 : 0, color: 0xffd9a0, at: lamps.timeAt(cu) + rand() * 1.4 });
        }
      }
    }
  }

  // ------------------------------------------------------------ hero: the crescent moon and its ring of stars
  const hero = new THREE.Group();
  hero.position.set(island.x, 0, island.z);
  group.add(hero);
  {
    const b = new MeshBuilder();
    b.add(lathe([[0.001, 0], [PLAZA_R - 0.3, 0], [PLAZA_R - 0.15, -0.12], [PLAZA_R - 0.15, -0.6], [PLAZA_R - 0.6, -0.7], [PLAZA_R * 0.5, -1.8], [0.001, -2.4]], 44), 0xf0e4da, undefined, 0x6d5aa0);
    for (const r of [PLAZA_R - 0.7, 3.1]) b.add(new THREE.TorusGeometry(r, 0.05, 4, 56), 0xf3cf8a, { p: [0, 0.01, 0], r: [Math.PI / 2, 0, 0] });
    b.add(lathe([[1.5, 0], [1.5, 0.22], [1.0, 0.3], [0.8, 0.8], [0.001, 0.8]], 24), 0xe9c98c, undefined, 0x9a6a4a);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28;
      b.add(new THREE.IcosahedronGeometry(1.5, 2), 0xd8cdf4, { p: [Math.cos(a) * (PLAZA_R - 0.4), -1.9, Math.sin(a) * (PLAZA_R - 0.4)], s: [1, 0.62, 1] }, 0x6d63b0);
    }
    const m = new THREE.Mesh(b.build(), paint);
    m.receiveShadow = true;
    m.castShadow = true;
    hero.add(m);
  }
  const moonMat = new THREE.MeshStandardMaterial({ color: 0xffeec4, emissive: 0xffc878, emissiveIntensity: 0.25, roughness: 0.6 });
  const moon = new THREE.Group();
  moon.position.y = 4.3;
  moon.rotation.y = YAW + Math.PI / 2 + Math.PI / 2;
  hero.add(moon);
  {
    const s = new THREE.Shape();
    s.absarc(0, 0, 3.1, Math.PI * 0.32, Math.PI * 1.68, false);
    // inner arc back between the two tips
    const tip = new THREE.Vector2(Math.cos(Math.PI * 0.32) * 3.1, Math.sin(Math.PI * 0.32) * 3.1);
    const cx = 1.45;
    const r2 = Math.hypot(tip.x - cx, tip.y);
    const a = Math.atan2(tip.y, tip.x - cx);
    s.absarc(cx, 0, r2, -a, a, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.2, bevelSegments: 3, curveSegments: 40 });
    g.translate(0, 0, -0.25);
    const mesh = new THREE.Mesh(g, moonMat);
    mesh.castShadow = true;
    moon.add(mesh);
  }
  const ring = new THREE.Group();
  ring.position.y = 4.3;
  hero.add(ring);
  const ringStar = new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffb050, emissiveIntensity: 0.6, roughness: 0.4, flatShading: true });
  const heroStars: THREE.Mesh[] = [];
  const heroStarGeo = starGeo.clone();
  disposables.push(heroStarGeo);
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(heroStarGeo, ringStar);
    const a = (i / 12) * Math.PI * 2;
    mesh.position.set(Math.cos(a) * 4.6, Math.sin(a * 2) * 0.7, Math.sin(a) * 4.6);
    mesh.rotation.y = -a + Math.PI / 2;
    ring.add(mesh);
    heroStars.push(mesh);
  }
  lamps.add(island.x, 4.3, island.z, { size: 0.001, halo: 13, poolY: 0.05, pool: 12, at: f.time(120) });

  statics.build(group, paint);
  lamps.build(group);
  const dust = new Drift({ count: Math.round(260 * density), box: [44, 15, 44], y0: -2, velocity: [0.12, 0.16, -0.08], size: 0.2, color: 0xffe6b0, opacity: 0.8, sway: 0.5, additive: true, twinkle: 0.8 }, 4);
  disposables.push(dust);
  group.add(dust.points);

  // ------------------------------------------------------------ light: moon ahead and to the left
  const c = (hex: number) => new THREE.Color(hex);
  const top = [c(0x0a0e30), c(0x182058)];
  const hor = [c(0x3c3578), c(0x8f6aa6)];
  stage.setSunAngles(-52, 38);
  stage.setBackdrop({ style: 'clouds', near: 0x574f9c, back: 0x7a68b4, cap: 0xd8c0e6, height: 0.055, freq: 1.7, stars: 1, clouds: 0.35, cloudColor: 0x7466b0, disc: { az: -9, el: 4.6, radius: 3.4, color: 0xfff0cc } });
  atmosphere.glow.set(0xffc9a0);
  atmosphere.rim.set(0xb9c4ff);
  atmosphere.mid.set(0x5a50a8);
  const applyLight = (L: number) => {
    stage.skyColors.top.copy(top[0]).lerp(top[1], L);
    stage.skyColors.horizon.copy(hor[0]).lerp(hor[1], L);
    stage.skyColors.bottom.copy(hor[0]).lerp(top[0], 0.4);
    stage.sun.color.set(0xd6dcff);
    stage.sun.intensity = 1.5 + 0.9 * L;
    stage.hemi.color.set(0x8f94e8);
    stage.hemi.groundColor.set(0x5a3f78);
    stage.hemi.intensity = 0.75 + 0.35 * L;
    const fog = stage.scene.fog as THREE.Fog;
    fog.near = 42;
    fog.far = 132 + 16 * L;
    atmosphere.glowAmount = 0.22 + 0.3 * L;
    atmosphere.rimAmount = 0.55;
    atmosphere.midAmount = 0.5;
    atmosphere.ground = 0.2;
    atmosphere.baseY = CLOUD_Y;
    atmosphere.falloff = 0.4;
    atmosphere.patches = 0.3;
    atmosphere.patchSize = 13;
    stage.renderer.toneMappingExposure = 1.08;
  };
  applyLight(0.8);
  stage.bakeEnvironment();
  applyLight(0);
  const tMoon = f.cueTime('moon');
  const tFinale = f.cueTime('finale');

  return {
    group,
    ribbonColors: [0xffb84a, 0xff8f8a],
    headColor: 0xffe2a0,
    pickupColor: 0x9fe8ff,
    markerColor: 0xffffff,
    cameraScale: 1,
    camera: [
      { beat: -8, pitch: -4, dist: 0.96, yaw: 0 },
      { beat: 22, pitch: -2, dist: 1.0, yaw: 5 },
      { beat: 38, pitch: -6, dist: 1.02, yaw: -5 },
      { beat: 54, pitch: 0, dist: 0.98, yaw: 0 },
      { beat: 70, pitch: -7, dist: 1.06, yaw: 6 },
      { beat: 86, pitch: -3, dist: 1.02, yaw: -6 },
      { beat: 102, pitch: -7, dist: 1.08, yaw: 5 },
      { beat: 118, pitch: -5, dist: 1.0, yaw: 0 },
    ],
    hero: { x: island.x, z: island.z, radius: PLAZA_R + 1.2, height: 8.6 },
    update(fr) {
      const t = fr.songTime;
      applyLight(THREE.MathUtils.clamp(f.cue('light', t), 0, 1));
      atmosphere.drift = fr.time * 0.012;
      dust.update(fr.headX + 6, fr.headZ + 6, fr.time);
      const wake = smooth(0, 2.4, t - tMoon);
      const fin = smooth(0, 2, t - tFinale);
      moonMat.emissiveIntensity = 0.25 + wake * 0.35 + fin * 0.3;
      moon.rotation.z = fr.reducedMotion ? 0 : Math.sin(fr.time * 0.7) * 0.06;
      moon.position.y = 4.3 + (1 - wake) * -0.7;
      ring.rotation.y = (fr.reducedMotion ? 0 : fr.time * 0.12) + wake * 1.2;
      heroStars.forEach((s, i) => s.scale.setScalar(0.1 + 0.4 * smooth(0, 0.5, t - tMoon - i * 0.12) + 0.08 * fin));
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
};
