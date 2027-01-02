import * as THREE from 'three';
import { bendAt, bendEvents, bendPoint } from './bend';
import { fromUV, type RouteProfile } from '../core/profile';

const S = Math.SQRT1_2;
const DIR_U = new THREE.Vector3(S, 0, S);
const DIR_V = new THREE.Vector3(S, 0, -S);

export type CameraMode = 'play' | 'fail' | 'outro' | 'preview';

/**
 * One shot of a level's camera choreography. It holds from `beat` until the next key; the rig
 * eases between shots slowly, so framing changes with the music's sections, never with taps.
 */
export interface CameraKey {
  beat: number;
  /** Degrees added to the base pitch (negative = flatter, shows more of the horizon). */
  pitch?: number;
  /** Distance multiplier. */
  dist?: number;
  /** Degrees of rotation around the focus. */
  yaw?: number;
  /** Extra look-ahead in world units. */
  ahead?: number;
}

/**
 * How the rig moves, on top of its shots. Everything here is off by default: the shipped levels
 * use none of it. The map and camera test field switches these on one at a time.
 */
export interface CameraStyle {
  /** Shots change at once (a cut) instead of easing over a couple of bars. */
  cut?: boolean;
  /** Easing rate of shot changes in 1/s (0.85 when unset). */
  ease?: number;
  /** A slow swing around the focus: amplitude in degrees, period in seconds. */
  orbit?: { deg: number; periodSec: number };
  /** The focus runs ahead of and behind the head by this many world units, period in seconds. */
  drift?: { units: number; periodSec: number };
  /** Keep the head at the same place on the screen while the camera is rotated (the focus moves with the view). */
  anchor?: boolean;
  /** In a bent world (see bend.ts): turn with the heading of the route by this fraction of its angle. */
  follow?: number;
  /** The camera leans in on every beat by this fraction of its distance. */
  pulse?: { amount: number; beatAt: (song: number) => number };
}

interface Shot {
  t: number;
  pitch: number;
  dist: number;
  yaw: number;
  ahead: number;
}

/** Base framing. Low enough that the road stands up as a solid and the horizon is in the picture. */
export const FRAMING = {
  portrait: { fov: 55, pitch: 27.5, dist: 28, ahead: 5.6 },
  wide: { fov: 43, pitch: 21.5, dist: 25.5, ahead: 4.6 },
} as const;

/**
 * Elevated three-quarter follow camera. It is driven by the song position and the
 * pre-computed smooth spine of the route, not by the player's taps, so it never
 * jerks, rotates or zooms suddenly while the player is busy.
 */
export class CameraRig {
  readonly camera = new THREE.PerspectiveCamera(46, 1, 0.5, 400);
  readonly focus = new THREE.Vector3();
  /** The focus in the flat level, before the world is bent: what the shadow camera is aimed at. */
  readonly flat = new THREE.Vector3();
  private bendY = 0;
  private bendSnap = true;
  private aspect = 1;
  private pitch = 0.9;
  private dist = 30;
  private ahead = 7;
  private zoom = 1;
  private vc = 0;
  private vcVel = 0;
  private outroT = 0;
  private yaw = 0;
  private initialised = false;
  /** Extra framing multiplier per world (bigger = further away). */
  worldScale = 1;
  /** The level's hero vista: the outro camera settles on it. */
  hero: { x: number; z: number; radius: number; height: number } | null = null;
  private heroFocus = new THREE.Vector3();
  private shots: Shot[] = [];
  private shot: Shot = { t: 0, pitch: 0, dist: 1, yaw: 0, ahead: 0 };
  /** Constant offsets for framing experiments (dev only). */
  bias: { pitch: number; dist: number; yaw: number } = { pitch: 0, dist: 1, yaw: 0 };
  style: CameraStyle = {};
  /** What the last frame used, for tests and measurements. */
  readonly last = { yawDeg: 0, pitchDeg: 0, dist: 0 };

  /** Install a level's shots (key times already converted to song seconds). */
  setShots(keys: CameraKey[], beatToSec: (beat: number) => number): void {
    this.shots = keys
      .map((k) => ({ t: beatToSec(k.beat), pitch: THREE.MathUtils.degToRad(k.pitch ?? 0), dist: k.dist ?? 1, yaw: THREE.MathUtils.degToRad(k.yaw ?? 0), ahead: k.ahead ?? 0 }))
      .sort((a, b) => a.t - b.t);
    this.initialised = false;
  }

