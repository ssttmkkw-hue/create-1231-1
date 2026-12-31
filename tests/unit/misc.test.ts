import { describe, expect, it } from 'vitest';
import { InputDeduper } from '../../src/core/input';
import { computeScore, gradeTiming, tapTendencyMs } from '../../src/core/scoring';
import { StateMachine, transition } from '../../src/core/state';
import { ENERGY_MAX, ENERGY_REGEN_MS, msToNextCharge, newEnergy, settleEnergy, spendEnergy } from '../../src/core/energy';
import { SAVE_KEY, SAVE_VERSION, applyResult, defaultSave, loadSave, migrateSave, storeSave } from '../../src/core/save';

describe('input de-duplication', () => {
  it('drops the synthetic mouse event that follows a touch', () => {
    const d = new InputDeduper();
    expect(d.accept({ source: 'touch', timeMs: 1000 })).toBe(true);
    expect(d.accept({ source: 'mouse', timeMs: 1320 })).toBe(false);
    expect(d.accept({ source: 'mouse', timeMs: 2500 })).toBe(true);
  });

  it('drops a second event for the same physical tap from another source', () => {
    const d = new InputDeduper();
    expect(d.accept({ source: 'pointer', timeMs: 500 })).toBe(true);
    expect(d.accept({ source: 'touch', timeMs: 502 })).toBe(false);
    expect(d.accept({ source: 'pointer', timeMs: 640 })).toBe(true); // a real fast second tap
  });

  it('ignores key auto-repeat and needs a key-up between presses', () => {
    const d = new InputDeduper();
    expect(d.accept({ source: 'key', timeMs: 100, key: 'Space' })).toBe(true);
    expect(d.accept({ source: 'key', timeMs: 600, key: 'Space', repeat: true })).toBe(false);
    expect(d.accept({ source: 'key', timeMs: 640, key: 'Space' })).toBe(false);
    d.keyUp('Space');
    expect(d.accept({ source: 'key', timeMs: 700, key: 'Space' })).toBe(true);
  });
});

describe('scoring', () => {
  it('grades timing windows', () => {
    expect(gradeTiming(0.039)).toBe('perfect');
    expect(gradeTiming(-0.07)).toBe('good');
    expect(gradeTiming(0.13)).toBe('ok');
    expect(gradeTiming(0.2)).toBe('none');
    expect(gradeTiming(null)).toBe('none');
  });

  it('adds progress, pickups and timing transparently', () => {
    const s = computeScore({ progress: 1, cleared: true, pickupsCollected: 5, pickupsTotal: 10, judgements: [0, 0.05, 0.1, null] });
    expect(s.progress).toBe(6000);
    expect(s.pickups).toBe(1000);
    expect(s.timing).toBe(Math.round((2000 * (1 + 0.6 + 0.3)) / 4));
    expect(s.total).toBe(s.progress + s.pickups + s.timing);
    expect(s.counts).toEqual({ perfect: 1, good: 1, ok: 1, none: 1 });
  });

  it('never lets bonuses stand in for a physical failure', () => {
    const failed = computeScore({ progress: 1, cleared: false, pickupsCollected: 10, pickupsTotal: 10, judgements: [0, 0, 0] });
    const cleared = computeScore({ progress: 1, cleared: true, pickupsCollected: 0, pickupsTotal: 10, judgements: [null, null, null] });
    expect(failed.progressPct).toBeLessThan(100);
    expect(failed.progress).toBeLessThan(6000);
    expect(cleared.progressPct).toBe(100);
  });
});

describe('tap tendency', () => {
  it('is the median signed error in ms, robust to one wild tap', () => {
    expect(tapTendencyMs([0.04, 0.05, 0.045, 0.05, 0.06, -0.13, 0.05])).toBeCloseTo(50, 5);
    expect(tapTendencyMs([-0.03, -0.04, -0.02, -0.05, -0.03, -0.04])).toBeCloseTo(-35, 5);
  });
  it('says nothing with fewer than six judged taps, and ignores un-charted taps', () => {
    expect(tapTendencyMs([0.05, 0.05, 0.05, 0.05, 0.05])).toBeNull();
    expect(tapTendencyMs([0.05, null, 0.05, null, 0.05, 0.05, 0.05])).toBeNull();
    expect(tapTendencyMs([0.05, null, 0.05, null, 0.05, 0.05, 0.05, 0.05])).toBeCloseTo(50, 5);
  });
});

