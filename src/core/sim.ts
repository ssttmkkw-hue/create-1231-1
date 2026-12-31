import { AXIS_X, type Axis } from './types';
import { supportedDistance, type Route, type RouteObstacle } from './route';

export type FailCause = 'edge' | 'obstacle';

export interface FailAnalysis {
  /** missed: the due turn was never tapped; early/late: last tap was off; extra: an un-charted tap. */
  kind: 'missed' | 'early' | 'late' | 'extra' | 'unknown';
  turnIndex: number;
  deltaMs: number;
}

export type SimEvent =
  | { type: 'turn'; t: number; x: number; z: number; axis: Axis; turnIndex: number; deltaSec: number | null }
  | { type: 'pickup'; t: number; id: number }
  | { type: 'fail'; t: number; x: number; z: number; cause: FailCause; obstacleId?: number; analysis: FailAnalysis }
  | { type: 'clear'; t: number }
  | { type: 'ignored'; t: number; reason: 'not-moving' | 'dead' | 'cleared' };

export interface SimOptions {
  stepHz?: number;
  /** Pickup reach, measured from the head centre. */
  pickupRadius?: number;
  /** A tap is matched to a charted turn only inside this window (s). */
  judgeWindow?: number;
}

export interface TrailPoint {
  x: number;
  z: number;
  t: number;
}

/**
 * Deterministic gameplay simulation. Time is song time (seconds in the audio file).
 * It advances in fixed steps; inputs are applied at their exact timestamps inside a step
 * and every move is a continuous sweep, so results are identical at any frame rate.
 */
export class Sim {
  readonly route: Route;
  readonly dt: number;
  readonly pickupRadius: number;
  readonly judgeWindow: number;

  time = 0;
  x = 0;
  z = 0;
  axis: Axis = AXIS_X;
  prevX = 0;
  prevZ = 0;
  prevTime = 0;
  alive = true;
  cleared = false;
  /** Head starts moving at this song time (route start, or a practice checkpoint). */
  moveStart = 0;
  trail: TrailPoint[] = [];
  collected = new Set<number>();
  /** Per charted turn: tap offset in seconds, or null if never matched. */
  judgements: (number | null)[] = [];
  firstUnjudged = 0;
  /** Pickups that exist in this run (practice runs from a checkpoint skip earlier ones). */
  availablePickups = 0;
  fail: Extract<SimEvent, { type: 'fail' }> | null = null;
  lateInputClampSec = 0;
  private inputs: number[] = [];
  /** Anchor of the current straight leg: positions are always anchor + (distance - anchorDist), never accumulated. */
  private legX = 0;
  private legZ = 0;
  private legDist = 0;
  private lastTapJudged: { turnIndex: number; delta: number | null } | null = null;

  constructor(route: Route, opts: SimOptions = {}) {
    this.route = route;
    this.dt = 1 / (opts.stepHz ?? 120);
    this.pickupRadius = opts.pickupRadius ?? 0.62;
    this.judgeWindow = opts.judgeWindow ?? 0.2;
    this.reset();
  }

  /** Reset to the route start, or to the ideal position at a checkpoint time. */
  reset(fromTime?: number): void {
    const r = this.route;
    const start = fromTime === undefined ? r.startTime : Math.max(r.startTime, fromTime);
    const p = r.pointAtTime(start);
    // Exactly on a corner the ideal head has just turned: use the outgoing segment.
    let axis = p.axis;
    for (const c of r.corners) {
      if (Math.abs(c.t - start) < 1e-9) axis = c.axisAfter;
    }
    this.moveStart = start;
    this.time = start;
    this.prevTime = start;
    this.x = this.prevX = this.legX = p.x;
    this.z = this.prevZ = this.legZ = p.z;
    this.legDist = r.speed.distanceAt(start);
    this.axis = axis;
    this.alive = true;
    this.cleared = false;
    this.fail = null;
    this.trail = [{ x: p.x, z: p.z, t: start }];
    this.collected = new Set();
    this.judgements = r.turnTimes.map(() => null);
    this.firstUnjudged = r.turnTimes.findIndex((t) => t > start + 1e-9);
    if (this.firstUnjudged < 0) this.firstUnjudged = r.turnTimes.length;
    this.availablePickups = r.pickups.filter((pk) => pk.t >= start).length;
    this.inputs = [];
    this.lastTapJudged = null;
    this.lateInputClampSec = 0;
  }

  /** Rewind the clock so a lead-in (count-in, resume ticks) can run before motion. */
  setClock(t: number): void {
    this.time = Math.min(t, this.time);
    this.prevTime = this.time;
  }

