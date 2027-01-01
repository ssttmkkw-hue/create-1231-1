import type { LightScore, ScoreNote, ScoreVoice } from '../audio/synth';
import { chordAt, diatonicSeventh, parseChord, pentatonic, rootAbove, tones, type Chord, type Sheet } from './sheet';

/**
 * Arrangers of the music lab: each turns a lead sheet into a full score in one style. The tune and
 * its timing are never touched, so every arrangement plays over the level's own route; what changes
 * is the instrument of the tune and everything underneath it.
 */

class Arr {
  readonly voices: ScoreVoice[] = [];
  readonly notes: ScoreNote[] = [];
  private byName = new Map<string, number>();

  constructor(readonly sheet: Sheet) {}

  voice(name: string, timbre: string, gain: number, pan = 0, send = 0.2): number {
    const have = this.byName.get(name);
    if (have !== undefined) return have;
    this.voices.push({ name, timbre, gain, pan, send });
    this.byName.set(name, this.voices.length - 1);
    return this.voices.length - 1;
  }

  sec(beat: number): number {
    return this.sheet.beat0 + (beat * 60) / this.sheet.bpm;
  }

  add(v: number, beat: number, durBeats: number, midi: number, vel: number): void {
    if (beat < 0 || midi < 21 || midi > 108) return;
    const t = this.sec(beat);
    if (t >= this.sheet.durationSec - 0.05) return;
    this.notes.push([v, +t.toFixed(5), +((durBeats * 60) / this.sheet.bpm).toFixed(4), midi, +Math.min(1, Math.max(0.05, vel)).toFixed(3)]);
  }

  /** A drum hit (drums ignore pitch). */
  hit(v: number, beat: number, vel: number): void {
    this.add(v, beat, 0.2, 60, vel);
  }

  chord(beat: number): Chord {
    return chordAt(this.sheet, beat);
  }

  /** Loudness of the accompaniment over the piece: a quiet introduction, a body that grows, a quiet close. */
  dyn(beat: number): number {
    const { intro, coda } = this.sheet;
    if (beat < intro || beat >= coda) return 0.78;
    return 0.84 + (0.16 * (beat - intro)) / Math.max(1, coda - intro);
  }

  /** Calls `fn` for every half bar (two beats) in [from, to). */
  halves(from: number, to: number, fn: (beat: number, chord: Chord, index: number) => void): void {
    for (let b = from, i = 0; b < to - 1e-6; b += 2, i++) fn(b, this.chord(b), i);
  }

  bars(from: number, to: number, fn: (beat: number) => void): void {
    for (let b = from; b < to - 1e-6; b += 4) fn(b);
  }

  /** One rolled chord at every chord change of the coda, each held to the next. */
  close(v: number, low: number, vel: number, withBass = -1): void {
    const { coda, end } = this.sheet;
    const marks = this.sheet.chords.filter((c, i, all) => c.beat >= coda && c.beat < end && (i === 0 || all[i - 1].sym !== c.sym || c.beat === coda)).map((c) => c.beat);
    marks.forEach((b, i) => {
      const len = (marks[i + 1] ?? end) - b;
      const c = this.chord(b);
      tones(c, low, 3).forEach((m, k) => this.add(v, b + k * 0.06, len, m, vel));
      if (withBass >= 0) this.add(withBass, b, len, rootAbove(c, 36), vel);
    });
  }
}

const EIGHT = [0, 0.5, 1, 1.5];

/** Eighth-note arpeggio over each half bar. */
function arpeggio(a: Arr, v: number, from: number, to: number, low: number, order: number[], vel: number): void {
  a.halves(from, to, (b, c) => {
    const t = tones(c, low, 4);
    order.forEach((k, i) => a.add(v, b + EIGHT[i], 0.5, t[k], vel * a.dyn(b) * (i === 0 ? 1 : 0.88)));
  });
}

function rootsEachHalf(a: Arr, v: number, from: number, to: number, low: number, vel: number): void {
  a.halves(from, to, (b, c) => a.add(v, b, 2, rootAbove(c, low), vel * a.dyn(b)));
}