describe('save settings added later', () => {
  it('defaults the timing-grade display to on for saves that predate it', () => {
    const old = defaultSave(1000) as unknown as { settings: Record<string, unknown> };
    delete old.settings.showJudge;
    expect(migrateSave(old, 2000).settings.showJudge).toBe(true);
    old.settings.showJudge = false;
    expect(migrateSave(old, 2000).settings.showJudge).toBe(false);
  });
});

describe('state machine', () => {
  it('follows the attempt flow', () => {
    const m = new StateMachine();
    const seen: string[] = [];
    m.onChange((n) => seen.push(n));
    for (const e of ['SELECT', 'LOADED', 'START', 'GO', 'PAUSE', 'RESUME', 'GO', 'FAIL', 'RETRY', 'GO', 'CLEAR'] as const) {
      expect(m.send(e)).toBe(true);
    }
    expect(seen).toEqual(['loading', 'ready', 'countdown', 'playing', 'paused', 'countdown', 'playing', 'failed', 'countdown', 'playing', 'cleared']);
  });

  it('ignores illegal and racing events', () => {
    expect(transition('cleared', 'FAIL')).toBeNull(); // finish/failure race
    expect(transition('failed', 'CLEAR')).toBeNull();
    expect(transition('failed', 'FAIL')).toBeNull(); // double failure
    expect(transition('paused', 'FAIL')).toBeNull(); // nothing advances while paused
    expect(transition('title', 'START')).toBeNull();
    expect(transition('loading', 'START')).toBeNull();
    expect(transition('countdown', 'FAIL')).toBeNull();
    const m = new StateMachine();
    expect(m.send('GO')).toBe(false);
    expect(m.state).toBe('title');
  });

  it('can always exit to the title', () => {
    for (const s of ['loading', 'ready', 'countdown', 'playing', 'paused', 'failed', 'cleared', 'error'] as const) {
      expect(transition(s, 'EXIT')).toBe('title');
    }
  });
});

describe('energy', () => {
  it('spends one charge per start and regenerates one every three minutes', () => {
    let e = newEnergy(0);
    for (let i = 0; i < 3; i++) e = spendEnergy(e, 1000 * i)!;
    expect(e.charges).toBe(ENERGY_MAX - 3);
    expect(settleEnergy(e, ENERGY_REGEN_MS - 1).charges).toBe(ENERGY_MAX - 3);
    expect(settleEnergy(e, ENERGY_REGEN_MS).charges).toBe(ENERGY_MAX - 2);
    expect(settleEnergy(e, ENERGY_REGEN_MS * 3).charges).toBe(ENERGY_MAX);
    expect(settleEnergy(e, ENERGY_REGEN_MS * 50).charges).toBe(ENERGY_MAX);
    expect(msToNextCharge(e, ENERGY_REGEN_MS / 2)).toBe(ENERGY_REGEN_MS / 2);
  });

  it('refuses to start when empty and never goes negative', () => {
    let e = newEnergy(0);
    for (let i = 0; i < ENERGY_MAX; i++) e = spendEnergy(e, 0)!;
    expect(e.charges).toBe(0);
    expect(spendEnergy(e, 10)).toBeNull();
    expect(spendEnergy(e, ENERGY_REGEN_MS)!.charges).toBe(0);
  });

  it('tolerates a clock that moved backwards', () => {
    const e = settleEnergy({ charges: 4, since: 10_000 }, 5_000);
    expect(e.charges).toBe(4);
    expect(e.since).toBe(5_000);
  });
});

