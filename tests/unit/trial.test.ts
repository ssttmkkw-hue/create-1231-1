import { describe, expect, it } from 'vitest';
import { buildProfile, toUV } from '../../src/core/profile';
import { buildRoute } from '../../src/core/route';
import { AXIS_X } from '../../src/core/types';
import { CameraRig } from '../../src/render/camera';
import { CAM_IDS, planCamera } from '../../src/trial/cameras';
import { TIER_TEXT, TRIAL, TRIAL_LEVELS } from '../../src/trial/catalog';
import { cutawayAt, measure } from '../../src/trial/measure';
import { OCCL_IDS, planOcclusion, windows, type Strength } from '../../src/trial/plan';
import { loadChart } from './helpers';

const STRENGTHS: Strength[] = [1, 2, 3];
const levels = TRIAL_LEVELS.map((id) => {
  const chart = loadChart(id);
  const route = buildRoute(chart);
  return { id, chart, route, profile: buildProfile(route) };
});

describe('map lab: catalogue', () => {
  it('describes every experiment once, in both languages', () => {
    expect(TRIAL.occl.map((e) => e.id)).toEqual([...OCCL_IDS]);
    expect(TRIAL.cams.map((e) => e.id)).toEqual([...CAM_IDS]);
    const all = [...TRIAL.occl, ...TRIAL.cams];
    expect(new Set(all.map((e) => e.code)).size).toBe(all.length);
    for (const e of all) {
      for (const text of [e.name, e.method, e.tech, e.watch]) {
        expect(text.zh.length, e.code).toBeGreaterThan(1);
        expect(text.en.length, e.code).toBeGreaterThan(3);
      }
      expect(TIER_TEXT[e.tier]).toBeTruthy();
    }
    // the two baselines come first
    expect(TRIAL.occl[0].tier).toBe('base');
    expect(TRIAL.cams[0].tier).toBe('base');
  });
});

