/**
 * What a player can see, counted by casting rays: the camera rig is run over the whole level and,
 * thirty times a second, a ray goes from the camera to the head and to the corners ahead.
 * It is geometry, not a person: it says what is hidden, not whether that is fun.
 */
import * as THREE from 'three';
import { toUV, type RouteProfile } from '../core/profile';
import type { Route } from '../core/route';
import { CameraRig } from '../render/camera';
import type { CamPlan } from './cameras';
import type { Box, OcclPlan } from './plan';

export interface Visibility {
  /** Corners inside the measured part of the level. */
  turns: number;
  /** Share of the time the head cannot be seen. */
  headHidden: number;
  /** Share of the time the head is seen through glass. */
  headDimmed: number;
  /** Share of the time the next corner cannot be seen (hidden, in the dark, not there yet, or off the screen). */
  nextHidden: number;
  /** Corners that could not be seen at any moment of the last beat before they were due. */
  blindTurns: number;
  /** Corners at which the head itself is out of sight when the tap is due. */
  headHiddenAtTurn: number;
  /** Which corners those are (their index on the route). */
  hiddenTurns: number[];
  /** Longest unbroken time without sight of the next corner, in beats. */
  longestBlindBeats: number;
  /** Corners in sight ahead of the head, on average. */
  cornersAhead: number;
  /** Where the head is on the screen: fractions of the width and height (0 = left / top). */
  headX: [number, number];
  headY: [number, number];
  /** Camera rotation around the road: largest angle, fastest eased change (degrees per second), and cuts. */
  maxYawDeg: number;
  maxYawRate: number;
  cuts: number;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Parameter interval of the segment p + s*(q - p), s in 0..1, inside a box; null if it misses. */
function clip(b: Box, p: THREE.Vector3, q: THREE.Vector3): [number, number] | null {
  let s0 = 0;
  let s1 = 1;
  const axes: [number, number, number, number][] = [
    [p.x, q.x - p.x, b.minX, b.maxX],
    [p.y, q.y - p.y, b.y0, b.y1],
    [p.z, q.z - p.z, b.minZ, b.maxZ],
  ];
  for (const [o, d, lo, hi] of axes) {
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return null;
      continue;
    }
    let a = (lo - o) / d;
    let c = (hi - o) / d;
    if (a > c) [a, c] = [c, a];
    s0 = Math.max(s0, a);
    s1 = Math.min(s1, c);
    if (s0 > s1) return null;
  }
  return [s0, s1];
}

/** Dissolve of the shared cutaway shader at a point, for a head at (headU, headV): 1 = gone. */
export function cutawayAt(x: number, y: number, z: number, headU: number, headV: number): number {
  const [u, v] = toUV(x, z);
  return smooth(1.4, 2.6, y) * (1 - smooth(1, 6, u - headU)) * (1 - smooth(6.5, 9, Math.abs(v - headV)));
}

export type Seen = 'clear' | 'dimmed' | 'hidden';

