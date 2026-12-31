import * as THREE from 'three';
import { AXIS_X } from '../core/types';
import { MeshBuilder, bevelBox, growMaterial, lathe, matrix, rng } from '../render/geo';
import { atmosphere } from '../render/atmosphere';
import { buildPathSkirt, buildPathSlab, type PathStyle } from '../render/path';
import type { Backdrop } from '../render/stage';
import { ChunkedBuilder, ChunkedInstances, Frame, YAW, groundStrip, scatter, smooth } from './kit';
import { Drift, Lamps } from './props';
import type { WorldFactory } from './types';

/**
 * Worlds 7–9 — three plain stages for the light-music levels.
 * One builder, three themes: a road, a ground, two kinds of scenery that rise as the tune reaches
 * them, lamps that light on the chart's cues, and one landmark at the end. Deliberately simple:
 * these levels are about the music.
 */
interface Theme {
  seed: number;
  /** How much the scenery sways in the wind (0 for things made of stone). */
  sway: number;
  path: { top: number; side: number; keel: number };
  ground: { y: number; a: number; b: number; bump: number; checker?: number };
  /** Tall scenery (trees, columns): built once, instanced, tinted per instance. */
  tall: (b: MeshBuilder) => void;
  tallTints: number[];
  tallStep: number;
  /** Low scenery (tufts, reeds, keys). */
  low: (b: MeshBuilder) => void;
  lowTints: number[];
  lowStep: number;
  lamp: { core: [number, number, number]; post: number; tints: number[] };
  drift: { color: number; size: number; velocity: [number, number, number]; additive: boolean; count: number };
  /** The landmark at the end of the road, built around the origin on a round base of radius R. */
  hero: (b: MeshBuilder, R: number) => number;
  heroGlow: number;
  backdrop: Backdrop;
  sun: { az: number; el: number; color: number; power: [number, number] };
  /** Sky at light = 0 and light = 1 (the chart's 'light' cue track moves between them). */
  top: [number, number];
  horizon: [number, number];
  hemi: { sky: number; ground: number; power: [number, number] };
  air: { glow: number; rim: number; mid: number };
  fog: [number, number];
  ribbon: [number, number];
  head: number;
  pickup: number;
}