describe('map lab: occlusion plans never touch the way through', () => {
  for (const lv of levels) {
    for (const id of OCCL_IDS) {
      for (const s of STRENGTHS) {
        it(`${lv.id}: ${id} at strength ${s}`, () => {
          const { chart, route, profile } = lv;
          const plan = planOcclusion(id, s, chart, route, profile);
          if (id === 'none') {
            expect(plan.boxes.length + plan.cues.length + plan.lamps.length).toBe(0);
            expect(plan.sight).toBeNull();
            expect(plan.reveal).toBeNull();
            return;
          }
          expect(plan.count, 'something is placed').toBeGreaterThan(0);
          const tOpenA = route.tempo.beatToSec(chart.startBeat + 6);
          const tOpenB = route.tempo.beatToSec(chart.finishBeat - 6);
          const low = plan.boxes.filter((b) => b.y0 < 0.9);
          for (const b of plan.boxes) {
            expect(b.maxX - b.minX).toBeGreaterThan(0);
            expect(b.maxZ - b.minZ).toBeGreaterThan(0);
            // whatever spans the road is well above the head (its top is near 0.65)
            if (b.role === 'roof') expect(b.y0).toBeGreaterThanOrEqual(1.0);
          }
          for (let t = route.startTime; t < route.finishTime; t += 0.02) {
            const p = route.pointAtTime(t);
            const hw = route.segments[p.segIndex].halfWidth;
            // the whole width of the corridor is free of walls and columns, everywhere
            for (const k of [-0.97, 0, 0.97]) {
              const x = p.axis === AXIS_X ? p.x : p.x + k * hw;
              const z = p.axis === AXIS_X ? p.z + k * hw : p.z;
              const hit = low.find((b) => x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ);
              expect(hit, `a ${hit?.role} stands on the road at t=${t.toFixed(2)}`).toBeUndefined();
            }
            // the first and last six beats have nothing over them either
            if (t < tOpenA || t > tOpenB) {
              const over = plan.boxes.find((b) => b.role !== 'pillar' && p.x > b.minX && p.x < b.maxX && p.z > b.minZ && p.z < b.maxZ);
              expect(over, `t=${t.toFixed(2)}`).toBeUndefined();
            }
          }
          // studs and lamps sit on real corners
          for (const m of [...plan.studs, ...plan.lamps]) expect(route.corners.some((c) => Math.abs(c.x - m.x) < 1e-6 && Math.abs(c.z - m.z) < 1e-6)).toBe(true);
          for (const cue of plan.cues) expect(route.corners.some((c) => Math.abs(c.beat - cue.beat) < 1e-6)).toBe(true);
        });
      }
    }
  }

  it('long devices keep clear of checkpoints and never end on a corner', () => {
    for (const { chart, route } of levels) {
      for (const len of [1.5, 2.5, 4]) {
        const ws = windows(chart, route, len);
        expect(ws.length).toBeGreaterThan(2);
        for (const w of ws) {
          const phrase = [...chart.phrases].reverse().find((p) => p.beat <= w.a)!;
          expect(w.a - phrase.beat).toBeGreaterThanOrEqual(4);
          for (const c of route.corners) {
            expect(Math.abs(c.beat - w.a)).toBeGreaterThan(0.1);
            expect(Math.abs(c.beat - w.b)).toBeGreaterThan(0.1);
          }
          expect(chart.phrases.some((p) => p.beat > w.a && p.beat < w.b)).toBe(false);
        }
      }
    }
  });

  it('a stronger setting is never a weaker one', () => {
    for (const { chart, route, profile } of levels) {
      const plan = (id: (typeof OCCL_IDS)[number], s: Strength) => planOcclusion(id, s, chart, route, profile);
      for (const id of ['bridge', 'arch', 'pillars', 'decoy'] as const) {
        expect(plan(id, 2).count).toBeGreaterThanOrEqual(plan(id, 1).count);
        expect(plan(id, 3).count).toBeGreaterThanOrEqual(plan(id, 2).count);
      }
      expect(plan('dark', 3).sight!).toBeLessThan(plan('dark', 1).sight!);
      expect(plan('reveal', 3).reveal!).toBeLessThan(plan('reveal', 1).reveal!);
      expect(plan('house', 3).covered).toBeGreaterThanOrEqual(plan('house', 1).covered);
    }
  });
});

