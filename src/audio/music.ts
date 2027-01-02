import type { AudioEngine } from './engine';
import { heldDur, isGated, melodyStem, noteKey, renderScore, tapGain, validateScore, type LightScore, type RenderedScore } from './synth';

/** A level's music, ready to play: the backing track and one note of the tune per pitch. */
export interface LevelMusic {
  score: LightScore;
  track: AudioBuffer;
  /** Single notes of the tune by `noteKey`. */
  notes: Map<number, AudioBuffer>;
  /** Sounds some tap designs use: a percussive tap and strummed chords (empty unless the score has them). */
  perc: AudioBuffer | null;
  chords: AudioBuffer[];
  /** The tune notes that sit on turns, exactly on time (built on first use). */
  melody(): AudioBuffer;
  /** Where the time went, for the load report. */
  timing: { fetchMs: number; renderMs: number; inWorker: boolean; bytes: number };
  level: { gain: number; peakDb: number; rmsDb: number };
}

/** Sample rate the music is rendered at (the browser resamples on playback). */
export const RENDER_RATE = 32000;

function renderInWorker(score: LightScore, sampleRate: number, signal?: AbortSignal): Promise<RenderedScore> {
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./synth.worker.ts', import.meta.url), { type: 'module' });
    } catch (err) {
      reject(err);
      return;
    }
    const done = () => {
      worker.terminate();
      signal?.removeEventListener('abort', onAbort);
    };
    const onAbort = () => {
      done();
      reject(new DOMException('aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort);
    worker.onmessage = (e: MessageEvent<{ ok: boolean; result?: RenderedScore; error?: string }>) => {
      done();
      if (e.data.ok && e.data.result) resolve(e.data.result);
      else reject(new Error(e.data.error ?? 'synth worker failed'));
    };
    worker.onerror = (e) => {
      done();
      reject(new Error(e.message || 'synth worker could not start'));
    };
    worker.postMessage({ score, sampleRate });
  });
}

/** Fetches a score and renders it to audio buffers. A few kilobytes over the wire, about a second of work. */
export async function loadMusic(engine: AudioEngine, url: string, turnCount: number | null, signal?: AbortSignal): Promise<LevelMusic> {
  const t0 = performance.now();
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`score HTTP ${res.status}`);
  const text = await res.text();
  const score = JSON.parse(text) as LightScore;
  const problems = validateScore(score, turnCount ?? undefined);
  if (problems.length) throw new Error(`score invalid: ${problems[0]}`);
  const music = await musicFromScore(engine, score, signal);
  music.timing.fetchMs = performance.now() - t0 - music.timing.renderMs;
  music.timing.bytes = text.length;
  return music;
}

/** Renders a score that is already in memory (the music lab arranges its own). */
export async function musicFromScore(engine: AudioEngine, score: LightScore, signal?: AbortSignal): Promise<LevelMusic> {
  const ctx = engine.ensure();
  const t1 = performance.now();
  // The level instruments have nothing above 14 kHz, so 32 kHz is enough and a third less work on a phone.
  const rate = Math.min(ctx.sampleRate, RENDER_RATE);
  let rendered: RenderedScore;
  let inWorker = true;
  try {
    rendered = await renderInWorker(score, rate, signal);
  } catch (err) {
    if ((err as { name?: string }).name === 'AbortError') throw err;
    // No worker (old browser, file://, strict CSP): render here. It blocks for about a second.
    inWorker = false;
    rendered = renderScore(score, rate);
  }
  const t2 = performance.now();
  const mono = (data: Float32Array): AudioBuffer => {
    const b = ctx.createBuffer(1, data.length, rendered.sampleRate);
    b.getChannelData(0).set(data);
    return b;
  };
  const track = ctx.createBuffer(2, rendered.left.length, rendered.sampleRate);
  track.getChannelData(0).set(rendered.left);
  track.getChannelData(1).set(rendered.right);
  const notes = new Map<number, AudioBuffer>();
  for (const n of rendered.notes) notes.set(noteKey(n.midi, n.dur), mono(n.data));
  let stem: AudioBuffer | null = null;
  return {
    score,
    track,
    notes,
    perc: rendered.perc ? mono(rendered.perc) : null,
    chords: rendered.chords.map(mono),
    melody() {
      if (!stem) stem = mono(melodyStem(score, rendered.notes, rendered.sampleRate, rendered.left.length));
      return stem;
    },
    timing: { fetchMs: 0, renderMs: t2 - t1, inWorker, bytes: 0 },
    level: { gain: rendered.gain, peakDb: rendered.peakDb, rmsDb: rendered.rmsDb },
  };
}

