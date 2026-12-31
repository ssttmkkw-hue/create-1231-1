import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { melodyStem, renderScore, validateScore, type LightScore } from '../../src/audio/synth';
import { shippedLevels } from '../unit/helpers';

/**
 * Renders every shipped score with the game's own synthesiser and writes 16-bit WAV files to
 * build/music: the full music as a perfect player hears it, the tune alone and the accompaniment alone. The meters in
 * tools/music/meter.py read these. Run with `npm run music:render`.
 */
const OUT = resolve(__dirname, '../../build/music');
const SR = Number(process.env.MUSIC_SR ?? 44100);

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

describe('render shipped music', () => {
  mkdirSync(OUT, { recursive: true });
  const report: Record<string, unknown> = {};
  for (const id of shippedLevels()) {
    it(`${id}`, () => {
      const text = readFileSync(resolve(__dirname, `../../public/levels/${id}/score.json`), 'utf8');
      const score = JSON.parse(text) as LightScore;
      expect(validateScore(score)).toEqual([]);
      const t0 = performance.now();
      const r = renderScore(score, SR);
      const ms = performance.now() - t0;
      const stem = melodyStem(score, r.notes, SR, r.left.length);
      const fullL = r.left.map((v, i) => v + stem[i]);
      const fullR = r.right.map((v, i) => v + stem[i]);
      wav(resolve(OUT, `${id}.wav`), fullL, fullR, SR);
      // the tune (track notes of the lead voice plus the tap notes) and the accompaniment apart,
      // at the level they have in the full music
      const lead = renderScore({ ...score, notes: score.notes.filter((n) => n[0] === score.lead) }, SR);
      const kl = r.gain / lead.gain;
      const leadStem = melodyStem(score, lead.notes, SR, lead.left.length);
      wav(resolve(OUT, `${id}.tune.wav`), lead.left.map((v, i) => (v + leadStem[i]) * kl), lead.right.map((v, i) => (v + leadStem[i]) * kl), SR);
      const acc = renderScore({ ...score, notes: score.notes.filter((n) => n[0] !== score.lead), turns: [], chord: [] }, SR);
      const ka = r.gain / acc.gain;
      wav(resolve(OUT, `${id}.accomp.wav`), acc.left.map((v) => v * ka), acc.right.map((v) => v * ka), SR);
      report[id] = {
        scoreBytes: text.length,
        renderMs: Math.round(ms),
        seconds: +(r.left.length / SR).toFixed(2),
        gainDb: +(20 * Math.log10(r.gain)).toFixed(2),
        peakDb: +r.peakDb.toFixed(2),
        rmsDb: +r.rmsDb.toFixed(2),
        trackNotes: score.notes.length,
        turnNotes: score.turns.length,
        tapPitches: r.notes.length,
      };
      writeFileSync(resolve(OUT, 'render.json'), JSON.stringify({ sampleRate: SR, levels: report }, null, 1));
    }, 120000);
  }
});
