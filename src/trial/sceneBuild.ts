/**
 * The map test field's third axis as meshes: the road cut into tiles, and the switches that bend
 * the picture. See scene.ts for what each experiment is.
 */
import * as THREE from 'three';
import type { Route } from '../core/route';
import { atmosphere, keepWhole } from '../render/atmosphere';
import { resetBend, setBend } from '../render/bend';
import { sliceTiles, type ScenePlan } from './scene';

export interface SceneView {
  group: THREE.Group;
  /** The trail must not be drawn across a gap either. */
  tagTrail(mats: THREE.Material[]): void;
  update(headU: number, cleared: boolean): void;
  dispose(): void;
  debug: Record<string, number>;
}

const THICK = 0.5;

export function buildSceneView(plan: ScenePlan, route: Route, opts: { road: { materials: THREE.Material[]; meshes: THREE.Mesh[] } | null }): SceneView {
  const group = new THREE.Group();
  group.name = 'trial-scene';
  const disposables: { dispose(): void }[] = [];
  const hidden: THREE.Mesh[] = [];
  let tiles = 0;

  if (plan.tileRoad) {
    const list = sliceTiles(route);
    tiles = list.length;
    const top = new THREE.Color(0xd9cdb8);
    const side = new THREE.Color(0x7d6f5e);
    const src = opts.road?.materials ?? [];
    const c0 = (src[0] as THREE.MeshStandardMaterial | undefined)?.color;
    const c1 = (src[1] as THREE.MeshStandardMaterial | undefined)?.color;
    if (c0) top.copy(c0);
    if (c1) side.copy(c1);
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const til: number[] = [];
    const idx: number[] = [];
    const c = new THREE.Color();
    const quad = (p: number[][], n: [number, number, number], shade: number[], base: THREE.Color, t: (typeof list)[number]) => {
      const b = pos.length / 3;
      p.forEach((v, i) => {
        pos.push(v[0], v[1], v[2]);
        nor.push(n[0], n[1], n[2]);
        c.copy(base).multiplyScalar(shade[i]);
        col.push(c.r, c.g, c.b);
        til.push(t.cx, t.cz, t.seed, t.side);
      });
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    };
    // a hair of space between tiles, so that the road reads as pieces even when it lies still
    const G = 0.03;
    list.forEach((t, i) => {
      const x0 = t.minX + G;
      const x1 = t.maxX - G;
      const z0 = t.minZ + G;
      const z1 = t.maxZ - G;
      const k = i % 2 ? 1 : 0.93;
      quad([[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], [0, 1, 0], [k, k, k, k], top, t);
      const lo = 0.45;
      quad([[x0, 0, z0], [x1, 0, z0], [x1, -THICK, z0], [x0, -THICK, z0]], [0, 0, -1], [1, 1, lo, lo], side, t);
      quad([[x1, 0, z1], [x0, 0, z1], [x0, -THICK, z1], [x1, -THICK, z1]], [0, 0, 1], [1, 1, lo, lo], side, t);
      quad([[x0, 0, z1], [x0, 0, z0], [x0, -THICK, z0], [x0, -THICK, z1]], [-1, 0, 0], [1, 1, lo, lo], side, t);
      quad([[x1, 0, z0], [x1, 0, z1], [x1, -THICK, z1], [x1, -THICK, z0]], [1, 0, 0], [1, 1, lo, lo], side, t);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aTile', new THREE.Float32BufferAttribute(til, 4));
    geo.setIndex(idx);
    const mat = keepWhole(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    const defs: Record<string, string> = { ...(mat.defines ?? {}) };
    if (plan.tiles) defs.ATMOS_TILES = '';
    if (plan.jumps) defs.ATMOS_GAPS = '';
    mat.defines = defs;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'trial-tiles';
    mesh.receiveShadow = true;
    // a tile on its way would throw the shadow of one already in place
    mesh.castShadow = false;
    mesh.frustumCulled = false;
    group.add(mesh);
    disposables.push(geo, mat);
    // the level's own road makes way for it
    for (const m of opts.road?.meshes ?? []) {
      if (m.visible) hidden.push(m);
      m.visible = false;
    }
  }
  setBend(plan.bends, plan.tiles);

  return {
    group,
    debug: { sceneTiles: tiles, sceneBends: plan.bends.length, sceneJumps: plan.jumps, sceneFollow: plan.follow },
    tagTrail(mats) {
      if (!plan.jumps) return;
      for (const m of mats) {
        m.defines = { ...(m.defines ?? {}), ATMOS_GAPS: '' };
        m.needsUpdate = true;
      }
    },
    update(headU, cleared) {
      if (plan.tiles) atmosphere.revealU = cleared ? 1e6 : headU + plan.lead;
    },
    dispose() {
      for (const d of disposables) d.dispose();
      for (const m of hidden) m.visible = true;
      resetBend();
      if (plan.tiles) atmosphere.revealU = 1e6;
    },
  };
}
