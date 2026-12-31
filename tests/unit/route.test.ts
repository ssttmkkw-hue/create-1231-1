import { describe, expect, it } from 'vitest';
import { buildRoute, isSupported, supportedDistance } from '../../src/core/route';
import { validateChart } from '../../src/core/validate';
import { AXIS_X, AXIS_Z } from '../../src/core/types';
import { miniChart } from './helpers';

describe('route geometry', () => {
  const route = buildRoute(miniChart());

  it('derives segment lengths from speed x interval', () => {
    expect(route.segments).toHaveLength(7);
    expect(route.segments[0].x1 - route.segments[0].x0).toBeCloseTo(12, 9); // 4 beats = 2 s at 6 u/s
    expect(route.segments[1].axis).toBe(AXIS_Z);
    expect(route.segments[1].z1 - route.segments[1].z0).toBeCloseTo(6, 9);
    expect(route.length).toBeCloseTo(6 * 8, 9);
  });

  it('derives corridor half-width from the timing tolerance', () => {
    expect(route.segments[0].halfWidth).toBeCloseTo(0.84, 9);
    expect(route.corners[0].toleranceSec).toBeCloseTo(0.14, 9);
  });

  it('joins corners with a full square pad', () => {
    const c = route.corners[0];
    const w = route.segments[0].halfWidth;
    for (const [dx, dz] of [[w, w], [w, -w], [-w, w], [-w, -w]]) {
      expect(isSupported(route.rects, c.x + dx * 0.99, c.z + dz * 0.99)).toBe(true);
    }
    expect(isSupported(route.rects, c.x + w * 1.05, c.z)).toBe(false);
    expect(isSupported(route.rects, c.x, c.z - w * 1.05)).toBe(false);
  });

  it('follows the ideal path through time', () => {
    const p = route.pointAtTime(route.turnTimes[0] + 0.5);
    expect(p.axis).toBe(AXIS_Z);
    expect(p.x).toBeCloseTo(12, 9);
    expect(p.z).toBeCloseTo(3, 9);
  });

  it('produces a closed staircase outline with the corridor area', () => {
    const poly = route.outlineBetween(-Infinity, Infinity);
    let area = 0;
    for (let i = 0; i < poly.length; i++) {
      const [x0, z0] = poly[i];
      const [x1, z1] = poly[(i + 1) % poly.length];
      area += x0 * z1 - x1 * z0;
      // every outline edge is axis aligned
      expect(Math.min(Math.abs(x0 - x1), Math.abs(z0 - z1))).toBeLessThan(1e-9);
    }
    const w = 0.84;
    const centreline = 6 * 9 + route.startPad + w; // start pad + 9 s of travel incl. finish pad + end cap
    expect(Math.abs(area) / 2).toBeCloseTo(centreline * 2 * w, 6);
  });

  it('sweeps support exactly', () => {
    const w = 0.84;
    expect(supportedDistance(route.rects, 0, 0, AXIS_X, 5)).toBe(Infinity);
    // running straight past the first corner: support ends at the far edge of the corner pad
    expect(supportedDistance(route.rects, 10, 0, AXIS_X, 10)).toBeCloseTo(2 + w, 6);
    // turning early by 1 unit: the +Z lane is not under the head yet
    expect(supportedDistance(route.rects, 11, 0, AXIS_Z, 3)).toBeCloseTo(w, 6);
    // off the path entirely
    expect(supportedDistance(route.rects, 5, 5, AXIS_X, 1)).toBe(0);
  });
});

describe('chart validation', () => {
  it('accepts the mini chart', () => {
    const rep = validateChart(miniChart());
    expect(rep.errors).toEqual([]);
    expect(rep.stats.turns).toBe(6);
    expect(rep.stats.minToleranceMs).toBeCloseTo(140, 6);
  });

  it('rejects unordered or overlapping turns', () => {
    expect(validateChart(miniChart({ turns: [{ beat: 4 }, { beat: 4 }] })).errors.length).toBeGreaterThan(0);
    expect(validateChart(miniChart({ turns: [{ beat: 6 }, { beat: 4 }] })).errors.length).toBeGreaterThan(0);
  });

  it('rejects turns closer than the corner pads allow', () => {
    const rep = validateChart(miniChart({ turns: [4, 4.4, 8, 10, 12, 14].map((beat) => ({ beat })) }));
    expect(rep.errors.join(' ')).toMatch(/corner pads/);
  });

  it('rejects a missing lead-in, unsafe pickups and tight obstacles', () => {
    expect(validateChart(miniChart({ turns: [{ beat: 1 }, { beat: 6 }] })).errors.join(' ')).toMatch(/lead-in/);
    expect(validateChart(miniChart({ pickups: [{ beat: 4.05 }] })).errors.join(' ')).toMatch(/unsafe/);
    const obstacle = { beat: 2, lateral: 0.3, radius: 0.2, kind: 'post' };
    expect(validateChart(miniChart({ obstacles: [obstacle] })).errors.join(' ')).toMatch(/clearance|replay/);
  });

  it('requires timed gates to open with a safe window', () => {
    const gate = { beat: 3, lateral: 0, radius: 0, kind: 'gate', halfDepth: 0.2, halfSpan: 0.84, opensAtBeat: 2.8 };
    expect(validateChart(miniChart({ obstacles: [gate] })).errors.join(' ')).toMatch(/gate/);
    expect(validateChart(miniChart({ obstacles: [{ ...gate, opensAtBeat: 0.5 }] })).errors).toEqual([]);
  });

  it('rejects unknown formats and versions', () => {
    expect(validateChart({ ...miniChart(), version: 2 as never }).errors.length).toBeGreaterThan(0);
    expect(validateChart({ ...miniChart(), format: 'x' as never }).errors.length).toBeGreaterThan(0);
  });
});
