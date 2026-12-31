import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { buildProfile, toUV } from '../../src/core/profile';
import { buildRoute } from '../../src/core/route';
import { CameraRig, FRAMING } from '../../src/render/camera';
import { loadChart, shippedLevels } from './helpers';

/**
 * Regression: the follow camera used an explicit spring step that diverged below ~10 fps and
 * drifted off the path. It is now integrated in closed form and must stay on the route's spine
 * at any frame rate.
 */
describe('camera rig stability', () => {
  for (const id of shippedLevels()) {
    for (const fps of [120, 30, 10, 4]) {
      it(`${id}: stays on the spine at ${fps} fps`, () => {
        const route = buildRoute(loadChart(id));
        const profile = buildProfile(route);
        const rig = new CameraRig(profile);
        rig.setAspect(390, 844);
        const dt = 1 / fps;
        let worst = 0;
        for (let t = route.startTime; t < route.finishTime; t += dt) {
          const u = profile.uAtTime(t);
          rig.update(dt, u, 'play', false);
          const [, v] = toUV(rig.focus.x, rig.focus.z);
          worst = Math.max(worst, Math.abs(v - profile.centerAt(u)));
          expect(Number.isFinite(rig.camera.position.x)).toBe(true);
        }
        // the damped focus may trail the spine slightly, never run away from it
        expect(worst).toBeLessThan(2.5);
      });
    }
  }
});

