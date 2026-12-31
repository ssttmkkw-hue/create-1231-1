import { describe, expect, it } from 'vitest';
import { buildRoute } from '../../src/core/route';
import { perfectInputs, runReplay } from '../../src/core/replay';
import { DEFAULT_PULL, Sim } from '../../src/core/sim';
import { miniChart } from './helpers';

const route = buildRoute(miniChart());
const perfect = perfectInputs(route);

describe('simulation', () => {
  it('clears with perfect inputs at 30, 60, 120 and 144 fps with identical results', () => {
    const ref = runReplay(route, perfect, { frameHz: 60 });
    expect(ref.cleared).toBe(true);
    expect(ref.sim.collected.size).toBe(2);
    for (const frameHz of [30, 60, 120, 144, 17]) {
      const r = runReplay(route, perfect, { frameHz });
      expect(r.cleared).toBe(true);
      expect(r.sim.collected.size).toBe(2);
      expect(r.sim.trail.map((p) => [p.x, p.z])).toEqual(ref.sim.trail.map((p) => [p.x, p.z]));
    }
  });

  it('is independent of the internal step rate', () => {
    for (const stepHz of [30, 60, 120, 240]) {
      const r = runReplay(route, perfect.map((t) => t + 0.05), { stepHz });
      expect(r.cleared).toBe(true);
      expect(r.sim.trail[1].x).toBeCloseTo(12 + 0.05 * 6 * (1 - DEFAULT_PULL), 9);
      const raw = runReplay(route, perfect.map((t) => t + 0.05), { stepHz, pull: 0 });
      expect(raw.sim.trail[1].x).toBeCloseTo(12 + 0.05 * 6, 9);
    }
  });

  it('survives frame stalls because moves are swept, not sampled', () => {
    const stalls = [{ at: route.turnTimes[1] - 0.2, length: 0.4 }, { at: route.turnTimes[3] + 0.1, length: 0.25 }];
    const r = runReplay(route, perfect, { frameHz: 30, stalls });
    expect(r.cleared).toBe(true);
  });

  it('fails a missed turn at the pad edge, at the same time for every frame rate', () => {
    const inputs = perfect.slice(0, 2); // third turn never tapped
    const expected = route.turnTimes[2] + 0.84 / 6;
    for (const frameHz of [30, 60, 120]) {
      const r = runReplay(route, inputs, { frameHz });
      expect(r.cleared).toBe(false);
      expect(r.failTime).toBeCloseTo(expected, 6);
      expect(r.sim.fail?.cause).toBe('edge');
      expect(r.sim.fail?.analysis.kind).toBe('missed');
      expect(r.sim.fail?.analysis.turnIndex).toBe(2);
    }
  });

  it('accepts taps inside the corridor tolerance and fails outside it', () => {
    const shift = (d: number) => perfect.map((t, i) => (i === 1 ? t + d : t));
    expect(runReplay(route, shift(0.12)).cleared).toBe(true);
    expect(runReplay(route, shift(-0.12)).cleared).toBe(true);
    const late = runReplay(route, shift(0.17));
    expect(late.cleared).toBe(false);
    expect(late.sim.fail?.analysis.kind).toBe('missed'); // fell before the late tap arrived
    const early = runReplay(route, shift(-0.17));
    expect(early.cleared).toBe(false);
    expect(early.sim.fail?.analysis.kind).toBe('early');
    expect(early.sim.fail?.analysis.deltaMs).toBeCloseTo(-170, 3);
  });

  it('ignores taps before the head moves, after failure and after the clear', () => {
    const r = runReplay(route, [route.startTime - 0.1, ...perfect, route.finishTime + 0.1]);
    expect(r.cleared).toBe(true);
    expect(r.events.filter((e) => e.type === 'ignored')).toHaveLength(2);
    expect(r.sim.trail).toHaveLength(1 + perfect.length);

    const dead = runReplay(route, [perfect[0], perfect[0] + 0.5, perfect[0] + 2, perfect[0] + 2.1]);
    expect(dead.cleared).toBe(false);
    // taps after the fall cannot rescue the head
    expect(dead.sim.alive).toBe(false);
    expect(dead.sim.trail.length).toBeLessThanOrEqual(3);
  });

  it('lets the player turn anywhere that is supported, not only at chart markers', () => {
    // double tap in the middle of the first lane: sidestep and return within the lane width
    const t0 = route.startTime + 0.5;
    const r = runReplay(route, [t0, t0 + 0.05, ...perfect.map((t) => t - 0.05)]);
    expect(r.sim.trail[1].x).toBeCloseTo(3, 9);
    expect(r.sim.trail[2].z).toBeCloseTo(0.3, 9);
    expect(r.sim.fail?.t ?? Infinity).toBeGreaterThan(perfect[0]);
  });

  it('judges timing only for charted turns and never double counts', () => {
    const r = runReplay(route, perfect.map((t, i) => t + (i === 0 ? -0.06 : 0.03)));
    expect(r.cleared).toBe(true);
    const j = r.sim.judgements;
    expect(j[0]).toBeCloseTo(-0.06, 9);
    expect(j[1]).toBeCloseTo(0.03, 9);
    expect(j.every((d) => d !== null)).toBe(true);
  });

  it('collects each pickup once per run and misses it when too far off-centre', () => {
    const r = runReplay(route, perfect);
    expect(r.events.filter((e) => e.type === 'pickup')).toHaveLength(2);
    // turn 0 very late: travelling the next lane 0.78 off-centre misses the pickup on it? (pickup 1 is on lane 3)
    const off = runReplay(route, perfect.map((t, i) => (i === 2 ? t + 0.125 : t)), { pull: 0 });
    expect(off.cleared).toBe(true);
    expect(off.sim.collected.has(1)).toBe(false);
  });

  it('resolves a finish/failure race in time order', () => {
    // No final turn: with the head still on the last-but-one lane it runs off before the finish.
    const r = runReplay(route, perfect.slice(0, 5));
    expect(r.cleared).toBe(false);
    expect(r.events.filter((e) => e.type === 'clear')).toHaveLength(0);
    // perfect run: exactly one clear, no fail
    const ok = runReplay(route, perfect);
    expect(ok.events.filter((e) => e.type === 'clear')).toHaveLength(1);
    expect(ok.events.filter((e) => e.type === 'fail')).toHaveLength(0);
  });

  it('starts practice runs from the ideal position at a checkpoint', () => {
    const cp = route.tempo.beatToSec(8);
    const r = runReplay(route, perfectInputs(route, cp), { fromTime: cp });
    expect(r.cleared).toBe(true);
    expect(r.sim.availablePickups).toBe(1);
    expect(r.sim.collected.size).toBe(1);
    expect(r.sim.judgements.slice(0, 3)).toEqual([null, null, null]);
  });

  it('applies late-delivered inputs immediately instead of rewinding', () => {
    const sim = new Sim(route);
    sim.setClock(route.startTime - 0.1);
    sim.advanceTo(route.startTime + 1);
    sim.queueInput(route.startTime + 0.5); // delivered half a second late
    const ev = sim.advanceTo(route.startTime + 1.05);
    const turn = ev.find((e) => e.type === 'turn');
    expect(turn && turn.t).toBeGreaterThanOrEqual(route.startTime + 1 - 1e-9);
    expect(sim.lateInputClampSec).toBeGreaterThan(0.4);
  });
});

