import { describe, expect, it } from 'vitest';
import { buildProfile } from '../../src/core/profile';
import { buildRoute, isSupported } from '../../src/core/route';
import { MAX_BENDS, bendAt, bendPoint, inGap, jumpLift, type BendEvent } from '../../src/render/bend';
import { TRIAL, TRIAL_LEVELS } from '../../src/trial/catalog';
import { planCamera } from '../../src/trial/cameras';
import type { Strength } from '../../src/trial/plan';
import { SCENE_IDS, planScene, sliceTiles } from '../../src/trial/scene';
import { loadChart } from './helpers';

const S = Math.SQRT1_2;
const levels = TRIAL_LEVELS.map((id) => {
  const chart = loadChart(id);
  const route = buildRoute(chart);
  return { id, chart, route, profile: buildProfile(route) };
});

describe('the bent world (render/bend.ts)', () => {
  it('leaves everything where it is when there are no bends', () => {
    expect(bendAt(12.3, [])).toEqual({ h: 0, s: 1, c: 0, k: 0 });
    expect(bendPoint(3, -4, [])).toEqual({ dx: 0, dy: 0, dz: 0 });
    expect(jumpLift(5, [])).toBe(0);
  });

  it('changes by exactly the step, smoothly, and only from the event on', () => {
    const ev: BendEvent[] = [{ u: 10, w: 4, dH: -3, dS: -0.4, dK: 0.5 }];
    expect(bendAt(9.99, ev)).toEqual({ h: 0, s: 1, c: 0, k: 0 });
    const after = bendAt(14, ev);
    expect(after.h).toBeCloseTo(-3, 9);
    expect(after.s).toBeCloseTo(0.6, 9);
    expect(after.k).toBeCloseTo(0.5, 9);
    // no jump anywhere: neighbouring samples differ by little
    let prev = bendAt(9, ev);
    for (let u = 9; u <= 20; u += 0.01) {
      const b = bendAt(u, ev);
      expect(Math.abs(b.h - prev.h)).toBeLessThan(0.02);
      expect(Math.abs(b.c - prev.c)).toBeLessThan(0.01);
      prev = b;
    }
  });

  it('the sideways offset is the integral of the heading', () => {
    const ev: BendEvent[] = [
      { u: 5, w: 6, dK: 0.4 },
      { u: 30, w: 10, dK: -0.8 },
    ];
    let c = 0;
    const du = 0.001;
    for (let u = 0; u < 60; u += du) c += bendAt(u + du / 2, ev).k * du;
    expect(bendAt(60, ev).c).toBeCloseTo(c, 3);
  });

  it('moves a point sideways and vertically only: the distance along the journey is untouched', () => {
    const ev: BendEvent[] = [{ u: 0, w: 5, dH: 2, dS: 0.5, dK: 0.3 }];
    for (const [x, z] of [[4, 9], [20, -3], [-2, 6]]) {
      const d = bendPoint(x, z, ev);
      expect((d.dx + d.dz) * S).toBeCloseTo(0, 9);
    }
  });

  it('a jump starts and ends on the ground and never goes through it', () => {
    for (const dH of [-2.2, -3.4, -4.6, 2]) {
      const ev: BendEvent[] = [{ u: 20, w: 0.35, dH, gapBefore: 0.95, gapAfter: 0.3 + Math.abs(dH) * 0.12 }];
      const u0 = 20 - 0.95;
      const u1 = 20 + 0.35 + 0.3 + Math.abs(dH) * 0.12;
      expect(jumpLift(u0, ev)).toBe(0);
      expect(jumpLift(u1, ev)).toBe(0);
      expect(jumpLift(u0 + 1e-4, ev)).toBeCloseTo(0, 2);
      expect(jumpLift(u1 - 1e-4, ev)).toBeCloseTo(0, 2);
      let top = 0;
      for (let u = u0; u <= u1; u += 0.005) {
        const l = jumpLift(u, ev);
        expect(l).toBeGreaterThan(-0.12);
        top = Math.max(top, l);
        expect(inGap(u + 1e-6, ev) || u + 1e-6 >= u1).toBe(true);
      }
      // it visibly leaves the ground
      expect(top).toBeGreaterThan(0.4);
      expect(inGap(u0 - 0.01, ev)).toBe(false);
      expect(inGap(u1 + 0.01, ev)).toBe(false);
    }
  });
});