const make =
  (th: Theme): WorldFactory =>
  (ctx) => {
    const { stage, route, profile, chart, uniforms, quality } = ctx;
    const f = new Frame(route, profile, chart);
    const group = new THREE.Group();
    const disposables: { dispose(): void }[] = [];
    const density = quality === 'low' ? 0.55 : quality === 'medium' ? 0.8 : 1;
    const m4 = new THREE.Matrix4();

    const uEnd = f.u(chart.finishBeat);
    const lastSeg = route.segments[route.segments.length - 1];
    const endDir = lastSeg.axis === AXIS_X ? [1, 0] : [0, 1];
    const R = 5.2;
    const island = { x: lastSeg.x1 + endDir[0] * (R - 0.5), z: lastSeg.z1 + endDir[1] * (R - 0.5) };
    const nearIsland = (x: number, z: number, pad: number) => Math.hypot(x - island.x, z - island.z) < R + pad;

    // ---------------------------------------------------------------- road
    const style: PathStyle = {
      top: new THREE.MeshStandardMaterial({ color: th.path.top, roughness: 0.8 }),
      side: new THREE.MeshStandardMaterial({ color: th.path.side, roughness: 0.6 }),
      thickness: 0.5,
      bevel: 0.07,
      uvScale: 0.3,
    };
    group.add(buildPathSlab(route, -Infinity, Infinity, style));
    const keel: PathStyle = { top: style.side, side: new THREE.MeshStandardMaterial({ color: th.path.keel, roughness: 0.9 }), thickness: 1.2, bevel: 0.04, uvScale: 1 };
    group.add(buildPathSlab(route, -Infinity, Infinity, keel, -0.25, -0.5));
    group.add(buildPathSkirt(route, -Infinity, Infinity, th.ground.y + 0.16, { opacity: 0.3, outer: 2.2, color: 0x000000 }));

    // ---------------------------------------------------------------- ground
    {
      const a = new THREE.Color(th.ground.a);
      const b = new THREE.Color(th.ground.b);
      const bump = (u: number, l: number) => Math.sin(u * 0.21 + Math.sin(l * 0.17) * 1.5) * 0.5 + Math.sin(l * 0.33 + u * 0.09) * 0.5;
      const check = th.ground.checker ?? 0;
      const geo = groundStrip(
        f,
        profile.uMin - 46,
        uEnd + 150,
        110,
        check ? 2 : 3,
        (u, l) => th.ground.y + bump(u, l) * th.ground.bump - Math.max(0, Math.abs(l) - 30) * 0.02,
        (u, l, out) => {
          if (check) out.copy((Math.floor(u / check) + Math.floor(l / check)) % 2 ? a : b);
          else out.copy(b).lerp(a, 0.5 + bump(u, l) * 0.5);
        },
      );
      const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: check ? 0.45 : 1, metalness: check ? 0.1 : 0 }));
      ground.receiveShadow = true;
      group.add(ground);
    }

    // ---------------------------------------------------------------- scenery that rises with the tune
    const sceneryMat = () => growMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), uniforms, { duration: 0.7, minScale: 0, sway: th.sway });
    /** Scenery comes up a little before the head arrives, so the road ahead keeps filling in. */
    const riseAt = (u: number) => f.timeAtU(Math.max(profile.uMin, u - 26)) - (u < profile.uMin + 26 ? 10 : 0);
    const kinds: [(b: MeshBuilder) => void, number[], number, number, number][] = [
      [th.tall, th.tallTints, th.tallStep, 3.4, 30],
      [th.low, th.lowTints, th.lowStep, 1.5, 18],
    ];
    kinds.forEach(([shape, tints, step, clear, lateral], k) => {
      const b = new MeshBuilder();
      shape(b);
      const set = new ChunkedInstances(b.build(), sceneryMat(), 28);
      scatter(f, { u0: profile.uMin - 10, u1: uEnd + 40, lateral, step, seed: th.seed + 11 * (k + 1) }, (p) => {
        if (p.d < clear || p.rand() > 0.7 * density || nearIsland(p.x, p.z, clear)) return;
        const s = 0.75 + p.rand() * 0.6 + Math.max(0, p.d - 12) * 0.03;
        const y = th.ground.y - 0.05;
        set.add(p.u, matrix({ p: [p.x, y, p.z], r: [0, p.rand() * 6.28, 0], s }, m4), tints[Math.floor(p.rand() * tints.length)], riseAt(p.u) + p.rand() * 0.5);
      });
      set.build(group, k === 0, false);
    });

    // ---------------------------------------------------------------- lamps on the outside of every other corner
    const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    const statics = new ChunkedBuilder(28);
    const lamps = new Lamps(f, uniforms, { cue: 'lamps', core: new THREE.Color(...th.lamp.core), halo: 0.3, pool: 0.32 });
    disposables.push(lamps);
    route.corners.forEach((c, i) => {
      if (i % 2 || c.t > route.finishTime - 1) return;
      const w = route.segments[i + 1].halfWidth + 0.45;
      const sgn = c.axisAfter === AXIS_X ? 1 : -1;
      const x = c.x - sgn * w;
      const z = c.z + sgn * w;
      if (profile.distToPath(x, z) < 0.25) return;
      const b = statics.at((x + z) * Math.SQRT1_2);
      b.add(new THREE.CylinderGeometry(0.04, 0.06, 1.3 - th.ground.y, 6), th.lamp.post, { p: [x, (1.3 + th.ground.y) / 2, z] });
      b.add(new THREE.CylinderGeometry(0.16, 0.1, 0.08, 8), th.lamp.post, { p: [x, 1.3, z] });
      lamps.add(x, 1.5, z, { color: th.lamp.tints[i % th.lamp.tints.length], halo: 2.2, poolY: 0.02, pool: 4 });
    });

    // ---------------------------------------------------------------- landmark
    const hero = new THREE.Group();
    hero.position.set(island.x, 0, island.z);
    hero.rotation.y = YAW;
    group.add(hero);
    const heroParts = new MeshBuilder();
    heroParts.add(lathe([[0.001, 0], [R - 0.3, 0], [R - 0.15, -0.12], [R - 0.15, -0.5], [R - 0.5, -0.6], [R - 0.9, th.ground.y - 0.2], [0.001, th.ground.y - 0.2]], 40), th.path.top, undefined, th.path.keel);
    heroParts.add(new THREE.TorusGeometry(R - 0.7, 0.05, 4, 48), th.path.side, { p: [0, 0.01, 0], r: [Math.PI / 2, 0, 0] });
    const heroHeight = th.hero(heroParts, R);
    const heroMesh = new THREE.Mesh(heroParts.build(), paint);
    heroMesh.castShadow = true;
    heroMesh.receiveShadow = true;
    hero.add(heroMesh);
    const tFinale = f.cueTime('finale');
    lamps.add(island.x, heroHeight * 0.6, island.z, { size: 0.001, halo: 11, poolY: 0.05, pool: 11, color: th.heroGlow, at: tFinale });

    statics.build(group, paint);
    lamps.build(group);
    const dust = new Drift({ count: Math.round(th.drift.count * density), box: [40, 13, 40], y0: th.ground.y, velocity: th.drift.velocity, size: th.drift.size, color: th.drift.color, opacity: 0.8, sway: 0.5, additive: th.drift.additive, twinkle: 0.6 }, th.seed);
    disposables.push(dust);
    group.add(dust.points);

    // ---------------------------------------------------------------- light
    const c = (hex: number) => new THREE.Color(hex);
    const top = th.top.map(c);
    const hor = th.horizon.map(c);
    stage.setSunAngles(th.sun.az, th.sun.el);
    stage.setBackdrop(th.backdrop);
    atmosphere.glow.set(th.air.glow);
    atmosphere.rim.set(th.air.rim);
    atmosphere.mid.set(th.air.mid);
    const applyLight = (L: number) => {
      stage.skyColors.top.copy(top[0]).lerp(top[1], L);
      stage.skyColors.horizon.copy(hor[0]).lerp(hor[1], L);
      stage.skyColors.bottom.copy(hor[0]).lerp(hor[1], L).lerp(top[0], 0.25);
      stage.sun.color.set(th.sun.color);
      stage.sun.intensity = THREE.MathUtils.lerp(th.sun.power[0], th.sun.power[1], L);
      stage.hemi.color.set(th.hemi.sky);
      stage.hemi.groundColor.set(th.hemi.ground);
      stage.hemi.intensity = THREE.MathUtils.lerp(th.hemi.power[0], th.hemi.power[1], L);
      const fog = stage.scene.fog as THREE.Fog;
      fog.near = th.fog[0];
      fog.far = th.fog[1];
      atmosphere.glowAmount = 0.15 + 0.3 * L;
      atmosphere.rimAmount = 0.4;
      atmosphere.midAmount = 0.45;
      atmosphere.ground = 0.22;
      atmosphere.baseY = th.ground.y;
      atmosphere.falloff = 0.4;
      atmosphere.patches = 0.2;
      atmosphere.patchSize = 14;
      stage.renderer.toneMappingExposure = 1.05;
    };
    applyLight(0.7);
    stage.bakeEnvironment();
    applyLight(f.cue('light', -10, 0.5));

    return {
      group,
      ribbonColors: th.ribbon,
      headColor: th.head,
      pickupColor: th.pickup,
      markerColor: 0xffffff,
      cameraScale: 1,
      hero: { x: island.x, z: island.z, radius: R + 1.2, height: heroHeight },
      update(fr) {
        const t = fr.songTime;
        applyLight(THREE.MathUtils.clamp(f.cue('light', t, 0.5), 0, 1));
        atmosphere.drift = fr.time * 0.012;
        dust.update(fr.headX + 6, fr.headZ + 6, fr.time);
        const fin = smooth(0, 2.2, t - tFinale);
        hero.position.y = (fin - 1) * 0.35;
        hero.scale.setScalar(0.92 + 0.08 * fin);
      },
      dispose() {
        for (const d of disposables) d.dispose();
      },
    };
  };