/** Chord held for each half bar. */
function heldChords(a: Arr, v: number, from: number, to: number, low: number, vel: number, len = 2): void {
  a.halves(from, to, (b, c) => tones(c, low, 3).forEach((m) => a.add(v, b, len, m, vel * a.dyn(b))));
}

export interface StyleDef {
  id: string;
  /** Instrument of the tune and the pitch its middle is moved to (whole octaves only). */
  lead: string;
  center: number;
  leadSend: number;
  reverb: { wet: number; room: number; damp: number };
  /** Echo on the room feed: delay in beats, feedback, level. */
  echo?: [beats: number, feedback: number, mix: number];
  /** Sounds for the tap designs that add percussion or a chord. */
  perc: string;
  chordTimbre: string;
  countin: string;
  /** Level of everything under the tune, set by meter (see tests/unit/lab.test.ts). */
  backing: number;
  build: (a: Arr) => void;
}

function lightBacking(a: Arr, order: number[]): void {
  const { intro, coda } = a.sheet;
  const harp = a.voice('harp', 'harp', 0.32, -0.18, 0.25);
  const bass = a.voice('bass', 'bass', 0.3, 0, 0.1);
  arpeggio(a, harp, 0, coda, 55, order, 0.5);
  rootsEachHalf(a, bass, intro, coda, 38, 0.56);
  a.close(harp, 55, 0.48, bass);
}

