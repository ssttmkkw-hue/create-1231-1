import type { LightScore, TurnNote } from '../audio/synth';
import type { Chart } from '../core/types';

/**
 * A lead sheet: the tune of a level and its harmony, in beats. The music lab arranges it in many
 * styles. Tune and timing come from the level's own chart and score, so every arrangement fits the
 * level's route note for note; only the chord symbols are written down here.
 */
export interface SheetNote {
  beat: number;
  /** Length in beats. */
  dur: number;
  midi: number;
  vel: number;
  /** Index of the turn this note sits on, or -1. */
  turn: number;
}

export interface Sheet {
  id: string;
  bpm: number;
  /** Time of beat 0 (s). */
  beat0: number;
  durationSec: number;
  /** Beats at which the body starts (after the introduction) and the coda starts, and the last beat with music. */
  intro: number;
  coda: number;
  end: number;
  /** Tonic of the major key (pitch class 0..11). */
  key: number;
  melody: SheetNote[];
  /** The turn notes exactly as the level has them (times in seconds). */
  turns: TurnNote[];
  chords: { beat: number; sym: string }[];
  /** Count-in ticks: time (s) and pitch. */
  countin: [number, number][];
  finalChord: number[];
}

interface TuneDef {
  id: string;
  name: { zh: string; en: string };
  key: number;
  intro: number;
  coda: number;
  end: number;
  /** Harmony: start beat and chord symbols, two beats each. */
  harmony: [number, string][];
}

const ODE_A1 = 'D D A A D D A A';
const ODE_A2 = 'D D A A D Bm A D';
const ODE_B = 'A D A D A Bm E A';
const ODE_VERSE = `${ODE_A1} ${ODE_A2} ${ODE_B} ${ODE_A2}`;
const FW_1 = 'C C F C C C G G';
const FW_2 = 'C C F C G G C C';
const FW_BR = 'F F G C F C G G';
const ST_V = 'C C F C F C G C';
const ST_M = 'C F C G C F C G';

/** The tunes the lab offers. Their harmony is the one the level scripts in `tools/music` use. */
export const LAB_TUNES: TuneDef[] = [
  {
    id: 'ode',
    name: { zh: '欢乐颂', en: 'Ode to Joy' },
    key: 2,
    intro: 8,
    coda: 136,
    end: 144,
    harmony: [[0, 'D D A A'], [8, ODE_VERSE], [72, ODE_VERSE], [136, 'D A D D']],
  },
  {
    id: 'farewell',
    name: { zh: '送别', en: 'Farewell' },
    key: 0,
    intro: 8,
    coda: 104,
    end: 112,
    harmony: [[0, 'C C C C'], [8, `${FW_1} ${FW_2}`], [40, `${FW_BR} ${FW_2}`], [72, `${FW_BR} ${FW_2}`], [104, 'C G C C']],
  },
  {
    id: 'starlight',
    name: { zh: '小星星', en: 'Twinkle, Twinkle' },
    key: 0,
    intro: 8,
    coda: 120,
    end: 128,
    harmony: [[0, 'C C C C'], [8, `${ST_V} ${ST_M} ${ST_V}`], [56, 'Am Am Dm Dm F F G G'], [72, `${ST_V} ${ST_M} ${ST_V}`], [120, 'C C C C']],
  },
];

export const tuneById = (id: string): TuneDef | undefined => LAB_TUNES.find((t) => t.id === id);

/** Builds the lead sheet of a lab tune from the level's chart and score. */
export function sheetFrom(chart: Chart, score: LightScore): Sheet {
  const def = tuneById(chart.id);
  if (!def) throw new Error(`no lab tune "${chart.id}"`);
  if (chart.tempoMap.length !== 1) throw new Error('lab tunes have one tempo');
  const bpm = chart.tempoMap[0].bpm;
  const beat0 = chart.beatZeroSec;
  const toBeat = (sec: number) => ((sec - beat0) * bpm) / 60;
  const round = (b: number) => Math.round(b * 96) / 96;
  const melody: SheetNote[] = [];
  const countin: [number, number][] = [];
  for (const [voice, t, dur, midi, vel] of score.notes) {
    if (voice === score.lead) melody.push({ beat: round(toBeat(t)), dur: round((dur * bpm) / 60), midi, vel, turn: -1 });
    else if (score.voices[voice].timbre === 'tick') countin.push([t, midi]);
  }
  score.turns.forEach(([t, dur, midi, vel], i) => melody.push({ beat: round(toBeat(t)), dur: round((dur * bpm) / 60), midi, vel, turn: i }));
  melody.sort((a, b) => a.beat - b.beat || a.midi - b.midi);
  const chords: { beat: number; sym: string }[] = [];
  for (const [start, text] of def.harmony) text.split(/\s+/).forEach((sym, i) => chords.push({ beat: start + i * 2, sym }));
  chords.sort((a, b) => a.beat - b.beat);
  return {
    id: def.id,
    bpm,
    beat0,
    durationSec: score.durationSec,
    intro: def.intro,
    coda: def.coda,
    end: def.end,
    key: def.key,
    melody,
    turns: score.turns,
    chords,
    countin,
    finalChord: score.chord ?? [],
  };
}

export interface Chord {
  sym: string;
  /** Pitch class of the root and of every chord tone, root first. */
  root: number;
  pcs: number[];
  minor: boolean;
}

const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function parseChord(sym: string): Chord {
  const m = /^([A-G])([#b]?)(m|dim|7|m7|maj7)?$/.exec(sym);
  if (!m) throw new Error(`bad chord "${sym}"`);
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12;
  const q = m[3] ?? '';
  const steps = q === 'm' ? [0, 3, 7] : q === 'dim' ? [0, 3, 6] : q === '7' ? [0, 4, 7, 10] : q === 'm7' ? [0, 3, 7, 10] : q === 'maj7' ? [0, 4, 7, 11] : [0, 4, 7];
  return { sym, root, pcs: steps.map((s) => (root + s) % 12), minor: q === 'm' || q === 'm7' || q === 'dim' };
}

/** The chord sounding at `beat`. */
export function chordAt(sheet: Sheet, beat: number): Chord {
  let sym = sheet.chords[0].sym;
  for (const c of sheet.chords) {
    if (c.beat > beat + 1e-6) break;
    sym = c.sym;
  }
  return parseChord(sym);
}

/** `count` chord tones (root, third, fifth) going up from the first one at or above `low`. */
export function tones(c: Chord, low: number, count = 4): number[] {
  const triad = c.pcs.slice(0, 3);
  const out: number[] = [];
  for (let m = low; out.length < count && m < 128; m++) if (triad.includes(m % 12)) out.push(m);
  return out;
}

/** The root at or above `low`. */
export function rootAbove(c: Chord, low: number): number {
  let m = low;
  while (m % 12 !== c.root) m++;
  return m;
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];

/** The seventh that the key adds on top of this chord, or null if the chord is not built on a note of the key. */
export function diatonicSeventh(c: Chord, key: number): number | null {
  const degree = MAJOR.indexOf((c.root - key + 12) % 12);
  if (degree < 0) return null;
  const third = (key + MAJOR[(degree + 2) % 7]) % 12;
  if (third !== c.pcs[1]) return null;
  return (key + MAJOR[(degree + 6) % 7]) % 12;
}

/** Major pentatonic scale of the key from `low` up to `high`. */
export function pentatonic(key: number, low: number, high: number): number[] {
  const pcs = [0, 2, 4, 7, 9].map((s) => (key + s) % 12);
  const out: number[] = [];
  for (let m = low; m <= high; m++) if (pcs.includes(m % 12)) out.push(m);
  return out;
}
