import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Chart } from '../../src/core/types';

export const LEVEL_DIR = join(process.cwd(), 'public', 'levels');

export function shippedLevels(): string[] {
  return readdirSync(LEVEL_DIR).filter((d) => existsSync(join(LEVEL_DIR, d, 'chart.json')));
}

export function loadChart(id: string): Chart {
  return JSON.parse(readFileSync(join(LEVEL_DIR, id, 'chart.json'), 'utf8')) as Chart;
}

/** A small synthetic chart: 120 BPM, 6 units/s, turns every 2 beats (1 s). */
export function miniChart(overrides: Partial<Chart> = {}): Chart {
  return {
    format: 'resonant-atlas-chart',
    version: 1,
    id: 'mini',
    name: { zh: '测试', en: 'Mini' },
    meta: { headRadius: 0.2, finishPadBeats: 2 },
    audio: { files: ['t.m4a'], durationSec: 30, sampleRate: 44100, syncOnsetSec: 0.3 },
    meter: { beatsPerBar: 4, beatUnit: 4 },
    tempoMap: [{ beat: 0, bpm: 120 }],
    beatZeroSec: 2.3,
    countInBeats: 4,
    startBeat: 0,
    finishBeat: 16,
    speedMap: [{ beat: 0, unitsPerSec: 6 }],
    initialAxis: 'x',
    turns: [4, 6, 8, 10, 12, 14].map((beat) => ({ beat })),
    tolerance: [{ beat: 0, ms: 140 }],
    phrases: [
      { beat: 0, id: 'A', name: { zh: 'A', en: 'A' }, checkpoint: true },
      { beat: 8, id: 'B', name: { zh: 'B', en: 'B' }, checkpoint: true },
    ],
    pickups: [{ beat: 2 }, { beat: 9 }],
    obstacles: [],
    cues: [],
    ...overrides,
  };
}