const ico = (r: number, detail = 1) => new THREE.IcosahedronGeometry(r, detail);

/** World 7 — Morning Fields / 晨歌原野 («Ode to Joy»): round trees, wheat, a windmill at sunrise. */
export const buildOde = make({
  seed: 701,
  sway: 0.02,
  path: { top: 0xf3ead6, side: 0xd9a25e, keel: 0x8a6a48 },
  ground: { y: -0.62, a: 0x9ccf6a, b: 0x6fae5a, bump: 0.1 },
  tall: (b) => {
    b.add(new THREE.CylinderGeometry(0.11, 0.16, 1.5, 6), 0x8a6444, { p: [0, 0.75, 0] });
    b.add(ico(0.95), 0xffffff, { p: [0, 2.0, 0], s: [1, 0.9, 1] }, 0xb8c8a0);
    b.add(ico(0.62), 0xffffff, { p: [0.45, 2.6, 0.2] }, 0xc0d0a8);
  },
  tallTints: [0x5fae58, 0x7cc060, 0x4f9a5c, 0xa8cc5c],
  tallStep: 6.2,
  low: (b) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28;
      b.add(new THREE.ConeGeometry(0.07, 0.85, 4), 0xffffff, { p: [Math.cos(a) * 0.22, 0.42, Math.sin(a) * 0.22], r: [Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] }, 0xb9b070);
    }
  },
  lowTints: [0xf0d070, 0xe6c060, 0xf6e08a, 0xcfd66a],
  lowStep: 2.6,
  lamp: { core: [1.6, 1.3, 0.8], post: 0x8a6a48, tints: [0xffffff, 0xfff0c0] },
  drift: { color: 0xfff4c0, size: 0.16, velocity: [0.2, 0.1, -0.1], additive: true, count: 160 },
  hero: (b) => {
    b.add(lathe([[1.5, 0], [1.05, 4.2], [0.001, 4.2]], 8), 0xf6ead8, undefined, 0xd8c4a8);
    b.add(new THREE.ConeGeometry(1.35, 1.3, 8), 0xc8604a, { p: [0, 4.85, 0] });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      b.add(bevelBox(0.5, 3.0, 0.06, 0.02), 0xfff6e0, { p: [0, 3.7, 1.2], r: [0, 0, a] });
    }
    b.add(new THREE.SphereGeometry(0.22, 8, 6), 0xd9a25e, { p: [0, 3.7, 1.25] });
    return 6;
  },
  heroGlow: 0xffe0a0,
  backdrop: { style: 'hills', near: 0x6aa860, back: 0xbcd8b0, height: 0.07, freq: 1.3, clouds: 0.45, cloudColor: 0xffffff, disc: { az: -12, el: 5, radius: 3.6, color: 0xfff2c8 } },
  sun: { az: -40, el: 34, color: 0xfff0d0, power: [1.6, 2.6] },
  top: [0x5a78b8, 0x4a9ae0],
  horizon: [0xf4c8a0, 0xd8ecf4],
  hemi: { sky: 0xcfe4ff, ground: 0x7a9a58, power: [0.75, 1.0] },
  air: { glow: 0xffe0a8, rim: 0xffffff, mid: 0xa8d0b0 },
  fog: [46, 150],
  ribbon: [0xff8a5a, 0xffc84a],
  head: 0xfff0c0,
  pickup: 0x7ad8ff,
});

