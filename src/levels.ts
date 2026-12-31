import type { LocalText } from './core/types';
import type { WorldFactory } from './worlds/types';

export interface LevelDef {
  id: string;
  order: number;
  name: LocalText;
  tagline: LocalText;
  bpm: number;
  durationSec: number;
  difficulty: 1 | 2 | 3;
  key: string;
  /** Finished levels are playable; unfinished ones are listed but clearly labelled. */
  finished: boolean;
  theme: { a: string; b: string; ink: string };
  /** MIDI notes for in-key pickup chimes and the tonic chord. */
  sfxScale: number[];
  sfxChord: number[];
  loadWorld: () => Promise<WorldFactory>;
}

export const LEVELS: LevelDef[] = [
  {
    id: 'conservatory',
    order: 1,
    name: { zh: '晨露温室', en: 'Dewglass Conservatory' },
    tagline: { zh: '毡琴与钟琴唤醒清晨的玻璃花房', en: 'Felt piano and celesta wake a glasshouse at dawn' },
    bpm: 96,
    durationSec: 73,
    difficulty: 1,
    key: 'D',
    finished: true,
    theme: { a: '#9fe3c4', b: '#ffd9a0', ink: '#14352f' },
    sfxScale: [86, 88, 90, 93, 95, 98, 95, 93],
    sfxChord: [62, 69, 74, 78, 81],
    loadWorld: () => import('./worlds/conservatory').then((m) => m.build),
  },
  {
    id: 'estuary',
    order: 2,
    name: { zh: '潮汐工坊', en: 'Clockwork Estuary' },
    tagline: { zh: '马林巴与齿轮在潮水里对拍', en: 'Marimba and gears keep time with the tide' },
    bpm: 116,
    durationSec: 79,
    difficulty: 2,
    key: 'Em',
    finished: false,
    theme: { a: '#f0b35a', b: '#5ec4c9', ink: '#2a1c12' },
    sfxScale: [88, 90, 91, 93, 95, 98, 95, 93],
    sfxChord: [64, 71, 76, 79, 83],
    loadWorld: () => import('./worlds/estuary').then((m) => m.build),
  },
  {
    id: 'archive',
    order: 3,
    name: { zh: '极光档案馆', en: 'Aurora Archive' },
    tagline: { zh: '琶音与弦歌点亮悬浮的星图书库', en: 'Arpeggios and a singing string light a floating star library' },
    bpm: 132,
    durationSec: 90,
    difficulty: 3,
    key: 'Dm',
    finished: false,
    theme: { a: '#8f7bff', b: '#5ff0c8', ink: '#0d1030' },
    sfxScale: [86, 88, 89, 93, 96, 98, 96, 93],
    sfxChord: [62, 69, 74, 77, 81],
    loadWorld: () => import('./worlds/archive').then((m) => m.build),
  },
];

export const levelById = (id: string): LevelDef | undefined => LEVELS.find((l) => l.id === id);