export const STYLES: StyleDef[] = [
  {
    id: 'solo',
    lead: 'musicbox', center: 81, leadSend: 0.32,
    reverb: { wet: 0.26, room: 0.84, damp: 0.3 },
    perc: 'wood', chordTimbre: 'harp', countin: 'tick', backing: 1,
    build: () => undefined,
  },
  {
    id: 'box',
    lead: 'musicbox', center: 81, leadSend: 0.3,
    reverb: { wet: 0.22, room: 0.82, damp: 0.35 },
    perc: 'wood', chordTimbre: 'harp', countin: 'tick', backing: 1.31,
    build: (a) => lightBacking(a, [0, 2, 1, 2]),
  },
  {
    id: 'beat',
    lead: 'musicbox', center: 81, leadSend: 0.3,
    reverb: { wet: 0.2, room: 0.8, damp: 0.35 },
    perc: 'wood', chordTimbre: 'harp', countin: 'tick', backing: 2.05,
    build: (a) => {
      const { intro, coda } = a.sheet;
      const bass = a.voice('bass', 'bass', 0.34, 0, 0.1);
      const rim = a.voice('rim', 'rim', 0.2, 0.15, 0.12);
      const kick = a.voice('kick', 'kick', 0.42, 0, 0.04);
      rootsEachHalf(a, bass, 0, coda, 38, 0.58);
      a.bars(intro, coda, (b) => {
        for (let i = 0; i < 4; i++) a.hit(rim, b + i, (i === 0 ? 0.62 : 0.4) * a.dyn(b));
        a.hit(kick, b, 0.6 * a.dyn(b));
        a.hit(kick, b + 2, 0.5 * a.dyn(b));
      });
      a.close(bass, 43, 0.5);
    },
  },
  {
    id: 'piano',
    lead: 'piano', center: 76, leadSend: 0.24,
    reverb: { wet: 0.2, room: 0.8, damp: 0.4 },
    perc: 'wood', chordTimbre: 'pianoAcc', countin: 'tick', backing: 1.11,
    build: (a) => {
      const { coda } = a.sheet;
      const lh = a.voice('left hand', 'pianoAcc', 0.46, -0.15, 0.22);
      // Alberti bass: lowest, highest, middle, highest
      a.halves(0, coda, (b, c) => {
        const t = tones(c, 50, 3);
        const fig = [rootAbove(c, 36), t[2], t[1], t[2]];
        const vel = [0.6, 0.42, 0.46, 0.42];
        fig.forEach((m, i) => a.add(lh, b + EIGHT[i], i === 0 ? 1.6 : 0.5, m, vel[i] * a.dyn(b)));
      });
      a.close(lh, 48, 0.5, lh);
    },
  },
  {
    id: 'guitar',
    lead: 'guitar', center: 72, leadSend: 0.2,
    reverb: { wet: 0.16, room: 0.74, damp: 0.45 },
    perc: 'wood', chordTimbre: 'guitarAcc', countin: 'tick', backing: 0.62,
    build: (a) => {
      const { coda } = a.sheet;
      const g = a.voice('fingers', 'guitarAcc', 0.5, -0.2, 0.18);
      // thumb on the beat (root, then fifth), fingers on the off-beats
      a.halves(0, coda, (b, c, i) => {
        const t = tones(c, 55, 3);
        const thumb = i % 2 === 0 ? rootAbove(c, 40) : rootAbove({ ...c, root: c.pcs[2] }, 40);
        a.add(g, b, 1.8, thumb, 0.62 * a.dyn(b));
        a.add(g, b + 0.5, 0.9, t[1], 0.44 * a.dyn(b));
        a.add(g, b + 1, 0.9, t[2], 0.48 * a.dyn(b));
        a.add(g, b + 1.5, 0.5, t[1], 0.42 * a.dyn(b));
      });
      a.close(g, 52, 0.5, g);
    },
  },
  {
    id: 'guzheng',
    lead: 'guzheng', center: 74, leadSend: 0.28,
    reverb: { wet: 0.24, room: 0.86, damp: 0.3 },
    perc: 'wood', chordTimbre: 'guitarAcc', countin: 'tick', backing: 0.5,
    build: (a) => {
      const { coda } = a.sheet;
      const low = a.voice('low strings', 'guitarAcc', 0.44, -0.12, 0.22);
      // open fifths under the tune: root on the beat, fifth and octave after it
      a.halves(0, coda, (b, c) => {
        const r = rootAbove(c, 38);
        a.add(low, b, 2, r, 0.56 * a.dyn(b));
        a.add(low, b + 1, 1, r + 7, 0.4 * a.dyn(b));
        a.add(low, b + 1.5, 0.5, r + 12, 0.36 * a.dyn(b));
      });
      a.close(low, 50, 0.48, low);
    },
  },
  {
    id: 'flute',
    lead: 'flute', center: 77, leadSend: 0.3,
    reverb: { wet: 0.24, room: 0.84, damp: 0.35 },
    perc: 'wood', chordTimbre: 'harp', countin: 'tick', backing: 1.38,
    build: (a) => lightBacking(a, [0, 1, 2, 1]),
  },
  {
    id: 'orch',
    lead: 'glock', center: 84, leadSend: 0.3,
    reverb: { wet: 0.28, room: 0.88, damp: 0.3 },
    perc: 'wood', chordTimbre: 'harp', countin: 'tick', backing: 1.7,
    build: (a) => {
      const { intro, coda } = a.sheet;
      const strings = a.voice('strings', 'strings', 0.22, 0.1, 0.4);
      const pizz = a.voice('pizzicato bass', 'pizz', 0.5, -0.05, 0.15);
      const harp = a.voice('harp', 'harp', 0.24, -0.25, 0.3);
      heldChords(a, strings, 0, coda, 55, 0.5, 2.05);
      a.halves(intro, coda, (b, c) => {
        a.add(pizz, b, 0.9, rootAbove(c, 36), 0.62 * a.dyn(b));
        a.add(pizz, b + 1, 0.9, rootAbove(c, 36) + 7, 0.46 * a.dyn(b));
      });
      // the harp joins for the second half
      arpeggio(a, harp, intro + Math.round((coda - intro) / 8) * 4, coda, 60, [0, 1, 2, 3], 0.5);
      a.close(strings, 55, 0.5, pizz);
    },
  },
  {
    id: 'ambient',
    lead: 'glass', center: 79, leadSend: 0.5,
    reverb: { wet: 0.42, room: 0.95, damp: 0.25 },
    echo: [1.5, 0.42, 0.45],
    perc: 'wood', chordTimbre: 'glass', countin: 'tick', backing: 1.37,
    build: (a) => {
      const { coda, end } = a.sheet;
      const pad = a.voice('pad', 'pad', 0.24, 0, 0.5);
      // one soft chord per half bar, overlapping the next; a drone on the key note below
      heldChords(a, pad, 0, end - 2, 52, 0.5, 2.6);
      a.bars(0, coda, (b) => a.add(pad, b, 4.4, rootAbove(parseChord('C'), 36) + a.sheet.key, 0.44));
    },
  },
  {
    id: 'lofi',
    lead: 'epiano', center: 72, leadSend: 0.22,
    reverb: { wet: 0.16, room: 0.7, damp: 0.5 },
    perc: 'rim', chordTimbre: 'epianoAcc', countin: 'rim', backing: 1.16,
    build: (a) => {
      const { intro, coda, key } = a.sheet;
      const keys = a.voice('keys', 'epianoAcc', 0.34, 0.14, 0.25);
      const bass = a.voice('bass', 'bass', 0.44, 0, 0.06);
      const kick = a.voice('kick', 'kick', 0.5, 0, 0.03);
      const rim = a.voice('rim', 'rim', 0.2, -0.12, 0.15);
      const hat = a.voice('hat', 'hat', 0.085, 0.3, 0.08);
      const voicing = (c: Chord): number[] => {
        const t = tones(c, 52, 3);
        const seventh = diatonicSeventh(c, key);
        if (seventh !== null) {
          let m = t[2] + 1;
          while (m % 12 !== seventh) m++;
          t.push(m);
        }
        return t;
      };
      a.halves(0, coda, (b, c) => {
        const body = b >= intro;
        voicing(c).forEach((m, k) => {
          a.add(keys, b + k * 0.02, 1.3, m, 0.5 * a.dyn(b));
          if (body) a.add(keys, b + 1.5, 0.45, m, 0.36 * a.dyn(b));
        });
      });
      a.bars(intro, coda, (b) => {
        const d = a.dyn(b);
        a.hit(kick, b, 0.66 * d);
        a.hit(kick, b + 2.5, 0.52 * d);
        a.hit(rim, b + 1, 0.5 * d);
        a.hit(rim, b + 3, 0.56 * d);
        // swung eighths: the off-beat arrives late
        for (let i = 0; i < 4; i++) {
          a.hit(hat, b + i, 0.36 * d);
          a.hit(hat, b + i + 0.62, 0.52 * d);
        }
        a.add(bass, b, 1.4, rootAbove(a.chord(b), 36), 0.62 * d);
        a.add(bass, b + 2.5, 1.3, rootAbove(a.chord(b + 2), 36), 0.52 * d);
      });
      a.close(keys, 52, 0.46, bass);
    },
  },
  {
    id: 'marimba',
    lead: 'marimba', center: 74, leadSend: 0.22,
    reverb: { wet: 0.16, room: 0.72, damp: 0.45 },
    perc: 'wood', chordTimbre: 'kalimba', countin: 'wood', backing: 0.96,
    build: (a) => {
      const { intro, coda } = a.sheet;
      const kal = a.voice('kalimba', 'kalimba', 0.36, 0.2, 0.2);
      const bass = a.voice('bass', 'bass', 0.4, 0, 0.06);
      const shaker = a.voice('shaker', 'shaker', 0.1, -0.3, 0.1);
      const kick = a.voice('kick', 'kick', 0.4, 0, 0.03);
      // a three-against-two figure on the chord: eighths 1, 4, 6, 7 of the bar
      a.bars(0, coda, (b) => {
        const d = a.dyn(b);
        const spots: [number, number][] = [[0, 0], [1.5, 2], [2.5, 1], [3, 2]];
        for (const [at, k] of spots) a.add(kal, b + at, 0.5, tones(a.chord(b + at), 60, 3)[k], 0.5 * d);
        if (b < intro) return;
        for (let i = 0; i < 8; i++) a.hit(shaker, b + i * 0.5, (i % 2 ? 0.55 : 0.32) * d);
        a.hit(kick, b, 0.6 * d);
        a.hit(kick, b + 2, 0.5 * d);
        a.add(bass, b, 1.3, rootAbove(a.chord(b), 36), 0.6 * d);
        a.add(bass, b + 1.5, 0.45, rootAbove(a.chord(b), 36), 0.44 * d);
        a.add(bass, b + 2, 1.3, rootAbove(a.chord(b + 2), 36), 0.56 * d);
        a.add(bass, b + 3.5, 0.45, rootAbove(a.chord(b + 2), 36), 0.42 * d);
      });
      a.close(kal, 57, 0.5, bass);
    },
  },
  {
    id: 'chip',
    lead: 'chipLead', center: 77, leadSend: 0.04,
    reverb: { wet: 0.05, room: 0.5, damp: 0.5 },
    perc: 'chipnoise', chordTimbre: 'chipArp', countin: 'chipArp', backing: 1.37,
    build: (a) => {
      const { intro, coda } = a.sheet;
      const arp = a.voice('arpeggio', 'chipArp', 0.2, 0.25, 0.03);
      const bass = a.voice('triangle bass', 'chipBass', 0.36, 0, 0);
      const noise = a.voice('noise', 'chipnoise', 0.16, -0.2, 0);
      const kick = a.voice('kick', 'chipkick', 0.34, 0, 0);
      // a chord is three notes played one after another, sixteen to the bar
      a.halves(0, coda, (b, c) => {
        const t = tones(c, 60, 3);
        const d = a.dyn(b);
        for (let i = 0; i < 8; i++) a.add(arp, b + i * 0.25, 0.22, t[[0, 1, 2, 1][i % 4]], 0.5 * d);
        if (b < intro) return;
        const r = rootAbove(c, 36);
        [r, r, r + 12, r].forEach((m, i) => a.add(bass, b + i * 0.5, 0.42, m, 0.6 * d));
      });
      a.bars(intro, coda, (b) => {
        const d = a.dyn(b);
        a.hit(kick, b, 0.7 * d);
        a.hit(kick, b + 2, 0.7 * d);
        a.hit(noise, b + 1, 0.62 * d);
        a.hit(noise, b + 3, 0.62 * d);
        for (let i = 0; i < 4; i++) a.hit(noise, b + i + 0.5, 0.28 * d);
      });
      a.close(arp, 60, 0.5, bass);
    },
  },
  {
    id: 'synth',
    lead: 'sawPluck', center: 76, leadSend: 0.3,
    reverb: { wet: 0.2, room: 0.82, damp: 0.35 },
    echo: [0.75, 0.34, 0.3],
    perc: 'rim', chordTimbre: 'sawPluck', countin: 'tick', backing: 0.68,
    build: (a) => {
      const { intro, coda } = a.sheet;
      const pad = a.voice('pad', 'sawPad', 0.2, 0, 0.35);
      const bass = a.voice('bass', 'sawBass', 0.4, 0, 0.03);
      const kick = a.voice('kick', 'kick', 0.52, 0, 0.02);
      const clap = a.voice('clap', 'clap', 0.14, 0.1, 0.2);
      const hat = a.voice('hat', 'hat', 0.09, -0.25, 0.06);
      heldChords(a, pad, 0, coda, 55, 0.5, 2.1);
      a.halves(intro, coda, (b, c) => {
        const r = rootAbove(c, 36);
        [0.66, 0.5, 0.6, 0.5].forEach((v, i) => a.add(bass, b + i * 0.5, 0.4, r, v * a.dyn(b)));
      });
      a.bars(intro, coda, (b) => {
        const d = a.dyn(b);
        for (let i = 0; i < 4; i++) {
          a.hit(kick, b + i, 0.66 * d);
          a.hit(hat, b + i + 0.5, 0.5 * d);
        }
        a.hit(clap, b + 1, 0.55 * d);
        a.hit(clap, b + 3, 0.55 * d);
      });
      a.close(pad, 55, 0.5, bass);
    },
  },
];

