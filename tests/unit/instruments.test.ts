import { describe, expect, it } from 'vitest';
import { INSTRS, addInstrNote, instrGated, type Bus } from '../../src/audio/instruments';
import { TIMBRES, isGated, midiToHz, renderScore, soundOf, validateScore, type LightScore } from '../../src/audio/synth';

const SR = 32000;

function one(name: string, midi: number, dur = 0.5, vel = 0.75, sec = 3): Float32Array {
  const n = Math.round(sec * SR);
  const bus: Bus = { l: new Float32Array(n), r: new Float32Array(n), s: new Float32Array(n) };
  addInstrNote(bus, SR, 0.01, dur, midiToHz(midi), vel, INSTRS[name], 1, 0, 0, 5);
  return bus.l;
}

/** Strength of a sine of frequency f in x[from..to). */
function strength(x: Float32Array, f: number, from: number, to: number): number {
  let re = 0;
  let im = 0;
  const w = (2 * Math.PI * f) / SR;
  for (let i = from; i < to; i++) {
    // Hann window keeps neighbouring partials out of the estimate
    const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * (i - from)) / (to - from));
    re += x[i] * h * Math.cos(w * i);
    im += x[i] * h * Math.sin(w * i);
  }
  return Math.hypot(re, im);
}

/** Offset (cents) of the strongest sine near `hz`. */
function centsOff(x: Float32Array, hz: number, span = 40): number {
  let best = 0;
  let bestV = -1;
  for (let c = -span; c <= span; c += 1) {
    const v = strength(x, hz * 2 ** (c / 1200), Math.round(0.03 * SR), Math.round(0.33 * SR));
    if (v > bestV) {
      bestV = v;
      best = c;
    }
  }
  return best;
}

const peakOf = (x: Float32Array, from = 0, to = x.length): number => {
  let m = 0;
  for (let i = from; i < to; i++) m = Math.max(m, Math.abs(x[i]));
  return m;
};

const pitched = Object.entries(INSTRS).filter(([, d]) => d.kind !== 'drum').map(([k]) => k);
const drums = Object.entries(INSTRS).filter(([, d]) => d.kind === 'drum').map(([k]) => k);

describe('generated instruments', () => {
  it.each(Object.keys(INSTRS))('%s renders a finite, audible, repeatable note', (name) => {
    const a = one(name, 69);
    const b = one(name, 69);
    expect(a.every(Number.isFinite)).toBe(true);
    const peak = peakOf(a);
    expect(peak).toBeGreaterThan(0.03);
    expect(peak).toBeLessThan(1.6);
    expect(Array.from(a.subarray(0, 4000))).toEqual(Array.from(b.subarray(0, 4000)));
    // nothing before the note starts
    expect(peakOf(a, 0, Math.round(0.01 * SR) - 1)).toBe(0);
  });

  it.each(pitched)('%s is in tune across its range', (name) => {
    const d = INSTRS[name];
    const bass = /bass|pizz/i.test(name);
    // detuned unison voices beat against each other: the strongest of them may be half the spread away
    const allowed = (d.kind === 'sub' && d.unison > 1) ? d.detune / 2 + 3 : 6;
    const wide = d.kind === 'sub' && d.unison > 1;
    // (the 0.3 s window cannot separate beating voices at low pitch, so those start an octave higher)
    for (const midi of bass ? [36, 43, 50] : wide ? [69, 81, 93] : [57, 69, 81, 93]) {
      const off = centsOff(one(name, midi, 0.5), midiToHz(midi));
      expect(Math.abs(off), `${name} midi ${midi}: ${off} cents`).toBeLessThanOrEqual(allowed);
    }
  });

  it.each(pitched)('%s: a held note stops, a free one rings', (name) => {
    const d = INSTRS[name] as { release?: number };
    const x = one(name, 69, 0.6, 0.75, 9);
    const whole = peakOf(x);
    if (instrGated(INSTRS[name])) {
      const after = 0.61 + 7 * Math.max(d.release ?? 0.05, 0.02);
      expect(peakOf(x, Math.round(after * SR))).toBeLessThan(whole * 0.02);
    } else {
      // still sounding a quarter of a second after its written length
      expect(peakOf(x, Math.round(0.85 * SR), Math.round(0.9 * SR))).toBeGreaterThan(whole * 0.005);
    }
  });

  it.each(drums)('%s is short', (name) => {
    const x = one(name, 60);
    expect(peakOf(x, Math.round(0.6 * SR))).toBe(0);
  });

  it('a harder touch is louder', () => {
    for (const name of pitched) expect(peakOf(one(name, 69, 0.5, 0.9)), name).toBeGreaterThan(peakOf(one(name, 69, 0.5, 0.4)));
  });

  it('names do not collide with the additive timbres and every one resolves', () => {
    for (const name of Object.keys(INSTRS)) {
      expect(TIMBRES[name]).toBeUndefined();
      expect(soundOf(name)).not.toBeNull();
    }
    expect(isGated('flute')).toBe(true);
    expect(isGated('musicbox')).toBe(false);
    expect(isGated('harp')).toBe(true);
  });
});

