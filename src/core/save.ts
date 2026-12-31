import { ENERGY_MAX, newEnergy, type EnergyState } from './energy';

export const SAVE_KEY = 'resonant-atlas.save';
export const SAVE_VERSION = 3;

export interface LevelRecord {
  bestProgress: number; // 0..1, normal mode
  bestScore: number;
  bestPickups: number;
  cleared: boolean;
  attempts: number;
  /** Practice / assisted results are tracked separately and never count as a clear. */
  practiceBestProgress: number;
  practiceRuns: number;
}

export interface Settings {
  lang: 'zh' | 'en';
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  bloom: 'off' | 'low' | 'high';
  quality: 'auto' | 'low' | 'medium' | 'high';
  reducedMotion: boolean;
  routePreview: boolean;
  /** Show the timing grade of each turn (perfect / good / ok, early or late). */
  showJudge: boolean;
  /** Who plays the tune notes that sit on turns: the player's taps, or the track by itself. */
  melody: 'tap' | 'track';
  freePlay: boolean;
  /** Calibrated audio latency: how much later the player hears/taps than scheduled (ms). */
  audioOffsetMs: number;
  /** Extra manual shift applied to tap timestamps (ms, + = taps treated as earlier). */
  inputOffsetMs: number;
  /** Rendering lead for slow displays (ms, visual only; never changes geometry or judgement). */
  visualOffsetMs: number;
  tutorialSeen: boolean;
}

export interface SaveData {
  version: number;
  levels: Record<string, LevelRecord>;
  settings: Settings;
  energy: EnergyState;
}

export function defaultSettings(): Settings {
  return {
    lang: 'zh',
    musicVolume: 0.9,
    sfxVolume: 0.8,
    muted: false,
    bloom: 'low',
    quality: 'auto',
    reducedMotion: false,
    routePreview: true,
    showJudge: true,
    melody: 'tap',
    freePlay: false,
    audioOffsetMs: 0,
    inputOffsetMs: 0,
    visualOffsetMs: 0,
    tutorialSeen: false,
  };
}

export function emptyRecord(): LevelRecord {
  return {
    bestProgress: 0,
    bestScore: 0,
    bestPickups: 0,
    cleared: false,
    attempts: 0,
    practiceBestProgress: 0,
    practiceRuns: 0,
  };
}

export function defaultSave(now: number): SaveData {
  return { version: SAVE_VERSION, levels: {}, settings: defaultSettings(), energy: newEnergy(now) };
}

const num = (v: unknown, fallback: number, min = -Infinity, max = Infinity): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);
const oneOf = <T extends string>(v: unknown, options: readonly T[], fallback: T): T =>
  typeof v === 'string' && (options as readonly string[]).includes(v) ? (v as T) : fallback;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function sanitizeRecord(v: unknown): LevelRecord {
  const d = emptyRecord();
  if (!isObj(v)) return d;
  return {
    bestProgress: num(v.bestProgress, 0, 0, 1),
    bestScore: Math.round(num(v.bestScore, 0, 0, 10000)),
    bestPickups: Math.round(num(v.bestPickups, 0, 0, 999)),
    cleared: bool(v.cleared, false),
    attempts: Math.round(num(v.attempts, 0, 0, 1e7)),
    practiceBestProgress: num(v.practiceBestProgress, 0, 0, 1),
    practiceRuns: Math.round(num(v.practiceRuns, 0, 0, 1e7)),
  };
}

function sanitizeSettings(v: unknown): Settings {
  const d = defaultSettings();
  if (!isObj(v)) return d;
  return {
    lang: oneOf(v.lang, ['zh', 'en'] as const, d.lang),
    musicVolume: num(v.musicVolume, d.musicVolume, 0, 1),
    sfxVolume: num(v.sfxVolume, d.sfxVolume, 0, 1),
    muted: bool(v.muted, d.muted),
    bloom: oneOf(v.bloom, ['off', 'low', 'high'] as const, d.bloom),
    quality: oneOf(v.quality, ['auto', 'low', 'medium', 'high'] as const, d.quality),
    reducedMotion: bool(v.reducedMotion, d.reducedMotion),
    routePreview: bool(v.routePreview, d.routePreview),
    showJudge: bool(v.showJudge, d.showJudge),
    melody: oneOf(v.melody, ['tap', 'track'] as const, d.melody),
    freePlay: bool(v.freePlay, d.freePlay),
    audioOffsetMs: num(v.audioOffsetMs, 0, -300, 500),
    inputOffsetMs: num(v.inputOffsetMs, 0, -200, 200),
    visualOffsetMs: num(v.visualOffsetMs, 0, -100, 100),
    tutorialSeen: bool(v.tutorialSeen, false),
  };
}

