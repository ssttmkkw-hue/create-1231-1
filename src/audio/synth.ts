/**
 * Light music engine: renders a level's music from its score (a few kilobytes of notes) instead of
 * downloading a recording. Pure arithmetic, no Web Audio: it runs in a worker, in tests and in tools.
 *
 * Every sound is a handful of decaying sine partials (a struck bar, a plucked string, a comb tooth),
 * so there is no noise source anywhere in the signal path. The same code renders the backing track
 * and the single notes a tap plays, which is why the two can never disagree in pitch or timbre.
 */

export type ScoreNote = [voice: number, timeSec: number, durSec: number, midi: number, vel: number];
export type TurnNote = [timeSec: number, durSec: number, midi: number, vel: number];

export interface ScoreVoice {
  name: string;
  timbre: string;
  gain: number;
  /** -1 (left) .. 1 (right). */
  pan: number;
  /** Amount sent to the room, 0..1. */
  send: number;
}

export interface LightScore {
  format: 'resonant-atlas-score';
  version: 1;
  id: string;
  durationSec: number;
  voices: ScoreVoice[];
  /** Index of the voice that plays the tune: turn notes and tap notes use it. */
  lead: number;
  reverb: { wet: number; room: number; damp: number };
  /** Everything the track plays by itself, sorted by time. */
  notes: ScoreNote[];
  /** The tune notes that sit on a turn: one per chart turn, in chart order. A tap plays them. */
  turns: TurnNote[];
  /** Extra pitches to prepare as single notes (the final chord, for the clear flourish). */
  chord?: number[];
}

interface PartialDef {
  ratio: number;
  amp: number;
  /** Decay time of this partial as a fraction of the note's. */
  decay: number;
}

export interface Timbre {
  partials: PartialDef[];
  /** Time for the fundamental to fall to 1/e (s) at refHz. */
  tau: number;
  refHz: number;
  /** tau scales with (refHz / f) ^ slope: low notes ring longer. */
  slope: number;
  attack: number;
  /** Damping time once the written length is over; 0 = the note rings freely. */
  release: number;
  /** Held tone (no decay while the note lasts). */
  sustain?: boolean;
  /** Second copy this many cents away, for a slow shimmer. */
  detune?: number;
  /** How much a harder touch opens the upper partials, 0..1. */
  bright: number;
}

const series = (count: number, ampPow: number, decayPow: number): PartialDef[] =>
  Array.from({ length: count }, (_, i) => ({ ratio: i + 1, amp: (i + 1) ** -ampPow, decay: (i + 1) ** -decayPow }));