describe('map lab: what the rays say', () => {
  const fixed = (lv: (typeof levels)[number]) => planCamera('fixed', 2, lv.chart, lv.route);
  const m = (lv: (typeof levels)[number], id: (typeof OCCL_IDS)[number], s: Strength = 2) => measure(lv.route, lv.profile, planOcclusion(id, s, lv.chart, lv.route, lv.profile), fixed(lv));

  it('the cutaway formula matches the shader: gone near the head, whole far ahead, whole low down', () => {
    const [x, z] = [10, 10];
    const [u, v] = toUV(x, z);
    expect(cutawayAt(x, 2.8, z, u, v)).toBeCloseTo(1, 5);
    expect(cutawayAt(x, 1.2, z, u, v)).toBe(0);
    expect(cutawayAt(x + 6, 2.8, z + 6, u, v)).toBe(0);
  });

  for (const lv of levels) {
    it(`${lv.id}: each device hides what it is meant to hide and no more`, () => {
      const none = m(lv, 'none');
      expect(none.headHidden).toBe(0);
      expect(none.blindTurns).toBe(0);
      expect(none.nextHidden).toBe(0);
      expect(none.cornersAhead).toBeGreaterThan(8);

      // tunnels and columns stand between corners: a blink, never a blind tap
      for (const id of ['bridge', 'pillars'] as const) {
        for (const s of STRENGTHS) {
          const r = m(lv, id, s);
          expect(r.headHidden, `${id}/${s}`).toBeGreaterThan(0.005);
          expect(r.headHidden, `${id}/${s}`).toBeLessThan(0.2);
          expect(r.headHiddenAtTurn, `${id}/${s}`).toBe(0);
          expect(r.blindTurns, `${id}/${s}`).toBe(0);
        }
      }
      // a gatehouse hides exactly its own corner's tap
      const plan = planOcclusion('arch', 1, lv.chart, lv.route, lv.profile);
      const arch = measure(lv.route, lv.profile, plan, fixed(lv));
      expect(arch.headHiddenAtTurn).toBe(plan.count);
      expect(arch.longestBlindBeats).toBeLessThanOrEqual(4.5);
      // a building hides the head for about as long as it is
      const house = m(lv, 'house', 1);
      expect(house.headHidden).toBeGreaterThan(0.04);
      expect(house.headHidden).toBeLessThan(0.16);
      expect(house.longestBlindBeats).toBeLessThanOrEqual(4);
      // the head is never lost under a roof that dissolves or one made of glass
      expect(m(lv, 'cutaway', 3).headHidden).toBe(0);
      expect(m(lv, 'cutaway', 3).blindTurns).toBe(0);
      const glass = m(lv, 'glass', 2);
      expect(glass.headHidden).toBe(0);
      expect(glass.headDimmed).toBeGreaterThan(0.05);
      // walls leave the head in sight at the light and medium settings
      expect(m(lv, 'walls', 1).headHidden).toBe(0);
      expect(m(lv, 'walls', 2).headHidden).toBe(0);
      expect(m(lv, 'walls', 2).cornersAhead).toBeLessThan(none.cornersAhead - 2);
      // short sight and the late road cut the look-ahead, never the next corner or the head
      for (const id of ['dark', 'reveal'] as const) {
        const r3 = m(lv, id, 3);
        expect(r3.headHidden).toBe(0);
        expect(r3.blindTurns).toBe(0);
        expect(r3.cornersAhead).toBeLessThan(m(lv, id, 1).cornersAhead);
        expect(r3.cornersAhead).toBeGreaterThanOrEqual(1);
        expect(m(lv, id, 1).cornersAhead).toBeLessThan(none.cornersAhead);
      }
      // decoys hide nothing
      expect(m(lv, 'decoy', 3).headHidden).toBe(0);
    });
  }

  it('a high open roof hides the road behind it, not under it (why worlds 10–11 mislead twice)', () => {
    const lv = levels[0];
    const plan = planOcclusion('roof', 2, lv.chart, lv.route, lv.profile);
    const r = measure(lv.route, lv.profile, plan, fixed(lv));
    // the studs mark `covered` corners, the rays find a different number of blind taps
    expect(plan.covered).toBeGreaterThan(0);
    expect(r.headHiddenAtTurn).not.toBe(plan.covered);
    // the low building with walls is honest about it
    const hp = planOcclusion('house', 2, lv.chart, lv.route, lv.profile);
    const h = measure(lv.route, lv.profile, hp, fixed(lv));
    expect(h.headHiddenAtTurn).toBeGreaterThanOrEqual(hp.covered);
  });
});