/** World 8 — Pavilion at Dusk / 长亭晚照 (《送别》): poplars, reeds, a pavilion against the last sun. */
export const buildFarewell = make({
  seed: 811,
  sway: 0.02,
  path: { top: 0xe8d8c0, side: 0xb8754a, keel: 0x6a4a3c },
  ground: { y: -0.62, a: 0xc9a068, b: 0x9a8a5a, bump: 0.12 },
  tall: (b) => {
    b.add(new THREE.CylinderGeometry(0.08, 0.13, 1.0, 6), 0x6a4a3a, { p: [0, 0.5, 0] });
    b.add(lathe([[0.001, 0.7], [0.55, 1.3], [0.6, 2.4], [0.3, 3.7], [0.001, 4.3]], 7), 0xffffff, undefined, 0xa89878);
  },
  tallTints: [0x7a9a58, 0x9aa858, 0xc08a48, 0x688a5a],
  tallStep: 6.6,
  low: (b) => {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.28 + 0.3;
      b.add(new THREE.CylinderGeometry(0.02, 0.03, 1.2, 4), 0xffffff, { p: [Math.cos(a) * 0.2, 0.6, Math.sin(a) * 0.2], r: [Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18] });
      b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 5), 0x8a5a3a, { p: [Math.cos(a) * 0.31, 1.2, Math.sin(a) * 0.31] });
    }
  },
  lowTints: [0xd8c080, 0xc0a868, 0xe0cc98],
  lowStep: 2.9,
  lamp: { core: [1.7, 1.1, 0.6], post: 0x5a3a30, tints: [0xffd8a0, 0xffc890] },
  drift: { color: 0xffd0a0, size: 0.15, velocity: [-0.25, -0.05, 0.12], additive: true, count: 140 },
  hero: (b) => {
    b.add(lathe([[2.6, 0], [2.6, 0.3], [2.3, 0.3], [2.3, 0.45], [0.001, 0.45]], 6), 0xe0d0b8, undefined, 0x9a8468);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.add(new THREE.CylinderGeometry(0.11, 0.13, 2.7, 8), 0xb04a3a, { p: [Math.cos(a) * 1.9, 1.8, Math.sin(a) * 1.9] });
    }
    b.add(lathe([[3.2, 3.1], [2.3, 3.45], [1.2, 4.2], [0.25, 5.2], [0.001, 5.6]], 6), 0x4a5a58, undefined, 0x2e3a3c);
    b.add(new THREE.SphereGeometry(0.2, 8, 6), 0xd9a25e, { p: [0, 5.7, 0] });
    return 6.2;
  },
  heroGlow: 0xffc080,
  backdrop: { style: 'ridges', near: 0x7a5a6a, back: 0xe0a888, cap: 0xffd8b0, height: 0.1, freq: 1.1, clouds: 0.5, cloudColor: 0xffc8a0, disc: { az: 10, el: 3.4, radius: 4.2, color: 0xffd090 } },
  sun: { az: 38, el: 22, color: 0xffc890, power: [1.2, 2.4] },
  top: [0x2a2c5c, 0x5a78b0],
  horizon: [0xd0705a, 0xffd0a0],
  hemi: { sky: 0xd8c0e0, ground: 0x8a6848, power: [0.65, 0.95] },
  air: { glow: 0xffb880, rim: 0xffe0c0, mid: 0xb08a90 },
  fog: [44, 140],
  ribbon: [0xffb050, 0xff7a6a],
  head: 0xffe8c0,
  pickup: 0x9fe0ff,
});