export const styleById = (id: string): StyleDef | undefined => STYLES.find((s) => s.id === id);

/** Ornaments of the plucked-zither style, added to the tune's own voice: rolls on long notes, a run into each phrase. */
function zitherOrnaments(a: Arr, lead: number, shift: number): void {
  const { melody, key } = a.sheet;
  const scale = pentatonic(key, 40, 108);
  melody.forEach((n, i) => {
    const prev = melody[i - 1];
    const rested = !prev || n.beat - (prev.beat + prev.dur) >= 0.9;
    const m = n.midi + shift;
    if (n.dur >= 2) {
      // a roll: the same string again and again, fading
      for (let b = 0.5, k = 0; b <= n.dur - 0.25; b += 0.25, k++) a.add(lead, n.beat + b, 0.25, m, Math.max(0.16, n.vel * (0.5 - k * 0.04)));
    }
    if (rested && n.beat >= 1) {
      // a run up the five-note scale that lands on the note
      const below = scale.filter((p) => p < m).slice(-4);
      below.forEach((p, k) => a.add(lead, n.beat - (below.length - k) * 0.11, 0.2, p, n.vel * (0.3 + k * 0.05)));
    }
  });
}

/** Whole octaves that bring the middle of the tune closest to `center`. */
export function octaveShift(sheet: Sheet, center: number): number {
  const pitches = sheet.melody.map((n) => n.midi).sort((x, y) => x - y);
  const median = pitches[pitches.length >> 1];
  return Math.round((center - median) / 12) * 12;
}

