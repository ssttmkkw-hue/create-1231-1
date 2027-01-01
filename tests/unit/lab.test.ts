import { describe, expect, it } from 'vitest';
import { TAP_DESIGNS, trackMelodyGain } from '../../src/audio/music';
import { isGated, renderScore, soundOf, validateScore } from '../../src/audio/synth';
import { arrange, octaveShift, STYLES, withTapExtras } from '../../src/lab/arrange';
import { CATALOG } from '../../src/lab/catalog';
import { chordAt, diatonicSeventh, LAB_TUNES, parseChord, pentatonic, rootAbove, tones } from '../../src/lab/sheet';
import { levelFiles, sheetOf, tuneOverBacking } from '../helpers/lab';

const tunes = LAB_TUNES.map((t) => t.id);
const cases = STYLES.flatMap((s) => tunes.map((t) => [s.id, t] as const));

describe('lead sheets of the lab', () => {
  it.each(tunes)('%s: the sheet holds the level tune, every turn once, in order', (id) => {
    const { chart, score } = levelFiles(id);
    const sheet = sheetOf(id);
    const onTurns = sheet.melody.filter((n) => n.turn >= 0);
    expect(onTurns.length).toBe(chart.turns.length);
    expect(onTurns.map((n) => n.turn).sort((a, b) => a - b)).toEqual(chart.turns.map((_, i) => i));
    // sheet beats agree with the chart's turn beats
    for (const n of onTurns) expect(Math.abs(n.beat - chart.turns[n.turn].beat)).toBeLessThan(0.02);
    expect(sheet.melody.length).toBe(score.turns.length + score.notes.filter((n) => n[0] === score.lead).length);
    // harmony covers the whole piece in half bars
    expect(sheet.chords[0].beat).toBe(0);
    for (let i = 1; i < sheet.chords.length; i++) expect(sheet.chords[i].beat - sheet.chords[i - 1].beat).toBe(2);
    expect(sheet.chords[sheet.chords.length - 1].beat).toBe(sheet.end - 2);
    expect(sheet.countin.length).toBeGreaterThanOrEqual(3);
  });

  it.each(tunes)('%s: the tune agrees with its chords', (id) => {
    // most tune notes that start a half bar and last a beat or more are chord tones (the rest are passing notes);
    // a chord chart that had slipped by a bar would score far lower
    const sheet = sheetOf(id);
    const strong = sheet.melody.filter((n) => n.beat >= sheet.intro && n.beat < sheet.coda && n.beat % 2 === 0 && n.dur >= 1);
    const inChord = strong.filter((n) => chordAt(sheet, n.beat).pcs.includes(n.midi % 12));
    expect(strong.length).toBeGreaterThan(20);
    expect(inChord.length / strong.length).toBeGreaterThan(0.6);
  });

  it('chord helpers', () => {
    expect(parseChord('Bm').pcs).toEqual([11, 2, 6]);
    expect(parseChord('G7').pcs).toEqual([7, 11, 2, 5]);
    expect(() => parseChord('H')).toThrow();
    expect(tones(parseChord('D'), 55)).toEqual([57, 62, 66, 69]);
    expect(rootAbove(parseChord('A'), 36)).toBe(45);
    expect(diatonicSeventh(parseChord('D'), 2)).toBe(1); // D major 7 in D
    expect(diatonicSeventh(parseChord('A'), 2)).toBe(7); // A7 in D
    expect(diatonicSeventh(parseChord('E'), 2)).toBeNull(); // E major is not in D
    expect(pentatonic(0, 60, 72)).toEqual([60, 62, 64, 67, 69, 72]);
  });
});