export const TIMBRES: Record<string, Timbre> = {
  // comb tooth: a nearly pure tone with a brief inharmonic "ting" on top
  musicbox: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2, amp: 0.1, decay: 0.6 },
      { ratio: 4.02, amp: 0.36, decay: 0.34 },
      { ratio: 6.27, amp: 0.22, decay: 0.18 },
      { ratio: 10.1, amp: 0.09, decay: 0.09 },
    ],
    tau: 0.62, refHz: 880, slope: 0.55, attack: 0.0012, release: 0, bright: 0.6,
  },
  // felt hammer on a steel plate over a resonator: rounder than the music box
  celesta: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2, amp: 0.32, decay: 0.55 },
      { ratio: 3, amp: 0.16, decay: 0.42 },
      { ratio: 4, amp: 0.18, decay: 0.3 },
      { ratio: 6, amp: 0.1, decay: 0.18 },
      { ratio: 8, amp: 0.05, decay: 0.1 },
    ],
    tau: 0.7, refHz: 880, slope: 0.5, attack: 0.002, release: 0, bright: 0.5,
  },
  // free bar (ratios of a real glockenspiel bar): bright and bell-like
  glock: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2.756, amp: 0.42, decay: 0.42 },
      { ratio: 5.404, amp: 0.26, decay: 0.22 },
      { ratio: 8.933, amp: 0.1, decay: 0.1 },
    ],
    tau: 0.9, refHz: 1046.5, slope: 0.5, attack: 0.001, release: 0, bright: 0.6,
  },
  // thumb piano: short and woody, with a quick "tok"
  kalimba: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2, amp: 0.14, decay: 0.5 },
      { ratio: 3, amp: 0.08, decay: 0.35 },
      { ratio: 5.3, amp: 0.28, decay: 0.12 },
      { ratio: 6.8, amp: 0.14, decay: 0.07 },
    ],
    tau: 0.55, refHz: 440, slope: 0.45, attack: 0.003, release: 0, bright: 0.5,
  },
  // rosewood bar tuned 1 : 4 : 10
  marimba: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 4, amp: 0.34, decay: 0.28 },
      { ratio: 10, amp: 0.12, decay: 0.1 },
    ],
    tau: 0.36, refHz: 440, slope: 0.6, attack: 0.002, release: 0, bright: 0.5,
  },
  // small glass bells: slightly stretched partials, cooler than the celesta
  glass: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2, amp: 0.16, decay: 0.5 },
      { ratio: 3.01, amp: 0.3, decay: 0.4 },
      { ratio: 4.2, amp: 0.16, decay: 0.22 },
      { ratio: 6.6, amp: 0.08, decay: 0.12 },
    ],
    tau: 0.6, refHz: 880, slope: 0.5, attack: 0.0015, release: 0, bright: 0.55,
  },
  // plucked steel string: full harmonic series, upper harmonics die first
  zither: { partials: series(12, 0.8, 0.55), tau: 0.8, refHz: 440, slope: 0.5, attack: 0.0015, release: 0, bright: 0.7 },
  // plucked gut string for accompaniment: darker, damped when the note is over
  harp: { partials: series(7, 1.25, 0.75), tau: 0.9, refHz: 220, slope: 0.45, attack: 0.004, release: 0.35, bright: 0.5 },
  // soft hammer: the quietest of the accompaniment colours
  felt: { partials: series(6, 1.5, 0.7), tau: 0.7, refHz: 220, slope: 0.45, attack: 0.006, release: 0.25, bright: 0.4 },
  // soft plucked bass; its harmonics carry it on small speakers that cannot play the fundamental
  bass: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2, amp: 0.5, decay: 0.6 },
      { ratio: 3, amp: 0.22, decay: 0.4 },
      { ratio: 4, amp: 0.08, decay: 0.3 },
    ],
    tau: 0.7, refHz: 110, slope: 0.3, attack: 0.008, release: 0.12, bright: 0.3,
  },
  pad: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2, amp: 0.18, decay: 1 },
      { ratio: 3, amp: 0.04, decay: 1 },
    ],
    tau: 1, refHz: 440, slope: 0, attack: 0.4, release: 0.7, sustain: true, detune: 5, bright: 0.2,
  },
  // count-in: a short pitched tap, not a click
  tick: {
    partials: [
      { ratio: 1, amp: 1, decay: 1 },
      { ratio: 2.4, amp: 0.3, decay: 0.6 },
    ],
    tau: 0.035, refHz: 440, slope: 0, attack: 0.0005, release: 0, bright: 0,
  },
};

export const midiToHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** A partial is dropped once it has fallen by 66 dB. */
const CUT = Math.log(10 ** (66 / 20));
/** Velocity the single tap notes are rendered at; playback scales them with `tapGain`. */
export const TAP_VEL = 0.75;
const velAmp = (vel: number): number => Math.max(0, vel) ** 1.3;
/** Linear gain that turns a note rendered at TAP_VEL into one of velocity `vel`. */
export const tapGain = (vel: number): number => velAmp(vel) / velAmp(TAP_VEL);

interface Bus {
  l: Float32Array;
  r: Float32Array;
  /** Mono feed of the room. */
  s: Float32Array;
}

