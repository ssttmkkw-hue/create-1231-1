import * as THREE from 'three';
import { AXIS_X } from '../core/types';
import { MeshBuilder, growMaterial, lathe, matrix, rng, tube } from '../render/geo';
import { atmosphere } from '../render/atmosphere';
import { buildPathSlab, type PathStyle } from '../render/path';
import { glowTexture } from '../render/textures';
import { ChunkedInstances, Frame, YAW, groundStrip, scatter, smooth } from './kit';
import { Drift } from './props';
import type { WorldFactory } from './types';

/**
 * World 3 — Aurora Archive / 极光档案馆.
 * A star library floating over an abyss of aurora. The camera looks down past the terraces
 * into the light, so the "sky" of this world is beneath the path. Three compositions:
 *   1. the reading terraces (shelf towers and columns that assemble bar by bar ahead of the ribbon),
 *   2. the weightless break (sparse drifting shards over the brightest part of the aurora),
 *   3. the climb through the star gates to the observatory, whose dome opens on the coda.
 * Scenery assembles on downbeats, two bars ahead of the ribbon; all of it is a function of song time.
 */
export const build: WorldFactory = (ctx) => {
  const { stage, route, profile, chart, uniforms, quality } = ctx;
  const f = new Frame(route, profile, chart);
  const group = new THREE.Group();
  const disposables: { dispose(): void }[] = [];
  const density = quality === 'low' ? 0.6 : quality === 'medium' ? 0.85 : 1;
  const rand = rng(1320);
  const m4 = new THREE.Matrix4();
  const spb = 60 / chart.tempoMap[0].bpm;
  const bar = chart.meter.beatsPerBar;
  const beatAtU = (u: number) => (f.timeAtU(u) - chart.beatZeroSec) / spb;
  /** Scenery at journey distance u appears on the downbeat two bars before the ribbon reaches it. */
  const assembleTime = (u: number) => f.time((Math.floor(beatAtU(u) / bar) - 2) * bar) + 0.02;

  // ------------------------------------------------------------ landmarks
  const uBreak0 = f.u(80);
  const uBreak1 = f.u(112);
  const uEnd = f.u(chart.finishBeat);
  const lastSeg = route.segments[route.segments.length - 1];
  const endDir = lastSeg.axis === AXIS_X ? [1, 0] : [0, 1];
  const OBS_R = 6.4;
  const island = { x: lastSeg.x1 + endDir[0] * (OBS_R - 0.6), z: lastSeg.z1 + endDir[1] * (OBS_R - 0.6) };
  const nearIsland = (x: number, z: number, pad: number) => Math.hypot(x - island.x, z - island.z) < OBS_R + pad;
  const inBreak = (u: number) => u > uBreak0 && u < uBreak1;

  // ------------------------------------------------------------ path: dark glass with a luminous rim
  // Two layers: near-black indigo glass panes, and a lattice of light inlaid between them (with the
  // odd pane carrying a small constellation) that breathes with the kick.
  const [glassTex, latticeTex] = (() => {
    const size = 256;
    const cell = size / 4;
    const mk = () => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = size;
      return cv;
    };
    const a = mk();
    const b = mk();
    const ga = a.getContext('2d')!;
    const gb = b.getContext('2d')!;
    const r = rng(31);
    gb.fillStyle = '#000';
    gb.fillRect(0, 0, size, size);
    const panes = ['#0b1030', '#0d1338', '#090d28', '#10173f', '#0c1234'];
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        const x = i * cell;
        const y = j * cell;
        const grad = ga.createLinearGradient(x, y, x + cell, y + cell);
        const c0 = panes[Math.floor(r() * panes.length)];
        grad.addColorStop(0, c0);
        grad.addColorStop(1, r() < 0.5 ? '#141c4c' : '#0a0e2c');
        ga.fillStyle = grad;
        ga.fillRect(x, y, cell, cell);
        if (r() < 0.3) {
          // a few stars joined by a hair-line
          const pts: [number, number][] = [];
          const n = 2 + Math.floor(r() * 3);
          for (let k = 0; k < n; k++) pts.push([x + 10 + r() * (cell - 20), y + 10 + r() * (cell - 20)]);
          gb.strokeStyle = 'rgba(150,200,255,0.5)';
          gb.lineWidth = 1;
          gb.beginPath();
          pts.forEach(([px, py], k) => (k ? gb.lineTo(px, py) : gb.moveTo(px, py)));
          gb.stroke();
          for (const [px, py] of pts) {
            gb.fillStyle = 'rgba(220,240,255,0.95)';
            gb.beginPath();
            gb.arc(px, py, 1.6 + r() * 1.2, 0, Math.PI * 2);
            gb.fill();
          }
        }
      }
    }
    // lattice: a soft wide glow under a crisp line, wrapping across the texture edges
    for (const [w, alpha] of [[7, 0.16], [2, 0.9]] as [number, number][]) {
      gb.strokeStyle = `rgba(110,190,255,${alpha})`;
      gb.lineWidth = w;
      for (let k = 0; k <= 4; k++) {
        gb.beginPath();
        gb.moveTo(k * cell, 0);
        gb.lineTo(k * cell, size);
        gb.moveTo(0, k * cell);
        gb.lineTo(size, k * cell);
        gb.stroke();
      }
    }
    const ta = new THREE.CanvasTexture(a);
    const tb = new THREE.CanvasTexture(b);
    for (const t of [ta, tb]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    }
    return [ta, tb];
  })();
  disposables.push(glassTex, latticeTex);
  const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.95, 1.9), toneMapped: false });
  const style: PathStyle = {
    top: new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.2, metalness: 0.6, envMapIntensity: 1.1, emissive: 0xffffff, emissiveMap: latticeTex, emissiveIntensity: 0.9 }),
    side: rimMat,
    thickness: 0.55,
    bevel: 0.05,
    sideTop: 0.2,
    uvScale: 0.36,
  };
  const pathMesh = buildPathSlab(route, -Infinity, Infinity, style);
  pathMesh.castShadow = false;
  group.add(pathMesh);

  // ------------------------------------------------------------ the abyss: stars and aurora below
  const starTex = (() => {
    const size = 512;
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#000000'; // added onto the sky, so only the stars themselves show
    g.fillRect(0, 0, size, size);
    const r = rng(77);
    for (let i = 0; i < 520; i++) {
      const x = r() * size;
      const y = r() * size;
      const s = r() < 0.06 ? 1.6 + r() * 1.4 : 0.5 + r() * 0.8;
      const tint = ['255,255,255', '190,220,255', '255,230,200', '200,255,240'][Math.floor(r() * 4)];
      g.fillStyle = `rgba(${tint},${0.35 + r() * 0.65})`;
      g.beginPath();
      g.arc(x, y, s, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  disposables.push(starTex);
  {
    const g = groundStrip(f, profile.uMin - 80, uEnd + 120, 130, 26, () => -95, (_u, _l, out) => out.set(0xffffff));
    const uv = g.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.55, uv.getY(i) * 0.55);
    const stars = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: starTex, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    group.add(stars);
    const g2 = groundStrip(f, profile.uMin - 80, uEnd + 120, 130, 26, () => -60, (_u, _l, out) => out.set(0xffffff));
    const uv2 = g2.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv2.count; i++) uv2.setXY(i, uv2.getX(i) * 0.9 + 0.37, uv2.getY(i) * 0.9 + 0.11);
    const near = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ map: starTex, toneMapped: false, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
    group.add(near);
  }
  const auroraUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0.2 },
    uPulse: { value: 0 },
    uHeadU: { value: 0 },
  };
  const auroraMat = new THREE.ShaderMaterial({
    uniforms: auroraUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 color;
      varying vec2 vUL;
      varying float vFar;
      void main() {
        vUL = color.xy * 400.0 - 200.0; // (journey distance, lateral) packed by the builder
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFar = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUL;
      varying float vFar;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uPulse;
      uniform float uHeadU;
      float band(float lat, float centre, float width) {
        float d = (lat - centre) / width;
        return exp(-d * d);
      }
      void main() {
        float u = vUL.x;
        float lat = vUL.y;
        float t = uTime;
        float c1 = 9.0 * sin(u * 0.045 + t * 0.11) + 4.0 * sin(u * 0.13 - t * 0.07);
        float c2 = -14.0 + 8.0 * sin(u * 0.038 - t * 0.09 + 1.7) + 3.0 * sin(u * 0.17 + t * 0.05);
        float c3 = 17.0 + 7.0 * sin(u * 0.052 + t * 0.06 + 4.0);
        // slow curtains: broad folds along the journey, finer shimmer across it
        float fold = 0.55 + 0.45 * sin(u * 0.21 + sin(lat * 0.23 + t * 0.2) * 1.3 + t * 0.15);
        // fine rays inside the curtains, as in a real aurora seen edge-on
        float rays = 0.72 + 0.28 * sin(u * 1.7 + lat * 0.35 + sin(u * 0.31 - t * 0.4) * 2.0);
        fold *= rays;
        float shimmer = 0.82 + 0.18 * sin(lat * 1.3 + u * 0.4 - t * 0.7);
        vec3 col = vec3(0.0);
        col += vec3(0.10, 0.85, 0.50) * band(lat, c1, 4.6) * fold * shimmer;
        col += vec3(0.10, 0.50, 0.95) * band(lat, c2, 3.8) * fold * 0.8;
        col += vec3(0.55, 0.25, 0.95) * band(lat, c3, 4.2) * shimmer * 0.75;
        col += vec3(0.02, 0.06, 0.10); // the faintest glow everywhere, so the void is never flat black
        // a soft wave of light travelling with the ribbon on every beat
        float near = exp(-pow((u - uHeadU - 6.0) / 26.0, 2.0));
        col *= uIntensity * (1.0 + uPulse * 0.6 * near);
        col *= 1.0 - smoothstep(60.0, 150.0, vFar); // dissolves before its own edge comes into view
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  for (const [y, shift] of [[-22, 0], [-36, 7]] as [number, number][]) {
    // (u, lateral) are stored in the colour attribute so the shader can draw bands along the journey
    const g = groundStrip(f, profile.uMin - 80, uEnd + 120, 70, 7, (u, lat) => y + Math.sin(u * 0.07 + lat * 0.11) * 2.2, (u, lat, out) => out.setRGB((u - profile.uMin + shift * 3 + 200) / 400, (lat + shift + 200) / 400, 0, THREE.LinearSRGBColorSpace));
    // journeys are longer than 400 units: keep absolute values by using a Float32 attribute directly
    const col = g.getAttribute('color') as THREE.BufferAttribute;
    const pos = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < col.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const u = (x + z) * Math.SQRT1_2;
      const lat = (x - z) * Math.SQRT1_2 - profile.centerAt(u);
      col.setXYZ(i, (u + shift * 3 + 200) / 400, (lat + shift + 200) / 400, 0);
    }
    const mesh = new THREE.Mesh(g, auroraMat);
    mesh.renderOrder = -2;
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  // ------------------------------------------------------------ instanced scenery that assembles on downbeats
  const grow = <T extends THREE.Material>(m: T, rise = 4) => growMaterial(m, uniforms, { duration: 0.55, minScale: 0, rise });
  const CH = 24;
  const hexGeo = (() => {
    const b = new MeshBuilder();
    b.add(new THREE.CylinderGeometry(1, 0.82, 0.5, 6), 0x1a2150, { p: [0, -0.25, 0] }, 0x080b22);
    b.add(new THREE.CylinderGeometry(0.9, 0.9, 0.02, 6), 0x232d66, { p: [0, 0.011, 0] });
    b.add(new THREE.CylinderGeometry(0.62, 0.62, 0.02, 6), 0x2c3a80, { p: [0, 0.014, 0] });
    b.add(new THREE.CylinderGeometry(0.5, 0.2, 1.3, 6), 0x0e1334, { p: [0, -1.15, 0] }, 0x05071a);
    return b.build();
  })();
  const terraceMat = grow(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.6, envMapIntensity: 1.0 }));
  const terraces = new ChunkedInstances(hexGeo, terraceMat, CH);
  const rimGeo = new THREE.TorusGeometry(0.94, 0.022, 4, 6);
  rimGeo.rotateX(Math.PI / 2);
  rimGeo.rotateY(Math.PI / 6);
  const glowMat = (r: number, g: number, b: number) => grow(new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), toneMapped: false }));
  const rimsMat = glowMat(1, 1, 1);
  const rims = new ChunkedInstances(rimGeo, rimsMat, CH);

  // shelf towers: dark cases with rows of softly glowing spines
  const shelfTex = (() => {
    const cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 128;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#060818';
    g.fillRect(0, 0, 64, 128);
    const r = rng(9);
    const cols = ['#6fe8ff', '#b79bff', '#ffd98a', '#7dffc8', '#ffffff'];
    for (let row = 0; row < 8; row++) {
      for (let i = 0; i < 9; i++) {
        if (r() < 0.25) continue;
        g.globalAlpha = 0.35 + r() * 0.65;
        g.fillStyle = cols[Math.floor(r() * cols.length)];
        const h = 8 + r() * 4;
        g.fillRect(4 + i * 6.3, row * 16 + (14 - h), 4, h);
      }
    }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  disposables.push(shelfTex);
  const shelfGeo = new THREE.BoxGeometry(1, 1, 0.42);
  shelfGeo.translate(0, 0.5, 0);
  const shelfMat = grow(new THREE.MeshStandardMaterial({ color: 0x1a2050, roughness: 0.5, metalness: 0.3, emissive: 0xffffff, emissiveMap: shelfTex, emissiveIntensity: 0.95 }));
  const shelves = new ChunkedInstances(shelfGeo, shelfMat, CH);

  const columnGeo = (() => {
    const b = new MeshBuilder();
    b.add(lathe([[0.3, 0], [0.3, 0.12], [0.2, 0.2], [0.17, 2.6], [0.26, 2.7], [0.26, 2.82], [0.001, 2.82]], 8), 0x2c3878, undefined, 0x0c1030);
    return b.build();
  })();
  const columns = new ChunkedInstances(columnGeo, terraceMat, CH);
  const capGeo = new THREE.TorusGeometry(0.27, 0.035, 4, 10);
  capGeo.rotateX(Math.PI / 2);
  capGeo.translate(0, 2.74, 0);
  const caps = new ChunkedInstances(capGeo, rimsMat, CH);

  const shardGeo = new THREE.OctahedronGeometry(0.34, 0);
  shardGeo.scale(0.7, 1.5, 0.7);
  const shardMat = growMaterial(
    new THREE.MeshStandardMaterial({ color: 0xcfe8ff, roughness: 0.15, metalness: 0.2, emissive: 0x6aa8ff, emissiveIntensity: 0.7, flatShading: true, envMapIntensity: 2 }),
    uniforms,
    { duration: 0.7, minScale: 0, rise: 2, sway: 0.25 },
  );
  const shards = new ChunkedInstances(shardGeo, shardMat, CH);

  const rimCols = [new THREE.Color(0.5, 1.6, 2.2), new THREE.Color(1.3, 0.8, 2.3), new THREE.Color(0.6, 2.0, 1.4)];
  scatter(f, { u0: profile.uMin - 10, u1: uEnd + 6, lateral: 24, step: 3.1, seed: 132 }, (p) => {
    const r = p.rand;
    if (p.d < 1.9 || nearIsland(p.x, p.z, 2.5)) return;
    const sparse = inBreak(p.u);
    if (r() > density * (sparse ? 0.3 : p.d < 9 ? 0.78 : 0.5)) return;
    const t = assembleTime(p.u) + r() * 0.12;
    const R = Math.min(1.1 + r() * 1.5, p.d - 0.7);
    // near the path everything sits lower, so nothing can stand between the camera and the ribbon
    const y = -0.5 - r() * 1.4 - Math.max(0, 5 - p.d) * 0.35 - (sparse ? 2 + r() * 3 : 0);
    const col = rimCols[Math.floor(r() * rimCols.length)];
    if (sparse) {
      // weightless break: only loose shards drifting in the light
      const n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        const s = 0.7 + r() * 1.3;
        shards.add(p.u, matrix({ p: [p.x + (r() - 0.5) * 3, y + 1 + r() * 2.5, p.z + (r() - 0.5) * 3], r: [r(), r() * 6, r()], s }, m4), 0xffffff, t);
      }
      return;
    }
    const rot = Math.floor(r() * 6) * (Math.PI / 3) + YAW;
    terraces.add(p.u, matrix({ p: [p.x, y, p.z], r: [0, rot, 0], s: [R, 1, R] }, m4), 0xffffff, t);
    rims.add(p.u, matrix({ p: [p.x, y + 0.03, p.z], r: [0, rot, 0], s: [R, 1, R] }, m4), col, t);
    const kind = r();
    const maxH = Math.max(0.8, (p.d - 1.2) * 0.75) - y * 0.3;
    if (kind < 0.5 && R > 1.3) {
      const n = R > 2 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const h = Math.min(1.4 + r() * 3.6, maxH);
        const w = 0.9 + r() * 0.7;
        const a = rot + i * 1.6 + r() * 0.5;
        const off = n > 1 ? R * 0.38 : 0;
        shelves.add(p.u, matrix({ p: [p.x + Math.cos(a) * off, y, p.z + Math.sin(a) * off], r: [0, a + r() * 0.6, 0], s: [w, h, 1] }, m4), 0xffffff, t + 0.08);
      }
    } else if (kind < 0.72) {
      const n = R > 1.6 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rot;
        const off = n > 1 ? R * 0.5 : 0;
        const s = Math.min(1, maxH / 2.9) * (0.75 + r() * 0.35);
        const cm = matrix({ p: [p.x + Math.cos(a) * off, y, p.z + Math.sin(a) * off], s }, m4);
        columns.add(p.u, cm, 0xffffff, t + 0.08);
        caps.add(p.u, cm, col, t + 0.08);
      }
    } else if (kind < 0.9) {
      const s = 0.9 + r() * 1.2;
      shards.add(p.u, matrix({ p: [p.x, y + 0.9 + r() * 0.8, p.z], r: [0, r() * 6, 0], s }, m4), 0xffffff, t + 0.1);
    }
  });
  terraces.build(group, true, true);
  rims.build(group, false, false);
  shelves.build(group, true, false);
  columns.build(group, true, false);
  caps.build(group, false, false);
  shards.build(group, false, false);

  // ------------------------------------------------------------ star gates at every phrase
  interface GateRing {
    mesh: THREE.Mesh;
    t: number;
    u: number;
  }
  const ringMatBase = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 1.3, 2.4), toneMapped: false });
  const gateRings: GateRing[] = [];
  for (const ph of chart.phrases) {
    if (ph.beat < 16 || ph.beat >= 176) continue;
    const u = f.u(ph.beat);
    const R = f.localSpan(u, 3) + 3.6;
    const [x, z] = f.at(u, 0);
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(R, 0.07, 6, 56), ringMatBase.clone());
    mesh.position.set(x, 0.6, z);
    mesh.rotation.y = YAW;
    group.add(mesh);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(R + 0.35, 0.025, 4, 56), mesh.material);
    mesh.add(inner);
    gateRings.push({ mesh, t: f.time(ph.beat), u });
  }

  // ------------------------------------------------------------ hero: the observatory
  const hero = new THREE.Group();
  hero.position.set(island.x, 0, island.z);
  group.add(hero);
  const darkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.6, envMapIntensity: 1.4 });
  const lineMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 1.4, 2.2), toneMapped: false });
  {
    const b = new MeshBuilder();
    b.add(lathe([[0.001, 0], [OBS_R - 0.2, 0], [OBS_R, -0.14], [OBS_R, -0.4], [OBS_R + 0.8, -0.4], [OBS_R + 0.9, -0.55], [OBS_R * 0.7, -1.6], [OBS_R * 0.25, -3.4], [0.001, -5.5]], 48), 0x2a3478, undefined, 0x080b22);
    const m = new THREE.Mesh(b.build(), darkMat);
    m.receiveShadow = true;
    hero.add(m);
    // star chart inlaid in the floor: constellations as dots and lines
    const lines = new MeshBuilder();
    for (const r of [OBS_R - 0.5, OBS_R - 2.0, 2.4]) lines.add(new THREE.TorusGeometry(r, 0.03, 4, 64), 0xffffff, { p: [0, 0.02, 0], r: [Math.PI / 2, 0, 0] });
    const rs = rng(5);
    let prev: [number, number] | null = null;
    for (let i = 0; i < 34; i++) {
      const a = rs() * Math.PI * 2;
      const d = 2.7 + rs() * (OBS_R - 3.4);
      const pt: [number, number] = [Math.cos(a) * d, Math.sin(a) * d];
      lines.add(new THREE.SphereGeometry(0.07 + rs() * 0.06, 6, 4), 0xffffff, { p: [pt[0], 0.03, pt[1]] });
      if (prev && i % 5 !== 0 && Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) < 4.5) {
        const len = Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
        lines.add(new THREE.BoxGeometry(len, 0.012, 0.025), 0xffffff, { p: [(pt[0] + prev[0]) / 2, 0.02, (pt[1] + prev[1]) / 2], r: [0, -Math.atan2(pt[1] - prev[1], pt[0] - prev[0]), 0] });
      }
      prev = pt;
    }
    hero.add(new THREE.Mesh(lines.build(), lineMat));
  }
  // dome leaves: curved ribs with a membrane, hinged at the rim; they fold outwards on the coda
  const leaves: THREE.Group[] = [];
  const LEAVES = 10;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x8fb0ff, roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2 });
  const DOME_R = OBS_R - 0.5;
  const DOME_H = 6.6;
  for (let i = 0; i < LEAVES; i++) {
    const a0 = (i / LEAVES) * Math.PI * 2;
    const a1 = ((i + 1) / LEAVES) * Math.PI * 2;
    const am = (a0 + a1) / 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(am) * DOME_R, 0, Math.sin(am) * DOME_R);
    pivot.rotation.y = -am; // local +X points outwards
    const hinge = new THREE.Group();
    pivot.add(hinge);
    // geometry in hinge space: x = radial offset from the rim (negative = inwards), z = tangential
    const pos: number[] = [];
    const idx: number[] = [];
    const steps = 7;
    const half = (a1 - a0) / 2;
    const rib: [number, number, number][] = [];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const ang = (t * Math.PI) / 2;
      const rad = DOME_R * Math.cos(ang) * 0.999;
      const y = DOME_H * Math.sin(ang) * (1 - 0.06 * t);
      const w = rad * Math.sin(half) * 0.97;
      const xr = rad * Math.cos(half) - DOME_R;
      pos.push(xr, y, -w, xr, y, w);
      rib.push([xr, y, -w]);
      if (k < steps) {
        const o = k * 2;
        idx.push(o, o + 1, o + 3, o, o + 3, o + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const membrane = new THREE.Mesh(g, leafMat);
    membrane.renderOrder = 5;
    hinge.add(membrane);
    hinge.add(new THREE.Mesh(tube(rib, 0.06, 16, 5), lineMat));
    hero.add(pivot);
    leaves.push(hinge);
  }
  // telescope on a fork mount
  const scope = new THREE.Group();
  scope.position.y = 1.9;
  hero.add(scope);
  {
    const b = new MeshBuilder();
    b.add(lathe([[1.5, 0], [1.5, 0.2], [0.9, 0.3], [0.7, 0.9], [0.001, 0.9]], 20), 0x39479c, undefined, 0x101538);
    for (const s of [-1, 1]) b.add(new THREE.BoxGeometry(0.2, 1.7, 0.5), 0x4a5ab8, { p: [s * 0.85, 1.45, 0] }, 0x1a2050);
    const m = new THREE.Mesh(b.build(), darkMat);
    m.castShadow = true;
    hero.add(m);
    const tb = new MeshBuilder();
    tb.add(lathe([[0.42, -1.5], [0.46, -1.4], [0.46, 0.4], [0.56, 0.5], [0.6, 2.6], [0.66, 2.7], [0.66, 2.9], [0.56, 2.9]], 16), 0x6a7ae0, undefined, 0x232a6a);
    tb.add(new THREE.TorusGeometry(0.62, 0.05, 6, 20), 0xffe2a0, { p: [0, 2.2, 0], r: [Math.PI / 2, 0, 0] });
    tb.add(new THREE.TorusGeometry(0.5, 0.05, 6, 20), 0xffe2a0, { p: [0, 0.2, 0], r: [Math.PI / 2, 0, 0] });
    tb.add(new THREE.CylinderGeometry(0.12, 0.12, 2.0, 8), 0xffe2a0, { p: [0, 0.3, 0], r: [0, 0, Math.PI / 2] });
    const barrel = new THREE.Mesh(tb.build(), darkMat);
    barrel.castShadow = true;
    scope.add(barrel);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 1.6, 2.4), toneMapped: false }));
    lens.rotation.x = -Math.PI / 2;
    lens.position.y = 2.88;
    scope.add(lens);
  }
  scope.rotation.y = Math.atan2(endDir[0], endDir[1]) + 0.6;
  // the beam of gathered light and its halo
  const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.6, 1.2, 1.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 0.5, 46, 24, 1, true), beamMat);
  beam.position.y = 26;
  hero.add(beam);
  const white = glowTexture();
  disposables.push(white);
  const heroGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: white, color: 0x9fe8ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  heroGlow.position.y = 4;
  heroGlow.scale.setScalar(22);
  hero.add(heroGlow);
  // a small orrery circling the instrument
  const planets: { mesh: THREE.Mesh; r: number; speed: number; y: number; phase: number }[] = [];
  for (const [r, s, colr, y, speed] of [
    [2.6, 0.26, 0xffd98a, 3.4, 0.7],
    [3.5, 0.34, 0x8ff4ff, 4.3, -0.45],
    [4.4, 0.22, 0xd0a8ff, 2.9, 0.3],
  ] as [number, number, number, number, number][]) {
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 2), new THREE.MeshStandardMaterial({ color: colr, emissive: colr, emissiveIntensity: 0.9, roughness: 0.3 }));
    hero.add(mesh);
    planets.push({ mesh, r, speed, y, phase: rand() * 6 });
  }
  const tObs = f.cueTime('observatory');
  const tFinale = f.cueTime('finale');
  const tDrop = f.cueTime('drop');

  // ------------------------------------------------------------ light: a cool moon and the glow from below
  stage.skyColors.top.set(0x060a22);
  stage.skyColors.horizon.set(0x0c1438);
  stage.skyColors.bottom.set(0x04050f);
  // the light of the aurora itself: high, ahead and to the right, with a cold rim on everything
  stage.setSunAngles(40, 40);
  stage.setBackdrop({ style: 'ridges', near: 0x060a20, back: 0x16244c, cap: 0x5f8fc0, height: 0.06, freq: 2, stars: 1.2 });
  atmosphere.glow.set(0x2fd0a8);
  atmosphere.rim.set(0x66c8ff);
  atmosphere.mid.set(0x101a4a);
  const dust = new Drift({ count: Math.round(240 * density), box: [44, 14, 44], y0: -5, velocity: [0.1, 0.22, 0.06], size: 0.17, color: 0x9fe8ff, opacity: 0.8, sway: 0.4, additive: true, twinkle: 0.85 }, 9);
  disposables.push(dust);
  group.add(dust.points);
  stage.sun.color.set(0xc4d4ff);
  stage.hemi.color.set(0x6f84ff);
  stage.hemi.groundColor.set(0x1c6a70);
  stage.skyUniforms.uSunSize.value = 0.0;
  // bake the environment from a brighter version of the sky so glass and metal have something to reflect
  stage.skyColors.top.set(0x2a3a8a);
  stage.skyColors.horizon.set(0x35d0b0);
  stage.skyColors.bottom.set(0x1a6a8a);
  stage.bakeEnvironment();
  stage.skyColors.top.set(0x060a22);
  stage.skyColors.horizon.set(0x0a1236);
  stage.skyColors.bottom.set(0x0a1236); // the star floor dissolves into the same colour
  const fog = stage.scene.fog as THREE.Fog;
  const rimBase = new THREE.Color(0.55, 0.95, 1.9);
  const rimHot = new THREE.Color(1.6, 1.1, 2.4);
  const ringCol = new THREE.Color();

  return {
    group,
    ribbonColors: [0xff5fd0, 0xffcf5a],
    headColor: 0xffe6fb,
    pickupColor: 0x8ff4ff,
    markerColor: 0xffffff,
    cameraScale: 1,
    // The fastest world keeps its shots closest to the plan view; the break looks straight down
    // into the light, and the drop swings out to its widest.
    camera: [
      { beat: -8, pitch: -2, dist: 1.0, yaw: 0 },
      { beat: 14, pitch: -4, dist: 1.0, yaw: -5 },
      { beat: 30, pitch: -4, dist: 1.03, yaw: 5 },
      { beat: 46, pitch: -3, dist: 1.0, yaw: -6 },
      { beat: 62, pitch: -5, dist: 1.04, yaw: 6 },
      { beat: 78, pitch: -1, dist: 1.1, yaw: 0 },
      { beat: 110, pitch: -3, dist: 1.04, yaw: -4 },
      { beat: 126, pitch: -6, dist: 1.1, yaw: 8 },
      { beat: 142, pitch: -5, dist: 1.08, yaw: -8 },
      { beat: 158, pitch: -6, dist: 1.12, yaw: 6 },
      { beat: 174, pitch: -4, dist: 1.05, yaw: 0 },
    ],
    hero: { x: island.x, z: island.z, radius: OBS_R + 1.5, height: 10 },
    update(fr) {
      const t = fr.songTime;
      const beat = (t - chart.beatZeroSec) / spb;
      const frac = beat - Math.floor(beat);
      const A = f.cue('aurora', t, 0.1);
      const pulseOn = f.cue('pulse', t, 0) > 0.5 ? 1 : 0;
      const kick = pulseOn * Math.pow(1 - frac, 2.5);
      const finale = smooth(0, 2.5, t - tFinale);
      const opening = smooth(0, 5, t - tObs);
      const drop = Math.exp(-Math.max(0, t - tDrop) * 1.2) * (t >= tDrop ? 1 : 0);

      stage.sun.intensity = 1.1 + 0.5 * A;
      stage.hemi.intensity = 0.55 + 0.5 * A + 0.25 * finale;
      fog.near = 46;
      fog.far = 150;
      atmosphere.glowAmount = 0.12 + 0.3 * A + 0.15 * drop;
      atmosphere.rimAmount = 0.6 + 0.4 * A;
      atmosphere.midAmount = 0.5;
      dust.update(fr.headX + 6, fr.headZ + 6, fr.time);
      stage.skyUniforms.uAurora.value = 0.45 + 0.9 * A + 0.5 * drop + 0.3 * finale;
      stage.renderer.toneMappingExposure = 1.05 + 0.1 * A;

      auroraUniforms.uTime.value = fr.time;
      auroraUniforms.uIntensity.value = (0.12 + 0.33 * A) * (1 + drop * 0.6 + finale * 0.4);
      auroraUniforms.uPulse.value = fr.reducedMotion ? 0 : kick;
      auroraUniforms.uHeadU.value = fr.headU;

      // the path's rim breathes with the kick; warm flash on the drop
      rimMat.color.copy(rimBase).multiplyScalar(0.85 + 0.35 * kick).lerp(rimHot, Math.min(1, drop));
      (style.top as THREE.MeshStandardMaterial).emissiveIntensity = 0.6 + 0.35 * A + 0.55 * kick;

      // star gates: assemble two bars ahead, flare as the ribbon passes through
      for (const g of gateRings) {
        const appear = smooth(0, 0.6, t - (g.t - 8 * spb));
        g.mesh.visible = appear > 0.001;
        if (!g.mesh.visible) continue;
        g.mesh.scale.setScalar(0.4 + 0.6 * appear);
        const pass = Math.exp(-Math.abs(t - g.t) * 2.2);
        ringCol.setRGB(0.5, 0.9, 1.9).multiplyScalar(0.55 + 0.35 * kick + pass * 1.6);
        (g.mesh.material as THREE.MeshBasicMaterial).color.copy(ringCol);
      }

      // observatory: leaves fold outwards, the telescope rises, the beam gathers
      leaves.forEach((leaf, i) => {
        const k = smooth(0, 1, opening * 1.4 - (i % 2) * 0.25);
        leaf.rotation.z = -k * 1.02;
      });
      scope.rotation.x = -0.25 - opening * 0.55;
      beamMat.opacity = finale * 0.16 + opening * 0.03;
      heroGlow.material.opacity = opening * 0.25 + finale * 0.4;
      lineMat.color.setRGB(0.7, 1.4, 2.2).multiplyScalar(0.7 + 0.5 * opening + 0.6 * finale);
      for (const p of planets) {
        const a = fr.time * p.speed + p.phase;
        p.mesh.position.set(Math.cos(a) * p.r, p.y + Math.sin(a * 1.7) * 0.2, Math.sin(a) * p.r);
      }
    },
    dispose() {
      for (const d of disposables) d.dispose();
    },
  };
};