  queueInput(t: number): void {
    // Keep chronological order even if events are delivered out of order.
    let i = this.inputs.length;
    while (i > 0 && this.inputs[i - 1] > t) i--;
    this.inputs.splice(i, 0, t);
  }

  get pendingInputs(): number {
    return this.inputs.length;
  }

  /** Advance to song time `target` in fixed steps. Returns everything that happened. */
  advanceTo(target: number): SimEvent[] {
    const events: SimEvent[] = [];
    let guard = 0;
    while (this.time + this.dt <= target + 1e-9 && guard++ < 100000) {
      this.step(events);
      if (!this.alive || this.cleared) break;
    }
    if (!this.alive || this.cleared) {
      // Inputs after the end of the run are consumed and reported as ignored.
      for (const t of this.inputs) events.push({ type: 'ignored', t, reason: this.cleared ? 'cleared' : 'dead' });
      this.inputs = [];
    }
    return events;
  }

  /** Interpolated head position for rendering at song time `target` (between the last two steps). */
  renderPosition(target: number): { x: number; z: number } {
    if (!this.alive || this.cleared || this.time <= this.prevTime) return { x: this.x, z: this.z };
    // Render one step behind the simulation, blending toward the newest state.
    const a = Math.min(1, Math.max(0, (target - this.time) / this.dt));
    return { x: this.prevX + (this.x - this.prevX) * a, z: this.prevZ + (this.z - this.prevZ) * a };
  }

  private step(events: SimEvent[]): void {
    const stepEnd = this.time + this.dt;
    this.prevX = this.x;
    this.prevZ = this.z;
    this.prevTime = this.time;
    while (this.alive && !this.cleared) {
      const nextInput = this.inputs.length ? this.inputs[0] : Infinity;
      if (nextInput > stepEnd) break;
      let ti = this.inputs.shift() as number;
      if (ti < this.time - 1e-6) {
        // Delivered late (e.g. the event was stuck behind a long frame): apply now.
        this.lateInputClampSec = Math.max(this.lateInputClampSec, this.time - ti);
        ti = this.time;
      }
      this.moveTo(ti, events);
      if (!this.alive || this.cleared) break;
      this.applyTap(ti, events);
    }
    if (this.alive && !this.cleared) this.moveTo(stepEnd, events);
    if (this.alive && !this.cleared) this.time = stepEnd;
  }

  private applyTap(t: number, events: SimEvent[]): void {
    if (t < this.moveStart - 1e-9) {
      events.push({ type: 'ignored', t, reason: 'not-moving' });
      return;
    }
    this.axis = (1 - this.axis) as Axis;
    this.legX = this.x;
    this.legZ = this.z;
    this.legDist = this.route.speed.distanceAt(Math.max(t, this.moveStart));
    this.trail.push({ x: this.x, z: this.z, t });
    // Timing judgement: nearest not-yet-judged charted turn inside the window.
    const times = this.route.turnTimes;
    let best = -1;
    let bestAbs = this.judgeWindow;
    for (let k = this.firstUnjudged; k < times.length; k++) {
      const d = t - times[k];
      if (d < -this.judgeWindow) break;
      if (Math.abs(d) <= bestAbs) {
        best = k;
        bestAbs = Math.abs(d);
      }
    }
    let delta: number | null = null;
    if (best >= 0) {
      delta = t - times[best];
      this.judgements[best] = delta;
      this.firstUnjudged = best + 1;
    }
    this.lastTapJudged = { turnIndex: best, delta };
    events.push({ type: 'turn', t, x: this.x, z: this.z, axis: this.axis, turnIndex: best, deltaSec: delta });
  }

  /** Sweep the head from the current time to `tEnd` along the current axis. */
  private moveTo(tEnd: number, events: SimEvent[]): void {
    const r = this.route;
    if (tEnd <= this.moveStart) {
      this.time = tEnd;
      return;
    }
    // The finish line is a time, not a place: reaching finishTime alive clears the level.
    const tStop = Math.min(tEnd, r.finishTime);
    // (tStop may sit a rounding error before this.time when a tap lands on a step boundary.)
    const tBegin = Math.min(Math.max(this.time, this.moveStart), tStop);
    const d0 = r.speed.distanceAt(tBegin);
    const dEnd = r.speed.distanceAt(tStop);
    const dist = Math.max(0, dEnd - d0);
    const supported = supportedDistance(r.rects, this.x, this.z, this.axis, dist);
    const hit = this.obstacleHit(dist, d0);
    const failDist = Math.min(supported, hit.dist);
    const travel = Math.min(dist, failDist);

    this.collectAlong(travel, d0, events);
    // No failure: use the absolute distance so the result is bit-identical at any step size.
    const along = (failDist <= dist ? d0 + travel : dEnd) - this.legDist;
    if (this.axis === AXIS_X) this.x = this.legX + along;
    else this.z = this.legZ + along;

    if (failDist <= dist) {
      const t = r.speed.timeAtDistance(d0 + travel);
      this.time = t;
      this.alive = false;
      const cause: FailCause = hit.dist <= supported ? 'obstacle' : 'edge';
      this.fail = {
        type: 'fail',
        t,
        x: this.x,
        z: this.z,
        cause,
        obstacleId: cause === 'obstacle' ? hit.id : undefined,
        analysis: this.analyseFail(t),
      };
      events.push(this.fail);
      return;
    }
    this.time = tStop;
    if (tEnd >= r.finishTime) {
      this.cleared = true;
      events.push({ type: 'clear', t: r.finishTime });
    }
  }

