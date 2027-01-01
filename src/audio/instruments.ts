/**
 * Sound generators other than the additive bars and combs of `synth.ts`: a plucked-string model,
 * FM, subtractive, pulse-wave ("chip"), a blown tone and a small drum kit. Pure arithmetic like the
 * rest of the engine, so everything here renders in a worker, in tests and in tools.
 *
 * These exist for the music test lab, which lets a player compare ways of making the music.
 * Drums and breath use seeded noise: they are the only noise sources in the engine, and a score
 * that uses none of them contains none.
 */

export interface Bus {
  l: Float32Array;
  r: Float32Array;
  /** Mono feed of the room. */
  s: Float32Array;
}

export const velAmp = (vel: number): number => Math.max(0, vel) ** 1.3;

/** A partial is dropped once it has fallen by 66 dB. */
const CUT = Math.log(10 ** (66 / 20));

/** Karplus-Strong string: a delay line one period long, fed back through a gentle low-pass. */
export interface PluckDef {
  kind: 'pluck';
  /** Time for the string to fall to 1/e (s) at refHz. */
  tau: number;
  refHz: number;
  slope: number;
  /** Loop filter blend, 0..0.5: higher loses the upper harmonics sooner (nylon), lower keeps them (steel). */
  damp: number;
  /** Where the string is plucked, 0..0.5 of its length: near the end is thin and bright. */
  pick: number;
  /** 0 = pure plucked shape, 1 = noise burst (the classic algorithm). */
  grit: number;
  /** Damping time once the written length is over; 0 = rings freely. */
  release: number;
}

export interface FmOp {
  /** Carrier and modulator frequency as multiples of the note. */
  carrier: number;
  ratio: number;
  /** Modulation index at the start and the value it settles to. */
  index: number;
  indexFloor: number;
  indexTau: number;
  amp: number;
  /** This pair's decay as a fraction of the note's. */
  tauMul: number;
}

/** Two-operator FM pairs summed: one sine bends the phase of another. */
export interface FmDef {
  kind: 'fm';
  ops: FmOp[];
  tau: number;
  refHz: number;
  slope: number;
  attack: number;
  release: number;
  sustain?: boolean;
}

/** Subtractive: bright band-limited oscillators through a resonant low-pass that closes over time. */
export interface SubDef {
  kind: 'sub';
  wave: 'saw' | 'square';
  unison: number;
  /** Total spread of the unison voices (cents). */
  detune: number;
  /** Filter cutoff (Hz) for middle C, and how far it follows the keyboard (0..1). */
  cutoff: number;
  track: number;
  /** The filter starts this many octaves higher and falls back in envTau seconds. */
  envOct: number;
  envTau: number;
  q: number;
  /** Amplitude decay (s); 0 = held for the written length. */
  tau: number;
  attack: number;
  release: number;
  /** Level of a sine one octave below. */
  sub?: number;
}

/** Pulse and stepped-triangle waves of an 8-bit sound chip. */
export interface PulseDef {
  kind: 'pulse';
  wave: 'pulse' | 'tri';
  duty: number;
  tau: number;
  attack: number;
  release: number;
  /** Vibrato depth in cents (at 6 Hz, after 0.12 s). */
  vib?: number;
}

/** A blown pipe: a few harmonics held for the written length, with vibrato and a little breath. */
export interface WindDef {
  kind: 'wind';
  harm: number[];
  attack: number;
  release: number;
  vibRate: number;
  vibCents: number;
  vibDelay: number;
  breath: number;
}

export interface DrumDef {
  kind: 'drum';
  type: 'kick' | 'snare' | 'rim' | 'hat' | 'ohat' | 'shaker' | 'clap' | 'wood' | 'chipnoise' | 'chipkick' | 'brush';
}

export type Instr = PluckDef | FmDef | SubDef | PulseDef | WindDef | DrumDef;