/** Adds one note to the bus. Exported for tests. */
export function addNote(bus: Bus, sr: number, t: number, dur: number, hz: number, vel: number, tb: Timbre, gl: number, gr: number, gs: number): void {
  const total = bus.l.length;
  const start = Math.round(t * sr);
  if (start >= total || !(hz > 0)) return;
  const tauNote = tb.tau * (tb.refHz / hz) ** tb.slope;
  const amp0 = velAmp(vel);
  const attackN = Math.max(1, Math.round(tb.attack * sr));
  const holdN = Math.max(1, Math.round(dur * sr));
  const copies = tb.detune ? [-tb.detune / 2, tb.detune / 2] : [0];
  for (const cents of copies) {
    const f0 = hz * 2 ** (cents / 1200);
    for (let pi = 0; pi < tb.partials.length; pi++) {
      const p = tb.partials[pi];
      const f = f0 * p.ratio;
      if (f >= sr * 0.45) continue;
      // a softer touch closes the upper partials a little
      const open = pi === 0 ? 1 : 1 - tb.bright * 0.65 * (1 - Math.min(1, vel / 0.8));
      const a = (amp0 * p.amp * open) / copies.length;
      const w = (2 * Math.PI * f) / sr;
      const cw = Math.cos(w);
      const tauP = tauNote * p.decay;
      const ringAll = Math.ceil(tauP * sr * CUT);
      // phase 1: the note rings (or is held); phase 2: it is damped once its written length is over
      const r1 = tb.sustain ? 1 : Math.exp(-1 / (tauP * sr));
      const n1 = tb.sustain ? holdN : tb.release > 0 ? Math.min(holdN, ringAll) : ringAll;
      const relTau = tb.sustain ? tb.release : Math.min(tb.release, tauP);
      const damped = tb.release > 0 && (tb.sustain || holdN < ringAll);
      // y[n] = a r^n sin(w n) by the recurrence y[n] = 2 r cos(w) y[n-1] - r^2 y[n-2]
      let y1 = (-a * Math.sin(w)) / r1;
      let y2 = (-a * Math.sin(2 * w)) / (r1 * r1);
      let k = 2 * r1 * cw;
      let rr = r1 * r1;
      const end1 = Math.min(total, start + n1);
      let i = Math.max(0, start);
      for (let n = i - start; i < end1; i++, n++) {
        const y = k * y1 - rr * y2;
        y2 = y1;
        y1 = y;
        const v = n < attackN ? y * ((n + 1) / attackN) : y;
        bus.l[i] += v * gl;
        bus.r[i] += v * gr;
        bus.s[i] += v * gs;
      }
      if (damped) {
        const r2 = Math.exp(-1 / (relTau * sr));
        const reached = Math.min(1, n1 / attackN);
        k = 2 * r2 * cw;
        rr = r2 * r2;
        const end2 = Math.min(total, i + Math.ceil(relTau * sr * CUT));
        for (; i < end2; i++) {
          const y = k * y1 - rr * y2;
          y2 = y1;
          y1 = y;
          const v = y * reached;
          bus.l[i] += v * gl;
          bus.r[i] += v * gr;
          bus.s[i] += v * gs;
        }
      }
    }
  }
}

// Freeverb (Jezar): eight parallel damped combs into four allpasses. Lengths are for 44.1 kHz.
const COMBS = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
const ALLPASSES = [556, 441, 341, 225];
const STEREO_SPREAD = 23;

function reverbChannel(input: Float32Array, sr: number, room: number, damp: number, spread: number): Float32Array {
  const n = input.length;
  const out = new Float32Array(n);
  const scale = sr / 44100;
  const feedback = 0.7 + 0.28 * Math.min(1, Math.max(0, room));
  const d1 = 0.4 * Math.min(1, Math.max(0, damp));
  const d2 = 1 - d1;
  for (const len of COMBS) {
    const size = Math.max(8, Math.round((len + spread) * scale));
    const buf = new Float32Array(size);
    let idx = 0;
    let store = 0;
    for (let i = 0; i < n; i++) {
      const y = buf[idx];
      store = y * d2 + store * d1;
      buf[idx] = input[i] * 0.015 + store * feedback;
      out[i] += y;
      if (++idx === size) idx = 0;
    }
  }
  for (const len of ALLPASSES) {
    const size = Math.max(4, Math.round((len + spread) * scale));
    const buf = new Float32Array(size);
    let idx = 0;
    for (let i = 0; i < n; i++) {
      const b = buf[idx];
      const x = out[i];
      out[i] = b - x;
      buf[idx] = x + b * 0.5;
      if (++idx === size) idx = 0;
    }
  }
  return out;
}

const panGains = (pan: number): [number, number] => {
  const a = ((Math.min(1, Math.max(-1, pan)) + 1) * Math.PI) / 4;
  return [Math.cos(a), Math.sin(a)];
};

export interface RenderedNote {
  midi: number;
  data: Float32Array;
}

