import type { AudioEngine } from './engine';

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/**
 * Tiny synthesised sound effects. Everything is pitched to the current level's key so
 * effects sit inside the music instead of on top of it.
 */
export class Sfx {
  /** Scale degrees (MIDI) used for pickup chimes; set per level. */
  scale: number[] = [86, 88, 90, 93, 95, 98];
  /** Notes of the tonic chord for the victory shimmer. */
  chord: number[] = [62, 69, 74, 78, 81];
  private pickupIndex = 0;

  constructor(private engine: AudioEngine) {}

  private tone(midi: number, when: number, dur: number, gain: number, type: OscillatorType = 'sine', partial2 = 0): void {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(gain, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    g.connect(this.engine.sfxGain);
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = hz(midi);
    o.connect(g);
    o.start(when);
    o.stop(when + dur + 0.02);
    if (partial2 > 0) {
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      g2.gain.value = partial2;
      o2.frequency.value = hz(midi) * 2.01;
      o2.connect(g2).connect(g);
      o2.start(when);
      o2.stop(when + dur * 0.6);
    }
  }

  resetRun(): void {
    this.pickupIndex = 0;
  }

  /** In-key chime. Ducked when a turn cue is sounding so it never masks the cue. */
  pickup(nearTurnCue: boolean): void {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    const note = this.scale[this.pickupIndex % this.scale.length];
    this.pickupIndex++;
    const gain = nearTurnCue ? 0.045 : 0.1;
    this.tone(note, ctx.currentTime, 0.32, gain, 'sine', 0.3);
    this.tone(note + 12, ctx.currentTime + 0.05, 0.22, gain * 0.4, 'sine');
  }

  /** Short, soft, low: failure should not punish the ears. */
  fail(): void {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 700;
    o.type = 'triangle';
    o.frequency.setValueAtTime(hz(this.chord[0] + 7), t);
    o.frequency.exponentialRampToValueAtTime(hz(this.chord[0] - 5), t + 0.32);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(f).connect(g).connect(this.engine.sfxGain);
    o.start(t);
    o.stop(t + 0.42);
  }

  /** Rising arpeggio of the tonic chord: resolves the final harmony of the track. */
  victory(): void {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.05;
    this.chord.forEach((n, i) => this.tone(n + 12, t + i * 0.09, 1.6 - i * 0.1, 0.07, 'sine', 0.25));
  }

  tick(when?: number, accent = false): void {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    this.tone(accent ? this.chord[2] + 24 : this.chord[1] + 12, when ?? ctx.currentTime, 0.08, accent ? 0.14 : 0.1, 'triangle');
  }

  ui(): void {
    const ctx = this.engine.ctx;
    if (!ctx || ctx.state !== 'running') return;
    this.tone(this.chord[2] + 12, ctx.currentTime, 0.07, 0.05, 'sine');
  }

  /** Calibration / click-track click with a hard attack. */
  click(when: number, accent = false): void {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = accent ? 1760 : 1320;
    g.gain.setValueAtTime(0.0001, Math.max(0, when - 0.001));
    g.gain.setValueAtTime(0.16, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
    o.connect(g).connect(this.engine.sfxGain);
    o.start(Math.max(0, when - 0.001));
    o.stop(when + 0.06);
  }
}
