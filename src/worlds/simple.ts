import * as THREE from 'three';
import type { Rect } from '../core/route';
import { AXIS_X } from '../core/types';
import { MeshBuilder, bevelBox, growMaterial, lathe, matrix, rng } from '../render/geo';
import { atmosphere, keepWhole } from '../render/atmosphere';
import { buildPathSkirt, buildPathSlab, type PathStyle } from '../render/path';
import type { Backdrop } from '../render/stage';
import { ChunkedBuilder, ChunkedInstances, Frame, YAW, groundStrip, mergeByMaterial, rectRoute, scatter, smooth } from './kit';
import { coverRects, decoyRects, growRect as grow, inRect as inside } from './deceive';
import { Drift, Lamps } from './props';
import type { WorldFactory } from './types';

/**
 * Worlds 7–9 — three plain stages for the light-music levels.
 * One builder, three themes: a road, a ground, two kinds of scenery that rise as the tune reaches
 * them, lamps that light on the chart's cues, and one landmark at the end. Deliberately simple:
 * these levels are about the music.
 *
 * Worlds 10 and 11 add scenery that misleads the eye, placed by the chart's cue track:
 *   decoy  a stretch of road that is not part of the route: straight on past a corner, or a side
 *          road half way along a straight (`value` = its length)
 *   cover  a roof over everything the route does for `value` beats: road and head go out of sight
 *   dark   0..1, how far the darkness has closed in: at 1 only what is near the head can be seen
 * None of it is in the corridor or the judging; the tune alone says where the turns are.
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
  /** Roofs over the road ('cover' cues): cloth colours to cycle through, or one rock colour. */
  cover?: { cloth: [number, number?][]; side: number; post: number; height: number; thick: number; postR: number; stud: number; studRim: number };
  /** Fog distances beyond the head when the 'dark' cue is at 1. */
  dark?: [number, number];
}

