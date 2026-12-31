/** Tempo and speed maps: beats <-> seconds <-> distance, all piecewise linear. */

export class TempoMap {
  private pts: { beat: number; bpm: number; sec: number }[];

  constructor(points: { beat: number; bpm: number }[], beatZeroSec: number) {
    if (!points.length) throw new Error('tempo map is empty');
    const sorted = [...points].sort((a, b) => a.beat - b.beat);
    // Seconds are anchored so that beat 0 lands exactly on beatZeroSec.
    this.pts = sorted.map((p) => ({ ...p, sec: 0 }));
    for (let i = 1; i < this.pts.length; i++) {
      const prev = this.pts[i - 1];
      this.pts[i].sec = prev.sec + ((this.pts[i].beat - prev.beat) * 60) / prev.bpm;
    }
    const zero = this.rawBeatToSec(0);
    for (const p of this.pts) p.sec += beatZeroSec - zero;
  }

  private rawBeatToSec(beat: number): number {
    const p = this.segmentForBeat(beat);
    return p.sec + ((beat - p.beat) * 60) / p.bpm;
  }

  private segmentForBeat(beat: number) {
    let cur = this.pts[0];
    for (const p of this.pts) {
      if (p.beat <= beat) cur = p;
      else break;
    }
    return cur;
  }

  beatToSec(beat: number): number {
    return this.rawBeatToSec(beat);
  }

  secToBeat(sec: number): number {
    let cur = this.pts[0];
    for (const p of this.pts) {
      if (p.sec <= sec) cur = p;
      else break;
    }
    return cur.beat + ((sec - cur.sec) * cur.bpm) / 60;
  }

  bpmAtBeat(beat: number): number {
    return this.segmentForBeat(beat).bpm;
  }
}

/** Distance travelled is the integral of speed over song time. */
export class SpeedMap {
  private pts: { sec: number; speed: number; dist: number }[];

  constructor(points: { sec: number; speed: number }[]) {
    if (!points.length) throw new Error('speed map is empty');
    const sorted = [...points].sort((a, b) => a.sec - b.sec);
    this.pts = sorted.map((p) => ({ ...p, dist: 0 }));
    for (let i = 1; i < this.pts.length; i++) {
      const prev = this.pts[i - 1];
      this.pts[i].dist = prev.dist + (this.pts[i].sec - prev.sec) * prev.speed;
    }
  }

  get startSec(): number {
    return this.pts[0].sec;
  }

  speedAt(sec: number): number {
    let cur = this.pts[0];
    for (const p of this.pts) {
      if (p.sec <= sec) cur = p;
      else break;
    }
    return cur.speed;
  }

  /** Distance from the start of motion; zero before motion starts. */
  distanceAt(sec: number): number {
    if (sec <= this.pts[0].sec) return 0;
    let cur = this.pts[0];
    for (const p of this.pts) {
      if (p.sec <= sec) cur = p;
      else break;
    }
    return cur.dist + (sec - cur.sec) * cur.speed;
  }

  timeAtDistance(dist: number): number {
    if (dist <= 0) return this.pts[0].sec;
    let cur = this.pts[0];
    for (const p of this.pts) {
      if (p.dist <= dist) cur = p;
      else break;
    }
    return cur.sec + (dist - cur.dist) / cur.speed;
  }
}