/**
 * What a tap does to the music. The first four leave the turn notes out of the track and let the tap
 * play them; the last four keep the whole tune in the track and let the tap add something to it.
 */
export type TapDesign = 'tap' | 'quant' | 'reward' | 'soft' | 'track' | 'octave' | 'perc' | 'chord';
export const TAP_DESIGNS: TapDesign[] = ['tap', 'quant', 'reward', 'soft', 'track', 'octave', 'perc', 'chord'];

/** How much of the turn notes the track itself plays under a design (0 = only taps play them). */
export const trackMelodyGain = (d: TapDesign): number => (d === 'tap' || d === 'quant' || d === 'reward' ? 0 : d === 'soft' ? 0.4 : 1);

/** A tap this close to the turn (s) earns the octave sparkle of the "reward" design. */
export const REWARD_WINDOW_SEC = 0.045;

/**
 * Pitch classes of the chord sounding at `t` (s). A score may carry its chord chart (`harmony`); one that
 * does not is read from what its accompaniment has struck in the last moments, most recent first.
 */
export function chordAt(score: LightScore, t: number): number[] {
  if (score.harmony?.length) {
    let cur = score.harmony[0][1];
    for (const [at, pcs] of score.harmony) {
      if (at > t + 0.02) break;
      cur = pcs;
    }
    return cur;
  }
  const weight = new Map<number, number>();
  for (const n of score.notes) {
    if (n[1] > t + 0.06) break;
    if (n[0] === score.lead || score.voices[n[0]]?.timbre === 'tick') continue;
    const age = Math.max(0, t - n[1]);
    if (age > 2.4) continue;
    // the newest notes say most; an arpeggio spells its chord over a beat or two, so older ones still count
    const w = Math.exp(-age / 0.8) * n[4];
    weight.set(n[3] % 12, (weight.get(n[3] % 12) ?? 0) + w);
  }
  const ranked = [...weight.entries()].sort((x, y) => y[1] - x[1]);
  return ranked.filter((e) => e[1] >= ranked[0][1] * 0.25).slice(0, 3).map((e) => e[0]);
}

/**
 * The note a pickup adds: a tone of the chord near an octave above the last tune note, and if the chord
 * allows a different one from it, so that collecting adds to the harmony instead of repeating the tune.
 */
export function pickupPitch(chord: number[], lastMidi: number): number {
  const aim = lastMidi + 12;
  if (!chord.length) return aim;
  const others = chord.filter((pc) => pc !== lastMidi % 12);
  const pcs = others.length ? others : chord;
  let best = aim;
  let far = Infinity;
  for (let m = aim - 7; m <= aim + 7; m++) {
    if (!pcs.includes(((m % 12) + 12) % 12)) continue;
    // on a tie the lower tone: it sits closer to the tune
    const d = Math.abs(m - aim) + (m > aim ? 0.1 : 0);
    if (d < far) {
      far = d;
      best = m;
    }
  }
  return best;
}

/**
 * Plays single notes of the tune: the note a tap answers, the sparkle of a pickup, the closing chord.
 * They go through the music bus, because they are part of the music.
 */
export class NotePlayer {
  private music: LevelMusic | null = null;
  /** Pitch of the most recent tune note, so that a pickup can echo it. */
  lastMidi = 0;
  /** Tune notes actually started (for the debug snapshot and the browser tests). */
  turnsStarted = 0;

  constructor(private engine: AudioEngine) {}

  use(music: LevelMusic | null): void {
    this.music = music;
    this.lastMidi = music?.score.turns[0]?.[2] ?? 0;
    this.lastPickupMidi = 0;
  }