describe('resonance pull', () => {
  const v = 6;
  /** Replays tap by tap and returns the head position right after each turn. */
  const play = (taps: number[], pull: number) => {
    const sim = new Sim(route, { pull });
    sim.setClock(route.startTime - 0.1);
    const after: { x: number; z: number; t: number }[] = [];
    for (const t of taps) {
      sim.queueInput(t);
      sim.advanceTo(t + sim.dt);
      after.push({ x: sim.x, z: sim.z, t: sim.time });
    }
    return { sim, after };
  };

  it('slides a late turn half-way back to the ideal track and keeps the head in time with the song', () => {
    const late = 0.08;
    const { sim, after } = play([perfect[0] + late], 0.5);
    const ideal = route.pointAtTime(after[0].t);
    // without the pull the head would run 0.48 past the centre line; with it, 0.24
    expect(after[0].x - ideal.x).toBeCloseTo(late * v * 0.5, 9);
    // progress along the journey is exactly that of a perfect run: x + z is unchanged
    expect(after[0].x + after[0].z).toBeCloseTo(ideal.x + ideal.z, 9);
    // the ribbon's corner lies on the old leg's line and on the new leg's line
    expect(sim.trail[1].z).toBeCloseTo(sim.trail[0].z, 9);
    expect(sim.trail[1].x).toBeCloseTo(after[0].x, 9);
  });

  it('lets an early tap take effect half-way toward its note', () => {
    const early = 0.08;
    const sim = new Sim(route, { pull: 0.5 });
    sim.setClock(route.startTime - 0.1);
    sim.queueInput(perfect[0] - early);
    const ev = sim.advanceTo(perfect[0] + 0.05);
    const turn = ev.find((e) => e.type === 'turn');
    expect(turn && turn.t).toBeCloseTo(perfect[0] - early / 2, 9);
    expect(turn && turn.type === 'turn' && turn.deltaSec).toBeCloseTo(-early, 9); // judged on the real tap
    expect(sim.trail[1].x).toBeCloseTo(12 - (early / 2) * v, 9);
    expect(sim.judgements[0]).toBeCloseTo(-early, 9);
    // still exactly in time with the song
    const ideal = route.pointAtTime(sim.time);
    expect(sim.x + sim.z).toBeCloseTo(ideal.x + ideal.z, 9);
  });

  it('turns at once when a second tap arrives while an early turn is pending', () => {
    const sim = new Sim(route, { pull: 0.5 });
    sim.setClock(route.startTime - 0.1);
    sim.queueInput(perfect[0] - 0.1);
    sim.queueInput(perfect[0] - 0.09); // 10 ms later, before the scheduled turn at -50 ms
    const ev = sim.advanceTo(perfect[0] - 0.08);
    const turns = ev.filter((e) => e.type === 'turn');
    expect(turns).toHaveLength(2);
    expect(turns[0].t).toBeCloseTo(perfect[0] - 0.09, 9);
    expect(turns[1].t).toBeCloseTo(perfect[0] - 0.09, 9);
  });

  it('reports the slide on the turn event and leaves un-charted turns alone', () => {
    const sim = new Sim(route, { pull: 0.5 });
    sim.setClock(route.startTime - 0.1);
    sim.queueInput(perfect[0] + 0.05);
    const turn = sim.advanceTo(perfect[0] + 0.1).find((e) => e.type === 'turn');
    expect(turn && turn.type === 'turn' && turn.pullX).toBeCloseTo(-0.15, 9);
    expect(turn && turn.type === 'turn' && turn.pullZ).toBeCloseTo(0.15, 9);
    // a tap in the middle of a straight is not near any charted turn: no pull, and it falls off
    const stray = new Sim(route, { pull: 0.5 });
    stray.setClock(route.startTime - 0.1);
    stray.queueInput(route.startTime + 0.9);
    const ev = stray.advanceTo(route.startTime + 1.5);
    const t2 = ev.find((e) => e.type === 'turn');
    expect(t2 && t2.type === 'turn' && [t2.turnIndex, t2.pullX, t2.pullZ]).toEqual([-1, 0, 0]);
    expect(stray.alive).toBe(false);
  });

  it('stops alternating errors from piling up', () => {
    // late, early, late, early...: each one alone is well inside the +/-140 ms window
    const taps = perfect.map((t, i) => t + (i % 2 === 0 ? 0.07 : -0.07));
    const raw = runReplay(route, taps, { pull: 0 });
    expect(raw.cleared).toBe(false); // the errors add up sideways and the ribbon walks off
    const pulled = runReplay(route, taps, { pull: 0.5 });
    expect(pulled.cleared).toBe(true);
    for (const frameHz of [30, 60, 144]) {
      const again = runReplay(route, taps, { pull: 0.5, frameHz });
      expect(again.sim.trail.map((p) => [p.x, p.z])).toEqual(pulled.sim.trail.map((p) => [p.x, p.z]));
    }
  });

  it('never rescues a tap outside the window', () => {
    const shift = (d: number) => perfect.map((t, i) => (i === 1 ? t + d : t));
    expect(runReplay(route, shift(-0.17), { pull: 1 }).cleared).toBe(false);
    expect(runReplay(route, shift(0.17), { pull: 1 }).cleared).toBe(false);
    expect(runReplay(route, shift(0.13), { pull: 1 }).cleared).toBe(true);
  });

  it('uses the chart override when present', () => {
    const custom = buildRoute(miniChart({ meta: { headRadius: 0.2, finishPadBeats: 2, pull: 0.25 } }));
    expect(new Sim(custom).pull).toBe(0.25);
    expect(new Sim(route).pull).toBe(DEFAULT_PULL);
  });
});