describe('save data', () => {
  const mem = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
  };

  it('round-trips through storage', () => {
    const s = mem();
    const d = defaultSave(5);
    d.settings.lang = 'en';
    applyResult(d, { levelId: 'a', practice: false, progress: 0.5, score: 3000, pickups: 3, cleared: false });
    expect(storeSave(s, d)).toBe(true);
    const back = loadSave(s, 5);
    expect(back.recovered).toBe(false);
    expect(back.data).toEqual(d);
  });

  it('migrates v1 and v2 saves', () => {
    const v1 = migrateSave({ v: 1, best: { conservatory: { progress: 100, score: 8200 }, x: { progress: 40, score: 100 } }, lang: 'en' }, 0);
    expect(v1.version).toBe(SAVE_VERSION);
    expect(v1.levels.conservatory.cleared).toBe(true);
    expect(v1.levels.x.bestProgress).toBeCloseTo(0.4);
    expect(v1.settings.lang).toBe('en');
    const v2 = migrateSave(
      { version: 2, levels: { a: { bestProgress: 0.7, bestScore: 5000, cleared: false } }, settings: { lang: 'zh', offsetMs: 45, bloom: 'high' }, energy: { charges: 3, updatedAt: 100 } },
      1000,
    );
    expect(v2.levels.a.practiceBestProgress).toBe(0);
    expect(v2.settings.audioOffsetMs).toBe(45);
    expect(v2.settings.bloom).toBe('high');
    expect(v2.energy).toEqual({ charges: 3, since: 100 });
  });

  it('recovers from corrupted or hostile data', () => {
    const s = mem();
    s.setItem(SAVE_KEY, '{"version":3,"levels":');
    const r = loadSave(s, 1);
    expect(r.recovered).toBe(true);
    expect(r.data).toEqual(defaultSave(1));
    expect(s.m.has(`${SAVE_KEY}.corrupt`)).toBe(true);
    const weird = migrateSave({ version: 3, levels: { a: { bestProgress: 'NaN', bestScore: -5, cleared: 'yes' } }, settings: { musicVolume: 9, lang: 'xx' }, energy: { charges: 999 } }, 0);
    expect(weird.levels.a.bestProgress).toBe(0);
    expect(weird.levels.a.cleared).toBe(false);
    expect(weird.settings.musicVolume).toBe(1);
    expect(weird.settings.lang).toBe('zh');
    expect(weird.energy.charges).toBe(ENERGY_MAX);
    expect(loadSave({ getItem: () => { throw new Error('blocked'); }, setItem: () => {} }, 0).data.version).toBe(SAVE_VERSION);
  });

  it('keeps practice results separate from normal records', () => {
    const d = defaultSave(0);
    applyResult(d, { levelId: 'a', practice: true, progress: 1, score: 9000, pickups: 9, cleared: true });
    expect(d.levels.a.cleared).toBe(false);
    expect(d.levels.a.bestScore).toBe(0);
    expect(d.levels.a.practiceBestProgress).toBe(1);
    const res = applyResult(d, { levelId: 'a', practice: false, progress: 1, score: 7000, pickups: 5, cleared: true });
    expect(res).toEqual({ newBestProgress: true, newBestScore: true, firstClear: true });
    const again = applyResult(d, { levelId: 'a', practice: false, progress: 1, score: 6000, pickups: 2, cleared: true });
    expect(again).toEqual({ newBestProgress: false, newBestScore: false, firstClear: false });
    expect(d.levels.a.attempts).toBe(2);
  });
});

describe('melody setting', () => {
  it('defaults to notes played by the tap and survives a bad stored value', async () => {
    const { defaultSettings, migrateSave } = await import('../../src/core/save');
    expect(defaultSettings().melody).toBe('tap');
    const kept = migrateSave({ version: 3, settings: { melody: 'track' } }, 0);
    expect(kept.settings.melody).toBe('track');
    const bad = migrateSave({ version: 3, settings: { melody: 'loud' } }, 0);
    expect(bad.settings.melody).toBe('tap');
  });
});