export interface RenderedScore {
  sampleRate: number;
  /** Backing track (everything except the turn notes), final gain applied. */
  left: Float32Array;
  right: Float32Array;
  /** One note of the lead voice per pitch, mono, with its share of the room, final gain applied. */
  notes: RenderedNote[];
  /** Gain that was applied to reach the target level. */
  gain: number;
  /** Peak and level of backing plus perfectly timed tune, after the gain (dBFS). */
  peakDb: number;
  rmsDb: number;
}

/** Longest single note kept for taps (s); the last part is faded. */
const TAP_NOTE_SEC = 2.4;
/** Target level of the full music and the ceiling its peaks must stay under. */
const TARGET_RMS_DB = -20;
const PEAK_CEILING_DB = -2.5;

const db = (x: number): number => 20 * Math.log10(Math.max(x, 1e-9));

function timbreOf(v: ScoreVoice): Timbre {
  const tb = TIMBRES[v.timbre];
  if (!tb) throw new Error(`unknown timbre "${v.timbre}"`);
  return tb;
}

/** Renders one lead note on its own (mono, room included), before the level gain. */
function renderSingle(score: LightScore, sr: number, midi: number): Float32Array {
  const voice = score.voices[score.lead];
  const n = Math.round(TAP_NOTE_SEC * sr);
  const bus: Bus = { l: new Float32Array(n), r: new Float32Array(n), s: new Float32Array(n) };
  // centred: both dry channels carry the same signal, so one is enough
  addNote(bus, sr, 0, 1, midiToHz(midi), TAP_VEL, timbreOf(voice), voice.gain * Math.SQRT1_2, 0, voice.gain * voice.send);
  const wet = score.reverb.wet > 0 ? reverbChannel(bus.s, sr, score.reverb.room, score.reverb.damp, 0) : null;
  const out = bus.l;
  const fadeN = Math.round(0.5 * sr);
  for (let i = 0; i < n; i++) {
    let v = out[i] + (wet ? wet[i] * score.reverb.wet : 0);
    if (i >= n - fadeN) v *= ((n - i) / fadeN) ** 2;
    out[i] = v;
  }
  return out;
}

/** Mono sum of the turn notes exactly on time: what a perfect player adds to the backing. */
export function melodyStem(score: LightScore, notes: RenderedNote[], sr: number, length: number): Float32Array {
  const out = new Float32Array(length);
  const byMidi = new Map(notes.map((x) => [x.midi, x.data]));
  for (const [t, , midi, vel] of score.turns) {
    const data = byMidi.get(midi);
    if (!data) continue;
    const g = tapGain(vel);
    const start = Math.round(t * sr);
    const end = Math.min(length, start + data.length);
    for (let i = Math.max(0, start), j = i - start; i < end; i++, j++) out[i] += data[j] * g;
  }
  return out;
}

