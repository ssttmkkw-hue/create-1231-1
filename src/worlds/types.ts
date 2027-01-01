import type * as THREE from 'three';
import type { Chart } from '../core/types';
import type { Route } from '../core/route';
import type { RouteProfile } from '../core/profile';
import type { SharedUniforms } from '../render/geo';
import type { QualityLevel, Stage } from '../render/stage';
import type { CameraKey } from '../render/camera';

export interface WorldBuildContext {
  stage: Stage;
  chart: Chart;
  route: Route;
  profile: RouteProfile;
  quality: QualityLevel;
  uniforms: SharedUniforms;
  /** Ground the scenery must keep off (the test field puts its own things there). */
  clear?: { minX: number; maxX: number; minZ: number; maxZ: number }[];
}

export interface WorldFrame {
  /** Song time (s). Scenery is a pure function of it, so retries and checkpoints just work. */
  songTime: number;
  beat: number;
  /** Wall-clock seconds for ambient motion (never used for gameplay). */
  time: number;
  dt: number;
  headX: number;
  headZ: number;
  headU: number;
  cameraPos: THREE.Vector3;
  reducedMotion: boolean;
  cleared: boolean;
}

export interface World {
  group: THREE.Group;
  ribbonColors: [number, number];
  headColor: number;
  pickupColor: number;
  markerColor: number;
  cameraScale: number;
  /** Camera shots by chart beat (framing follows the music's sections). */
  camera?: CameraKey[];
  /** Hero vista the outro camera settles on (world position, footprint radius, height). */
  hero?: { x: number; z: number; radius: number; height: number };
  /** Counts of built scenery, for the debug snapshot and the tests. */
  debug?: Record<string, number>;
  /** The road's own meshes and materials, for experiments that change how it is drawn. */
  road?: { materials: THREE.Material[]; meshes: THREE.Mesh[] };
  /** Height of the ground under the road. */
  groundY?: number;
  update(frame: WorldFrame): void;
  dispose(): void;
}

export type WorldFactory = (ctx: WorldBuildContext) => World;
