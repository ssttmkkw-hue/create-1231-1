import { describe, expect, it } from 'vitest';
import { buildProfile, toUV } from '../../src/core/profile';
import { buildRoute } from '../../src/core/route';
import { CameraRig } from '../../src/render/camera';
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
