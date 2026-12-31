import { ClockSync, firstOnsetSec, songTimeAt } from '../core/clock';

/** Owns the AudioContext, the mix buses and the music transport (the game's only clock). */
export class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  musicGain!: GainNode;
  sfxGain!: GainNode;
  private musicVolume = 0.9;
  private sfxVolume = 0.8;
  private muted = false;
  onInterrupted: (() => void) | null = null;

  /** Must be called from a user gesture the first time (autoplay policy). */
  ensure(): AudioContext {
    if (this.ctx) return this.ctx;
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('Web Audio is not supported in this browser');
    const ctx = new Ctor({ latencyHint: 'interactive' });
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.musicGain = ctx.createGain();
    this.sfxGain = ctx.createGain();
    this.musicGain.connect(this.master);
    this.sfxGain.connect(this.master);
    this.master.connect(ctx.destination);
    this.applyVolumes();
    ctx.addEventListener('statechange', () => {
      // 'interrupted' is Safari's state for calls / route changes.
      if (ctx.state !== 'running') this.onInterrupted?.();
    });
    return ctx;
  }

  async unlock(): Promise<boolean> {
    const ctx = this.ensure();
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    return ctx.state === 'running';
  }

  get running(): boolean {
    return this.ctx?.state === 'running';
  }

  /** Output latency reported by the browser (s); 0 when unknown. */
  get reportedLatency(): number {
    const c = this.ctx;
    if (!c) return 0;
    const out = (c as AudioContext & { outputLatency?: number }).outputLatency;
    if (typeof out === 'number' && out > 0 && out < 1) return out;
    return typeof c.baseLatency === 'number' && c.baseLatency < 1 ? c.baseLatency : 0;
  }

  setVolumes(music: number, sfx: number, muted: boolean): void {
    this.musicVolume = music;
    this.sfxVolume = sfx;
    this.muted = muted;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 1, t, 0.02);
    // perceptual (squared) volume curve
    this.musicGain.gain.setTargetAtTime(this.musicVolume ** 2, t, 0.02);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume ** 2 * 0.9, t, 0.02);
  }

  /** Fetch with byte progress, then decode. Tries each file in order (AAC first, MP3 fallback). */
  async loadBuffer(urls: string[], onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<AudioBuffer> {
    const ctx = this.ensure();
    let lastError: unknown = new Error('no audio files');
    for (const url of urls) {
      try {
        const res = await fetch(url, { signal });
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
        const total = Number(res.headers.get('content-length')) || 0;
        let data: ArrayBuffer;
        if (res.body && total > 0) {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let got = 0;
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            got += value.length;
            onProgress(Math.min(0.9, (got / total) * 0.9));
          }
          const all = new Uint8Array(got);
          let o = 0;
          for (const c of chunks) {
            all.set(c, o);
            o += c.length;
          }
          data = all.buffer;
        } else {
          data = await res.arrayBuffer();
          onProgress(0.9);
        }
        const buffer = await decode(ctx, data);
        onProgress(1);
        return buffer;
      } catch (err) {
        if ((err as { name?: string }).name === 'AbortError') throw err;
        lastError = err;
      }
    }
    throw lastError;
  }
}

function decode(ctx: AudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  // Callback form for old Safari; promise form everywhere else.
  return new Promise((resolve, reject) => {
    const p = ctx.decodeAudioData(data, resolve, reject);
    if (p && typeof p.catch === 'function') p.catch(reject);
  });
}

/**
 * Sample-accurate music transport. One AudioBufferSourceNode per (re)start; song time is
 * derived from the audio clock, never from frame counts or timers.
 */
export class Transport {
  private source: AudioBufferSourceNode | null = null;
  private sourceGain: GainNode | null = null;
  private startedAt = 0; // audio-clock time at which song offset `startOffset` plays
  private startOffset = 0;
  private sync = new ClockSync();
  /** Decoder delay measured from the sync marker (s): buffer time = song time + decodeOffset. */
  readonly decodeOffset: number;
  playing = false;
  /** Total latency compensation (s): browser-reported output latency + calibrated offset. */
  latencyComp = 0;

  constructor(
    private engine: AudioEngine,
    readonly buffer: AudioBuffer,
    expectedSyncOnsetSec: number,
  ) {
    const chans: Float32Array[] = [];
    for (let c = 0; c < buffer.numberOfChannels; c++) chans.push(buffer.getChannelData(c));
    const found = firstOnsetSec(chans, buffer.sampleRate);
    const delta = found - expectedSyncOnsetSec;
    this.decodeOffset = found >= 0 && Math.abs(delta) < 0.08 ? delta : 0;
  }

  /** Start (or restart) so that song time `songOffset` is heard `lead` seconds from now. */
  start(songOffset: number, lead = 0.08): void {
    const ctx = this.engine.ensure();
    this.stopSource();
    const src = ctx.createBufferSource();
    src.buffer = this.buffer;
    const gain = ctx.createGain();
    src.connect(gain).connect(this.engine.musicGain);
    this.sourceGain = gain;
    const when = ctx.currentTime + lead;
    const bufferOffset = songOffset + this.decodeOffset;
    if (bufferOffset >= 0) src.start(when, Math.min(bufferOffset, this.buffer.duration));
    else src.start(when - bufferOffset, 0);
    this.source = src;
    this.startedAt = when;
    this.startOffset = songOffset;
    this.playing = true;
    this.sync.reset();
  }

  /** Stop (optionally with a short fade so there is no click) and return the song position. */
  stop(fadeSec = 0): number {
    const t = this.playing ? this.scheduledSongTime() : this.startOffset;
    this.stopSource(fadeSec);
    this.playing = false;
    this.startOffset = t;
    return t;
  }

  private stopSource(fadeSec = 0): void {
    const src = this.source;
    const gain = this.sourceGain;
    this.source = null;
    this.sourceGain = null;
    if (!src) return;
    const ctx = this.engine.ctx;
    try {
      if (fadeSec > 0 && ctx && gain) {
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0, now + fadeSec);
        src.stop(now + fadeSec + 0.02);
        src.onended = () => {
          src.disconnect();
          gain.disconnect();
        };
        return;
      }
      src.stop();
    } catch {
      /* already stopped */
    }
    src.disconnect();
    gain?.disconnect();
  }

  /** Audio-clock time at which song time `t` is (or was) scheduled. */
  audioTimeForSong(t: number): number {
    return this.startedAt + (t - this.startOffset);
  }

  /** True once the buffer has played to its end. */
  get ended(): boolean {
    return this.playing && this.scheduledSongTime() + this.decodeOffset >= this.buffer.duration;
  }

  /** Song time that is being scheduled right now (no latency compensation). */
  scheduledSongTime(): number {
    const ctx = this.engine.ctx;
    if (!ctx) return this.startOffset;
    return songTimeAt(ctx.currentTime, this.startedAt, this.startOffset);
  }

  /** Call once per frame to keep the performance clock locked to the audio clock. */
  tick(perfMs: number): void {
    const ctx = this.engine.ctx;
    if (ctx && this.playing && ctx.state === 'running') this.sync.update(perfMs / 1000, ctx.currentTime);
  }

  /** Song time the player is hearing at performance time `perfMs` (latency compensated). */
  songTimeAtPerf(perfMs: number): number {
    return songTimeAt(this.sync.toAudio(perfMs / 1000), this.startedAt, this.startOffset) - this.latencyComp;
  }

  get driftMs(): number {
    return this.sync.lastErrorSec * 1000;
  }

  get clockSnaps(): number {
    return this.sync.snaps;
  }

  dispose(): void {
    this.stopSource();
    this.playing = false;
  }
}
