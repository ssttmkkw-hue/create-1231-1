import { describe, expect, it } from 'vitest';
import { buildRoute } from '../../src/core/route';
import { perfectInputs, runReplay } from '../../src/core/replay';
import { validateChart } from '../../src/core/validate';
import { computeScore } from '../../src/core/scoring';
import { loadChart, shippedLevels } from './helpers';

const levels = shippedLevels();

describe('shipped levels', () => {
  it('has at least the first world', () => {
    expect(levels).toContain('conservatory');
  });

  for (const id of levels) {
    describe(id, () => {
      const chart = loadChart(id);
      const route = buildRoute(chart);
      const perfect = perfectInputs(route);

      it('passes chart validation', () => {
        const rep = validateChart(chart);
        expect(rep.errors).toEqual([]);
        console.log(`[${id}]`, JSON.stringify(rep.stats), rep.warnings.join(' | '));
      });

      it('clears on a perfect replay at 30/60/120 fps and collects every pickup', () => {
        for (const frameHz of [30, 60, 120]) {
          const r = runReplay(route, perfect, { frameHz });
          expect(r.cleared).toBe(true);
          expect(r.sim.collected.size).toBe(route.pickups.length);
          const score = computeScore({ progress: 1, cleared: true, pickupsCollected: r.sim.collected.size, pickupsTotal: route.pickups.length, judgements: r.sim.judgements });
          expect(score.total).toBe(10000);
        }
      });

      it('clears with simulated frame stalls', () => {
        const stalls = [0.2, 0.4, 0.6, 0.8].map((f) => ({ at: route.startTime + f * (route.finishTime - route.startTime), length: 0.3 }));
        expect(runReplay(route, perfect, { frameHz: 30, stalls }).cleared).toBe(true);
      });

      it('survives every tap shifted inside the tolerance and fails outside it', () => {
        for (const c of route.corners) {
          // A timing error persists as a sideways offset, so the usable window is the
          // narrowest lane among this corner and the next two.
          const near = route.corners.slice(c.index, c.index + 3).map((k) => k.toleranceSec);
          const inside = Math.min(...near) * 0.9;
          const outside = c.toleranceSec * 1.12 + 0.005;
          for (const sign of [-1, 1]) {
            const ok = runReplay(route, perfect.map((t, i) => (i === c.index ? t + sign * inside : t)));
            const failAt = ok.failTime ?? Infinity;
            // One isolated error inside the tolerance must not kill at this corner or the next two.
            const safeUntil = route.turnTimes[Math.min(c.index + 2, route.turnTimes.length - 1)];
            expect(failAt, `${id} corner ${c.index} shifted ${sign * inside}`).toBeGreaterThan(safeUntil);
            const bad = runReplay(route, perfect.map((t, i) => (i === c.index ? t + sign * outside : t)));
            expect(bad.cleared, `${id} corner ${c.index} shifted ${sign * outside}`).toBe(false);
          }
        }
      });

      it('fails every single missed turn at the expected place', () => {
        for (const c of route.corners) {
          const r = runReplay(route, perfect.filter((_, i) => i !== c.index));
          expect(r.cleared).toBe(false);
          expect(r.failTime).toBeGreaterThan(c.t);
          expect(r.failTime!).toBeLessThan(c.t + 1.2);
          expect(r.sim.fail?.analysis.kind).toBe('missed');
        }
      });

      it('practice checkpoints restart cleanly', () => {
        for (const ph of chart.phrases.filter((p) => p.checkpoint)) {
          const t = route.tempo.beatToSec(ph.beat);
          const r = runReplay(route, perfectInputs(route, t), { fromTime: t });
          expect(r.cleared, `${id} checkpoint ${ph.id}`).toBe(true);
        }
      });

      it('aligns the chart with the tempo grid and the audio', () => {
        expect(route.finishTime).toBeLessThan(chart.audio.durationSec - 1);
        for (const t of chart.turns) {
          // every turn sits on a 16th-note grid position of the authored tempo map
          expect(Math.abs(t.beat * 4 - Math.round(t.beat * 4))).toBeLessThan(1e-6);
          expect(t.note).toBeTruthy();
        }
      });
    });
  }
});