describe('arrangements of the lab', () => {
  it.each(cases)('%s on %s is a valid score over the level route', (styleId, tune) => {
    const { score: original } = levelFiles(tune);
    const sheet = sheetOf(tune);
    const style = STYLES.find((s) => s.id === styleId)!;
    const sc = arrange(sheet, style);
    expect(validateScore(sc, original.turns.length)).toEqual([]);
    // the turn notes keep the level's times and lengths; only the octave may differ
    const shift = octaveShift(sheet, style.center);
    expect(Math.abs(shift % 12)).toBe(0);
    sc.turns.forEach((t, i) => {
      expect(t[0]).toBe(original.turns[i][0]);
      expect(t[1]).toBe(original.turns[i][1]);
      expect(t[2]).toBe(original.turns[i][2] + shift);
    });
    const pitches = sc.turns.map((t) => t[2]);
    expect(Math.min(...pitches)).toBeGreaterThanOrEqual(48);
    expect(Math.max(...pitches)).toBeLessThanOrEqual(100);
    for (const v of sc.voices) expect(soundOf(v.timbre), v.timbre).not.toBeNull();
    // no turn note is also in the track
    const lead = sc.notes.filter((n) => n[0] === sc.lead);
    for (const t of sc.turns) expect(lead.some((n) => Math.abs(n[1] - t[0]) < 1e-3 && n[3] === t[2])).toBe(false);
    // nothing but the count-in before the music, nothing after the end
    const tick = sc.voices.findIndex((v) => v.name === 'count-in');
    for (const n of sc.notes) {
      if (n[0] !== tick) expect(n[1]).toBeGreaterThanOrEqual(sheet.beat0 - 0.3);
      expect(n[1]).toBeLessThan(sc.durationSec);
    }
    expect(sc.tap!.turnChord!.length).toBe(sc.turns.length);
    expect(sc.tap!.chords!.length).toBeGreaterThanOrEqual(3);
  });

  it.each(cases)('%s on %s renders under the ceiling with the tune on top', (styleId, tune) => {
    const style = STYLES.find((s) => s.id === styleId)!;
    const sc = arrange(sheetOf(tune), style);
    const r = renderScore(sc, 16000);
    expect(r.left.every(Number.isFinite)).toBe(true);
    expect(r.peakDb).toBeLessThanOrEqual(-2.4);
    expect(r.rmsDb).toBeGreaterThan(-26);
    expect(r.perc).not.toBeNull();
    expect(r.chords.length).toBe(sc.tap!.chords!.length);
    if (isGated(style.lead)) expect(r.notes.some((n) => n.dur > 0)).toBe(true);
    const balance = tuneOverBacking(sc);
    if (styleId === 'solo') expect(balance).toBe(Infinity);
    else {
      expect(balance, `${styleId}/${tune}: tune over accompaniment ${balance.toFixed(1)} dB`).toBeGreaterThan(4.5);
      expect(balance).toBeLessThan(13);
    }
  }, 60000);

  it('another lead instrument and a quieter accompaniment can be asked for', () => {
    const sheet = sheetOf('ode');
    const style = STYLES.find((s) => s.id === 'box')!;
    const plain = arrange(sheet, style);
    const other = arrange(sheet, style, { lead: 'guitar', backing: 0.5 });
    expect(other.voices[other.lead].timbre).toBe('guitar');
    const harp = (s: typeof plain) => s.voices.find((v) => v.name === 'harp')!.gain;
    expect(harp(other)).toBeCloseTo(harp(plain) * 0.5, 3);
    expect(other.id).not.toBe(plain.id);
  });

  it('the shipped score gets the tap extras and nothing else changes', () => {
    const { score } = levelFiles('ode');
    const x = withTapExtras(sheetOf('ode'), score);
    expect(validateScore(x, score.turns.length)).toEqual([]);
    expect(x.notes).toBe(score.notes);
    expect(x.turns).toBe(score.turns);
    expect(x.tap!.turnChord!.length).toBe(score.turns.length);
  });

  it('is deterministic', () => {
    const style = STYLES.find((s) => s.id === 'lofi')!;
    expect(JSON.stringify(arrange(sheetOf('farewell'), style))).toBe(JSON.stringify(arrange(sheetOf('farewell'), style)));
  });
});

describe('catalogue of the lab', () => {
  it('describes every instrument group, style and tap design in both languages', () => {
    for (const s of STYLES) expect(CATALOG.styles.find((c) => c.id === s.id), s.id).toBeTruthy();
    for (const d of TAP_DESIGNS) expect(CATALOG.taps.find((c) => c.id === d), d).toBeTruthy();
    expect(CATALOG.styles.some((c) => c.id === 'original')).toBe(true);
    const all = [...CATALOG.styles, ...CATALOG.taps, ...CATALOG.instruments];
    const codes = all.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of all) {
      for (const lang of ['zh', 'en'] as const) {
        expect(c.name[lang].length, c.code).toBeGreaterThan(1);
        expect(c.method[lang].length, c.code).toBeGreaterThan(10);
        expect(c.tech[lang].length, c.code).toBeGreaterThan(10);
      }
    }
    for (const i of CATALOG.instruments) expect(soundOf(i.id), i.id).not.toBeNull();
  });

  it('tap designs split into "taps play the tune" and "the track plays it"', () => {
    expect(TAP_DESIGNS.filter((d) => trackMelodyGain(d) === 0)).toEqual(['tap', 'quant', 'reward']);
    expect(trackMelodyGain('soft')).toBeGreaterThan(0);
    expect(trackMelodyGain('soft')).toBeLessThan(1);
    expect(trackMelodyGain('chord')).toBe(1);
  });
});
