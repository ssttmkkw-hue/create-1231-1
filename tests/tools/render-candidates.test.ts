import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { melodyStem, renderScore, validateScore, type LightScore } from '../../src/audio/synth';
import { gatedPower, tuneOverBacking } from '../helpers/lab';

/**
 * Renders the candidate tunes (public/tunes, written by tools/music/candidates.py) with the game's
 * own synthesiser: the music as a perfect player hears it, as 16-bit WAV in build/tunes.
 * Run with `npm run tunes:render`; `npm run tunes` also encodes them for download.
 */
const ROOT = resolve(__dirname, '../..');
const OUT = resolve(ROOT, 'build/tunes');
const SR = 44100;

function wav(path: string, left: Float32Array, right: Float32Array, sr: number): void {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(left[i] * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(right[i] * 32767))), 46 + i * 4);
  }
  writeFileSync(path, buf);
}

describe('render candidate tunes', () => {
  mkdirSync(OUT, { recursive: true });
  const index = JSON.parse(readFileSync(resolve(ROOT, 'public/tunes/index.json'), 'utf8')) as { id: string }[];
  const report: Record<string, unknown> = {};
  for (const { id } of index) {
    it(id, () => {
      const score = JSON.parse(readFileSync(resolve(ROOT, `public/tunes/${id}/score.json`), 'utf8')) as LightScore;
      expect(validateScore(score)).toEqual([]);
      const r = renderScore(score, SR);
      const stem = melodyStem(score, r.notes, SR, r.left.length);
      const l = r.left.map((v, i) => v + stem[i]);
      const rr = r.right.map((v, i) => v + stem[i]);
      let peak = 0;
      for (let i = 0; i < l.length; i++) peak = Math.max(peak, Math.abs(l[i]), Math.abs(rr[i]));
      wav(resolve(OUT, `${id}.wav`), l, rr, SR);
      const lead = score.voices[score.lead];
      // no tune note is left in the track: every one is a tap (docs/lessons.md)
      const inTrack = score.notes.filter((n) => n[0] === score.lead && n[4] > 0).length;
      report[id] = {
        peakDb: +(20 * Math.log10(peak)).toFixed(2),
        rmsDb: +(10 * Math.log10(gatedPower(l, rr, SR))).toFixed(1),
        tuneOverBackingDb: +tuneOverBacking(score).toFixed(1),
        lead: lead.timbre,
        taps: score.turns.length,
        tuneNotesInTrack: inTrack,
      };
      expect(peak).toBeLessThan(0.99);
    });
  }
  it('writes the report', () => {
    writeFileSync(resolve(OUT, 'report.json'), JSON.stringify(report, null, 1));
    console.log(JSON.stringify(report));
  });
}, 300000);
