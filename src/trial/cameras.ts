/**
 * The map test field: ways of moving the camera, as shot tables and rig styles.
 * Shots change where the music's phrases change, never on a tap.
 */
import type { Chart } from '../core/types';
import type { Route } from '../core/route';
import type { CameraKey, CameraStyle } from '../render/camera';
import type { Strength } from './plan';

export const CAM_IDS = ['fixed', 'sections', 'swing', 'cut', 'turn', 'low', 'high', 'zoom', 'orbit', 'drift', 'ahead', 'pulse', 'crane'] as const;
export type CamId = (typeof CAM_IDS)[number];

export interface CamPlan {
  id: CamId;
  strength: Strength;
  keys: CameraKey[];
  style: CameraStyle;
}

const pick = <T>(s: Strength, a: T, b: T, c: T): T => (s === 1 ? a : s === 2 ? b : c);

/** Beats at which a new shot may begin: the chart's phrases. */
function phraseBeats(chart: Chart): number[] {
  return chart.phrases.map((p) => p.beat).filter((b) => b < chart.finishBeat - 2);
}

export function planCamera(id: CamId, strength: Strength, chart: Chart, route: Route): CamPlan {
  const ph = phraseBeats(chart);
  const keys: CameraKey[] = [];
  const style: CameraStyle = {};
  const lead = -chart.countInBeats - 4;
  const secPerBeat = (beat: number) => route.tempo.beatToSec(beat + 1) - route.tempo.beatToSec(beat);
  /** Alternating left and right from the second phrase on; the first is always the plain view. */
  const alternate = (deg: number, extra: (i: number) => Partial<CameraKey> = () => ({})) => {
    keys.push({ beat: lead, yaw: 0 });
    ph.slice(1).forEach((b, i) => keys.push({ beat: b, yaw: i % 2 ? deg : -deg, ...extra(i) }));
    style.anchor = true;
  };

  switch (id) {
    case 'fixed':
      break;
    case 'sections': {
      const k = pick(strength, 0.6, 1, 1.5);
      const P = [-2, -5, -3, -6];
      const D = [1, 1.05, 1, 1.08];
      const Y = [0, -6, 6, -4];
      keys.push({ beat: lead, pitch: P[0] * k, dist: 1, yaw: 0 });
      ph.slice(1).forEach((b, i) => keys.push({ beat: b, pitch: P[(i + 1) % 4] * k, dist: 1 + (D[(i + 1) % 4] - 1) * k, yaw: Y[(i + 1) % 4] * k }));
      break;
    }
    case 'swing':
      alternate(pick(strength, 18, 28, 40));
      break;
    case 'cut':
      alternate(pick(strength, 18, 28, 40), (i) => ({ dist: i % 2 ? 1 : 0.9 }));
      style.cut = true;
      break;
    case 'turn':
      alternate(pick(strength, 50, 65, 80));
      style.ease = 0.6;
      break;
    case 'low':
      keys.push({ beat: lead, pitch: pick(strength, -9, -13, -17), dist: pick(strength, 0.86, 0.78, 0.7) });
      break;
    case 'high':
      keys.push({ beat: lead, pitch: pick(strength, 18, 28, 40), dist: pick(strength, 1.08, 1.14, 1.2) });
      break;
    case 'zoom': {
      // half phrases with more corners than usual get the wide view, quiet ones the close view
      const far = pick(strength, 1.22, 1.34, 1.46);
      const near = pick(strength, 0.84, 0.74, 0.66);
      const marks: number[] = [];
      for (let i = 0; i < ph.length; i++) {
        const end = ph[i + 1] ?? chart.finishBeat;
        marks.push(ph[i], (ph[i] + end) / 2);
      }
      const counts = marks.map((b, i) => route.corners.filter((c) => c.beat >= b && c.beat < (marks[i + 1] ?? chart.finishBeat)).length / Math.max(1, (marks[i + 1] ?? chart.finishBeat) - b));
      const median = [...counts].sort((a, b) => a - b)[counts.length >> 1] ?? 0;
      keys.push({ beat: lead, dist: 1 });
      marks.slice(1).forEach((b, i) => keys.push({ beat: b, dist: counts[i + 1] > median ? far : near }));
      break;
    }
    case 'orbit':
      style.anchor = true;
      style.orbit = { deg: pick(strength, 14, 22, 32), periodSec: 16 * secPerBeat(ph[1] ?? 0) };
      break;
    case 'drift':
      style.drift = { units: pick(strength, 2.5, 3.5, 5), periodSec: 8 * secPerBeat(ph[1] ?? 0) };
      break;
    case 'ahead':
      // the head sits lower, where the view is narrower: step back so it stays in frame
      keys.push({ beat: lead, ahead: pick(strength, 3, 5, 7), dist: pick(strength, 1.1, 1.18, 1.26) });
      break;
    case 'pulse':
      style.pulse = { amount: pick(strength, 0.015, 0.03, 0.05), beatAt: (song) => route.tempo.secToBeat(song) };
      break;
    case 'crane': {
      // a crane: low and close at the start of every phrase, rising to high and far by its middle, and down again
      const lowP = pick(strength, -5, -8, -11);
      const highP = pick(strength, 8, 13, 19);
      const near = pick(strength, 0.92, 0.86, 0.8);
      const far = pick(strength, 1.1, 1.18, 1.28);
      keys.push({ beat: lead, pitch: lowP, dist: near });
      for (let i = 0; i < ph.length; i++) {
        const end = ph[i + 1] ?? chart.finishBeat;
        if (i > 0) keys.push({ beat: ph[i], pitch: lowP, dist: near });
        keys.push({ beat: ph[i] + (end - ph[i]) * 0.35, pitch: highP, dist: far });
      }
      // slow enough that the move lasts the whole half phrase
      style.ease = 0.38;
      break;
    }
  }
  return { id, strength, keys, style };
}
