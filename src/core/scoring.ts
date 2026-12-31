/** Transparent score model: progress + crystals + optional timing bonus (max 10 000). */
export const SCORE_PROGRESS_MAX = 6000;
export const SCORE_PICKUP_MAX = 2000;
export const SCORE_TIMING_MAX = 2000;

export const TIMING_PERFECT_SEC = 0.04;
export const TIMING_GOOD_SEC = 0.08;
export const TIMING_OK_SEC = 0.14;

export type TimingGrade = 'perfect' | 'good' | 'ok' | 'none';

export function gradeTiming(deltaSec: number | null): TimingGrade {
  if (deltaSec === null) return 'none';
  const a = Math.abs(deltaSec);
  if (a <= TIMING_PERFECT_SEC) return 'perfect';
  if (a <= TIMING_GOOD_SEC) return 'good';
  if (a <= TIMING_OK_SEC) return 'ok';
  return 'none';
}

const WEIGHT: Record<TimingGrade, number> = { perfect: 1, good: 0.6, ok: 0.3, none: 0 };

export interface ScoreInput {
  /** 0..1 fraction of the route completed (1 only when cleared). */
  progress: number;
  cleared: boolean;
  pickupsCollected: number;
  pickupsTotal: number;
  judgements: (number | null)[];
}

export interface ScoreBreakdown {
  progress: number;
  pickups: number;
  timing: number;
  total: number;
  counts: Record<TimingGrade, number>;
  progressPct: number;
}

export function computeScore(input: ScoreInput): ScoreBreakdown {
  const p = Math.min(1, Math.max(0, input.cleared ? 1 : Math.min(input.progress, 0.999)));
  const counts: Record<TimingGrade, number> = { perfect: 0, good: 0, ok: 0, none: 0 };
  let w = 0;
  for (const j of input.judgements) {
    const g = gradeTiming(j);
    counts[g]++;
    w += WEIGHT[g];
  }
  const progress = Math.round(SCORE_PROGRESS_MAX * p);
  const pickups = input.pickupsTotal > 0 ? Math.round((SCORE_PICKUP_MAX * input.pickupsCollected) / input.pickupsTotal) : 0;
  const timing = input.judgements.length > 0 ? Math.round((SCORE_TIMING_MAX * w) / input.judgements.length) : 0;
  return { progress, pickups, timing, total: progress + pickups + timing, counts, progressPct: Math.floor(p * 1000) / 10 };
}

/**
 * Median signed error of the judged taps (ms, + = late), or null when there are too few to say.
 * A steady offset usually means audio or touch latency rather than the player, so the result
 * screen offers to compensate for it.
 */
export function tapTendencyMs(judgements: (number | null)[]): number | null {
  const d = judgements.filter((j): j is number => j !== null).sort((a, b) => a - b);
  if (d.length < 6) return null;
  const mid = d.length >> 1;
  return (d.length % 2 ? d[mid] : (d[mid - 1] + d[mid]) / 2) * 1000;
}
