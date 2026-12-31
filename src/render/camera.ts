import * as THREE from 'three';
import { fromUV, type RouteProfile } from '../core/profile';

const S = Math.SQRT1_2;
const DIR_U = new THREE.Vector3(S, 0, S);
const DIR_V = new THREE.Vector3(S, 0, -S);

export type CameraMode = 'play' | 'fail' | 'outro' | 'preview';

/**
 * Elevated three-quarter follow camera. It is driven by the song position and the
 * pre-computed smooth spine of the route, not by the player's taps, so it never
 * jerks, rotates or zooms suddenly while the player is busy.
 */
export class CameraRig {
  readonly camera = new THREE.PerspectiveCamera(46, 1, 0.5, 400);
  readonly focus = new THREE.Vector3();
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

  constructor(private profile: RouteProfile) {}

  setProfile(p: RouteProfile): void {
    this.profile = p;
    this.initialised = false;
  }

  setAspect(w: number, h: number): void {
    this.aspect = w / Math.max(1, h);
    const portrait = this.aspect < 1;
    // Portrait: steeper and further, so 2-4 upcoming corners fit the tall frame.
    // Landscape: flatter, longer look-ahead.
    this.camera.fov = portrait ? 46 : 36;
    this.pitch = THREE.MathUtils.degToRad(portrait ? 53 : 44);
    this.dist = portrait ? 31 : 27;
    this.ahead = portrait ? 6.5 : 5;
    this.camera.aspect = this.aspect;
    this.camera.updateProjectionMatrix();
  }

  snap(): void {
    if (this.camera.view) this.camera.clearViewOffset();
    this.initialised = false;
    this.outroT = 0;
    this.yaw = 0;
  }

  /** Half-width of the view (world units, sideways) at the head's depth. */
  private fitHalfWidth(): number {
    const vHalf = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const hHalf = Math.atan(Math.tan(vHalf) * this.aspect);
    return this.dist * this.worldScale * Math.tan(hHalf) * 0.86;
  }

  update(dt: number, u: number, mode: CameraMode, reducedMotion: boolean): void {
    const p = this.profile;
    const targetV = p.centerAt(u);
    const span = p.spanAt(u) + 1.6;
    const targetZoom = THREE.MathUtils.clamp(span / this.fitHalfWidth(), 1, 1.55);
    if (!this.initialised) {
      this.vc = targetV;
      this.vcVel = 0;
      this.zoom = targetZoom;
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
    }
    let yaw = 0;
    let pitch = this.pitch;
    let dist = this.dist * this.worldScale * this.zoom;
    let ahead = this.ahead;
    if (mode === 'outro') {
      // Non-interactive: a slow reveal of the hero vista.
      this.outroT = Math.min(1, this.outroT + dt / 6);
      const e = this.outroT * this.outroT * (3 - 2 * this.outroT);
      yaw = reducedMotion ? 0 : e * 0.5;
      if (!this.hero) {
        pitch -= e * 0.28;
        dist *= 1 + e * 0.35;
        ahead += e * 6;
      }
    } else if (mode === 'preview') {
      pitch += 0.08;
      dist *= 1.15;
    }
    this.yaw += (yaw - this.yaw) * (1 - Math.exp(-dt * 2));
    const [fx, fz] = fromUV(u + ahead, this.vc);
    this.focus.set(fx, 0, fz);
    let shift = 0;
    if (mode === 'outro' && this.hero) {
      // Settle on the hero vista, framed in the upper part of the screen above the result sheet.
      const e = this.outroT * this.outroT * (3 - 2 * this.outroT);
      const h = this.hero;
      const vHalf = THREE.MathUtils.degToRad(this.camera.fov / 2);
      const hHalf = Math.atan(Math.tan(vHalf) * this.aspect);
      const fit = Math.max((h.radius * 1.25) / Math.tan(hHalf), (h.height * 0.8) / Math.tan(vHalf));
      this.heroFocus.set(h.x, h.height * 0.42, h.z);
      this.focus.lerp(this.heroFocus, e);
      dist = dist + (Math.min(fit, 60) - dist) * e;
      pitch = pitch + (THREE.MathUtils.degToRad(31) - pitch) * e;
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
