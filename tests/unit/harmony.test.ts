import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { chordAt, pickupPitch } from '../../src/audio/music';
import type { LightScore } from '../../src/audio/synth';
import { buildRoute } from '../../src/core/route';
import { loadChart, shippedLevels } from './helpers';

const root = resolve(__dirname, '../..');
const scoreOf = (id: string): LightScore => JSON.parse(readFileSync(resolve(root, `public/levels/${id}/score.json`), 'utf8'));

describe('the note a pickup adds', () => {
  it('is a chord tone about an octave above the tune, and a different one where the chord allows', () => {
    const C = [0, 4, 7];
    expect(pickupPitch(C, 76)).toBe(91); // E5 over C major -> G6
    expect(pickupPitch(C, 79)).toBe(88); // G5 -> E6
    expect(pickupPitch(C, 72)).toBe(88); // C5 -> E6
    expect(pickupPitch(C, 74)).toBe(84); // D5, not in the chord -> C6, the lower of two equally near
    expect(pickupPitch([2], 74)).toBe(86); // a bare root: the octave
    expect(pickupPitch([], 74)).toBe(86); // no chord known: as before, the octave
    for (let last = 60; last <= 90; last++) {
      for (const chord of [C, [2, 5, 9], [7, 11, 2, 5], [9, 0, 4]]) {
        const m = pickupPitch(chord, last);
        expect(chord).toContain(m % 12);
        expect(Math.abs(m - (last + 12))).toBeLessThanOrEqual(7);
      }
    }
  });

  it('reads the chord from a chord chart when the score has one', () => {
    const score = { harmony: [[0, [0, 4, 7]], [2, [7, 11, 2]], [4, [0, 4, 7]]], notes: [], voices: [], lead: 0 } as unknown as LightScore;
    expect(chordAt(score, 0.5)).toEqual([0, 4, 7]);
    expect(chordAt(score, 1.99)).toEqual([7, 11, 2]);
    expect(chordAt(score, 3.5)).toEqual([7, 11, 2]);
    expect(chordAt(score, 9)).toEqual([0, 4, 7]);
  });

  it('reads the chord from the accompaniment otherwise', () => {
    // farewell: a rising harp figure, C for the first two bars of the verse (beats 8-12)
    const score = scoreOf('farewell');
    const chart = loadChart('farewell');
    const spb = 60 / chart.tempoMap[0].bpm;
    const at = (beat: number) => chart.beatZeroSec + beat * spb;
    expect(new Set(chordAt(score, at(9.9)))).toEqual(new Set([0, 4, 7]));
    // beats 12-14 are F
    expect(new Set(chordAt(score, at(13.9)))).toEqual(new Set([5, 9, 0]));
  });

  for (const id of shippedLevels()) {
    it(`${id}: every pickup finds a chord and gets a tone of it`, () => {
      const score = scoreOf(id);
      const route = buildRoute(loadChart(id));
      let known = 0;
      for (const p of route.pickups) {
        const chord = chordAt(score, p.t);
        if (chord.length >= 1) known++;
        const before = score.turns.filter((t) => t[0] <= p.t);
        const last = (before[before.length - 1] ?? score.turns[0])[2];
        const m = pickupPitch(chord, last);
        if (chord.length) expect(chord).toContain(m % 12);
        expect(m).toBeGreaterThanOrEqual(last + 5);
        expect(m).toBeLessThanOrEqual(last + 19);
      }
      // nearly every pickup sits over sounding accompaniment
      expect(known / route.pickups.length).toBeGreaterThan(0.9);
    });
  }
});

