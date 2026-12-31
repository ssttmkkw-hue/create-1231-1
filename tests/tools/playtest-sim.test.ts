/**
 * Play-test substitute (run with `npm run playtest`): thousands of attempts by modelled players
 * on the real charts and the real simulation.
 *
 * Player model. For every charted turn the player aims at a mix of two targets:
 *   - by ear:  the note onset (the charted time);
 *   - by eye:  the moment the head reaches the middle of the next corridor.
 * `visual` is the weight of the eye (0 = taps purely to the music, 1 = corrects fully by sight).
 * Gaussian jitter of `sigma` ms is added to every tap. Typical synchronisation-tapping jitter is
 * about 20-40 ms for non-musicians, so 15 / 25 / 35 / 50 ms stand for expert / good / average /
 * casual hands.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { it } from 'vitest';
import { buildRoute, type Route } from '../../src/core/route';
import { DEFAULT_PULL, Sim } from '../../src/core/sim';
import { AXIS_X } from '../../src/core/types';
import { loadChart, shippedLevels } from '../unit/helpers';

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rnd: () => number): number {
  const u = Math.max(1e-12, rnd());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
}

interface Attempt {
  cleared: boolean;
  failTime: number | null;
  cause: string | null;
  /** Largest distance between a tap and its note, for taps that were judged (ms). */
  worstSyncMs: number;
}

/**
 * One modelled attempt, played turn by turn against the real simulation so the player reacts to
 * where the head actually is (including the resonance pull).
 */
export function playAttempt(route: Route, sigmaSec: number, visual: number, rnd: () => number, pull: number): Attempt {
  const sim = new Sim(route, { pull });
  sim.setClock(sim.moveStart - 0.25);
  const v = route.speed.speedAt(route.startTime);
  let worst = 0;
  for (let k = 0; k < route.corners.length && sim.alive && !sim.cleared; k++) {
    const c = route.corners[k];
    // by eye: when the head, on its present line, reaches the middle of the next leg
    const alongX = c.axisAfter !== AXIS_X;
    const remaining = alongX ? c.x - sim.x : c.z - sim.z;
    const bySight = Math.max(sim.time, sim.moveStart) + remaining / v;
    const tap = (1 - visual) * c.t + visual * bySight + sigmaSec * gauss(rnd);
    const at = Math.max(tap, sim.time + 1e-4);
    sim.queueInput(at);
    sim.advanceTo(at + 0.1 + sim.dt); // an early tap turns up to pull x 200 ms later
    if (sim.alive) worst = Math.max(worst, Math.abs(at - c.t) * 1000);
  }
  if (sim.alive && !sim.cleared) sim.advanceTo(route.finishTime + 0.5);
  return { cleared: sim.cleared, failTime: sim.fail ? sim.fail.t : null, cause: sim.fail ? sim.fail.cause : null, worstSyncMs: worst };
}

const RUNS = Number(process.env.PLAYTEST_RUNS ?? 300);
const PULLS = (process.env.PLAYTEST_PULLS ?? `0,${DEFAULT_PULL}`).split(',').map(Number);
const VISUALS = [0, 0.5, 1];
const SIGMAS = [15, 25, 35, 50];

it(
  'simulates modelled players',
  () => {
    const out: Record<string, unknown> = {};
    for (const id of shippedLevels()) {
      const chart = loadChart(id);
      const route = buildRoute(chart);
      const phrases = chart.phrases.map((p) => ({ id: p.id, t: route.tempo.beatToSec(p.beat) }));
      const rows: Record<string, unknown>[] = [];
      for (const pull of PULLS) {
        for (const visual of VISUALS) {
          for (const sigma of SIGMAS) {
            const rnd = mulberry(1000 + Math.round(visual * 10) * 97 + sigma);
            let clears = 0;
            const progress: number[] = [];
            const deaths: Record<string, number> = {};
            const causes: Record<string, number> = {};
            let sync = 0;
            for (let r = 0; r < RUNS; r++) {
              const res = playAttempt(route, sigma / 1000, visual, rnd, pull);
              sync = Math.max(sync, res.worstSyncMs);
              if (res.cleared) {
                clears++;
                progress.push(1);
              } else {
                const t = res.failTime ?? route.finishTime;
                progress.push(Math.max(0, (t - route.startTime) / (route.finishTime - route.startTime)));
                let ph = phrases[0].id;
                for (const p of phrases) if (p.t <= t) ph = p.id;
                deaths[ph] = (deaths[ph] ?? 0) + 1;
                const cause = res.cause ?? 'edge';
                causes[cause] = (causes[cause] ?? 0) + 1;
              }
            }
            progress.sort((x, y) => x - y);
            rows.push({ pull, visual, sigmaMs: sigma, clearRate: +(clears / RUNS).toFixed(3), medianProgress: +progress[Math.floor(RUNS / 2)].toFixed(3), worstSyncMs: Math.round(sync), deaths, causes });
          }
        }
      }
      out[id] = rows;
    }
    const dir = join(process.cwd(), 'docs', 'qa');
    mkdirSync(dir, { recursive: true });
    const file = process.env.PLAYTEST_OUT ?? 'playtest-sim.json';
    writeFileSync(join(dir, file), JSON.stringify({ runsPerCell: RUNS, model: 'tap = (1 - visual) * note onset + visual * sight target + N(0, sigma)', levels: out }, null, 1));
  },
  1_800_000,
);