const base = (lead: string, extra: Partial<LightScore> = {}): LightScore => ({
  format: 'resonant-atlas-score',
  version: 1,
  id: 'test',
  durationSec: 4,
  voices: [
    { name: 'lead', timbre: lead, gain: 1, pan: 0, send: 0.2 },
    { name: 'acc', timbre: 'guitarAcc', gain: 0.4, pan: -0.2, send: 0.2 },
    { name: 'kick', timbre: 'kick', gain: 0.5, pan: 0, send: 0.05 },
  ],
  lead: 0,
  reverb: { wet: 0.2, room: 0.7, damp: 0.4 },
  notes: [
    [2, 0.5, 0.2, 36, 0.8],
    [1, 0.5, 0.5, 57, 0.6],
    [0, 1.0, 0.5, 76, 0.7],
    [1, 1.5, 0.5, 60, 0.6],
  ],
  turns: [
    [0.5, 0.5, 72, 0.7],
    [1.5, 0.25, 74, 0.7],
    [2.0, 0.5, 72, 0.7],
  ],
  chord: [72, 76, 79],
  ...extra,
});

describe('scores with generated instruments', () => {
  it('a held lead gets one single note per pitch and written length', () => {
    const r = renderScore(base('flute'), SR);
    // free notes for 72 74 76 79, held notes for (72, .5) (74, .25)
    expect(r.notes.filter((n) => n.dur === 0).map((n) => n.midi)).toEqual([72, 74, 76, 79]);
    expect(r.notes.filter((n) => n.dur > 0).map((n) => [n.midi, n.dur])).toEqual([[72, 0.5], [74, 0.25]]);
    const long = r.notes.find((n) => n.midi === 72 && n.dur === 0.5)!.data;
    const short = r.notes.find((n) => n.midi === 74 && n.dur === 0.25)!.data;
    const at = (x: Float32Array, sec: number) => peakOf(x, Math.round(sec * SR), Math.round((sec + 0.03) * SR));
    expect(at(long, 0.4)).toBeGreaterThan(at(short, 0.4) * 5);
  });

  it('a ringing lead keeps one note per pitch', () => {
    const r = renderScore(base('guitar'), SR);
    expect(r.notes.map((n) => [n.midi, n.dur])).toEqual([[72, 0], [74, 0], [76, 0], [79, 0]]);
    expect(r.perc).toBeNull();
    expect(r.chords).toEqual([]);
  });

  it('echo adds repeats after the note', () => {
    const click = (echo?: LightScore['echo']): LightScore => ({
      ...base('musicbox'),
      voices: [{ name: 'lead', timbre: 'musicbox', gain: 1, pan: 0, send: 0.2 }, { name: 'click', timbre: 'wood', gain: 1, pan: 0, send: 1 }],
      reverb: { wet: 0, room: 0.5, damp: 0.5 },
      notes: [[1, 0.2, 0.1, 76, 0.8]],
      turns: [[3.5, 0.2, 84, 0.3]],
      chord: [],
      echo,
    });
    const dry = renderScore(click(), SR);
    const wet = renderScore(click({ sec: 0.4, feedback: 0.5, mix: 0.6 }), SR);
    const win = (r: { left: Float32Array; gain: number }, sec: number) => peakOf(r.left, Math.round(sec * SR), Math.round((sec + 0.05) * SR)) / r.gain;
    // the click is over after 0.2 s; its repeats arrive 0.4 s apart, each half the last
    expect(win(dry, 0.6)).toBeLessThan(1e-4);
    expect(win(wet, 0.6)).toBeGreaterThan(0.05);
    expect(win(wet, 1.0) / win(wet, 0.6)).toBeCloseTo(0.5, 1);
    expect(win(wet, 0.8)).toBeLessThan(1e-4);
  });

  it('renders the tap sound and the chords a score asks for', () => {
    const r = renderScore(base('epiano', { tap: { perc: 'wood', chords: [[48, 52, 55], [43, 47, 50]], chordVoice: 1, turnChord: [0, 1, 0] } }), SR);
    expect(r.perc && peakOf(r.perc)).toBeGreaterThan(0.01);
    expect(r.chords.length).toBe(2);
    for (const c of r.chords) expect(peakOf(c)).toBeGreaterThan(0.01);
    expect(validateScore(base('epiano', { tap: { perc: 'wood', chords: [[48, 52, 55]], turnChord: [0, 0, 0] } }))).toEqual([]);
    expect(validateScore(base('epiano', { tap: { perc: 'nothing' } }))).not.toEqual([]);
    expect(validateScore(base('epiano', { tap: { chords: [[48]], turnChord: [0, 1, 0] } }))).not.toEqual([]);
    expect(validateScore(base('kick'))).not.toEqual([]);
    expect(validateScore(base('musicbox', { echo: { sec: 0.3, feedback: 0.95, mix: 0.5 } }))).not.toEqual([]);
  });

  it('stays under the peak ceiling with drums and filters in the mix', () => {
    for (const lead of ['sawPluck', 'chipLead', 'fmBell', 'guzheng']) {
      const r = renderScore(base(lead), SR);
      expect(r.peakDb, lead).toBeLessThanOrEqual(-2.4);
      expect(r.left.every(Number.isFinite)).toBe(true);
    }
  });
});
