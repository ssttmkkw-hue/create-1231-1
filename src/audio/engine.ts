import { ClockSync, songTimeAt } from '../core/clock';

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

  private probeNode: AnalyserNode | null = null;
  private probeData: Float32Array<ArrayBuffer> | null = null;

  /** Peak of what is leaving the master bus right now (debug and tests only; created on first use). */
  outputPeak(): number {
    const ctx = this.ctx;
    if (!ctx) return 0;
    if (!this.probeNode) {
      this.probeNode = ctx.createAnalyser();
      this.probeNode.fftSize = 2048;
      this.probeData = new Float32Array(2048);
      this.master.connect(this.probeNode);
    }
    this.probeNode.getFloatTimeDomainData(this.probeData!);
    let m = 0;
    for (const v of this.probeData!) m = Math.max(m, Math.abs(v));
    return m;
  }
}

/**
 * Sample-accurate music transport. One AudioBufferSourceNode per (re)start; song time is
 * derived from the audio clock, never from frame counts or timers.
 *
 * The music is rendered in the page from the score, so buffer time is song time exactly: there is
 * no decoder delay to measure.
 */
export class Transport {
  private sources: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
  private startedAt = 0; // audio-clock time at which song offset `startOffset` plays
  private startOffset = 0;
  private sync = new ClockSync();
  playing = false;
  /** Total latency compensation (s): browser-reported output latency + calibrated offset. */
  latencyComp = 0;
  /**
   * The tune notes that sit on turns, as a second buffer started in the same instant as the track.
   * Set it when the track should play the whole tune by itself; leave null when taps play it.
   */
  melody: AudioBuffer | null = null;
  /** Level of that second buffer (some tap designs keep the tune in the track only softly). */
  melodyGain = 1;

  constructor(
    private engine: AudioEngine,
    readonly buffer: AudioBuffer,
  ) {}

  /** Start (or restart) so that song time `songOffset` is heard `lead` seconds from now. */
  start(songOffset: number, lead = 0.08): void {
    const ctx = this.engine.ensure();
    this.stopSource();
    const when = ctx.currentTime + lead;
    for (const buffer of this.melody ? [this.buffer, this.melody] : [this.buffer]) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      if (buffer === this.melody) gain.gain.value = this.melodyGain;
      src.connect(gain).connect(this.engine.musicGain);
      if (songOffset >= 0) src.start(when, Math.min(songOffset, buffer.duration));
      else src.start(when - songOffset, 0);
      this.sources.push({ src, gain });
    }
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
    const ctx = this.engine.ctx;
    for (const { src, gain } of this.sources) {
      try {
        if (fadeSec > 0 && ctx) {
          const now = ctx.currentTime;
          gain.gain.setValueAtTime(gain.gain.value, now);
          gain.gain.linearRampToValueAtTime(0, now + fadeSec);
          src.stop(now + fadeSec + 0.02);
          src.onended = () => {
            src.disconnect();
            gain.disconnect();
          };
          continue;
        }
        src.stop();
      } catch {
        /* already stopped */
      }
      src.disconnect();
      gain.disconnect();
    }
    this.sources = [];
  }

  /** Audio-clock time at which song time `t` is (or was) scheduled. */
  audioTimeForSong(t: number): number {
    return this.startedAt + (t - this.startOffset);
  }

  /** True once the buffer has played to its end. */
  get ended(): boolean {
    return this.playing && this.scheduledSongTime() >= this.buffer.duration;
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
