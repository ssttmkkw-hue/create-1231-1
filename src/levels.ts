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
  sfxChord: number[];
  loadWorld: () => Promise<WorldFactory>;
}

export const LEVELS: LevelDef[] = [
  {
    id: 'conservatory',
    order: 1,
    name: { zh: '晨露温室', en: 'Dewglass Conservatory' },
    tagline: { zh: '钢片琴一个音一个音唤醒清晨的玻璃花房', en: 'A celesta wakes a glasshouse at dawn, note by note' },
    bpm: 96,
    durationSec: 73,
    difficulty: 1,
    key: 'D',
    finished: true,
    theme: { a: '#9fe3c4', b: '#ffd9a0', ink: '#14352f' },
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
    sfxChord: [64, 71, 76, 79, 83],
    loadWorld: () => import('./worlds/estuary').then((m) => m.build),
  },
  {
    id: 'archive',
    order: 3,
    name: { zh: '极光档案馆', en: 'Aurora Archive' },
    tagline: { zh: '玻璃琴的琶音点亮悬浮的星图书库', en: 'Glass-harp arpeggios light a floating star library' },
    bpm: 132,
    durationSec: 84,
    difficulty: 3,
    key: 'Dm',
    finished: true,
    theme: { a: '#8f7bff', b: '#5ff0c8', ink: '#0d1030' },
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
    sfxChord: [60, 67, 72, 76, 79],
    loadWorld: () => import('./worlds/starlight').then((m) => m.build),
  },
  {
    id: 'jasmine',
    order: 5,
    name: { zh: '茉莉水巷', en: 'Jasmine Waterway' },
    tagline: { zh: '《茉莉花》· 筝声穿过晨雾里的水乡', en: '“Mo Li Hua” · a zither through a misty water town' },
    bpm: 88,
    durationSec: 79,
    difficulty: 2,
    key: 'F',
    finished: true,
    theme: { a: '#a9d8c4', b: '#ffc9a0', ink: '#17322e' },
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
    sfxChord: [67, 74, 79, 83, 86],
    loadWorld: () => import('./worlds/sleighbell').then((m) => m.build),
  },
  {
    id: 'ode',
    order: 7,
    name: { zh: '晨歌原野', en: 'Morning Fields' },
    tagline: { zh: '《欢乐颂》· 钢片琴一步一个音，走进日出的麦田', en: '“Ode to Joy” · a celesta, one note per step, into the sunrise' },
    bpm: 112,
    durationSec: 86,
    difficulty: 1,
    key: 'D',
    finished: true,
    theme: { a: '#ffd26a', b: '#8fd27a', ink: '#1e3a22' },
    sfxChord: [62, 69, 74, 78, 81],
    loadWorld: () => import('./worlds/simple').then((m) => m.buildOde),
  },
  {
    id: 'farewell',
    order: 8,
    name: { zh: '长亭晚照', en: 'Pavilion at Dusk' },
    tagline: { zh: '《送别》· 拇指琴慢慢走到夕阳下的长亭', en: '“Dreaming of Home and Mother” · a kalimba walks to a pavilion at sunset' },
    bpm: 84,
    durationSec: 97,
    difficulty: 2,
    key: 'C',
    finished: true,
    theme: { a: '#ffb070', b: '#b8a0d8', ink: '#3a2030' },
    sfxChord: [60, 67, 72, 76, 79],
    loadWorld: () => import('./worlds/simple').then((m) => m.buildFarewell),
  },
  {
    id: 'elise',
    order: 9,
    name: { zh: '琴键回廊', en: 'Gallery of Keys' },
    tagline: { zh: '《致爱丽丝》· 八音盒在烛光回廊里转圈', en: '“Für Elise” · a music box turns in a candlelit gallery' },
    bpm: 120,
    durationSec: 83,
    difficulty: 3,
    key: 'Am',
    finished: true,
    theme: { a: '#f0c870', b: '#b8a8ff', ink: '#181230' },
    sfxChord: [57, 64, 69, 72, 76],
    loadWorld: () => import('./worlds/simple').then((m) => m.buildElise),
  },
  {
    id: 'mountain',
    order: 10,
    name: { zh: '幽光矿洞', en: 'Glowcap Deep' },
    tagline: { zh: '《在山魔王的宫殿里》· 越走越快，岔路是假的，灯还会灭', en: '“In the Hall of the Mountain King” · faster and faster, past false forks and through the dark' },
    bpm: 100,
    durationSec: 90,
    difficulty: 3,
    key: 'Bm',
    finished: true,
    theme: { a: '#6af0d0', b: '#c0a0ff', ink: '#120f22' },
    sfxChord: [59, 66, 71, 74, 78],
    loadWorld: () => import('./worlds/simple').then((m) => m.buildMountain),
  },
  {
    id: 'bazaar',
    order: 11,
    name: { zh: '彩篷集市', en: 'Awning Bazaar' },
    tagline: { zh: '《土耳其进行曲》· 布篷遮住了路，小巷子别拐进去', en: '“Rondo alla Turca” · awnings hide the road, and the side alleys go nowhere' },
    bpm: 120,
    durationSec: 66,
    difficulty: 3,
    key: 'Am',
    finished: true,
    theme: { a: '#ffb040', b: '#e84a5a', ink: '#3a1c14' },
    sfxChord: [57, 64, 69, 72, 76],
    loadWorld: () => import('./worlds/simple').then((m) => m.buildBazaar),
  },
];

export const levelById = (id: string): LevelDef | undefined => LEVELS.find((l) => l.id === id);
