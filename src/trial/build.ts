/**
 * The map test field: the planned boxes as meshes. Everything is built from the plan's own
 * numbers, so the picture matches what `measure.ts` counts.
 */
import * as THREE from 'three';
import { atmosphere, keepWhole } from '../render/atmosphere';
import { MeshBuilder } from '../render/geo';
import type { OcclPlan } from './plan';

export interface TrialFrame {
  headX: number;
  headZ: number;
  headU: number;
  cameraPos: THREE.Vector3;
  cleared: boolean;
}

export interface TrialScene {
  group: THREE.Group;
  update(fr: TrialFrame): void;
  dispose(): void;
  debug: Record<string, number>;
}

const COLORS = {
  wall: 0xd8c9ad,
  wallLow: 0xb9a98c,
  roof: 0xa8604c,
  cutaway: 0x6f93ad,
  glass: 0xa9e2ee,
  pillar: 0x8a8174,
  pillarTop: 0xb5ab9b,
  post: 0x5b5148,
  stud: 0xfff2b8,
  lamp: 0xff9d2e,
};

export function buildTrial(plan: OcclPlan, opts: { fog: THREE.Fog | null; road: { materials: THREE.Material[]; meshes: THREE.Mesh[] } | null; groundY: number }): TrialScene {
  const group = new THREE.Group();
  group.name = 'trial';
  const disposables: { dispose(): void }[] = [];
  const add = (builder: MeshBuilder, mat: THREE.Material, count: number, shadow = true) => {
    disposables.push(mat);
    if (!count) return;
    const mesh = new THREE.Mesh(builder.build(), mat);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    disposables.push(mesh.geometry);
    group.add(mesh);
  };
  const box = (b: { minX: number; maxX: number; minZ: number; maxZ: number; y0: number; y1: number }) => new THREE.BoxGeometry(b.maxX - b.minX, b.y1 - b.y0, b.maxZ - b.minZ);
  const centre = (b: { minX: number; maxX: number; minZ: number; maxZ: number; y0: number; y1: number }): [number, number, number] => [(b.minX + b.maxX) / 2, (b.y0 + b.y1) / 2, (b.minZ + b.maxZ) / 2];

  // solid things are never cut away around the head: hiding it is what they are for
  const solid = new MeshBuilder();
  const cut = new MeshBuilder();
  const glass = new MeshBuilder();
  const n = { solid: 0, cut: 0, glass: 0 };
  for (const b of plan.boxes) {
    if (b.kind === 'cutaway') {
      cut.add(box(b), COLORS.cutaway, { p: centre(b) });
      n.cut++;
    } else if (b.kind === 'glass') {
      glass.add(box(b), COLORS.glass, { p: centre(b) });
      n.glass++;
    } else {
      const top = b.role === 'roof' ? COLORS.roof : b.role === 'pillar' ? COLORS.pillarTop : COLORS.wall;
      const bottom = b.role === 'roof' ? COLORS.roof : b.role === 'pillar' ? COLORS.pillar : COLORS.wallLow;
      solid.add(box(b), top, { p: centre(b) }, bottom);
      n.solid++;
    }
  }
  add(solid, keepWhole(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })), n.solid);
  add(cut, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), n.cut);
  add(glass, keepWhole(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, transparent: true, opacity: 0.45, depthWrite: false })), n.glass, false);

  const posts = new MeshBuilder();
  for (const p of plan.posts) {
    const h = p.h - opts.groundY;
    posts.add(new THREE.CylinderGeometry(0.09, 0.11, h, 6), COLORS.post, { p: [p.x, opts.groundY + h / 2, p.z] });
  }
  // posts under a roof that dissolves must dissolve with it
  add(posts, plan.id === 'cutaway' ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }) : keepWhole(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })), plan.posts.length);

  const studs = new MeshBuilder();
  for (const s of plan.studs) studs.add(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 4), COLORS.stud, { p: [s.x, s.y + 0.04, s.z] });
  add(studs, keepWhole(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), plan.studs.length, false);

  // lights on the road: drawn without the air, so they show at any distance
  const lamps = new MeshBuilder();
  for (const l of plan.lamps) lamps.add(new THREE.OctahedronGeometry(0.34), COLORS.lamp, { p: [l.x, 0.24, l.z], s: [1, 0.55, 1] });
  add(lamps, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }), plan.lamps.length, false);

  // the road that is not there yet: its materials drop every fragment beyond a moving front
  if (plan.reveal !== null && opts.road) {
    for (const m of opts.road.materials) {
      m.defines = { ...(m.defines ?? {}), ATMOS_REVEAL: '' };
      m.needsUpdate = true;
    }
    // a shadow would give the hidden road away
    for (const mesh of opts.road.meshes) mesh.castShadow = false;
  }
  const baseFog = opts.fog ? { near: opts.fog.near, far: opts.fog.far } : null;

  return {
    group,
    debug: { boxes: plan.boxes.length, studs: plan.studs.length, lamps: plan.lamps.length, devices: plan.count, covered: plan.covered },
    update(fr) {
      if (plan.sight !== null && opts.fog && baseFog) {
        if (fr.cleared) {
          opts.fog.near = baseFog.near;
          opts.fog.far = baseFog.far;
        } else {
          const d = Math.hypot(fr.cameraPos.x - fr.headX, fr.cameraPos.y - 0.35, fr.cameraPos.z - fr.headZ);
          opts.fog.near = d + plan.sight * 0.45;
          opts.fog.far = d + plan.sight;
        }
      }
      atmosphere.revealU = plan.reveal === null || fr.cleared ? 1e6 : fr.headU + plan.reveal;
    },
    dispose() {
      for (const d of disposables) d.dispose();
      atmosphere.revealU = 1e6;
      if (opts.fog && baseFog) {
        opts.fog.near = baseFog.near;
        opts.fog.far = baseFog.far;
      }
    },
  };
}