/** World 9 — Gallery of Keys / 琴键回廊 («Für Elise»): a dark polished floor, candle columns, loose piano keys, a music box. */
export const buildElise = make({
  seed: 907,
  sway: 0,
  path: { top: 0xf6f0e6, side: 0xc9a25e, keel: 0x241c34 },
  ground: { y: -0.62, a: 0x2a2440, b: 0x3a3258, bump: 0, checker: 4 },
  tall: (b) => {
    b.add(bevelBox(0.7, 0.3, 0.7, 0.04), 0xd8ccc0, { p: [0, 0, 0] });
    b.add(new THREE.CylinderGeometry(0.22, 0.26, 3.2, 10), 0xffffff, { p: [0, 1.9, 0] }, 0xb8a8c0);
    b.add(bevelBox(0.8, 0.25, 0.8, 0.04), 0xd8ccc0, { p: [0, 3.5, 0] });
    b.add(new THREE.SphereGeometry(0.3, 10, 8), 0xe8c070, { p: [0, 4.05, 0] });
  },
  tallTints: [0xf0e8f4, 0xe0d4ec, 0xf6ecd8],
  tallStep: 7.4,
  low: (b) => {
    for (let i = 0; i < 5; i++) b.add(bevelBox(0.34, 0.3, 1.5, 0.03), 0xffffff, { p: [(i - 2) * 0.37, 0, 0] });
    for (const i of [0, 1, 3]) b.add(bevelBox(0.2, 0.2, 0.95, 0.02), 0x20182c, { p: [(i - 1.5) * 0.37, 0.3, -0.27] });
  },
  lowTints: [0xffffff, 0xf4ecdc, 0xe8e0f0],
  lowStep: 4.4,
  lamp: { core: [1.7, 1.25, 0.75], post: 0xc9a25e, tints: [0xffe0b0, 0xffd0c0] },
  drift: { color: 0xffe8c0, size: 0.14, velocity: [0.05, 0.14, 0.05], additive: true, count: 170 },
  hero: (b) => {
    b.add(bevelBox(4.4, 1.5, 3.0, 0.12), 0x7a3a34, { p: [0, 0, 0] }, 0x4a2428);
    b.add(bevelBox(4.6, 0.16, 3.2, 0.05), 0xc9a25e, { p: [0, 1.5, 0] });
    b.add(new THREE.CylinderGeometry(0.62, 0.62, 3.4, 20), 0xe8c070, { p: [0, 2.4, 0.3], r: [0, 0, Math.PI / 2] }, 0xa07838);
    const r = rng(5);
    for (let i = 0; i < 40; i++) {
      const a = r() * 6.28;
      b.add(new THREE.SphereGeometry(0.06, 5, 4), 0xfff0c0, { p: [(r() - 0.5) * 3.1, 2.4 + Math.cos(a) * 0.63, 0.3 + Math.sin(a) * 0.63] });
    }
    for (let i = 0; i < 16; i++) b.add(bevelBox(0.14, 0.04, 1.3 - i * 0.04, 0.01), 0xdcdce8, { p: [(i - 7.5) * 0.2, 1.72, -0.75 + i * 0.02] });
    b.add(bevelBox(4.6, 3.0, 0.16, 0.05), 0x8a443c, { p: [0, 1.66, -1.7], r: [-0.5, 0, 0] }, 0x5a2a2c);
    return 5.4;
  },
  heroGlow: 0xffd8a0,
  backdrop: { style: 'none', near: 0x1a1630, back: 0x2a2448, stars: 0.7, clouds: 0 },
  sun: { az: -30, el: 48, color: 0xffe8d0, power: [1.3, 2.3] },
  top: [0x0c0a20, 0x1e1a44],
  horizon: [0x3a2c58, 0x8a6a98],
  hemi: { sky: 0xb8a8e8, ground: 0x5a4060, power: [0.7, 1.0] },
  air: { glow: 0xffc8a0, rim: 0xc8c0ff, mid: 0x4a3c70 },
  fog: [40, 120],
  ribbon: [0xffc850, 0xff8ab0],
  head: 0xfff0d0,
  pickup: 0x9fe8ff,
});