export const INSTRS: Record<string, Instr> = {
  // nylon guitar: mellow, plucked a third of the way along
  guitar: { kind: 'pluck', tau: 1.3, refHz: 220, slope: 0.55, damp: 0.5, pick: 0.28, grit: 0.12, release: 0 },
  // the same string stopped when the note is over (accompaniment)
  guitarAcc: { kind: 'pluck', tau: 1.1, refHz: 220, slope: 0.55, damp: 0.5, pick: 0.3, grit: 0.1, release: 0.14 },
  // steel string plucked near the bridge with a nail: guzheng-like
  guzheng: { kind: 'pluck', tau: 1.5, refHz: 220, slope: 0.5, damp: 0.22, pick: 0.12, grit: 0.2, release: 0 },
  // short dry pluck for a pizzicato bass
  pizz: { kind: 'pluck', tau: 0.45, refHz: 110, slope: 0.3, damp: 0.5, pick: 0.4, grit: 0.05, release: 0.1 },
  // the classic algorithm as published: a burst of noise in the loop
  ksNoise: { kind: 'pluck', tau: 1.0, refHz: 220, slope: 0.5, damp: 0.5, pick: 0, grit: 1, release: 0 },

  // electric piano: a tine (high modulator, quick) over a soft body
  epiano: {
    kind: 'fm',
    ops: [
      { carrier: 1, ratio: 1, index: 1.3, indexFloor: 0.25, indexTau: 0.5, amp: 1, tauMul: 1 },
      { carrier: 1, ratio: 14, index: 0.55, indexFloor: 0, indexTau: 0.08, amp: 0.3, tauMul: 0.35 },
    ],
    tau: 1.1, refHz: 440, slope: 0.45, attack: 0.003, release: 0,
  },
  epianoAcc: {
    kind: 'fm',
    ops: [{ carrier: 1, ratio: 1, index: 1.0, indexFloor: 0.2, indexTau: 0.4, amp: 1, tauMul: 1 }],
    tau: 0.9, refHz: 220, slope: 0.4, attack: 0.006, release: 0.14,
  },
  // inharmonic modulator: the clang of a bell
  fmBell: {
    kind: 'fm',
    ops: [
      { carrier: 1, ratio: 3.5, index: 2.4, indexFloor: 0.1, indexTau: 0.7, amp: 1, tauMul: 1 },
      { carrier: 2.01, ratio: 1.4, index: 1.2, indexFloor: 0, indexTau: 0.3, amp: 0.35, tauMul: 0.5 },
    ],
    tau: 1.2, refHz: 880, slope: 0.5, attack: 0.001, release: 0,
  },
  // modulator one octave below the carrier: hollow, clarinet-like bass
  fmBass: {
    kind: 'fm',
    ops: [{ carrier: 1, ratio: 1, index: 1.8, indexFloor: 0.5, indexTau: 0.18, amp: 1, tauMul: 1 }],
    tau: 0.6, refHz: 110, slope: 0.3, attack: 0.004, release: 0.08,
  },

  // sawtooth through a filter that snaps shut: the synth "pluck"
  sawPluck: { kind: 'sub', wave: 'saw', unison: 2, detune: 10, cutoff: 900, track: 0.6, envOct: 3.2, envTau: 0.12, q: 1.6, tau: 0.5, attack: 0.002, release: 0 },
  // square lead, a little hollow
  squareLead: { kind: 'sub', wave: 'square', unison: 1, detune: 0, cutoff: 1500, track: 0.7, envOct: 2, envTau: 0.2, q: 1.1, tau: 0.6, attack: 0.003, release: 0 },
  // eighth-note bass of electronic music
  sawBass: { kind: 'sub', wave: 'saw', unison: 1, detune: 0, cutoff: 260, track: 0.3, envOct: 2.4, envTau: 0.09, q: 1.3, tau: 0.35, attack: 0.003, release: 0.05, sub: 0.6 },
  // three detuned saws held under a low filter: string section
  strings: { kind: 'sub', wave: 'saw', unison: 3, detune: 22, cutoff: 1500, track: 0.4, envOct: 0, envTau: 1, q: 0.7, tau: 0, attack: 0.22, release: 0.45 },
  // the same, darker and slower: synth pad
  sawPad: { kind: 'sub', wave: 'saw', unison: 3, detune: 16, cutoff: 700, track: 0.3, envOct: 0, envTau: 1, q: 0.8, tau: 0, attack: 0.5, release: 0.8 },

  // 25 % pulse with a decay envelope: the lead of an 8-bit console
  chipLead: { kind: 'pulse', wave: 'pulse', duty: 0.25, tau: 0.42, attack: 0.001, release: 0, vib: 0 },
  // 12.5 % pulse, thin: fast arpeggios
  chipArp: { kind: 'pulse', wave: 'pulse', duty: 0.125, tau: 0.16, attack: 0.001, release: 0.02 },
  // 4-bit stepped triangle: the console's bass channel
  chipBass: { kind: 'pulse', wave: 'tri', duty: 0.5, tau: 0, attack: 0.001, release: 0.02 },

  // bamboo flute: held, with vibrato that arrives late
  flute: { kind: 'wind', harm: [1, 0.42, 0.16, 0.07, 0.03], attack: 0.045, release: 0.07, vibRate: 5.2, vibCents: 14, vibDelay: 0.18, breath: 0.012 },
  // ocarina: almost a sine
  ocarina: { kind: 'wind', harm: [1, 0.08, 0.05], attack: 0.03, release: 0.06, vibRate: 5, vibCents: 8, vibDelay: 0.2, breath: 0.006 },

  kick: { kind: 'drum', type: 'kick' },
  snare: { kind: 'drum', type: 'snare' },
  rim: { kind: 'drum', type: 'rim' },
  hat: { kind: 'drum', type: 'hat' },
  ohat: { kind: 'drum', type: 'ohat' },
  shaker: { kind: 'drum', type: 'shaker' },
  clap: { kind: 'drum', type: 'clap' },
  wood: { kind: 'drum', type: 'wood' },
  brush: { kind: 'drum', type: 'brush' },
  chipnoise: { kind: 'drum', type: 'chipnoise' },
  chipkick: { kind: 'drum', type: 'chipkick' },
};

