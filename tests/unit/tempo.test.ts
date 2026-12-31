import { describe, expect, it } from 'vitest';
import { SpeedMap, TempoMap } from '../../src/core/tempo';
import { ClockSync, calibrationOffset, firstOnsetSec, songTimeAt } from '../../src/core/clock';

describe('TempoMap', () => {
  it('maps beats to seconds with a constant tempo', () => {
    const t = new TempoMap([{ beat: 0, bpm: 96 }], 2.8);
    expect(t.beatToSec(0)).toBeCloseTo(2.8, 9);
    expect(t.beatToSec(4)).toBeCloseTo(2.8 + 2.5, 9);
    expect(t.beatToSec(-4)).toBeCloseTo(0.3, 9);
    expect(t.secToBeat(2.8 + 0.625)).toBeCloseTo(1, 9);
  });

  it('handles tempo changes and round-trips', () => {
    const t = new TempoMap([{ beat: 0, bpm: 120 }, { beat: 8, bpm: 60 }, { beat: 12, bpm: 240 }], 1);
    expect(t.beatToSec(8)).toBeCloseTo(5, 9);
    expect(t.beatToSec(12)).toBeCloseTo(9, 9);
    expect(t.beatToSec(16)).toBeCloseTo(10, 9);
    for (const b of [-2, 0, 3.5, 8, 9.25, 12, 20]) expect(t.secToBeat(t.beatToSec(b))).toBeCloseTo(b, 9);
    expect(t.bpmAtBeat(9)).toBe(60);
  });
});

describe('SpeedMap', () => {
  it('integrates speed over time and inverts', () => {
    const s = new SpeedMap([{ sec: 2, speed: 6 }, { sec: 4, speed: 3 }]);
    expect(s.distanceAt(1)).toBe(0);
    expect(s.distanceAt(3)).toBeCloseTo(6, 9);
    expect(s.distanceAt(4)).toBeCloseTo(12, 9);
    expect(s.distanceAt(6)).toBeCloseTo(18, 9);
    expect(s.timeAtDistance(15)).toBeCloseTo(5, 9);
    expect(s.timeAtDistance(0)).toBe(2);
    expect(s.speedAt(5)).toBe(3);
  });
});

describe('transport math', () => {
  it('computes song time from the audio clock', () => {
    expect(songTimeAt(10.5, 10, 3)).toBeCloseTo(3.5, 9);
    expect(songTimeAt(9.9, 10, 0)).toBeCloseTo(-0.1, 9); // pre-roll before the source starts
  });

  it('smooths a staircase audio clock without drifting', () => {
    const c = new ClockSync();
    // audio clock quantised to 10 ms buffers, perf clock continuous
    let maxErr = 0;
    for (let i = 0; i < 2000; i++) {
      const perf = i * 0.004;
      const audio = Math.floor((perf + 100) / 0.01) * 0.01;
      c.update(perf, audio);
      if (i > 500) maxErr = Math.max(maxErr, Math.abs(c.toAudio(perf) - (perf + 100)));
    }
    expect(maxErr).toBeLessThan(0.011);
    expect(c.snaps).toBe(0);
  });

  it('re-snaps when the audio clock really jumps', () => {
    const c = new ClockSync();
    c.update(0, 5);
    c.update(1, 6);
    c.update(2, 7.5);
    expect(c.snaps).toBe(1);
    expect(c.toAudio(2)).toBeCloseTo(7.5, 9);
  });

  it('calibration uses the median and rejects outliers', () => {
    expect(calibrationOffset([40, 42, 38])).toBeNull();
    const r = calibrationOffset([40, 44, 38, 41, 900, 43, 39, 42, -600]);
    expect(r).not.toBeNull();
    expect(r!.offsetMs).toBe(41);
    expect(r!.used).toBe(7);
  });

  it('finds the sync marker in a decoded buffer', () => {
    const sr = 1000;
    const ch = new Float32Array(2000);
    for (let i = 0; i < 300; i++) ch[i] = 0.001 * Math.sin(i); // codec pre-echo level noise
    for (let i = 300; i < 340; i++) ch[i] = 0.5 * Math.exp(-(i - 300) / 20);
    expect(firstOnsetSec([ch], sr)).toBeCloseTo(0.3, 6);
    expect(firstOnsetSec([new Float32Array(100)], sr)).toBe(-1);
  });
});
