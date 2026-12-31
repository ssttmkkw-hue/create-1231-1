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
    durationSec: 77,
    difficulty: 2,
    key: 'Em',
    finished: true,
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
    durationSec: 84,
    difficulty: 3,
    key: 'Dm',
    finished: true,
    theme: { a: '#8f7bff', b: '#5ff0c8', ink: '#0d1030' },
    sfxScale: [86, 88, 89, 93, 96, 98, 96, 93],
    sfxChord: [62, 69, 74, 77, 81],
    loadWorld: () => import('./worlds/archive').then((m) => m.build),
  },
  {
    id: 'starlight',
    order: 4,
    name: { zh: '纸月星河', en: 'Paper Moon Sky' },
    tagline: { zh: '《小星星》· 八音盒点亮云海上的纸灯', en: '“Twinkle, Twinkle” · a music box lights paper lanterns over the clouds' },
    bpm: 104,
    durationSec: 72,
    difficulty: 1,
    key: 'C',
    finished: true,
    theme: { a: '#ffd48a', b: '#c3a8ff', ink: '#1a1440' },
    sfxScale: [84, 86, 88, 91, 93, 96, 93, 91],
    sfxChord: [60, 67, 72, 76, 79],
    loadWorld: () => import('./worlds/starlight').then((m) => m.build),
  },
  {
    id: 'jasmine',
    order: 5,
    name: { zh: '茉莉水巷', en: 'Jasmine Waterway' },
    tagline: { zh: '《茉莉花》· 筝与竹笛穿过晨雾里的水乡', en: '“Mo Li Hua” · zither and bamboo flute in a misty water town' },
    bpm: 88,
    durationSec: 79,
    difficulty: 2,
    key: 'F',
    finished: true,
    theme: { a: '#a9d8c4', b: '#ffc9a0', ink: '#17322e' },
    sfxScale: [84, 86, 89, 91, 93, 96, 93, 91],
    sfxChord: [65, 72, 77, 81, 84],
    loadWorld: () => import('./worlds/jasmine').then((m) => m.build),
  },
  {
    id: 'sleighbell',
    order: 6,
    name: { zh: '雪谷铃程', en: 'Sleighbell Valley' },
    tagline: { zh: '《铃儿响叮当》· 从夕照滑进亮灯的雪村', en: '“Jingle Bells” · from the last sun into a lamplit snow village' },
    bpm: 126,
    durationSec: 78,
    difficulty: 2,
    key: 'G',
    finished: true,
    theme: { a: '#ff9a7a', b: '#a8c8ff', ink: '#1a2248' },
    sfxScale: [86, 88, 91, 93, 95, 98, 95, 93],
    sfxChord: [67, 74, 79, 83, 86],
    loadWorld: () => import('./worlds/sleighbell').then((m) => m.build),
  },
];

export const levelById = (id: string): LevelDef | undefined => LEVELS.find((l) => l.id === id);