export function measure(route: Route, profile: RouteProfile, occl: OcclPlan, cam: CamPlan, width = 390, height = 844, fps = 30): Visibility {
  const rig = new CameraRig(profile);
  rig.setShots(cam.keys, (b) => route.tempo.beatToSec(b));
  rig.style = cam.style;
  rig.setAspect(width, height);
  const dt = 1 / fps;
  const head = new THREE.Vector3();
  const target = new THREE.Vector3();
  const ndc = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const tA = route.tempo.beatToSec(route.chart.startBeat + 6);
  const tB = route.tempo.beatToSec(route.chart.finishBeat - 6);
  const corners = route.corners;
  const inPlay = corners.filter((c) => c.t > tA && c.t < tB);
  const seenInLastBeat = new Map<number, boolean>(inPlay.map((c) => [c.index, false]));
  let headU = 0;
  let headV = 0;
  let camToHead = 0;

  /** Is a point on the ground in sight right now? */
  const look = (p: THREE.Vector3, isHead: boolean): Seen => {
    const cp = rig.camera.position;
    if (!isHead) {
      ndc.copy(p).project(rig.camera);
      if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return 'hidden';
      const [u] = toUV(p.x, p.z);
      if (occl.reveal !== null && u - headU > occl.reveal + 1.25) return 'hidden';
      if (occl.sight !== null && smooth(camToHead + occl.sight * 0.45, camToHead + occl.sight, p.distanceTo(cp)) > 0.75) return 'hidden';
    }
    let dimmed = false;
    for (const b of occl.boxes) {
      const hit = clip(b, p, cp);
      if (!hit) continue;
      if (b.kind === 'glass') dimmed = true;
      else if (b.kind === 'solid') return 'hidden';
      else {
        mid.copy(p).lerp(cp, (hit[0] + hit[1]) / 2);
        if (cutawayAt(mid.x, mid.y, mid.z, headU, headV) < 0.5) return 'hidden';
      }
    }
    return dimmed ? 'dimmed' : 'clear';
  };

  let samples = 0;
  let headHidden = 0;
  let headDimmed = 0;
  let nextHidden = 0;
  let aheadSum = 0;
  let blindRun = 0;
  let longestBlind = 0;
  const hiddenTurns: number[] = [];
  let prevYaw = 0;
  let maxYaw = 0;
  let maxRate = 0;
  let cuts = 0;
  const hx: [number, number] = [1, 0];
  const hy: [number, number] = [1, 0];
  let next = 0;
  let prevT = route.startTime;
  for (let t = route.startTime; t < route.finishTime; t += dt) {
    rig.update(dt, profile.uAtTime(t), 'play', false, t);
    rig.camera.updateMatrixWorld();
    const yaw = rig.last.yawDeg;
    const p = route.pointAtTime(t);
    head.set(p.x, 0.35, p.z);
    [headU, headV] = toUV(p.x, p.z);
    camToHead = head.distanceTo(rig.camera.position);
    while (next < corners.length && corners[next].t <= t) {
      const c = corners[next++];
      // the tap for this corner was due between the last frame and this one
      if (c.t > tA && c.t < tB && c.t > prevT && look(head, true) === 'hidden') hiddenTurns.push(c.index);
    }
    prevT = t;
    if (t > tA && t < tB) {
      samples++;
      const step = Math.abs(yaw - prevYaw);
      if (step > 4) cuts++;
      else maxRate = Math.max(maxRate, step / dt);
      maxYaw = Math.max(maxYaw, Math.abs(yaw));
      ndc.copy(head).project(rig.camera);
      const sx = ndc.x * 0.5 + 0.5;
      const sy = 0.5 - ndc.y * 0.5;
      hx[0] = Math.min(hx[0], sx);
      hx[1] = Math.max(hx[1], sx);
      hy[0] = Math.min(hy[0], sy);
      hy[1] = Math.max(hy[1], sy);
      const h = look(head, true);
      if (h === 'hidden') headHidden++;
      else if (h === 'dimmed') headDimmed++;
      let visible = 0;
      const spb = route.tempo.beatToSec(route.tempo.secToBeat(t) + 1) - t;
      for (let i = next; i < Math.min(corners.length, next + 12); i++) {
        const c = corners[i];
        target.set(c.x, 0.05, c.z);
        const ok = look(target, false) !== 'hidden';
        if (ok) visible++;
        if (i === next) {
          if (ok) blindRun = 0;
          else {
            nextHidden++;
            blindRun += dt / spb;
            longestBlind = Math.max(longestBlind, blindRun);
          }
        }
        if (ok && c.t - t <= spb && seenInLastBeat.has(c.index)) seenInLastBeat.set(c.index, true);
      }
      aheadSum += visible;
    }
    prevYaw = yaw;
  }
  const n = Math.max(1, samples);
  return {
    turns: inPlay.length,
    headHidden: headHidden / n,
    headDimmed: headDimmed / n,
    nextHidden: nextHidden / n,
    blindTurns: [...seenInLastBeat.values()].filter((v) => !v).length,
    headHiddenAtTurn: hiddenTurns.length,
    hiddenTurns,
    longestBlindBeats: longestBlind,
    cornersAhead: aheadSum / n,
    headX: hx,
    headY: hy,
    maxYawDeg: maxYaw,
    maxYawRate: maxRate,
    cuts,
  };
}
