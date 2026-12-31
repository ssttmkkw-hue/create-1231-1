import type { AudioEngine } from './engine';

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/**
 * Interface sounds (count-in ticks, menu taps, the soft fall). Everything that belongs to the
 * music itself, the note a tap plays included, is in music.ts.
 */
export class Sfx {
  /** Notes of the tonic chord, for the interface sounds; set per level. */
  chord: number[] = [62, 69, 74, 78, 81];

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