  private analyseFail(t: number): FailAnalysis {
    const times = this.route.turnTimes;
    const k = this.firstUnjudged;
    if (k < times.length && times[k] <= t) {
      return { kind: 'missed', turnIndex: k, deltaMs: (t - times[k]) * 1000 };
    }
    const last = this.lastTapJudged;
    if (last && last.delta !== null) {
      return { kind: last.delta < 0 ? 'early' : 'late', turnIndex: last.turnIndex, deltaMs: last.delta * 1000 };
    }
    if (last) return { kind: 'extra', turnIndex: -1, deltaMs: 0 };
    return { kind: 'unknown', turnIndex: -1, deltaMs: 0 };
  }

  private collectAlong(travel: number, d0: number, events: SimEvent[]): void {
    const r = this.route;
    const a0 = this.axis === AXIS_X ? this.x : this.z;
    const perp = this.axis === AXIS_X ? this.z : this.x;
    for (const p of r.pickups) {
      if (this.collected.has(p.id) || p.t < this.moveStart) continue;
      const pa = this.axis === AXIS_X ? p.x : p.z;
      const pp = this.axis === AXIS_X ? p.z : p.x;
      const closest = Math.min(Math.max(pa, a0), a0 + travel);
      const dx = pa - closest;
      const dz = pp - perp;
      if (dx * dx + dz * dz <= this.pickupRadius * this.pickupRadius) {
        this.collected.add(p.id);
        events.push({ type: 'pickup', id: p.id, t: r.speed.timeAtDistance(d0 + Math.max(0, closest - a0)) });
      }
    }
  }

  /** Earliest swept contact between the head circle and a solid obstacle. */
  private obstacleHit(dist: number, d0: number): { dist: number; id: number } {
    const r = this.route;
    let best = Infinity;
    let id = -1;
    const a0 = this.axis === AXIS_X ? this.x : this.z;
    const perp = this.axis === AXIS_X ? this.z : this.x;
    for (const o of r.obstacles) {
      const d = sweepObstacle(o, this.axis, a0, perp, dist, r.headRadius);
      if (d >= best) continue;
      if (o.openTime !== undefined && r.speed.timeAtDistance(d0 + d) >= o.openTime) continue;
      best = d;
      id = o.id;
    }
    return { dist: best, id };
  }
}

/** Distance along the move at which a circle of `headRadius` first touches the obstacle (Infinity = none). */
export function sweepObstacle(
  o: RouteObstacle,
  axis: Axis,
  a0: number,
  perp: number,
  len: number,
  headRadius: number,
): number {
  let entry: number;
  let exit: number;
  if (o.box) {
    const aMin = axis === AXIS_X ? o.box.minX : o.box.minZ;
    const aMax = axis === AXIS_X ? o.box.maxX : o.box.maxZ;
    const pMin = axis === AXIS_X ? o.box.minZ : o.box.minX;
    const pMax = axis === AXIS_X ? o.box.maxZ : o.box.maxX;
    let reach = headRadius;
    if (perp < pMin || perp > pMax) {
      const gap = perp < pMin ? pMin - perp : perp - pMax;
      if (gap >= headRadius) return Infinity;
      reach = Math.sqrt(headRadius * headRadius - gap * gap); // rounded corner of the swept shape
    }
    entry = aMin - reach - a0;
    exit = aMax + reach - a0;
  } else {
    const ca = axis === AXIS_X ? o.x : o.z;
    const cp = axis === AXIS_X ? o.z : o.x;
    const R = o.radius + headRadius;
    const gap = Math.abs(cp - perp);
    if (gap >= R) return Infinity;
    const half = Math.sqrt(R * R - gap * gap);
    entry = ca - half - a0;
    exit = ca + half - a0;
  }
  if (exit < 0 || entry > len) return Infinity;
  return Math.max(0, entry);
}