  private shotAt(song: number): Shot {
    let s: Shot | null = null;
    for (const k of this.shots) {
      if (k.t <= song + 1e-6) s = k;
      else break;
    }
    return s ?? this.shots[0] ?? { t: 0, pitch: 0, dist: 1, yaw: 0, ahead: 0 };
  }

  constructor(private profile: RouteProfile) {}

  setProfile(p: RouteProfile): void {
    this.profile = p;
    this.initialised = false;
  }

  setAspect(w: number, h: number): void {
    this.aspect = w / Math.max(1, h);
    const portrait = this.aspect < 1;
    // Portrait: a little steeper, so 3-4 upcoming corners fit the tall frame. Wide: flatter.
    const f = portrait ? FRAMING.portrait : FRAMING.wide;
    this.camera.fov = f.fov;
    this.pitch = THREE.MathUtils.degToRad(f.pitch);
    this.dist = f.dist;
    this.ahead = f.ahead;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
  }

  snap(): void {
    if (this.camera.view) this.camera.clearViewOffset();
    this.initialised = false;
    this.bendSnap = true;
    this.outroT = 0;
    this.yaw = 0;
  }

  /** Half-width of the view (world units, sideways) at the head's depth. */
  private fitHalfWidth(): number {
    const vHalf = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * this.aspect);
    // a real close-up sees less: the automatic pull-back has to know, or the head leaves the frame
    const close = this.shot.dist < 0.95 ? this.shot.dist : 1;
    return this.dist * this.worldScale * close * Math.tan(hHalf) * 0.86;
  }

  update(dt: number, u: number, mode: CameraMode, reducedMotion: boolean, song = 0): void {
    const p = this.profile;
    const want = this.shotAt(song);
    const targetV = p.centerAt(u);
    const bent = bendEvents().length > 0;
    // a wider zigzag needs a wider view
    const span = p.spanAt(u) * (bent ? Math.max(1, bendAt(u).s) : 1) + 1.6;
    const targetZoom = THREE.MathUtils.clamp(span / this.fitHalfWidth(), 1, 1.55 / (this.shot.dist < 0.95 ? this.shot.dist : 1));
    if (!this.initialised) {
      this.vc = targetV;
      this.vcVel = 0;
      this.zoom = targetZoom;
      this.shot = { ...want };
      this.initialised = true;
    } else {
      // Critically damped spring on the sideways position, integrated in closed form so it is
      // unconditionally stable (an explicit step diverges once frames get slower than ~10 fps).
      const k = 9;
      const x0 = this.vc - targetV;
      const c = this.vcVel + k * x0;
      const e = Math.exp(-k * dt);
      this.vc = targetV + (x0 + c * dt) * e;
      this.vcVel = (this.vcVel - k * c * dt) * e;
      this.zoom += (targetZoom - this.zoom) * (1 - Math.exp(-dt * 1.2));
      // Shots change over a couple of bars: slow enough to read as a crane move, not a cut.
      const a = this.style.cut ? 1 : 1 - Math.exp(-dt * (this.style.ease ?? 0.85));
      this.shot.pitch += (want.pitch - this.shot.pitch) * a;
      this.shot.dist += (want.dist - this.shot.dist) * a;
      this.shot.yaw += (want.yaw - this.shot.yaw) * a;
      this.shot.ahead += (want.ahead - this.shot.ahead) * a;
    }
    // Reduced motion keeps the framing changes (they are slow) but drops the rotation.
    let yaw = reducedMotion ? 0 : this.shot.yaw + THREE.MathUtils.degToRad(this.bias.yaw);
    // Wide screens already look along the route, so shots tilt less there.
    const tilt = (this.shot.pitch + THREE.MathUtils.degToRad(this.bias.pitch)) * (this.aspect < 1 ? 1 : 0.55);
    let pitch = this.pitch + tilt;
    let dist = this.dist * this.worldScale * this.zoom * this.shot.dist * this.bias.dist;
    // A flatter view reaches further by itself: pull the focus back so the head stays clear of the thumb zone.
    let ahead = this.ahead + this.shot.ahead + THREE.MathUtils.radToDeg(tilt) * 0.15;
    const st = this.style;
    if (!reducedMotion && mode === 'play') {
      if (st.orbit) yaw += THREE.MathUtils.degToRad(st.orbit.deg) * Math.sin((song * Math.PI * 2) / st.orbit.periodSec);
      if (st.drift) ahead += st.drift.units * Math.sin((song * Math.PI * 2) / st.drift.periodSec);
      if (st.pulse) {
        const b = st.pulse.beatAt(song);
        dist *= 1 - st.pulse.amount * Math.exp(-5 * (b - Math.floor(b)));
      }
    }
    if (bent && st.follow && !reducedMotion && mode !== 'preview') yaw += Math.atan(bendAt(u + ahead).k) * st.follow;
    const playYaw = yaw;
    if (mode === 'outro') {
      // Non-interactive: a slow reveal of the hero vista.
      this.outroT = Math.min(1, this.outroT + dt / 6);
      const e = this.outroT * this.outroT * (3 - 2 * this.outroT);
      yaw = reducedMotion ? 0 : playYaw + (0.5 - playYaw) * e;
      if (!this.hero) {
        pitch -= e * 0.28;
        dist *= 1 + e * 0.35;
        ahead += e * 6;
      }
    } else if (mode === 'preview') {
      pitch += 0.08;
      dist *= 1.15;
    }
    if (st.cut && mode === 'play') this.yaw = yaw;
    else this.yaw += (yaw - this.yaw) * (1 - Math.exp(-dt * 2));
    this.last.yawDeg = THREE.MathUtils.radToDeg(this.yaw);
    this.last.pitchDeg = THREE.MathUtils.radToDeg(pitch);
    this.last.dist = dist;
    const ay = st.anchor && mode === 'play' ? this.yaw : 0;
    const [fx, fz] = fromUV(u + ahead * Math.cos(ay), this.vc + ahead * Math.sin(ay));
    this.focus.set(fx, 0, fz);
    this.flat.copy(this.focus);
    if (bent) {
      // the picture is the flat level drawn through the bend: look where the focus is drawn.
      // Height follows with a lag, so a drop is felt instead of cancelled out.
      const b = bendPoint(fx, fz);
      this.bendY = this.bendSnap ? b.dy : this.bendY + (b.dy - this.bendY) * (1 - Math.exp(-dt * 3.2));
      this.focus.set(fx + b.dx, this.bendY, fz + b.dz);
    } else this.bendY = 0;
    this.bendSnap = false;
    let shift = 0;
    if (mode === 'outro' && this.hero) {
      // Settle on the hero vista, framed in the upper part of the screen above the result sheet.
      const e = this.outroT * this.outroT * (3 - 2 * this.outroT);
      const h = this.hero;
      const vHalf = THREE.MathUtils.degToRad(this.camera.fov / 2);
      const hHalf = Math.atan(Math.tan(vHalf) * this.aspect);
      const fit = Math.max((h.radius * 1.25) / Math.tan(hHalf), (h.height * 0.8) / Math.tan(vHalf));
      const hb = bendPoint(h.x, h.z);
      this.heroFocus.set(h.x + hb.dx, h.height * 0.46 + hb.dy, h.z + hb.dz);
      this.focus.lerp(this.heroFocus, e);
      dist = dist + (Math.min(fit, 60) - dist) * e;
      pitch = pitch + (THREE.MathUtils.degToRad(17) - pitch) * e;
      shift = (this.aspect < 1 ? 0.17 : 0.06) * e;
    }
    if (shift > 0.001) this.camera.setViewOffset(1000 * this.aspect, 1000, 0, shift * 1000, 1000 * this.aspect, 1000);
    else if (this.camera.view) this.camera.clearViewOffset();
    const back = Math.cos(pitch) * dist;
    const up = Math.sin(pitch) * dist;
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    this.camera.position
      .copy(this.focus)
      .addScaledVector(DIR_U, -back * cy)
      .addScaledVector(DIR_V, -back * sy);
    this.camera.position.y = this.focus.y + up;
    this.camera.lookAt(this.focus);
  }
}
