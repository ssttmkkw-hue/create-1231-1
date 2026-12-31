import { AXIS_X, type Chart } from './types';
import { buildRoute, isSupported, type Route } from './route';
import { Sim } from './sim';

export interface ValidationReport {
  errors: string[];
  warnings: string[];
  stats: {
    turns: number;
    durationSec: number;
    lengthUnits: number;
    minSegmentSec: number;
    minToleranceMs: number;
    maxToleranceMs: number;
    medianIntervalSec: number;
    pickups: number;
    obstacles: number;
    lateralSpread: number;
  };
}

/** Structural and geometric validation of a chart (also run in CI for every shipped level). */
export function validateChart(chart: Chart): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const stats = {
    turns: 0,
    durationSec: 0,
    lengthUnits: 0,
    minSegmentSec: Infinity,
    minToleranceMs: Infinity,
    maxToleranceMs: 0,
    medianIntervalSec: 0,
    pickups: 0,
    obstacles: 0,
    lateralSpread: 0,
  };
  const fail = (m: string) => errors.push(m);

  if (chart.format !== 'resonant-atlas-chart') fail(`unknown format ${String(chart.format)}`);
  if (chart.version !== 1) fail(`unsupported chart version ${String(chart.version)}`);
  if (!chart.tempoMap?.length) fail('tempo map missing');
  if (!chart.speedMap?.length) fail('speed map missing');
  if (!chart.tolerance?.length) fail('tolerance map missing');
  if (!chart.audio?.files?.length) fail('no audio files');
  if (errors.length) return { errors, warnings, stats };

  for (const p of chart.tempoMap) if (!(p.bpm > 20 && p.bpm < 400)) fail(`bad bpm ${p.bpm}`);
  for (const p of chart.speedMap) if (!(p.unitsPerSec > 0)) fail(`bad speed ${p.unitsPerSec}`);
  if (!(chart.finishBeat > chart.startBeat)) fail('finish must come after start');

  const beats = chart.turns.map((t) => t.beat);
  for (let i = 0; i < beats.length; i++) {
    if (!Number.isFinite(beats[i])) fail(`turn ${i} has no beat`);
    if (i > 0 && beats[i] <= beats[i - 1]) fail(`turn ${i} (beat ${beats[i]}) is not after turn ${i - 1}`);
  }
  if (beats.length && beats[0] <= chart.startBeat) fail('first turn must come after the start (lead-in)');
  if (beats.length && beats[beats.length - 1] >= chart.finishBeat) fail('last turn must come before the finish');
  if (errors.length) return { errors, warnings, stats };

  const route: Route = buildRoute(chart);
  const tempo = route.tempo;
  stats.turns = beats.length;
  stats.durationSec = route.finishTime - route.startTime;
  stats.lengthUnits = route.length;
  stats.pickups = route.pickups.length;
  stats.obstacles = route.obstacles.length;

  // Safe lead-in: at least 1.2 s from the start of motion to the first turn.
  if (route.turnTimes.length && route.turnTimes[0] - route.startTime < 1.2) {
    fail(`lead-in before the first turn is only ${(route.turnTimes[0] - route.startTime).toFixed(2)} s`);
  }
  if (tempo.beatToSec(chart.finishBeat) > chart.audio.durationSec - 1.0) fail('finish is too close to the end of the audio');
  if (tempo.beatToSec(chart.startBeat - chart.countInBeats) < chart.audio.syncOnsetSec - 0.02) {
    fail('count-in starts before the sync marker');
  }

  const intervals: number[] = [];
  route.segments.forEach((s, i) => {
    const len = s.axis === AXIS_X ? s.x1 - s.x0 : s.z1 - s.z0;
    if (!(len > 0)) fail(`segment ${i} has non-positive length`);
    const dur = s.t1 - s.t0;
    if (i > 0 && i < route.segments.length - 1) {
      intervals.push(dur);
      stats.minSegmentSec = Math.min(stats.minSegmentSec, dur);
      // Minimum spacing: neighbouring corner pads must not merge into one blob.
      const need = route.segments[i - 1].halfWidth + route.segments[i + 1].halfWidth;
      if (len < need - 1e-6) {
        fail(`segment ${i} (beat ${chart.turns[i - 1].beat}) is ${len.toFixed(2)} long but corner pads need ${need.toFixed(2)}`);
      }
    }
    if (s.halfWidth < route.headRadius * 1.5) fail(`segment ${i} is narrower than the head`);
  });
  intervals.sort((a, b) => a - b);
  stats.medianIntervalSec = intervals.length ? intervals[intervals.length >> 1] : 0;
  for (const c of route.corners) {
    stats.minToleranceMs = Math.min(stats.minToleranceMs, c.toleranceSec * 1000);
    stats.maxToleranceMs = Math.max(stats.maxToleranceMs, c.toleranceSec * 1000);
  }

  // Corridor connectivity: sample the ideal path densely; every point must be supported.
  const step = 0.01;
  for (let t = route.startTime; t <= route.finishTime; t += step) {
    const p = route.pointAtTime(t);
    if (!isSupported(route.rects, p.x, p.z)) {
      fail(`ideal path leaves the corridor at t=${t.toFixed(2)}`);
      break;
    }
  }

  // Phrases and checkpoints.
  let prevPhrase = -Infinity;
  for (const ph of chart.phrases) {
    if (ph.beat <= prevPhrase) fail(`phrase ${ph.id} is out of order`);
    prevPhrase = ph.beat;
    if (ph.beat < chart.startBeat || ph.beat >= chart.finishBeat) fail(`phrase ${ph.id} outside the level`);
    if (ph.checkpoint) {
      const t = tempo.beatToSec(ph.beat);
      const next = route.turnTimes.find((tt) => tt > t - 1e-9);
      if (next !== undefined && next - t < 0.5 && Math.abs(next - t) > 1e-6) {
        warnings.push(`checkpoint ${ph.id} is only ${(next - t).toFixed(2)} s before a turn`);
      }
    }
  }
  if (!chart.phrases.length) fail('no phrases');

  // Pickups: reachable on the ideal path, at safe positions away from corners.
  for (const p of route.pickups) {
    if (p.beat <= chart.startBeat || p.beat >= chart.finishBeat) fail(`pickup at beat ${p.beat} is outside the level`);
    const nearest = Math.min(...route.turnTimes.map((t) => Math.abs(t - p.t)), Infinity);
    if (nearest < 0.12) fail(`pickup at beat ${p.beat} is ${Math.round(nearest * 1000)} ms from a turn (unsafe)`);
    if (!isSupported(route.rects, p.x, p.z)) fail(`pickup at beat ${p.beat} is off the path`);
  }

  // Obstacles: must leave clearance on the ideal path; timed gates need a safe window.
  for (const o of route.obstacles) {
    const tol = route.toleranceMsAtBeat(o.beat) / 1000;
    if (o.openTime !== undefined) {
      const window = o.t - o.openTime;
      if (window < Math.max(0.6, tol * 3)) fail(`gate at beat ${o.beat} opens only ${window.toFixed(2)} s before arrival`);
    } else {
      const lateral = Math.abs(chart.obstacles[o.id].lateral);
      const clearance = lateral - o.radius - route.headRadius;
      if (clearance < 0.25) fail(`obstacle at beat ${o.beat} leaves only ${clearance.toFixed(2)} clearance on the ideal path`);
    }
  }

  // Scenery cues must sit on the timeline.
  for (const c of chart.cues) {
    if (c.beat < chart.startBeat - chart.countInBeats - 1e-6 || c.beat > chart.finishBeat + 16) {
      warnings.push(`cue ${c.type} at beat ${c.beat} is outside the song`);
    }
  }

  // Final cadence alignment: the finish must sit on a bar line of the tempo grid.
  const bar = chart.meter.beatsPerBar;
  if (Math.abs(chart.finishBeat / bar - Math.round(chart.finishBeat / bar)) > 1e-6) {
    warnings.push(`finish beat ${chart.finishBeat} is not on a downbeat`);
  }

  // Lateral spread of the route around its main diagonal (drives scenery envelope).
  let lo = Infinity;
  let hi = -Infinity;
  for (const c of route.corners) {
    lo = Math.min(lo, c.x - c.z);
    hi = Math.max(hi, c.x - c.z);
  }
  stats.lateralSpread = route.corners.length ? (hi - lo) / Math.SQRT2 : 0;

  // Perfect-input replay must clear and collect everything without touching an obstacle.
  const sim = new Sim(route);
  for (const t of route.turnTimes) sim.queueInput(t);
  sim.setClock(route.startTime - 0.5);
  sim.advanceTo(route.finishTime + 1);
  if (!sim.cleared) {
    fail(`perfect replay fails at t=${sim.fail?.t.toFixed(2)} (${sim.fail?.cause})`);
  } else if (sim.collected.size !== route.pickups.length) {
    fail(`perfect replay collects ${sim.collected.size}/${route.pickups.length} pickups`);
  }
  return { errors, warnings, stats };
}

export function assertValidChart(raw: unknown): Chart {
  const chart = raw as Chart;
  const rep = validateChart(chart);
  if (rep.errors.length) throw new Error(`Invalid chart: ${rep.errors.slice(0, 3).join('; ')}`);
  return chart;
}