/** Round 2: framing follows the sections of the music, slowly, and never jumps. */
describe('camera shots', () => {
  const P = FRAMING.portrait.pitch;
  const id = shippedLevels()[0];
  const make = (w = 390, h = 844) => {
    const route = buildRoute(loadChart(id));
    const profile = buildProfile(route);
    const rig = new CameraRig(profile);
    rig.setAspect(w, h);
    return { route, profile, rig };
  };
  /** Camera elevation above the focus, in degrees. */
  const pitchOf = (rig: CameraRig) => {
    const d = rig.camera.position.clone().sub(rig.focus);
    return (Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180) / Math.PI;
  };
  const run = (rig: CameraRig, u: number, from: number, to: number, fps: number, reduced = false) => {
    const dt = 1 / fps;
    let prev = pitchOf(rig);
    let biggestStep = 0;
    for (let t = from; t < to - 1e-9; t += dt) {
      rig.update(dt, u, 'play', reduced, t);
      const p = pitchOf(rig);
      biggestStep = Math.max(biggestStep, Math.abs(p - prev) / dt);
      prev = p;
    }
    return biggestStep;
  };

  it('starts on the shot that is current, without easing in', () => {
    const { rig, profile } = make();
    rig.setShots([{ beat: 0, pitch: -10 }, { beat: 8, pitch: -20 }], (b) => b);
    rig.update(1 / 60, profile.uMin + 5, 'play', false, 9);
    expect(pitchOf(rig)).toBeCloseTo(P - 20, 1);
  });

  it('eases to the next shot over seconds, at the same pace at any frame rate', () => {
    const results: number[] = [];
    for (const fps of [120, 30, 12]) {
      const { rig, profile } = make();
      const u = profile.uMin + 5;
      rig.setShots([{ beat: 0, pitch: 0 }, { beat: 2, pitch: -16 }], (b) => b);
      rig.update(1 / fps, u, 'play', false, 0);
      expect(pitchOf(rig)).toBeCloseTo(P, 1);
      const speed = run(rig, u, 0, 4, fps);
      // never faster than 16 degrees per second: a crane move, not a cut
      expect(speed).toBeLessThan(16);
      results.push(pitchOf(rig));
    }
    // two seconds after the cue most of the move is done, and equally so at 120, 30 and 12 fps
    for (const p of results) {
      expect(p).toBeLessThan(P - 16 * 0.75);
      expect(p).toBeGreaterThan(P - 16);
      expect(Math.abs(p - results[0])).toBeLessThan(0.6);
    }
  });

  it('tilts less on a wide screen and drops the rotation with reduced motion', () => {
    const wide = make(1280, 800);
    wide.rig.setShots([{ beat: 0, pitch: -20, yaw: 10 }], (b) => b);
    wide.rig.update(1 / 60, wide.profile.uMin + 5, 'play', false, 1);
    expect(pitchOf(wide.rig)).toBeCloseTo(FRAMING.wide.pitch - 20 * 0.55, 1);

    const yawOf = (rig: CameraRig) => {
      const d = rig.camera.position.clone().sub(rig.focus);
      // angle of the camera's horizontal offset against the travel diagonal (-1, -1)
      return (Math.atan2(d.x - d.z, -(d.x + d.z)) * 180) / Math.PI;
    };
    const a = make();
    a.rig.setShots([{ beat: 0, yaw: 10 }], (b) => b);
    run(a.rig, a.profile.uMin + 5, 0, 6, 60);
    expect(Math.abs(yawOf(a.rig))).toBeGreaterThan(8);
    const b = make();
    b.rig.setShots([{ beat: 0, yaw: 10 }], (bt) => bt);
    run(b.rig, b.profile.uMin + 5, 0, 6, 60, true);
    expect(Math.abs(yawOf(b.rig))).toBeLessThan(0.01);
  });

  it('every shipped world keeps its shots within a readable range', async () => {
    // The shot tables live in the world modules, which need a DOM; read them from source instead.
    const { readFileSync, existsSync } = await import('node:fs');
    let own = 0;
    for (const lv of shippedLevels()) {
      const file = new URL(`../../src/worlds/${lv}.ts`, import.meta.url);
      // worlds 7–9 share src/worlds/simple.ts and keep the default framing: no shot table to check
      if (!existsSync(file)) continue;
      own++;
      const src = readFileSync(file, 'utf8');
      const block = src.slice(src.indexOf('camera: ['), src.indexOf('],', src.indexOf('camera: [')));
      const keys = [...block.matchAll(/\{ beat: (-?[\d.]+), pitch: (-?[\d.]+), dist: ([\d.]+), yaw: (-?[\d.]+) \}/g)].map((m) => m.slice(1).map(Number));
      expect(keys.length, lv).toBeGreaterThanOrEqual(6);
      for (const [, pitch, dist, yaw] of keys) {
        expect(pitch, lv).toBeLessThanOrEqual(0);
        expect(pitch, lv).toBeGreaterThanOrEqual(-9);
        // the path must never be seen edge-on, and the horizon must come into view somewhere
        expect(FRAMING.portrait.pitch + pitch, lv).toBeGreaterThanOrEqual(20);
        expect(dist, lv).toBeGreaterThanOrEqual(0.95);
        expect(dist, lv).toBeLessThanOrEqual(1.15);
        expect(Math.abs(yaw), lv).toBeLessThanOrEqual(10);
      }
      expect(Math.min(...keys.map((k) => k[1])) + FRAMING.portrait.pitch, lv).toBeLessThan(FRAMING.portrait.fov / 2);
      // beats ascend
      expect(keys.map((k) => k[0])).toEqual([...keys.map((k) => k[0])].sort((x, y) => x - y));
    }
    expect(own).toBeGreaterThanOrEqual(6);
  });

  it('keeps the head and the next two corners in the picture for the whole of every level', async () => {
    const { readFileSync, existsSync } = await import('node:fs');
    const v = new Vector3();
    for (const lv of shippedLevels()) {
      const file = new URL(`../../src/worlds/${lv}.ts`, import.meta.url);
      const src = existsSync(file) ? readFileSync(file, 'utf8') : '';
      const block = src.slice(src.indexOf('camera: ['), src.indexOf('],', src.indexOf('camera: [')));
      const keys = [...block.matchAll(/\{ beat: (-?[\d.]+), pitch: (-?[\d.]+), dist: ([\d.]+), yaw: (-?[\d.]+) \}/g)].map(([, beat, pitch, dist, yaw]) => ({ beat: +beat, pitch: +pitch, dist: +dist, yaw: +yaw }));
      const route = buildRoute(loadChart(lv));
      const profile = buildProfile(route);
      for (const [w, h] of [[390, 844], [844, 390], [1280, 800]]) {
        const rig = new CameraRig(profile);
        rig.setAspect(w, h);
        if (keys.length) rig.setShots(keys, (b) => route.tempo.beatToSec(b));
        const worst = { headX: 0, headLow: 1, headHigh: -1, cornerX: 0, cornerLow: 1 };
        for (let t = route.startTime; t <= route.finishTime; t += 1 / 30) {
          rig.update(1 / 30, profile.uAtTime(t), 'play', false, t);
          rig.camera.updateMatrixWorld();
          const p = route.pointAtTime(t);
          v.set(p.x, 0.3, p.z).project(rig.camera);
          worst.headX = Math.max(worst.headX, Math.abs(v.x));
          worst.headLow = Math.min(worst.headLow, v.y);
          worst.headHigh = Math.max(worst.headHigh, v.y);
          const k = route.turnTimes.findIndex((tt) => tt > t);
          for (const c of k < 0 ? [] : route.corners.slice(k, k + 2)) {
            v.set(c.x, 0, c.z).project(rig.camera);
            worst.cornerX = Math.max(worst.cornerX, Math.abs(v.x));
            worst.cornerLow = Math.min(worst.cornerLow, v.y);
          }
        }
        const label = `${lv} ${w}x${h} ${JSON.stringify(worst)}`;
        expect(worst.headX, label).toBeLessThan(0.93);
        expect(worst.headLow, label).toBeGreaterThan(-0.7);
        expect(worst.headHigh, label).toBeLessThan(0.3);
        expect(worst.cornerX, label).toBeLessThan(1);
        expect(worst.cornerLow, label).toBeGreaterThan(-0.8);
      }
    }
  });
});