/**
 * Migrate any older or damaged save object to the current schema.
 *   v1: { v: 1, best: { [level]: { progress(0-100), score } }, lang }
 *   v2: { version: 2, levels: { [level]: { bestProgress, bestScore, cleared } }, settings, energy:{charges,updatedAt} }
 *   v3: current (adds practice records, pickups, latency split, energy.since)
 */
export function migrateSave(raw: unknown, now: number): SaveData {
  const out = defaultSave(now);
  if (!isObj(raw)) return out;
  const version = num(raw.version ?? raw.v, 0);
  if (version === 1) {
    if (isObj(raw.best)) {
      for (const [id, rec] of Object.entries(raw.best)) {
        if (!isObj(rec)) continue;
        const r = emptyRecord();
        r.bestProgress = num(rec.progress, 0, 0, 100) / 100;
        r.bestScore = Math.round(num(rec.score, 0, 0, 10000));
        r.cleared = r.bestProgress >= 1;
        out.levels[id] = r;
      }
    }
    out.settings.lang = oneOf(raw.lang, ['zh', 'en'] as const, 'zh');
    return out;
  }
  if (isObj(raw.levels)) {
    for (const [id, rec] of Object.entries(raw.levels)) out.levels[id] = sanitizeRecord(rec);
  }
  out.settings = sanitizeSettings(raw.settings);
  if (isObj(raw.settings) && version === 2 && typeof raw.settings.offsetMs === 'number') {
    out.settings.audioOffsetMs = num(raw.settings.offsetMs, 0, -300, 500); // v2 had one combined offset
  }
  if (isObj(raw.energy)) {
    out.energy = {
      charges: Math.round(num(raw.energy.charges, ENERGY_MAX, 0, ENERGY_MAX)),
      since: num(raw.energy.since ?? raw.energy.updatedAt, now, 0, now),
    };
  }
  return out;
}

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Load with recovery: a corrupted save is kept under a backup key and replaced by defaults. */
export function loadSave(store: KeyValueStore | null, now: number): { data: SaveData; recovered: boolean } {
  if (!store) return { data: defaultSave(now), recovered: false };
  let text: string | null = null;
  try {
    text = store.getItem(SAVE_KEY);
  } catch {
    return { data: defaultSave(now), recovered: false };
  }
  if (text === null) return { data: defaultSave(now), recovered: false };
  try {
    const parsed: unknown = JSON.parse(text);
    if (!isObj(parsed)) throw new Error('not an object');
    return { data: migrateSave(parsed, now), recovered: false };
  } catch {
    try {
      store.setItem(`${SAVE_KEY}.corrupt`, text.slice(0, 20000));
    } catch {
      /* storage full or blocked */
    }
    return { data: defaultSave(now), recovered: true };
  }
}

export function storeSave(store: KeyValueStore | null, data: SaveData): boolean {
  if (!store) return false;
  try {
    store.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export interface RunResult {
  levelId: string;
  practice: boolean;
  progress: number;
  score: number;
  pickups: number;
  cleared: boolean;
}

/** Apply a finished run. Returns which records were beaten. Practice never sets `cleared`. */
export function applyResult(data: SaveData, r: RunResult): { newBestProgress: boolean; newBestScore: boolean; firstClear: boolean } {
  const rec = (data.levels[r.levelId] ??= emptyRecord());
  const res = { newBestProgress: false, newBestScore: false, firstClear: false };
  if (r.practice) {
    rec.practiceRuns++;
    if (r.progress > rec.practiceBestProgress) rec.practiceBestProgress = Math.min(1, r.progress);
    return res;
  }
  rec.attempts++;
  if (r.progress > rec.bestProgress + 1e-9) {
    rec.bestProgress = Math.min(1, r.progress);
    res.newBestProgress = true;
  }
  if (r.score > rec.bestScore) {
    rec.bestScore = r.score;
    res.newBestScore = true;
  }
  if (r.pickups > rec.bestPickups) rec.bestPickups = r.pickups;
  if (r.cleared && !rec.cleared) {
    rec.cleared = true;
    res.firstClear = true;
  }
  return res;
}