export interface ArrangeOptions {
  /** Instrument for the tune in place of the style's own. */
  lead?: string;
  /** Level of the accompaniment relative to the style's calibrated one (1 = as calibrated). */
  backing?: number;
}

/** Arranges the sheet in a style. The turn notes keep the level's exact times. */
export function arrange(sheet: Sheet, style: StyleDef, opts: ArrangeOptions = {}): LightScore {
  const a = new Arr(sheet);
  const leadTimbre = opts.lead ?? style.lead;
  const lead = a.voice('lead', leadTimbre, 1, 0, style.leadSend);
  const shift = octaveShift(sheet, style.center);
  const turns: LightScore['turns'] = sheet.turns.map((t) => [t[0], t[1], t[2] + shift, t[3]]);
  for (const n of sheet.melody) if (n.turn < 0) a.add(lead, n.beat, n.dur, n.midi + shift, n.vel);
  if (style.id === 'guzheng') zitherOrnaments(a, lead, shift);
  style.build(a);
  const level = style.backing * (opts.backing ?? 1);
  for (const v of a.voices) if (v !== a.voices[lead]) v.gain = +(v.gain * level).toFixed(4);
  const tick = a.voice('count-in', style.countin, 0.5, 0, 0.25);
  for (const [t, midi] of sheet.countin) a.notes.push([tick, t, 0.1, midi, 0.7]);
  // chords for the tap design that strums one per turn
  const chordVoice = a.voice('tap chord', style.chordTimbre, 0.5, 0, 0.25);
  const syms = [...new Set(sheet.chords.map((c) => c.sym))];
  const chords = syms.map((sym) => {
    const c = parseChord(sym);
    return [rootAbove(c, 43), ...tones(c, 55, 3)];
  });
  const turnChord = sheet.turns.map((t) => syms.indexOf(a.chord(((t[0] - sheet.beat0) * sheet.bpm) / 60 + 1e-4).sym));
  a.notes.sort((x, y) => x[1] - y[1] || x[0] - y[0] || x[3] - y[3]);
  return {
    format: 'resonant-atlas-score',
    version: 1,
    id: `${sheet.id}:${style.id}${opts.lead ? `:${opts.lead}` : ''}`,
    durationSec: sheet.durationSec,
    voices: a.voices,
    lead,
    reverb: style.reverb,
    echo: style.echo ? { sec: +((style.echo[0] * 60) / sheet.bpm).toFixed(4), feedback: style.echo[1], mix: style.echo[2] } : undefined,
    notes: a.notes,
    turns,
    chord: sheet.finalChord.map((m) => m + shift),
    tap: { perc: style.perc, chords, chordVoice, turnChord },
  };
}

/** The level's shipped score, with the extra tap sounds of the lab added. */
export function withTapExtras(sheet: Sheet, original: LightScore): LightScore {
  const syms = [...new Set(sheet.chords.map((c) => c.sym))];
  const voices = [...original.voices, { name: 'tap chord', timbre: 'harp', gain: 0.5, pan: 0, send: 0.25 }];
  return {
    ...original,
    id: `${sheet.id}:original`,
    voices,
    tap: {
      perc: 'wood',
      chords: syms.map((sym) => {
        const c = parseChord(sym);
        return [rootAbove(c, 43), ...tones(c, 55, 3)];
      }),
      chordVoice: voices.length - 1,
      turnChord: sheet.turns.map((t) => syms.indexOf(chordAt(sheet, ((t[0] - sheet.beat0) * sheet.bpm) / 60 + 1e-4).sym)),
    },
  };
}