describe('map lab: cameras', () => {
  for (const lv of levels) {
    for (const [w, h, name] of [[390, 844, 'portrait'], [844, 390, 'landscape']] as const) {
      it(`${lv.id}, ${name}: the head stays on the screen with every camera at every strength`, () => {
        const none = planOcclusion('none', 1, lv.chart, lv.route, lv.profile);
        for (const id of CAM_IDS) {
          for (const s of STRENGTHS) {
            const r = measure(lv.route, lv.profile, none, planCamera(id, s, lv.chart, lv.route), w, h);
            const tag = `${id}/${s} x ${r.headX.map((v) => v.toFixed(2))} y ${r.headY.map((v) => v.toFixed(2))}`;
            expect(r.headX[0], tag).toBeGreaterThan(0.04);
            expect(r.headX[1], tag).toBeLessThan(0.96);
            expect(r.headY[0], tag).toBeGreaterThan(0.3);
            expect(r.headY[1], tag).toBeLessThan(0.9);
            // nothing is in the way, and the next corner is nearly always on the screen
            expect(r.headHidden, tag).toBe(0);
            expect(r.nextHidden, tag).toBeLessThan(0.08);
            expect(r.blindTurns, tag).toBe(0);
          }
        }
      });
    }
  }

  it('each camera does what its card says', () => {
    const lv = levels[0];
    const none = planOcclusion('none', 1, lv.chart, lv.route, lv.profile);
    const r = (id: (typeof CAM_IDS)[number], s: Strength = 2) => measure(lv.route, lv.profile, none, planCamera(id, s, lv.chart, lv.route));
    expect(r('fixed').maxYawDeg).toBe(0);
    expect(r('sections', 3).maxYawDeg).toBeLessThanOrEqual(9.01);
    expect(r('swing', 1).maxYawDeg).toBeGreaterThan(16);
    expect(r('swing', 3).maxYawDeg).toBeLessThanOrEqual(40.01);
    expect(r('swing').cuts).toBe(0);
    // an eased move is never faster than a degree per frame at 30 fps
    expect(r('turn', 3).maxYawRate).toBeLessThan(60);
    const cut = r('cut');
    expect(cut.cuts).toBeGreaterThan(3);
    expect(cut.maxYawDeg).toBeCloseTo(28, 0);
    expect(r('orbit', 3).maxYawDeg).toBeGreaterThan(25);
    expect(r('orbit', 3).maxYawDeg).toBeLessThanOrEqual(32.01);
    // a big turn shows fewer corners on a portrait screen than the plain view
    expect(r('turn', 3).cornersAhead).toBeLessThan(r('fixed').cornersAhead - 3);
    // looking further ahead puts the head lower on the screen, drifting moves it up and down
    expect(r('ahead', 3).headY[0]).toBeGreaterThan(r('fixed').headY[1]);
    const drift = r('drift', 3);
    expect(drift.headY[1] - drift.headY[0]).toBeGreaterThan(0.15);
    for (const id of ['low', 'high', 'zoom', 'drift', 'ahead', 'pulse'] as const) expect(r(id, 3).maxYawDeg, id).toBe(0);
  });

  it('reduced motion drops the rotation, the drift and the pulse', () => {
    const lv = levels[0];
    for (const id of ['swing', 'orbit', 'drift', 'pulse', 'turn'] as const) {
      const plan = planCamera(id, 3, lv.chart, lv.route);
      const still = new CameraRig(lv.profile);
      still.setAspect(390, 844);
      const rig = new CameraRig(lv.profile);
      rig.setAspect(390, 844);
      rig.setShots(plan.keys.map((k) => ({ ...k, yaw: 0 })), (b) => lv.route.tempo.beatToSec(b));
      rig.style = plan.style;
      let worst = 0;
      for (let t = lv.route.startTime; t < lv.route.finishTime; t += 1 / 30) {
        const u = lv.profile.uAtTime(t);
        rig.update(1 / 30, u, 'play', true, t);
        still.update(1 / 30, u, 'play', true, t);
        worst = Math.max(worst, rig.camera.position.distanceTo(still.camera.position));
        expect(rig.last.yawDeg).toBe(0);
      }
      expect(worst, id).toBeLessThan(1e-6);
    }
  });

  it('the new rig styles leave a level without them exactly as it was', () => {
    const lv = levels[0];
    const a = new CameraRig(lv.profile);
    const b = new CameraRig(lv.profile);
    a.setAspect(390, 844);
    b.setAspect(390, 844);
    b.style = {};
    const keys = [{ beat: -8, pitch: -4, dist: 0.97, yaw: 0 }, { beat: 24, pitch: -6, dist: 1.05, yaw: 6 }];
    a.setShots(keys, (x) => lv.route.tempo.beatToSec(x));
    b.setShots(keys, (x) => lv.route.tempo.beatToSec(x));
    for (let t = lv.route.startTime; t < 30; t += 1 / 60) {
      const u = lv.profile.uAtTime(t);
      a.update(1 / 60, u, 'play', false, t);
      b.update(1 / 60, u, 'play', false, t);
      expect(a.camera.position.distanceTo(b.camera.position)).toBe(0);
    }
  });
});
