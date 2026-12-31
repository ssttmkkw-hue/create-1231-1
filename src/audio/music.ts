import type { AudioEngine } from './engine';
import { melodyStem, renderScore, tapGain, validateScore, type LightScore, type RenderedScore } from './synth';

/** A level's music, ready to play: the backing track and one note of the tune per pitch. */
export interface LevelMusic {
  score: LightScore;
  track: AudioBuffer;
  notes: Map<number, AudioBuffer>;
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
  const ctx = engine.ensure();
  const t0 = performance.now();
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`score HTTP ${res.status}`);
  const text = await res.text();
  const score = JSON.parse(text) as LightScore;
  const problems = validateScore(score, turnCount ?? undefined);
  if (problems.length) throw new Error(`score invalid: ${problems[0]}`);
  const t1 = performance.now();
  // The instruments have nothing above 14 kHz, so 32 kHz is enough and a third less work on a phone.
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
  const track = ctx.createBuffer(2, rendered.left.length, rendered.sampleRate);
  track.getChannelData(0).set(rendered.left);
  track.getChannelData(1).set(rendered.right);
  const notes = new Map<number, AudioBuffer>();
  for (const n of rendered.notes) {
    const b = ctx.createBuffer(1, n.data.length, rendered.sampleRate);
    b.getChannelData(0).set(n.data);
    notes.set(n.midi, b);
  }
  let stem: AudioBuffer | null = null;
  return {
    score,
    track,
    notes,
    melody() {
      if (!stem) {
        const data = melodyStem(score, rendered.notes, rendered.sampleRate, rendered.left.length);
        stem = ctx.createBuffer(1, data.length, rendered.sampleRate);
        stem.getChannelData(0).set(data);
      }
      return stem;
    },
    timing: { fetchMs: t1 - t0, renderMs: t2 - t1, inWorker, bytes: text.length },
    level: { gain: rendered.gain, peakDb: rendered.peakDb, rmsDb: rendered.rmsDb },
  };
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
  }

  private start(midi: number, when: number, gain: number, rate = 1): void {
    const ctx = this.engine.ctx;
    const buf = this.music?.notes.get(midi);
    if (!ctx || !buf) return;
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
  }

  /** The tune note of turn `index`, at audio time `when` (0 = now). */
  turn(index: number, when = 0): void {
    const nt = this.music?.score.turns[index];
    if (!nt) return;
    this.lastMidi = nt[2];
    if (this.engine.ctx && this.music?.notes.has(nt[2])) this.turnsStarted++;
    this.start(nt[2], when, tapGain(nt[3]));
  }

  /** A pickup answers with the last tune note an octave up: always in tune with what was just played. */
  sparkle(): void {
    if (this.lastMidi) this.start(this.lastMidi, 0, 0.22, 2);
  }

  /** The closing chord, rolled upwards. */
  flourish(): void {
    const ctx = this.engine.ctx;
    const chord = this.music?.score.chord ?? [];
    if (!ctx) return;
    chord.forEach((m, i) => this.start(m, ctx.currentTime + 0.06 + i * 0.09, 0.55));
  }
}