/** True when the note stops with its written length (so a single tap note needs that length). */
export function instrGated(ins: Instr): boolean {
  switch (ins.kind) {
    case 'pluck':
      return ins.release > 0;
    case 'fm':
      return !!ins.sustain || ins.release > 0;
    case 'sub':
    case 'pulse':
      return ins.tau === 0 || ins.release > 0;
    case 'wind':
      return true;
    case 'drum':
      return false;
  }
}

let scratch = new Float32Array(1 << 15);
function temp(n: number): Float32Array {
  if (scratch.length < n) scratch = new Float32Array(n * 2);
  else scratch.fill(0, 0, n);
  return scratch;
}

function mixIn(bus: Bus, start: number, src: Float32Array, n: number, gl: number, gr: number, gs: number): void {
  const from = Math.max(0, -start);
  for (let j = from, i = start + from; j < n; j++, i++) {
    const v = src[j];
    bus.l[i] += v * gl;
    bus.r[i] += v * gr;
    bus.s[i] += v * gs;
  }
}

/** Small seeded generator (mulberry32): the same note always gets the same noise. */
function rng(seed: number): () => number {
  let a = (seed | 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1;
  };
}

/** Removes the step of a naive sawtooth or pulse at its discontinuity (polyBLEP). */
function blep(t: number, dt: number): number {
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

function pluck(out: Float32Array, n: number, sr: number, hold: number, hz: number, vel: number, d: PluckDef, seed: number): void {
  const period = sr / hz;
  const S = Math.min(0.5, Math.max(0.02, d.damp + 0.12 * (1 - Math.min(1, vel / 0.8))));
  const whole = Math.max(2, Math.floor(period - S - 0.1));
  const frac = period - S - whole;
  const C = (1 - frac) / (1 + frac);
  const tauNote = d.tau * (d.refHz / hz) ** d.slope;
  const rho = Math.exp(-1 / (hz * tauNote));
  const rhoRel = d.release > 0 ? Math.exp(-1 / (hz * Math.min(d.release, tauNote))) : rho;
  const line = new Float32Array(whole);
  // the string's shape at the moment of the pluck: a triangle with its corner at the pick position
  const corner = Math.max(1, Math.round(Math.max(0.04, d.pick || 0.5) * whole));
  const rand = rng(seed);
  let mean = 0;
  for (let i = 0; i < whole; i++) {
    const tri = i < corner ? i / corner : 1 - (i - corner) / Math.max(1, whole - corner);
    line[i] = (1 - d.grit) * (tri * 2 - 1) + d.grit * rand();
    mean += line[i];
  }
  mean /= whole;
  let peak = 1e-9;
  for (let i = 0; i < whole; i++) {
    line[i] -= mean;
    peak = Math.max(peak, Math.abs(line[i]));
  }
  const a = velAmp(vel) / peak;
  for (let i = 0; i < whole; i++) line[i] *= a;
  let idx = 0;
  let prev = line[whole - 1];
  let apX = 0;
  let apY = 0;
  for (let i = 0; i < n; i++) {
    const x = line[idx];
    const lp = (i < hold ? rho : rhoRel) * ((1 - S) * x + S * prev);
    prev = x;
    const ap = C * lp + apX - C * apY;
    apX = lp;
    apY = ap;
    line[idx] = ap;
    if (++idx === whole) idx = 0;
    out[i] = x;
  }
  // the finger leaves the string: half a millisecond, so the first sample is not a step
  const ramp = Math.min(n, Math.max(2, Math.round(0.0005 * sr)));
  for (let i = 0; i < ramp; i++) out[i] *= (i + 1) / ramp;
}

// One cycle of a sine in 4096 steps (plus one to interpolate into): FM needs two sines per sample
// and operator, and a table read is several times faster than Math.sin.
const SINE_N = 4096;
const SINE = new Float32Array(SINE_N + 1);
for (let i = 0; i <= SINE_N; i++) SINE[i] = Math.sin((2 * Math.PI * i) / SINE_N);
/** sin(2 pi x) for any x. */
function sinTurns(x: number): number {
  const p = (x - Math.floor(x)) * SINE_N;
  const i = p | 0;
  return SINE[i] + (SINE[i + 1] - SINE[i]) * (p - i);
}
const INV_2PI = 1 / (2 * Math.PI);

function fm(out: Float32Array, n: number, sr: number, hold: number, hz: number, vel: number, d: FmDef): void {
  const tauNote = d.tau * (d.refHz / hz) ** d.slope;
  const attackN = Math.max(1, Math.round(d.attack * sr));
  const touch = 0.45 + 0.55 * Math.min(1, vel / 0.8);
  const amp0 = velAmp(vel);
  const rel = d.release > 0 ? Math.exp(-1 / (d.release * sr)) : 1;
  let norm = 0;
  for (const op of d.ops) norm += op.amp;
  for (const op of d.ops) {
    const fc = hz * op.carrier;
    if (fc >= sr * 0.45) continue;
    const fmod = hz * op.ratio;
    // keep the sidebands under the Nyquist frequency
    const limit = Math.max(0, (0.45 * sr - fc) / Math.max(fmod, 1) - 1);
    const i0 = Math.min(op.index * touch, limit);
    const iF = Math.min(op.indexFloor * touch, limit);
    // phases in turns (cycles), so that they index the sine table directly
    const wc = fc / sr;
    const wm = fmod / sr;
    const kIdx = Math.exp(-1 / (op.indexTau * sr));
    const kAmp = d.sustain ? 1 : Math.exp(-1 / (tauNote * op.tauMul * sr));
    let env = (amp0 * op.amp) / norm;
    let idx = i0 - iF;
    let pc = 0;
    let pm = 0;
    let r = 1;
    // a pair that decays faster than the note is done sooner
    const opN = d.sustain ? n : Math.min(n, Math.ceil(tauNote * op.tauMul * CUT * sr));
    for (let i = 0; i < opN; i++) {
      const y = sinTurns(pc + (iF + idx) * INV_2PI * sinTurns(pm));
      pc += wc;
      pm += wm;
      if (pc >= 1) pc -= 1;
      if (pm >= 1) pm -= 1;
      idx *= kIdx;
      env *= kAmp;
      if (i >= hold) r *= rel;
      out[i] += y * env * r * (i < attackN ? (i + 1) / attackN : 1);
    }
  }
}

function sub(out: Float32Array, n: number, sr: number, hold: number, hz: number, vel: number, d: SubDef): void {
  const amp0 = velAmp(vel);
  const attackN = Math.max(1, Math.round(d.attack * sr));
  const phases: number[] = [];
  const incs: number[] = [];
  for (let u = 0; u < d.unison; u++) {
    const cents = d.unison > 1 ? (u / (d.unison - 1) - 0.5) * d.detune : 0;
    incs.push((hz * 2 ** (cents / 1200)) / sr);
    phases.push((u * 0.37) % 1);
  }
  const base = Math.min(0.42 * sr, d.cutoff * (hz / 261.63) ** d.track);
  const touch = 0.5 + 0.5 * Math.min(1, vel / 0.8);
  const kEnv = Math.exp(-16 / (d.envTau * sr));
  const kAmp = d.tau > 0 ? Math.exp(-1 / (d.tau * sr)) : 1;
  const kRel = d.release > 0 ? Math.exp(-1 / (d.release * sr)) : 1;
  const damp = 1 / d.q;
  let env = d.envOct * touch;
  let g = 0;
  let a1 = 0;
  let a2 = 0;
  let a3 = 0;
  let ic1 = 0;
  let ic2 = 0;
  let amp = amp0 / Math.sqrt(d.unison);
  let subPhase = 0;
  const subInc = (hz * 0.5 * 2 * Math.PI) / sr;
  for (let i = 0; i < n; i++) {
    if ((i & 15) === 0) {
      const fc = Math.min(0.42 * sr, base * 2 ** env);
      env *= kEnv;
      g = Math.tan((Math.PI * fc) / sr);
      a1 = 1 / (1 + g * (g + damp));
      a2 = g * a1;
      a3 = g * a2;
    }
    let x = 0;
    for (let u = 0; u < phases.length; u++) {
      let p = phases[u];
      const dt = incs[u];
      if (d.wave === 'saw') x += 2 * p - 1 - blep(p, dt);
      else {
        const p2 = p + 0.5 >= 1 ? p - 0.5 : p + 0.5;
        x += (p < 0.5 ? 1 : -1) + blep(p, dt) - blep(p2, dt);
      }
      p += dt;
      if (p >= 1) p -= 1;
      phases[u] = p;
    }
    // state-variable low-pass (trapezoidal integrators): stable while the cutoff moves
    const v3 = x - ic2;
    const v1 = a1 * ic1 + a2 * v3;
    const v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1;
    ic2 = 2 * v2 - ic2;
    let y = v2 * 0.6;
    if (d.sub) {
      y += Math.sin(subPhase) * d.sub;
      subPhase += subInc;
    }
    amp *= i < hold ? kAmp : kAmp * kRel;
    out[i] = y * amp * (i < attackN ? (i + 1) / attackN : 1);
  }
}

function pulse(out: Float32Array, n: number, sr: number, hold: number, hz: number, vel: number, d: PulseDef): void {
  const attackN = Math.max(1, Math.round(d.attack * sr));
  const kAmp = d.tau > 0 ? Math.exp(-1 / (d.tau * sr)) : 1;
  const kRel = d.release > 0 ? Math.exp(-1 / (d.release * sr)) : 1;
  let amp = velAmp(vel) * 0.5;
  let p = 0;
  const vibStart = Math.round(0.12 * sr);
  const vibW = (2 * Math.PI * 6) / sr;
  for (let i = 0; i < n; i++) {
    const bend = d.vib && i > vibStart ? 2 ** ((d.vib * Math.sin(vibW * (i - vibStart))) / 1200) : 1;
    const dt = (hz * bend) / sr;
    let y: number;
    if (d.wave === 'tri') {
      // sixteen steps per half cycle, as the 4-bit channel of the old consoles
      const tri = p < 0.5 ? p * 4 - 1 : 3 - p * 4;
      y = (Math.round(tri * 7.5 + 7.5) - 7.5) / 7.5;
    } else {
      const p2 = p + (1 - d.duty) >= 1 ? p - d.duty : p + (1 - d.duty);
      y = (p < d.duty ? 1 : -1) + blep(p, dt) - blep(p2, dt) - (2 * d.duty - 1);
    }
    p += dt;
    if (p >= 1) p -= 1;
    amp *= i < hold ? kAmp : kAmp * kRel;
    out[i] = y * amp * (i < attackN ? (i + 1) / attackN : 1);
  }
}

function wind(out: Float32Array, n: number, sr: number, hold: number, hz: number, vel: number, d: WindDef, seed: number): void {
  const attackN = Math.max(1, Math.round(d.attack * sr));
  const kRel = Math.exp(-1 / (d.release * sr));
  const amp0 = velAmp(vel) * 0.8;
  const vibStart = Math.round(d.vibDelay * sr);
  const vibRamp = Math.round(0.25 * sr);
  const vibW = (2 * Math.PI * d.vibRate) / sr;
  const harm = d.harm.filter((_, k) => hz * (k + 1) < sr * 0.45);
  const rand = rng(seed);
  let phase = 0;
  let rel = 1;
  let lp = 0;
  let hp = 0;
  for (let i = 0; i < n; i++) {
    const depth = i > vibStart ? Math.min(1, (i - vibStart) / vibRamp) * d.vibCents : 0;
    const f = hz * 2 ** ((depth * Math.sin(vibW * i)) / 1200);
    phase += (2 * Math.PI * f) / sr;
    if (phase > 6.283185307179586) phase -= 6.283185307179586;
    let y = 0;
    for (let k = 0; k < harm.length; k++) y += harm[k] * Math.sin(phase * (k + 1));
    // breath: noise between roughly 1 and 4 kHz, strongest as the note speaks
    const w = rand();
    lp += 0.45 * (w - lp);
    hp += 0.12 * (lp - hp);
    const env = i < attackN ? (i + 1) / attackN : 1;
    const chiff = i < attackN * 3 ? 2.5 - (1.5 * i) / (attackN * 3) : 1;
    if (i >= hold) rel *= kRel;
    out[i] = (y + (lp - hp) * d.breath * chiff * 6) * amp0 * env * rel;
  }
}

function drumLength(type: DrumDef['type']): number {
  switch (type) {
    case 'kick':
    case 'chipkick':
      return 0.5;
    case 'snare':
    case 'clap':
    case 'brush':
      return 0.32;
    case 'ohat':
      return 0.4;
    case 'shaker':
      return 0.16;
    case 'wood':
    case 'rim':
      return 0.2;
    default:
      return 0.12;
  }
}

function drum(out: Float32Array, n: number, sr: number, vel: number, d: DrumDef, seed: number): void {
  const a = velAmp(vel);
  const rand = rng(seed);
  const dt = 1 / sr;
  let lp = 0;
  let lp2 = 0;
  let phase = 0;
  let held = 0;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    let y = 0;
    switch (d.type) {
      case 'kick': {
        // a sine that falls from 110 to 48 Hz: no click, no noise
        const f = 48 + 62 * Math.exp(-t / 0.035);
        phase += 2 * Math.PI * f * dt;
        y = Math.sin(phase) * Math.exp(-t / 0.13) * Math.min(1, t / 0.003);
        break;
      }
      case 'chipkick': {
        const f = 50 + 180 * Math.exp(-t / 0.03);
        phase += f * dt;
        if (phase >= 1) phase -= 1;
        const tri = phase < 0.5 ? phase * 4 - 1 : 3 - phase * 4;
        y = ((Math.round(tri * 7.5 + 7.5) - 7.5) / 7.5) * Math.exp(-t / 0.09);
        break;
      }
      case 'snare': {
        lp += 0.5 * (rand() - lp);
        lp2 += 0.08 * (lp - lp2);
        phase += 2 * Math.PI * (185 + 60 * Math.exp(-t / 0.02)) * dt;
        y = (lp - lp2) * 1.1 * Math.exp(-t / 0.07) + Math.sin(phase) * 0.5 * Math.exp(-t / 0.05);
        break;
      }
      case 'brush': {
        // a soft swish: band of noise that swells and falls
        lp += 0.3 * (rand() - lp);
        lp2 += 0.1 * (lp - lp2);
        y = (lp - lp2) * 1.6 * Math.min(1, t / 0.02) * Math.exp(-t / 0.09);
        break;
      }
      case 'rim': {
        y = (Math.sin(2 * Math.PI * 820 * t) + 0.6 * Math.sin(2 * Math.PI * 1730 * t)) * 0.6 * Math.exp(-t / 0.018) * Math.min(1, t / 0.0006);
        break;
      }
      case 'wood': {
        y = (Math.sin(2 * Math.PI * 1040 * t) + 0.45 * Math.sin(2 * Math.PI * 2790 * t)) * 0.6 * Math.exp(-t / 0.03) * Math.min(1, t / 0.0006);
        break;
      }
      case 'hat':
      case 'ohat': {
        const w = rand();
        lp += 0.55 * (w - lp);
        y = (w - lp) * 0.5 * Math.exp(-t / (d.type === 'hat' ? 0.022 : 0.11)) * Math.min(1, t / 0.0008);
        break;
      }
      case 'shaker': {
        const w = rand();
        lp += 0.4 * (w - lp);
        lp2 += 0.6 * (w - lp - lp2);
        y = lp2 * 0.45 * Math.min(1, t / 0.012) * Math.exp(-t / 0.035);
        break;
      }
      case 'clap': {
        lp += 0.35 * (rand() - lp);
        lp2 += 0.12 * (lp - lp2);
        const burst = t < 0.03 ? 0.6 + 0.4 * Math.abs(Math.sin(Math.PI * t / 0.01)) : 1;
        y = (lp - lp2) * 1.5 * burst * Math.exp(-Math.max(0, t - 0.02) / 0.07) * Math.min(1, t / 0.001);
        break;
      }
      case 'chipnoise': {
        // noise held for several samples, as a shift-register noise channel
        if (i % Math.max(1, Math.round(sr / 9000)) === 0) held = rand() > 0 ? 1 : -1;
        y = held * 0.35 * Math.exp(-t / 0.03);
        break;
      }
    }
    out[i] = y * a;
  }
}