/** Two-colour stripes for an awning. */
function stripeTexture(a: number, b: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 4;
  const g = c.getContext('2d')!;
  g.fillStyle = `#${a.toString(16).padStart(6, '0')}`;
  g.fillRect(0, 0, 32, 4);
  g.fillStyle = `#${b.toString(16).padStart(6, '0')}`;
  g.fillRect(0, 0, 16, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
    const keel: PathStyle = { top: style.side, side: new THREE.MeshStandardMaterial({ color: th.path.keel, roughness: 0.9 }), thickness: 1.2, bevel: 0.04, uvScale: 1 };
    const roadMeshes = [
      buildPathSlab(route, -Infinity, Infinity, style),
      buildPathSlab(route, -Infinity, Infinity, keel, -0.25, -0.5),
      buildPathSkirt(route, -Infinity, Infinity, th.ground.y + 0.16, { opacity: 0.3, outer: 2.2, color: 0x000000 }),
    ];
    group.add(...roadMeshes);

    // ---------------------------------------------------------------- roads that lead nowhere
    const decoys = decoyRects(chart, route, profile, (x, z) => nearIsland(x, z, 1));
    if (decoys.length) {
      const pieces: THREE.Mesh[] = [];
      for (const r of decoys) {
        const rr = rectRoute(r);
        pieces.push(buildPathSlab(rr, 0, 1, style, 0, -0.012), buildPathSlab(rr, 0, 1, keel, -0.25, -0.5));
      }
      for (const m of mergeByMaterial(pieces)) {
        m.receiveShadow = true;
        disposables.push(m.geometry);
        group.add(m);
      }
      const shades = mergeByMaterial(decoys.map((r) => buildPathSkirt(rectRoute(r), 0, 1, th.ground.y + 0.16, { opacity: 0.3, outer: 2.2, color: 0x000000 })));
      for (const m of shades) {
        m.renderOrder = 1;
        disposables.push(m.geometry, m.material as THREE.Material);
        group.add(m);
      }
    }

    // ---------------------------------------------------------------- roofs over the road
    const covers: Rect[] = [];
    let hiddenCorners = 0;
    if (th.cover) {
      const cv = th.cover;
      const posts = new MeshBuilder();
      const roofs: THREE.Mesh[] = [];
      // roofs are the one thing that is allowed to hide the head: they are never cut away around it
      const postMat = keepWhole(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
      const sideMat = keepWhole(new THREE.MeshStandardMaterial({ color: cv.side, roughness: 0.85 }));
      // ... but every corner under a roof shows as a bright stud on top of it: how many turns, and where
      const studMat = keepWhole(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
      const studs = new MeshBuilder();
      let studCount = 0;
      const tops = cv.cloth.map(([a, b]) => {
        const map = b === undefined ? null : stripeTexture(a, b);
        if (map) disposables.push(map);
        return keepWhole(new THREE.MeshStandardMaterial({ color: map ? 0xffffff : a, map, roughness: 0.9 }));
      });
      disposables.push(postMat, sideMat, studMat, ...tops);
      let n = 0;
      for (const { rect: r, corners } of coverRects(chart, route)) {
        covers.push(r);

        const roofStyle: PathStyle = { top: tops[n++ % tops.length], side: sideMat, thickness: cv.thick, bevel: Math.min(0.06, cv.thick / 3), uvScale: 1.1 };
        roofs.push(buildPathSlab(rectRoute(r), 0, 1, roofStyle, 0, cv.height));
        for (const c of corners) {
          studs.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 4), cv.stud, { p: [c.x, cv.height + 0.03, c.z] });
          studs.add(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 4), cv.studRim, { p: [c.x, cv.height + 0.012, c.z] });
          studCount++;
          hiddenCorners++;
        }
        // a post at every corner that does not stand on the road
        for (const [x, z] of [[r.minX, r.minZ], [r.maxX, r.minZ], [r.maxX, r.maxZ], [r.minX, r.maxZ]]) {
          const px = x + Math.sign((r.minX + r.maxX) / 2 - x) * (cv.postR + 0.08);
          const pz = z + Math.sign((r.minZ + r.maxZ) / 2 - z) * (cv.postR + 0.08);
          if (profile.distToPath(px, pz) < cv.postR + 0.3 || decoys.some((d) => inside(grow(d, cv.postR + 0.1), px, pz))) continue;
          const h = cv.height - cv.thick - th.ground.y;
          posts.add(new THREE.CylinderGeometry(cv.postR * 0.8, cv.postR, h, 7), cv.post, { p: [px, th.ground.y + h / 2, pz] });
        }
      }
      for (const m of mergeByMaterial(roofs)) {
        m.castShadow = true;
        disposables.push(m.geometry);
        group.add(m);
      }
      if (studCount) {
        const mesh = new THREE.Mesh(studs.build(), studMat);
        disposables.push(mesh.geometry);
        group.add(mesh);
      }
      if (covers.length) {
        const mesh = new THREE.Mesh(posts.build(), postMat);
        mesh.castShadow = true;
        disposables.push(mesh.geometry);
        group.add(mesh);
      }
    }
    /** Nothing grows on a decoy road or under a roof. */
    const keepOff = ctx.clear ?? [];
    const blocked = (x: number, z: number, pad: number) =>
      decoys.some((r) => inside(grow(r, pad), x, z)) || covers.some((r) => inside(grow(r, 0.4), x, z)) || keepOff.some((r) => inside(grow(r, pad + 0.3), x, z));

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
        if (p.d < clear || p.rand() > 0.7 * density || nearIsland(p.x, p.z, clear) || blocked(p.x, p.z, clear * 0.6)) return;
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
      if (profile.distToPath(x, z) < 0.25 || blocked(x, z, 0.3)) return;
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
      debug: { decoys: decoys.length, covers: covers.length, hiddenCorners },
      road: { meshes: roadMeshes, materials: roadMeshes.flatMap((m) => (Array.isArray(m.material) ? m.material : [m.material])) },
      groundY: th.ground.y,
      update(fr) {
        const t = fr.songTime;
        applyLight(THREE.MathUtils.clamp(f.cue('light', t, 0.5), 0, 1));
        atmosphere.drift = fr.time * 0.012;
        dust.update(fr.headX + 6, fr.headZ + 6, fr.time);
        if (th.dark) {
          // the darkness closes in around the head: what is further from the camera than the head fades out
          const k = THREE.MathUtils.clamp(f.cue('dark', t, 0), 0, 1);
          if (k > 0) {
            const d = Math.hypot(fr.cameraPos.x - fr.headX, fr.cameraPos.y, fr.cameraPos.z - fr.headZ);
            const fog = stage.scene.fog as THREE.Fog;
            fog.near = THREE.MathUtils.lerp(th.fog[0], d + th.dark[0], k);
            fog.far = THREE.MathUtils.lerp(th.fog[1], d + th.dark[1], k);
          }
        }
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

/** World 10 — Glowcap Deep / 幽光矿洞 («In the Hall of the Mountain King»): stalagmites, glowing caps, a crystal hall; forks, a dark stretch and rock roofs. */
export const buildMountain = make({
  seed: 1013,
  sway: 0,
  path: { top: 0xd6d0e4, side: 0x7a68b8, keel: 0x241f3a },
  ground: { y: -0.62, a: 0x34304a, b: 0x262338, bump: 0.22 },
  tall: (b) => {
    b.add(lathe([[0.62, 0], [0.4, 0.9], [0.22, 2.1], [0.08, 3.2], [0.001, 3.6]], 7), 0xffffff, undefined, 0x8a84a0);
    b.add(lathe([[0.34, 0], [0.18, 0.8], [0.001, 1.5]], 6), 0xffffff, { p: [0.55, 0, 0.2] }, 0x8a84a0);
  },
  tallTints: [0x5a5474, 0x6a6090, 0x4a4664, 0x7a6aa0],
  tallStep: 6.4,
  low: (b) => {
    for (const [x, z, h, r] of [[0, 0, 0.55, 0.3], [0.32, 0.18, 0.34, 0.2], [-0.2, 0.3, 0.26, 0.16]]) {
      b.add(new THREE.CylinderGeometry(0.04, 0.06, h, 5), 0xd8d0c0, { p: [x, h / 2, z] });
      b.add(new THREE.SphereGeometry(r, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0xffffff, { p: [x, h, z], s: [1, 0.7, 1] });
    }
  },
  lowTints: [0x6af0d0, 0x8ae0ff, 0xc0a0ff, 0x7af0a8],
  lowStep: 3.0,
  lamp: { core: [0.9, 1.7, 1.5], post: 0x4a4664, tints: [0x9fffe0, 0xc0b0ff] },
  drift: { color: 0x9fffe0, size: 0.14, velocity: [0.03, 0.1, 0.02], additive: true, count: 170 },
  hero: (b) => {
    const r = rng(9);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.28 + r() * 0.4;
      const d = i === 0 ? 0 : 1.1 + r() * 1.6;
      const h = i === 0 ? 5.6 : 1.6 + r() * 2.6;
      const w = i === 0 ? 0.8 : 0.3 + r() * 0.35;
      const tilt = i === 0 ? 0 : 0.18 + r() * 0.25;
      b.add(new THREE.CylinderGeometry(w * 0.55, w, h, 6), [0xb8a8ff, 0x8af0e0, 0xd8c8ff][i % 3], { p: [Math.cos(a) * d, h / 2, Math.sin(a) * d], r: [Math.sin(a) * tilt, a, -Math.cos(a) * tilt] }, 0x5a4a90);
      b.add(new THREE.ConeGeometry(w * 0.55, w * 1.1, 6), 0xf0e8ff, { p: [Math.cos(a) * d + Math.sin(a) * tilt * 0, h + w * 0.5, Math.sin(a) * d], r: [Math.sin(a) * tilt, a, -Math.cos(a) * tilt] });
    }
    return 6.2;
  },
  heroGlow: 0xb0a0ff,
  backdrop: { style: 'none', near: 0x14121f, back: 0x201c30, stars: 0.25, clouds: 0 },
  sun: { az: -35, el: 50, color: 0xdcd4ff, power: [1.1, 2.1] },
  top: [0x07060f, 0x151029],
  horizon: [0x1a1630, 0x3a3062],
  hemi: { sky: 0xa8a0e0, ground: 0x3a3050, power: [0.65, 1.0] },
  air: { glow: 0x80e0d0, rim: 0xb0a0ff, mid: 0x2a2448 },
  fog: [34, 110],
  ribbon: [0x6af0d0, 0xc0a0ff],
  head: 0xe8fff8,
  pickup: 0xffd890,
  cover: { cloth: [[0x4c4766]], side: 0x2c2840, post: 0x3c3854, height: 2.0, thick: 0.5, postR: 0.17, stud: 0xb8fff0, studRim: 0x3a8a80 },
  dark: [4.5, 11],
});

/** World 11 — Awning Bazaar / 彩篷集市 («Rondo alla Turca»): palms, jars, a fountain square; striped awnings and side alleys. */
export const buildBazaar = make({
  seed: 1109,
  sway: 0.02,
  path: { top: 0xf6e8cf, side: 0xc8743c, keel: 0x7a4a30 },
  ground: { y: -0.62, a: 0xe8cc94, b: 0xd6b078, bump: 0.08 },
  tall: (b) => {
    b.add(new THREE.CylinderGeometry(0.09, 0.15, 2.7, 6), 0x9a7a54, { p: [0, 1.35, 0] });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.28;
      b.add(new THREE.ConeGeometry(0.2, 1.7, 4), 0xffffff, { p: [Math.cos(a) * 0.62, 2.62, Math.sin(a) * 0.62], r: [Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25], s: [1, 1, 0.35] }, 0xa8c890);
    }
    b.add(ico(0.16, 0), 0x8a5a34, { p: [0, 2.68, 0] });
  },
  tallTints: [0x4f9a5c, 0x6aae58, 0x3f8a58],
  tallStep: 7.0,
  low: (b) => {
    b.add(lathe([[0.16, 0], [0.3, 0.26], [0.27, 0.5], [0.13, 0.62], [0.18, 0.72], [0.001, 0.72]], 8), 0xffffff, undefined, 0xb0a090);
    b.add(lathe([[0.1, 0], [0.18, 0.16], [0.15, 0.3], [0.08, 0.38], [0.001, 0.38]], 7), 0xffffff, { p: [0.4, 0, 0.15] }, 0xb0a090);
  },
  lowTints: [0xc8643c, 0x3a7ab0, 0xe8d8b0, 0xd89a3c],
  lowStep: 3.4,
  lamp: { core: [1.7, 1.2, 0.6], post: 0x7a4a30, tints: [0xffd890, 0xffb070] },
  drift: { color: 0xfff0c8, size: 0.12, velocity: [0.2, 0.05, -0.1], additive: true, count: 120 },
  hero: (b) => {
    b.add(lathe([[2.7, 0], [2.7, 0.5], [2.3, 0.5], [2.3, 0.3], [0.001, 0.3]], 24), 0xeee2cc, undefined, 0xb89870);
    b.add(new THREE.CylinderGeometry(2.3, 2.3, 0.06, 24), 0x6ac4e4, { p: [0, 0.4, 0] });
    b.add(new THREE.CylinderGeometry(0.2, 0.3, 1.8, 10), 0xeee2cc, { p: [0, 1.2, 0] }, 0xb89870);
    b.add(lathe([[0.2, 1.95], [1.15, 2.35], [1.15, 2.45], [0.001, 2.45]], 16), 0xeee2cc, undefined, 0xb89870);
    b.add(new THREE.CylinderGeometry(1.05, 1.05, 0.05, 16), 0x6ac4e4, { p: [0, 2.44, 0] });
    b.add(new THREE.CylinderGeometry(0.1, 0.14, 0.9, 8), 0xeee2cc, { p: [0, 2.9, 0] });
    b.add(new THREE.SphereGeometry(0.24, 10, 8), 0xe8b84a, { p: [0, 3.5, 0] });
    // a gate behind the fountain
    for (const x of [-2.1, 2.1]) b.add(bevelBox(0.6, 3.6, 0.6, 0.05), 0xe8d4b0, { p: [x, 0, -3.2] }, 0xb89870);
    b.add(bevelBox(5.0, 0.5, 0.7, 0.05), 0xe8d4b0, { p: [0, 3.6, -3.2] });
    b.add(new THREE.SphereGeometry(1.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x3a8ab8, { p: [0, 4.1, -3.2] });
    b.add(new THREE.ConeGeometry(0.1, 0.7, 6), 0xe8b84a, { p: [0, 5.5, -3.2] });
    return 5.8;
  },
  heroGlow: 0xffe0a0,
  backdrop: { style: 'hills', near: 0xc89a60, back: 0xecd0a8, height: 0.06, freq: 1.0, clouds: 0.25, cloudColor: 0xffffff, disc: { az: 20, el: 6, radius: 3.4, color: 0xfff0c0 } },
  sun: { az: 30, el: 40, color: 0xfff0d8, power: [1.8, 2.8] },
  top: [0x3a78c8, 0x3a90e0],
  horizon: [0xf0d8b0, 0xe8e4d8],
  hemi: { sky: 0xd8e8ff, ground: 0xc8a070, power: [0.8, 1.05] },
  air: { glow: 0xffe0b0, rim: 0xffffff, mid: 0xe0c8a0 },
  fog: [48, 150],
  ribbon: [0xe84a5a, 0xffb040],
  head: 0xfff4d8,
  pickup: 0x5ad0e8,
  cover: {
    cloth: [
      [0xd8423c, 0xf6ecd8],
      [0x2f7ab8, 0xf6ecd8],
      [0xe8a030, 0xf6ecd8],
      [0x3a9a6a, 0xf6ecd8],
    ],
    side: 0xe8dcc4,
    post: 0x8a6444,
    height: 2.5,
    thick: 0.1,
    postR: 0.055,
    stud: 0xfff6d8,
    studRim: 0x7a4a30,
  },
});

