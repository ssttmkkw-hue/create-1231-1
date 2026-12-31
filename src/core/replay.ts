import { Sim, type SimEvent, type SimOptions } from './sim';
import type { Route } from './route';

export interface ReplayOptions extends SimOptions {
  /** Display frame rate driving advanceTo (the sim itself stays fixed-step). */
  frameHz?: number;
  /** Frame stalls: at song time `at`, the next frame arrives `length` seconds late. */
  stalls?: { at: number; length: number }[];
  /** Start from a practice checkpoint. */
  fromTime?: number;
}

export interface ReplayResult {
  sim: Sim;
  events: SimEvent[];
  cleared: boolean;
  failTime: number | null;
}

/** Run a whole attempt offline with the given tap times (song seconds). */
export function runReplay(route: Route, inputs: number[], opts: ReplayOptions = {}): ReplayResult {
  const sim = new Sim(route, opts);
  if (opts.fromTime !== undefined) sim.reset(opts.fromTime);
  const frame = 1 / (opts.frameHz ?? 60);
  const stalls = [...(opts.stalls ?? [])].sort((a, b) => a.at - b.at);
  const queue = [...inputs].sort((a, b) => a - b);
  const events: SimEvent[] = [];
  let t = sim.moveStart - 0.25;
  sim.setClock(t);
  const end = route.finishTime + 0.5;
  while (t < end && sim.alive && !sim.cleared) {
    let next = t + frame;
    if (stalls.length && stalls[0].at <= next) next += (stalls.shift() as { length: number }).length;
    // Inputs are delivered just before the frame that follows them, as in a browser.
    while (queue.length && queue[0] <= next) sim.queueInput(queue.shift() as number);
    events.push(...sim.advanceTo(next));
    t = next;
  }
  // Anything tapped after the run ended is still delivered, and must be ignored.
  if (queue.length) {
    for (const q of queue) sim.queueInput(q);
    events.push(...sim.advanceTo(t + frame));
  }
  return { sim, events, cleared: sim.cleared, failTime: sim.fail ? sim.fail.t : null };
}

/** Charted turn times strictly after `fromTime` (a checkpoint that sits on a turn starts already turned). */
export function perfectInputs(route: Route, fromTime = -Infinity): number[] {
  return route.turnTimes.filter((t) => t > fromTime + 1e-9);
}