/** Adds one note of a generated instrument to the bus. */
export function addInstrNote(bus: Bus, sr: number, t: number, dur: number, hz: number, vel: number, ins: Instr, gl: number, gr: number, gs: number, seed: number): void {
  const total = bus.l.length;
  const start = Math.round(t * sr);
  if (start >= total || !(hz > 0)) return;
  const hold = Math.max(1, Math.round(dur * sr));
  let len: number;
  switch (ins.kind) {
    case 'pluck': {
      const tauNote = ins.tau * (ins.refHz / hz) ** ins.slope;
      len = ins.release > 0 ? Math.min(Math.ceil(tauNote * CUT * sr), hold + Math.ceil(ins.release * CUT * sr)) : Math.ceil(tauNote * CUT * sr);
      break;
    }
    case 'fm': {
      const tauNote = ins.tau * (ins.refHz / hz) ** ins.slope;
      const ring = Math.ceil(tauNote * CUT * sr);
      len = ins.sustain ? hold + Math.ceil(ins.release * CUT * sr) : ins.release > 0 ? Math.min(ring, hold + Math.ceil(ins.release * CUT * sr)) : ring;
      break;
    }
    case 'sub':
    case 'pulse': {
      const ring = ins.tau > 0 ? Math.ceil(ins.tau * CUT * sr) : Infinity;
      len = Math.min(ring, ins.release > 0 || ins.tau === 0 ? hold + Math.ceil(Math.max(ins.release, 0.005) * CUT * sr) : ring);
      break;
    }
    case 'wind':
      len = hold + Math.ceil(ins.release * CUT * sr);
      break;
    case 'drum':
      len = Math.ceil(drumLength(ins.type) * sr);
      break;
  }
  const n = Math.max(0, Math.min(len, total - start));
  if (n === 0) return;
  const out = temp(n);
  switch (ins.kind) {
    case 'pluck':
      pluck(out, n, sr, hold, hz, vel, ins, seed);
      break;
    case 'fm':
      fm(out, n, sr, hold, hz, vel, ins);
      break;
    case 'sub':
      sub(out, n, sr, hold, hz, vel, ins);
      break;
    case 'pulse':
      pulse(out, n, sr, hold, hz, vel, ins);
      break;
    case 'wind':
      wind(out, n, sr, hold, hz, vel, ins, seed);
      break;
    case 'drum':
      drum(out, n, sr, vel, ins, seed);
      break;
  }
  // a short fade where a ringing note meets the end of the buffer
  const tail = Math.min(n, Math.round(0.004 * sr));
  if (len > n) for (let i = 0; i < tail; i++) out[n - 1 - i] *= i / tail;
  mixIn(bus, start, out, n, gl, gr, gs);
}
