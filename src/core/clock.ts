/**
 * Maps the high-resolution performance clock onto the audio clock.
 * AudioContext.currentTime only advances once per audio buffer, so reading it raw
 * gives a staircase. We keep a slowly corrected offset instead; the audio clock stays
 * the single authority (the estimate is slaved to it and re-snaps on any real jump).
 */
export class ClockSync {
  offset: number | null = null;
  snaps = 0;
  /** Latest raw (unsmoothed) difference minus the estimate, for the debug overlay. */
  lastErrorSec = 0;
  constructor(
    private smoothing = 0.03,
    private snapThreshold = 0.05,
  ) {}

  update(perfSec: number, audioSec: number): void {
    const raw = audioSec - perfSec;
    if (this.offset === null) {
      this.offset = raw;
      return;
    }
    const err = raw - this.offset;
    this.lastErrorSec = err;
    if (Math.abs(err) > this.snapThreshold) {
      this.offset = raw;
      this.snaps++;
    } else {
      this.offset += err * this.smoothing;
    }
  }

  toAudio(perfSec: number): number {
    return perfSec + (this.offset ?? 0);
  }

  reset(): void {
    this.offset = null;
    this.snaps = 0;
    this.lastErrorSec = 0;
  }
}

/** Song position of a playing buffer source. */
export function songTimeAt(audioSec: number, startedAtAudioSec: number, startOffsetSec: number): number {
  return audioSec - startedAtAudioSec + startOffsetSec;
}

/** Median tap-vs-click offset from a calibration run (ms), ignoring wild outliers. */
export function calibrationOffset(deltasMs: number[]): { offsetMs: number; spreadMs: number; used: number } | null {
  const ok = deltasMs.filter((d) => Number.isFinite(d) && Math.abs(d) < 400);
  if (ok.length < 4) return null;
  const sorted = [...ok].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const dev = sorted.map((d) => Math.abs(d - median)).sort((a, b) => a - b);
  return { offsetMs: Math.round(median), spreadMs: Math.round(dev[dev.length >> 1]), used: ok.length };
}

/** Sync-marker detector: first sample whose magnitude reaches `frac` of the early peak. */
export function firstOnsetSec(channels: Float32Array[], sampleRate: number, limitSec = 1.5, frac = 0.25): number {
  const n = Math.min(channels[0].length, Math.floor(limitSec * sampleRate));
  let peak = 0;
  const mag = (i: number) => {
    let s = 0;
    for (const c of channels) s += c[i];
    return Math.abs(s / channels.length);
  };
  for (let i = 0; i < n; i++) peak = Math.max(peak, mag(i));
  if (peak <= 1e-5) return -1;
  const thr = peak * frac;
  for (let i = 0; i < n; i++) if (mag(i) >= thr) return i / sampleRate;
  return -1;
}