  /** What a tap does (see TapDesign). */
  design: TapDesign = 'tap';

  private startBuffer(buf: AudioBuffer | null | undefined, when: number, gain: number, rate = 1): boolean {
    const ctx = this.engine.ctx;
    if (!ctx || !buf) return false;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(this.engine.musicGain);
    src.onended = () => {
      src.disconnect();
      g.disconnect();
    };
    src.start(Math.max(when, ctx.currentTime));
    return true;
  }

  private start(midi: number, when: number, gain: number, rate = 1): boolean {
    return this.startBuffer(this.music?.notes.get(noteKey(midi, 0)), when, gain, rate);
  }

  /** The tune note of turn `index` at audio time `when` (0 = now), with its written length if the lead is a held tone. */
  private lead(index: number, when: number, gain: number): boolean {
    const music = this.music;
    const nt = music?.score.turns[index];
    if (!music || !nt) return false;
    const held = isGated(music.score.voices[music.score.lead].timbre) ? music.notes.get(noteKey(nt[2], heldDur(nt[1]))) : undefined;
    return this.startBuffer(held ?? music.notes.get(noteKey(nt[2], 0)), when, tapGain(nt[3]) * gain);
  }

  /**
   * A tap answers turn `index`. `exact` is the audio time at which the turn itself is scheduled and
   * `errorSec` how far from it the player tapped (negative = early). `scheduled` taps (autoplay) are
   * known ahead and are simply placed at `exact`.
   */
  tap(index: number, exact: number, errorSec: number, scheduled = false): void {
    const music = this.music;
    const nt = music?.score.turns[index];
    if (!music || !nt || !this.engine.ctx) return;
    this.lastMidi = nt[2];
    const now = scheduled ? exact : 0;
    let started = false;
    switch (this.design) {
      case 'track':
        return;
      case 'tap':
        started = this.lead(index, now, 1);
        break;
      case 'quant':
        // an early tap waits for the turn's own instant; a late one sounds at once
        started = this.lead(index, exact, 1);
        break;
      case 'reward':
        started = this.lead(index, now, 1);
        if (Math.abs(errorSec) <= REWARD_WINDOW_SEC) this.start(nt[2], now, 0.2, 2);
        break;
      case 'soft':
        started = this.lead(index, exact, 1 - trackMelodyGain('soft'));
        break;
      case 'octave':
        started = this.start(nt[2], now, 0.32 * tapGain(nt[3]), 2);
        break;
      case 'perc':
        started = this.startBuffer(music.perc, now, 0.8);
        break;
      case 'chord':
        started = this.startBuffer(music.chords[music.score.tap?.turnChord?.[index] ?? -1], now, 0.75);
        break;
    }
    if (started) this.turnsStarted++;
  }

  /** Pitch of the most recent pickup note (for the debug snapshot and the browser tests). */
  lastPickupMidi = 0;

  /**
   * A pickup adds a tone of the chord sounding at song time `songSec`, about an octave above the last
   * tune note (see pickupPitch). It is played from the nearest prepared note, retuned.
   */
  sparkle(songSec: number): void {
    const music = this.music;
    if (!music || !this.lastMidi) return;
    const target = pickupPitch(chordAt(music.score, songSec), this.lastMidi);
    // the prepared note nearest the pitch wanted; a freely ringing one (duration 0) before a held one
    let best: AudioBuffer | undefined;
    let src = 0;
    let cost = Infinity;
    for (const [key, buf] of music.notes) {
      const midi = Math.floor(key / 1024);
      const c = Math.abs(midi - (target - 12)) + (key % 1024 ? 24 : 0);
      if (c < cost) {
        cost = c;
        src = midi;
        best = buf;
      }
    }
    if (!best) return;
    if (this.startBuffer(best, 0, 0.24, 2 ** ((target - src) / 12))) this.lastPickupMidi = target;
  }

  /** The closing chord, rolled upwards. */
  flourish(): void {
    const ctx = this.engine.ctx;
    const chord = this.music?.score.chord ?? [];
    if (!ctx) return;
    chord.forEach((m, i) => this.start(m, ctx.currentTime + 0.06 + i * 0.09, 0.55));
  }
}
