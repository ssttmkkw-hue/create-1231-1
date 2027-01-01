import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderScore, type LightScore } from '../../src/audio/synth';
import type { Chart } from '../../src/core/types';
import { sheetFrom, type Sheet } from '../../src/lab/sheet';

const root = resolve(__dirname, '../..');

export function levelFiles(id: string): { chart: Chart; score: LightScore } {
  const read = (name: string) => JSON.parse(readFileSync(resolve(root, 'public/levels', id, name), 'utf8'));
  return { chart: read('chart.json') as Chart, score: read('score.json') as LightScore };
}

export function sheetOf(id: string): Sheet {
  const { chart, score } = levelFiles(id);
  return sheetFrom(chart, score);
}

/** Mean power of the blocks within 30 dB of the loudest one (the music, without the silences). */
export function gatedPower(l: Float32Array, r: Float32Array, sr: number): number {
  const block = Math.round(0.4 * sr);
  const powers: number[] = [];
  for (let b = 0; b + block <= l.length; b += block) {
    let acc = 0;
    for (let i = b; i < b + block; i++) acc += l[i] * l[i] + r[i] * r[i];
    powers.push(acc / (2 * block));
  }
  const loudest = Math.max(1e-15, ...powers);
  const kept = powers.filter((p) => p > loudest * 1e-3);
  return kept.reduce((a, p) => a + p, 0) / Math.max(1, kept.length);
}

/** Level of the tune over everything else in a score (dB), each rendered on its own. */
export function tuneOverBacking(score: LightScore, sr = 16000): number {
  const tick = score.voices.findIndex((v) => v.name === 'count-in');
  const tune: LightScore = {
    ...score,
    notes: [...score.notes.filter((n) => n[0] === score.lead), ...score.turns.map((t): LightScore['notes'][number] => [score.lead, t[0], t[1], t[2], t[3]])].sort((a, b) => a[1] - b[1]),
    turns: [],
    chord: [],
    tap: undefined,
  };
  const rest: LightScore = { ...score, notes: score.notes.filter((n) => n[0] !== score.lead && n[0] !== tick), turns: [], chord: [], tap: undefined };
  if (!rest.notes.length) return Infinity;
  const a = renderScore(tune, sr);
  const b = renderScore(rest, sr);
  const pa = gatedPower(a.left, a.right, sr) / (a.gain * a.gain);
  const pb = gatedPower(b.left, b.right, sr) / (b.gain * b.gain);
  return 10 * Math.log10(pa / pb);
}