describe('the road as tiles', () => {
  for (const lv of levels) {
    it(`${lv.id}: every point of the corridor lies in exactly one tile, and no tile leaves the corridor`, () => {
      const tiles = sliceTiles(lv.route);
      expect(tiles.length).toBeGreaterThan(100);
      const rects = lv.route.rects;
      // tiles stay inside the corridor
      for (const t of tiles) {
        for (const [x, z] of [[t.minX, t.minZ], [t.maxX, t.minZ], [t.minX, t.maxZ], [t.maxX, t.maxZ], [t.cx, t.cz]]) expect(isSupported(rects, x, z, 1e-6)).toBe(true);
        expect(Math.max(t.maxX - t.minX, t.maxZ - t.minZ)).toBeLessThan(3.2);
      }
      // the areas add up to the corridor's: consecutive straights share exactly their corner square
      const area = (r: { minX: number; maxX: number; minZ: number; maxZ: number }) => (r.maxX - r.minX) * (r.maxZ - r.minZ);
      let corridor = 0;
      rects.forEach((r, i) => {
        corridor += area(r);
        if (i > 0) {
          const p = rects[i - 1];
          corridor -= Math.max(0, Math.min(r.maxX, p.maxX) - Math.max(r.minX, p.minX)) * Math.max(0, Math.min(r.maxZ, p.maxZ) - Math.max(r.minZ, p.minZ));
        }
      });
      expect(tiles.reduce((a, t) => a + area(t), 0)).toBeCloseTo(corridor, 6);
      // sample points along the ideal route and beside it
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
      for (const s of lv.route.segments) {
        for (let k = 0; k < 6; k++) {
          const f = (k + 0.5) / 6;
          const w = s.halfWidth * 0.98 * rnd();
          const x = s.x0 + (s.x1 - s.x0) * f + (s.axis === 0 ? 0 : w);
          const z = s.z0 + (s.z1 - s.z0) * f + (s.axis === 0 ? w : 0);
          const n = tiles.filter((t) => x > t.minX && x < t.maxX && z > t.minZ && z < t.maxZ).length;
          expect(n).toBe(1);
        }
      }
    });
  }
});

describe('scene experiments (trial/scene.ts)', () => {
  it('the catalogue lists every experiment once, each with method, technique and what to watch for', () => {
    expect(TRIAL.scenes.map((e) => e.id)).toEqual([...SCENE_IDS]);
    expect(TRIAL.scenes.map((e) => e.code)).toEqual(SCENE_IDS.map((_, i) => `F${i}`));
    for (const e of TRIAL.scenes) {
      for (const lang of ['zh', 'en'] as const) {
        expect(e.name[lang].length).toBeGreaterThan(2);
        for (const t of [e.method, e.tech, e.watch]) expect(t[lang].length).toBeGreaterThan(5);
      }
    }
    // none of them is there to make the level harder
    expect(TRIAL.scenes.every((e) => e.tier === 'base' || e.tier === 'mid')).toBe(true);
  });

  for (const lv of levels) {
    it(`${lv.id}: every experiment at every strength keeps the picture a one-to-one map of the level`, () => {
      for (const id of SCENE_IDS) {
        for (const strength of [1, 2, 3] as Strength[]) {
          const p = planScene(id, strength, lv.chart, lv.route, lv.profile);
          expect(p.bends.length).toBeLessThanOrEqual(MAX_BENDS);
          if (id === 'flat') {
            expect(p).toMatchObject({ bends: [], tiles: null, tileRoad: false, count: 0, jumps: 0 });
            continue;
          }
          expect(p.count).toBeGreaterThan(0);
          for (let u = lv.profile.uMin - 10; u <= lv.profile.uMax + 40; u += 0.5) {
            const b = bendAt(u, p.bends);
            // sideways order is kept (nothing folds over) and stays in a sane range
            expect(b.s).toBeGreaterThan(0.5);
            expect(b.s).toBeLessThan(1.75);
            expect(Math.abs(b.k)).toBeLessThan(0.6);
            expect(Math.abs(b.h)).toBeLessThan(30);
          }
          // a change of height needs a road with enough vertices to follow it
          if (p.bends.some((b) => b.dH)) expect(p.tileRoad).toBe(true);
          // the road is complete more than a second ahead of the head
          if (p.tiles) {
            const speed = lv.route.speed.speedAt(lv.route.startTime + 5) * S;
            expect((p.lead - 0.3 * p.tiles.span) / speed).toBeGreaterThan(1);
          }
        }
      }
    });

    it(`${lv.id}: a jump never asks for anything — no corner is near its gap`, () => {
      for (const id of ['steps', 'mix'] as const) {
        for (const strength of [1, 2, 3] as Strength[]) {
          const p = planScene(id, strength, lv.chart, lv.route, lv.profile);
          expect(p.jumps).toBeGreaterThan(0);
          const gaps = p.bends.filter((b) => (b.gapBefore ?? 0) > 0);
          expect(gaps).toHaveLength(p.jumps);
          for (const g of gaps) {
            const u0 = g.u - g.gapBefore!;
            const u1 = g.u + g.w + (g.gapAfter ?? 0);
            // at least 0.8 journey units (about 0.2 s) of plain road on either side of the gap
            for (const c of lv.route.corners) {
              const cu = (c.x + c.z) * S;
              expect(cu < u0 - 0.8 || cu > u1 + 0.8).toBe(true);
            }
            // the whole flight is on one straight
            const seg = lv.route.segments.filter((s) => (s.x0 + s.z0) * S <= u0 && (s.x1 + s.z1) * S >= u1);
            expect(seg).toHaveLength(1);
          }
          // gaps do not run into each other
          for (let i = 1; i < gaps.length; i++) expect(gaps[i].u - gaps[i - 1].u).toBeGreaterThan(8);
        }
      }
    });
  }

  it('the crane camera moves twice per phrase and never turns', () => {
    for (const lv of levels) {
      const c = planCamera('crane', 2, lv.chart, lv.route);
      expect(c.keys.length).toBeGreaterThanOrEqual(lv.chart.phrases.length);
      expect(c.keys.every((k) => !k.yaw)).toBe(true);
      const pitches = new Set(c.keys.map((k) => k.pitch));
      expect(pitches.size).toBe(2);
      for (let i = 1; i < c.keys.length; i++) expect(c.keys[i].beat).toBeGreaterThan(c.keys[i - 1].beat);
    }
  });
});