describe('obstacles', () => {
  it('collides using the head radius with a continuous sweep', () => {
    const chart = miniChart({
      tolerance: [{ beat: 0, ms: 400 }],
      obstacles: [{ beat: 2, lateral: 0.9, radius: 0.3, kind: 'planter' }],
    });
    const r2 = buildRoute(chart);
    const ok = runReplay(r2, perfectInputs(r2));
    expect(ok.cleared).toBe(true);
    // sidestep 0.45 toward the obstacle: gap 0.45 < 0.3 + 0.2 -> hit
    const t0 = r2.startTime + 0.2;
    for (const frameHz of [30, 60, 120]) {
      const hit = runReplay(r2, [t0, t0 + 0.075, ...perfectInputs(r2)], { frameHz });
      expect(hit.cleared).toBe(false);
      expect(hit.sim.fail?.cause).toBe('obstacle');
      const dz = 0.9 - 0.45;
      const expectX = 6 - Math.sqrt(0.5 * 0.5 - dz * dz);
      expect(hit.sim.fail?.x).toBeCloseTo(expectX, 6);
    }
  });

  it('timed gates are solid until they open', () => {
    const gate = { beat: 3, lateral: 0, radius: 0, kind: 'gate', halfDepth: 0.2, halfSpan: 0.84 };
    const open = buildRoute(miniChart({ obstacles: [{ ...gate, opensAtBeat: 1 }] }));
    expect(runReplay(open, perfectInputs(open)).cleared).toBe(true);
    const closed = buildRoute(miniChart({ obstacles: [{ ...gate, opensAtBeat: 3.5 }] }));
    const r = runReplay(closed, perfectInputs(closed));
    expect(r.sim.fail?.cause).toBe('obstacle');
    expect(r.sim.fail?.x).toBeCloseTo(9 - 0.2 - 0.2, 6);
  });
});
