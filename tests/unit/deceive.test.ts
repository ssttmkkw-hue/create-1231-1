import { describe, expect, it } from 'vitest';
import { buildProfile } from '../../src/core/profile';
import { buildRoute, isSupported } from '../../src/core/route';
import { DECOY_TUCK, coverRects, decoyRects, growRect, inRect } from '../../src/worlds/deceive';
import { loadChart, miniChart, shippedLevels } from './helpers';

/**
 * The scenery that misleads the eye must stay scenery: a decoy road may look like the route, but it
 * may never lie on it, widen it, or be confused with a stretch the player is judged on.
 */
const deceptive = shippedLevels().filter((id) => loadChart(id).cues.some((c) => c.type === 'decoy' || c.type === 'cover'));

describe('deceptive scenery', () => {
  it('is only used by the levels that say so', () => {
    expect(deceptive.sort()).toEqual(['bazaar', 'mountain']);
    for (const id of deceptive) expect(loadChart(id).meta.noPreview).toBe(true);
    for (const id of shippedLevels()) if (!deceptive.includes(id)) expect(loadChart(id).meta.noPreview).toBeUndefined();
  });

  for (const id of deceptive) {
    describe(id, () => {
      const chart = loadChart(id);
      const route = buildRoute(chart);
      const profile = buildProfile(route);
      const decoys = decoyRects(chart, route, profile);
      const covers = coverRects(chart, route);
      const asked = chart.cues.filter((c) => c.type === 'decoy').length;

      it('places most of the decoys the chart asks for', () => {
        expect(asked).toBeGreaterThan(15);
        expect(decoys.length).toBeGreaterThanOrEqual(Math.floor(asked * 0.6));
      });

      it('never lays a decoy on the route: beyond the join, no point of it is walkable', () => {
        for (const r of decoys) {
          const lenX = r.maxX - r.minX;
          const lenZ = r.maxZ - r.minZ;
          const alongX = lenX > lenZ;
          // skip the first unit (the tuck under the real road and the pad it leaves from)
          const inner = alongX ? { ...r, minX: r.minX + DECOY_TUCK + 1 } : { ...r, minZ: r.minZ + DECOY_TUCK + 1 };
          for (let i = 0; i <= 20; i++) {
            for (let j = 0; j <= 4; j++) {
              const x = inner.minX + ((inner.maxX - inner.minX) * (alongX ? i / 20 : j / 4));
              const z = inner.minZ + ((inner.maxZ - inner.minZ) * (alongX ? j / 4 : i / 20));
              expect(isSupported(route.rects, x, z), `${id} decoy at ${x.toFixed(2)},${z.toFixed(2)}`).toBe(false);
            }
          }
        }
      });

      it('starts every decoy on the edge of the real road and keeps it at least 2.5 long', () => {
        for (const r of decoys) {
          const alongX = r.maxX - r.minX > r.maxZ - r.minZ;
          const len = alongX ? r.maxX - r.minX : r.maxZ - r.minZ;
          expect(len).toBeGreaterThanOrEqual(2.5);
          const x = alongX ? r.minX + DECOY_TUCK / 2 : (r.minX + r.maxX) / 2;
          const z = alongX ? (r.minZ + r.maxZ) / 2 : r.minZ + DECOY_TUCK / 2;
          expect(isSupported(route.rects, x, z), `${id} decoy join`).toBe(true);
        }
      });

      it('keeps decoys apart from each other', () => {
        decoys.forEach((a, i) => {
          for (const b of decoys.slice(i + 1)) {
            const overlap = a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;
            expect(overlap).toBe(false);
          }
        });
      });

      it('puts every roof over at least one corner, all of them inside it, and no roof over a checkpoint', () => {
        expect(covers.length).toBeGreaterThan(3);
        for (const { rect, corners } of covers) {
          expect(corners.length).toBeGreaterThanOrEqual(1);
          expect(corners.length).toBeLessThanOrEqual(5);
          for (const c of corners) expect(inRect(growRect(rect, 0.01), c.x, c.z)).toBe(true);
        }
        for (const cue of chart.cues.filter((c) => c.type === 'cover')) {
          for (const ph of chart.phrases) {
            if (!ph.checkpoint) continue;
            // a retry never starts blind: no checkpoint lies under a roof
            expect(ph.beat <= cue.beat || ph.beat >= cue.beat + (cue.value ?? 2), `${id} roof at ${cue.beat} over checkpoint ${ph.beat}`).toBe(true);
          }
        }
      });
    });
  }

  it('gives a side road to a cue between corners and a straight-on road to a cue on a corner', () => {
    const chart = miniChart({ cues: [{ beat: 4, type: 'decoy', value: 6 }, { beat: 7, type: 'decoy', value: 5 }] });
    const route = buildRoute(chart);
    const decoys = decoyRects(chart, route, buildProfile(route));
    expect(decoys.length).toBe(2);
    // the route starts along x: the corner at beat 4 turns to z, so its decoy carries on along x
    expect(decoys[0].maxX - decoys[0].minX).toBeGreaterThan(decoys[0].maxZ - decoys[0].minZ);
    // beat 7 is in the middle of the x straight from beat 6 to 8: its side road runs along z
    expect(decoys[1].maxZ - decoys[1].minZ).toBeGreaterThan(decoys[1].maxX - decoys[1].minX);
  });
});