export function renderScore(score: LightScore, sampleRate: number): RenderedScore {
  const sr = sampleRate;
  const n = Math.ceil(score.durationSec * sr);
  const bus: Bus = { l: new Float32Array(n), r: new Float32Array(n), s: new Float32Array(n) };
  const voices = score.voices.map((v) => ({ tb: timbreOf(v), pan: panGains(v.pan), v }));
  for (const [vi, t, dur, midi, vel] of score.notes) {
    const x = voices[vi];
    addNote(bus, sr, t, dur, midiToHz(midi), vel, x.tb, x.v.gain * x.pan[0], x.v.gain * x.pan[1], x.v.gain * x.v.send);
  }
  if (score.reverb.wet > 0) {
    const wl = reverbChannel(bus.s, sr, score.reverb.room, score.reverb.damp, 0);
    const wr = reverbChannel(bus.s, sr, score.reverb.room, score.reverb.damp, STEREO_SPREAD);
    const wet = score.reverb.wet;
    for (let i = 0; i < n; i++) {
      bus.l[i] += wl[i] * wet;
      bus.r[i] += wr[i] * wet;
    }
  }
  const pitches = [...new Set([...score.turns.map((x) => x[2]), ...(score.chord ?? [])])].sort((a, b) => a - b);
  const notes: RenderedNote[] = pitches.map((midi) => ({ midi, data: renderSingle(score, sr, midi) }));

  // Level: measure backing plus a perfectly timed tune (centred, equal in both channels).
  const stem = melodyStem(score, notes, sr, n);
  let peak = 0;
  const block = Math.round(0.4 * sr);
  const powers: number[] = [];
  for (let b = 0; b + block <= n; b += block) {
    let acc = 0;
    for (let i = b; i < b + block; i++) {
      const l = bus.l[i] + stem[i];
      const r = bus.r[i] + stem[i];
      acc += l * l + r * r;
      const m = Math.max(Math.abs(l), Math.abs(r));
      if (m > peak) peak = m;
    }
    powers.push(acc / (2 * block));
  }
  // gate: ignore blocks more than 30 dB under the loudest (silence before and after the music)
  const loudest = Math.max(1e-12, ...powers);
  const kept = powers.filter((p) => p > loudest * 1e-3);
  const rms = Math.sqrt(kept.reduce((a, p) => a + p, 0) / Math.max(1, kept.length));
  const gain = Math.min(10 ** (TARGET_RMS_DB / 20) / Math.max(rms, 1e-9), 10 ** (PEAK_CEILING_DB / 20) / Math.max(peak, 1e-9));
  for (let i = 0; i < n; i++) {
    bus.l[i] *= gain;
    bus.r[i] *= gain;
  }
  // short fade at the very end so a ringing note is never cut
  const fadeN = Math.min(n, Math.round(0.8 * sr));
  for (let i = n - fadeN; i < n; i++) {
    const k = ((n - i) / fadeN) ** 2;
    bus.l[i] *= k;
    bus.r[i] *= k;
  }
  for (const note of notes) for (let i = 0; i < note.data.length; i++) note.data[i] *= gain;
  return { sampleRate: sr, left: bus.l, right: bus.r, notes, gain, peakDb: db(peak * gain), rmsDb: db(rms * gain) };
}

/** Structural check of a score file; returns the problems found. */
export function validateScore(x: unknown, turnCount?: number): string[] {
  const errors: string[] = [];
  const s = x as Partial<LightScore> | null;
  if (!s || s.format !== 'resonant-atlas-score' || s.version !== 1) return ['not a version 1 score'];
  if (!(typeof s.durationSec === 'number' && s.durationSec > 1 && s.durationSec < 600)) errors.push('bad duration');
  if (!Array.isArray(s.voices) || !s.voices.length) return [...errors, 'no voices'];
  for (const v of s.voices) {
    if (!TIMBRES[v.timbre]) errors.push(`unknown timbre ${v.timbre}`);
    if (!(v.gain >= 0 && v.gain <= 2)) errors.push(`voice ${v.name}: bad gain`);
  }
  if (!(typeof s.lead === 'number' && s.voices[s.lead])) errors.push('bad lead voice');
  else {
    const tb = TIMBRES[s.voices[s.lead].timbre];
    if (tb && (tb.sustain || tb.release > 0)) errors.push('the lead voice must be a freely ringing timbre');
  }
  if (!s.reverb || !(s.reverb.wet >= 0 && s.reverb.wet <= 1)) errors.push('bad reverb');
  const okNote = (t: number, dur: number, midi: number, vel: number) =>
    t >= 0 && t < (s.durationSec ?? 0) && dur > 0 && midi >= 21 && midi <= 108 && vel > 0 && vel <= 1;
  if (!Array.isArray(s.notes)) errors.push('no notes');
  else {
    let last = -1;
    for (const nt of s.notes) {
      if (!s.voices[nt[0]] || !okNote(nt[1], nt[2], nt[3], nt[4])) {
        errors.push(`bad note ${JSON.stringify(nt)}`);
        break;
      }
      if (nt[1] < last - 1e-9) {
        errors.push('notes are not sorted by time');
        break;
      }
      last = nt[1];
    }
  }
  if (!Array.isArray(s.turns)) errors.push('no turn notes');
  else {
    for (const nt of s.turns) {
      if (!okNote(nt[0], nt[1], nt[2], nt[3])) {
        errors.push(`bad turn note ${JSON.stringify(nt)}`);
        break;
      }
    }
    if (turnCount !== undefined && s.turns.length !== turnCount) errors.push(`score has ${s.turns.length} turn notes for ${turnCount} turns`);
  }
  return errors;
}
