import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TAP_VEL, TIMBRES, addNote, melodyStem, midiToHz, renderScore, tapGain, validateScore, type LightScore } from '../../src/audio/synth';
import { buildRoute } from '../../src/core/route';
import { loadChart, shippedLevels } from './helpers';

const SR = 22050;
const loadScore = (id: string): LightScore => JSON.parse(readFileSync(resolve(__dirname, `../../public/levels/${id}/score.json`), 'utf8')) as LightScore;
const db = (x: number): number => 20 * Math.log10(Math.max(x, 1e-9));
const peak = (a: Float32Array): number => a.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

const tiny = (over: Partial<LightScore> = {}): LightScore => ({
  format: 'resonant-atlas-score',
  version: 1,
  id: 'tiny',
  durationSec: 4,
  voices: [
    { name: 'lead', timbre: 'musicbox', gain: 1, pan: 0, send: 0.3 },
    { name: 'bass', timbre: 'bass', gain: 0.3, pan: 0, send: 0.1 },
  ],
  lead: 0,
  reverb: { wet: 0.2, room: 0.8, damp: 0.4 },
  notes: [
    [1, 0.5, 0.5, 48, 0.6],
    [0, 1.0, 0.5, 76, 0.7],
    [1, 1.5, 0.5, 43, 0.6],
  ],
  turns: [
    [0.5, 0.5, 72, 0.7],
    [1.5, 0.5, 79, 0.8],
    [2.5, 0.5, 72, 0.7],
  ],
  chord: [72, 76, 79],
  ...over,
});

describe('light music synthesiser', () => {
  it('tunes A4 to 440 Hz and scales tap notes by velocity', () => {
    expect(midiToHz(69)).toBeCloseTo(440, 9);
    expect(midiToHz(81)).toBeCloseTo(880, 9);
    expect(tapGain(TAP_VEL)).toBeCloseTo(1, 9);
    expect(tapGain(0.9)).toBeGreaterThan(tapGain(0.6));
  });

  it('starts a note on the exact sample and lets it die away', () => {
    for (const name of ['musicbox', 'celesta', 'kalimba', 'glock', 'harp', 'bass']) {
      const n = SR * 6;
      const bus = { l: new Float32Array(n), r: new Float32Array(n), s: new Float32Array(n) };
      addNote(bus, SR, 0.7301, 0.4, 523.25, 0.8, TIMBRES[name], 1, 1, 0.3);
      const start = Math.round(0.7301 * SR);
      expect(peak(bus.l.subarray(0, start)), name).toBe(0);
      // sounding within 3 ms of the onset
      expect(peak(bus.l.subarray(start, start + Math.ceil(0.003 * SR))), name).toBeGreaterThan(0.001);
      const loud = peak(bus.l.subarray(start, start + SR / 2));
      expect(loud, name).toBeGreaterThan(0.05);
      expect(loud, name).toBeLessThan(2);
      // 30 dB down five seconds later: nothing drones on
      expect(peak(bus.l.subarray(n - SR / 2)), name).toBeLessThan(loud * 0.03);
      expect(bus.l.every(Number.isFinite), name).toBe(true);
    }
  });

  it('has the right pitch: the strongest spectral line of a music-box note is its fundamental', () => {
    const n = SR;
    const bus = { l: new Float32Array(n), r: new Float32Array(n), s: new Float32Array(n) };
    addNote(bus, SR, 0, 1, 440, 0.8, TIMBRES.musicbox, 1, 1, 0);
    const power = (hz: number): number => {
      let re = 0;
      let im = 0;
      for (let i = 0; i < n; i++) {
        re += bus.l[i] * Math.cos((2 * Math.PI * hz * i) / SR);
        im += bus.l[i] * Math.sin((2 * Math.PI * hz * i) / SR);
      }
      return re * re + im * im;
    };
    const at = power(440);
    for (const hz of [415.3, 466.2, 220, 660]) expect(power(hz)).toBeLessThan(at * 0.05);
  });

  it('renders the same samples every time', () => {
    const a = renderScore(tiny(), SR);
    const b = renderScore(tiny(), SR);
    expect(a.gain).toBe(b.gain);
    expect(Buffer.from(a.left.buffer).equals(Buffer.from(b.left.buffer))).toBe(true);
    expect(a.notes.map((x) => x.midi)).toEqual([72, 76, 79]);
  });

  it('keeps the turn notes out of the track: they only sound when played', () => {
    const s = tiny({ notes: [] });
    const r = renderScore(s, SR);
    expect(peak(r.left)).toBe(0);
    const stem = melodyStem(s, r.notes, SR, r.left.length);
    expect(peak(stem)).toBeGreaterThan(0.01);
    expect(peak(stem.subarray(0, Math.round(0.5 * SR)))).toBe(0);
  });

  it('rejects broken scores', () => {
    expect(validateScore(tiny(), 3)).toEqual([]);
    expect(validateScore(tiny(), 4).length).toBeGreaterThan(0);
    expect(validateScore({}).length).toBeGreaterThan(0);
    expect(validateScore(tiny({ lead: 1 }))).toEqual([]); // a damped voice may lead: its tap notes are rendered per written length
    expect(validateScore(tiny({ lead: 7 })).length).toBeGreaterThan(0);
    expect(validateScore(tiny({ notes: [[0, 2, 0.5, 60, 0.5], [0, 1, 0.5, 60, 0.5]] })).length).toBeGreaterThan(0);
    expect(validateScore(tiny({ turns: [[0.5, 0.5, 130, 0.7]] })).length).toBeGreaterThan(0);
    expect(validateScore(tiny({ voices: [{ name: 'x', timbre: 'kazoo', gain: 1, pan: 0, send: 0 }] })).length).toBeGreaterThan(0);
  });
});

describe('shipped scores', () => {
  for (const id of shippedLevels()) {
    it(`${id}: one tap note per turn, on the turn, at a safe level`, () => {
      const score = loadScore(id);
      const chart = loadChart(id);
      const route = buildRoute(chart);
      expect(validateScore(score, chart.turns.length)).toEqual([]);
      expect(chart.audio.score).toBe('score.json');
      expect(score.durationSec).toBeCloseTo(chart.audio.durationSec, 2);
      // every turn of the chart has its note at exactly the time the head should turn
      score.turns.forEach((t, i) => expect(Math.abs(t[0] - route.turnTimes[i]), `${id} turn ${i}`).toBeLessThan(0.0015));
      // small enough to load at once
      expect(JSON.stringify(score).length).toBeLessThan(20000);
      const r = renderScore(score, SR);
      const pitches = new Set(r.notes.map((n) => n.midi));
      for (const t of score.turns) expect(pitches.has(t[2]), `${id} pitch ${t[2]}`).toBe(true);
      // a perfect performance never clips, and sits at the level the engine aims for
      const stem = melodyStem(score, r.notes, SR, r.left.length);
      let p = 0;
      for (let i = 0; i < stem.length; i++) p = Math.max(p, Math.abs(r.left[i] + stem[i]), Math.abs(r.right[i] + stem[i]));
      expect(db(p), id).toBeLessThan(-2);
      expect(r.rmsDb, id).toBeGreaterThan(-24);
      expect(r.rmsDb, id).toBeLessThan(-17);
      expect(r.left.every(Number.isFinite), id).toBe(true);
      // the track ends in silence
      expect(db(peak(r.left.subarray(r.left.length - Math.round(0.2 * SR)))), id).toBeLessThan(-45);
    });
  }
});
