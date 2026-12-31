"""Offline synthesis toolkit for the Resonant Atlas original soundtrack.

Everything here is generated from first principles with numpy/scipy:
additive and wavetable oscillators, Karplus-Strong strings, filtered-noise
percussion, a synthetic convolution reverb and a look-ahead limiter.
No samples, loops or third-party recordings are used.
"""
from __future__ import annotations

import re
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d

SR = 44100
_rng = np.random.default_rng(1231)
TAU = 2 * np.pi

_NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def note_to_midi(name: str) -> int:
    m = re.match(r'^([A-G])([#b]?)(-?\d)$', name)
    if not m:
        raise ValueError(f'bad note name {name!r}')
    semi = _NOTE[m.group(1)] + {'#': 1, 'b': -1, '': 0}[m.group(2)]
    return 12 * (int(m.group(3)) + 1) + semi


def midi_to_name(m: int) -> str:
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    return f'{names[m % 12]}{m // 12 - 1}'


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def cents(c: float) -> float:
    return 2 ** (c / 1200)


# ----------------------------------------------------------------- helpers
def _t(n):
    return np.arange(n) / SR


def lp(x, fc, order=2):
    fc = min(fc, SR * 0.45)
    return signal.sosfilt(signal.butter(order, fc, 'low', fs=SR, output='sos'), x)


def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc, 'high', fs=SR, output='sos'), x)


def bp(x, f1, f2, order=2):
    f2 = min(f2, SR * 0.45)
    return signal.sosfilt(signal.butter(order, [f1, f2], 'band', fs=SR, output='sos'), x)


def noise(n):
    return _rng.standard_normal(n)


def fade_edges(x, a=0.002, r=0.01):
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    na, nr = min(na, len(x)), min(nr, len(x))
    x = x.copy()
    x[:na] *= np.linspace(0, 1, na)
    x[-nr:] *= np.linspace(1, 0, nr)
    return x


def env_asr(n, dur, attack, release, curve=1.0):
    """Raised-cosine attack, sustain until `dur`, exponential-ish release."""
    t = _t(n)
    e = np.ones(n)
    if attack > 0:
        a = np.clip(t / attack, 0, 1)
        e *= (0.5 - 0.5 * np.cos(np.pi * a)) ** curve
    rel = t > dur
    e[rel] *= np.exp(-(t[rel] - dur) / max(release / 4.0, 1e-4))
    return e


_TABLE_N = 4096


def make_table(amps):
    spec = np.zeros(_TABLE_N // 2 + 1, dtype=complex)
    for k, a in enumerate(amps, 1):
        if k >= _TABLE_N // 2:
            break
        spec[k] = -1j * a * _TABLE_N / 2
    return np.fft.irfft(spec, _TABLE_N)


def osc(table, freq, n, phase0=0.0):
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    ph = phase0 + np.concatenate(([0.0], np.cumsum(f[:-1]))) / SR
    idx = (ph % 1.0) * _TABLE_N
    i0 = idx.astype(np.int64)
    frac = idx - i0
    i1 = (i0 + 1) % _TABLE_N
    return table[i0] * (1 - frac) + table[i1] * frac


def kmax(f, limit=0.42):
    return max(1, int(SR * limit / f))


def saw_amps(f, rolloff=1.0, limit=0.42):
    return [1.0 / k ** rolloff for k in range(1, kmax(f, limit) + 1)]


def pulse_amps(f, duty=0.5):
    return [2 / (k * np.pi) * np.sin(k * np.pi * duty) for k in range(1, kmax(f) + 1)]


def vibrato(n, rate, depth_cents, delay=0.25, ramp=0.4, phase=0.0):
    t = _t(n)
    grow = np.clip((t - delay) / ramp, 0, 1)
    return cents(1) ** (depth_cents * grow * np.sin(TAU * rate * t + phase))


# ------------------------------------------------------------- instruments
# Every instrument takes (freq_hz, dur_sec, velocity 0..1) and returns mono.

def felt_piano(f, dur, vel):
    rel = 0.45
    tau0 = float(np.clip(3.0 * (261.6 / f) ** 0.45, 0.5, 6.0))
    n = int(min(dur + rel, tau0 * 3.5 + 0.3) * SR) + 64
    t = _t(n)
    out = np.zeros(n)
    bright = 0.2 + 0.65 * vel
    B = 0.00032
    for k in range(1, 16):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 7500:
            break
        a = k ** (-(2.5 - 1.0 * bright)) * (abs(np.sin(np.pi * k / 8.3)) + 0.18)
        tau = tau0 / (1 + 0.45 * (k - 1))
        for det, ph in ((-0.5, 0.0), (0.55, 0.3)):
            out += 0.5 * a * np.exp(-t / tau) * np.sin(TAU * fk * cents(det) * t + ph * k)
    out *= 1 - np.exp(-t / (0.0025 + 0.006 * (1 - vel)))
    out *= 0.72 + 0.28 * np.exp(-t / 0.14)
    thump = lp(noise(n), 500) * np.exp(-t / 0.014) * 0.9
    out += thump * (0.25 + 0.5 * vel)
    r = t > dur
    out[r] *= np.exp(-(t[r] - dur) / 0.12)
    return fade_edges(out * (0.35 + 0.65 * vel), 0.0005, 0.02)


def celesta(f, dur, vel):
    tau1 = float(np.clip(1.3 * (523.0 / f) ** 0.5, 0.35, 2.2))
    n = int(min(max(dur, 0.25) + 0.5, tau1 * 3.5) * SR)
    t = _t(n)
    parts = [(1, 1.0, tau1), (2, 0.10, tau1 * 0.5), (3, 0.04, tau1 * 0.3),
             (4, 0.30, 0.22), (5, 0.05, 0.10), (8, 0.05, 0.06)]
    out = np.zeros(n)
    for k, a, tau in parts:
        if f * k > 12000:
            continue
        out += a * np.exp(-t / tau) * np.sin(TAU * f * k * t)
    out *= 1 - np.exp(-t / 0.0012)
    tick = bp(noise(n), 1800, 5200) * np.exp(-t / 0.004) * 0.12
    out += tick
    r = t > dur + 0.2
    out[r] *= np.exp(-(t[r] - dur - 0.2) / 0.2)
    return fade_edges(out * (0.3 + 0.7 * vel), 0.0003, 0.02)


def glass_cue(f, dur, vel):
    """Dew-drop tap: the Conservatory turn cue (soft, pitched, fast attack)."""
    n = int(0.9 * SR)
    t = _t(n)
    out = (np.exp(-t / 0.22) * np.sin(TAU * f * t)
           + 0.45 * np.exp(-t / 0.12) * np.sin(TAU * f * 2.003 * t)
           + 0.16 * np.exp(-t / 0.05) * np.sin(TAU * f * 3.01 * t))
    out *= 1 - np.exp(-t / 0.0008)
    out += bp(noise(n), 2200, 6000) * np.exp(-t / 0.0035) * 0.22
    return fade_edges(out * (0.4 + 0.6 * vel), 0.0002, 0.05)


def strings(f, dur, vel, attack=0.35, release=0.7, bright=1.0):
    n = int((dur + release) * SR)
    table = make_table(saw_amps(f * 1.02))
    out = np.zeros(n)
    for i, det in enumerate((-7.0, 0.0, 6.0)):
        vib = vibrato(n, 5.0 + 0.3 * i, 5.0, delay=0.3, ramp=0.6, phase=1.7 * i)
        out += osc(table, f * cents(det) * vib, n, phase0=0.31 * i)
    out = lp(out, (1500 + 1700 * vel) * bright)
    out = hp(out, 110)
    out *= env_asr(n, dur, attack, release)
    return out * (0.3 + 0.7 * vel) * 0.33


def pad(f, dur, vel, attack=0.9, release=1.4):
    n = int((dur + release) * SR)
    table = make_table(saw_amps(f * 1.03, rolloff=1.15))
    out = np.zeros(n)
    for i, det in enumerate((-11.0, -4.0, 3.0, 10.0)):
        out += osc(table, f * cents(det), n, phase0=0.23 * i)
    out = lp(out, 900 + 900 * vel)
    t = _t(n)
    out += 0.5 * np.sin(TAU * 2 * f * t) * (0.5 + 0.5 * np.sin(TAU * 0.21 * t + f))
    out *= env_asr(n, dur, attack, release)
    return out * (0.3 + 0.7 * vel) * 0.25


def marimba(f, dur, vel):
    tau = float(np.clip(0.5 * (196.0 / f) ** 0.6, 0.12, 0.9))
    n = int(min(max(dur, 0.2) + 0.3, tau * 4) * SR)
    t = _t(n)
    out = (np.exp(-t / tau) * np.sin(TAU * f * t)
           + (0.12 + 0.28 * vel) * np.exp(-t / (tau * 0.25)) * np.sin(TAU * 4 * f * t)
           + 0.07 * vel * np.exp(-t / (tau * 0.08)) * np.sin(TAU * 10.0 * f * t))
    out *= 1 - np.exp(-t / 0.0009)
    out += lp(noise(n), 1400) * np.exp(-t / 0.005) * 0.35 * vel
    return fade_edges(out * (0.3 + 0.7 * vel), 0.0003, 0.03)


def wood_cue(f, dur, vel):
    """Mallet-and-block tap: the Estuary turn cue."""
    n = int(0.5 * SR)
    t = _t(n)
    out = (np.exp(-t / 0.09) * np.sin(TAU * f * t)
           + 0.5 * np.exp(-t / 0.03) * np.sin(TAU * f * 3.0 * t)
           + 0.5 * np.exp(-t / 0.018) * np.sin(TAU * 1460 * t)
           + 0.3 * np.exp(-t / 0.012) * np.sin(TAU * 2210 * t))
    out *= 1 - np.exp(-t / 0.0006)
    out += bp(noise(n), 1500, 5000) * np.exp(-t / 0.003) * 0.3
    return fade_edges(out * (0.4 + 0.6 * vel), 0.0002, 0.05)


def pluck(f, dur, vel, t60=None, bright=None):
    """Karplus-Strong plucked string with fractional-delay tuning."""
    t60 = t60 if t60 is not None else float(np.clip(2.6 * (220.0 / f) ** 0.5, 0.6, 4.0))
    bright = bright if bright is not None else 0.35 + 0.6 * vel
    n = int(min(dur + 0.25, t60 * 1.2) * SR) + 256
    period = SR / f - 0.5
    N = int(period)
    frac = period - N
    g = np.exp(-6.91 / (f * t60))
    burst = noise(N + 2)
    burst = lp(np.concatenate((burst, burst)), 1200 + 9000 * bright)[N + 2:]
    pick = max(1, int(N * 0.19))
    burst = burst - 0.6 * np.roll(burst, pick)
    x = np.zeros(n)
    x[:len(burst)] = burst * np.hanning(len(burst) * 2)[len(burst):] ** 0.3
    a = np.zeros(N + 3)
    a[0] = 1.0
    a[N] = -g * (1 - frac) / 2
    a[N + 1] = -g / 2
    a[N + 2] = -g * frac / 2
    y = signal.lfilter([1.0], a, x)
    t = _t(n)
    r = t > dur
    y[r] *= np.exp(-(t[r] - dur) / 0.06)
    y = hp(y, max(40.0, f * 0.5))
    y /= max(1e-9, np.max(np.abs(y)))
    return fade_edges(y * (0.3 + 0.7 * vel), 0.0003, 0.02)


def analog_bass(f, dur, vel):
    n = int((dur + 0.12) * SR)
    t = _t(n)
    k = min(kmax(f), 40)
    amps_b = [(1.0 / j) + (0.5 / j if j % 2 else 0) for j in range(1, k + 1)]
    bright = osc(make_table(amps_b), f, n)
    dark = osc(make_table(amps_b[:3]), f, n)
    e = (0.15 + 0.75 * vel) * np.exp(-t / 0.13)
    out = e * lp(bright, 2600) + (1 - e) * dark
    out += 0.6 * np.sin(TAU * f * t)
    amp = (1 - np.exp(-t / 0.004)) * (0.7 + 0.3 * np.exp(-t / 0.2))
    r = t > dur
    amp[r] *= np.exp(-(t[r] - dur) / 0.03)
    return fade_edges(np.tanh(out * amp * 0.9) * (0.4 + 0.6 * vel), 0.0005, 0.01)


def synth_arp(f, dur, vel):
    n = int((max(dur, 0.1) + 0.3) * SR)
    t = _t(n)
    bright = osc(make_table(pulse_amps(f, 0.34)), f, n) + 0.6 * osc(make_table(saw_amps(f)), f * cents(7), n, 0.4)
    dark = osc(make_table([1, 0.4, 0.15]), f, n)
    e = (0.2 + 0.7 * vel) * np.exp(-t / 0.07)
    out = e * lp(bright, 5200) + (1 - e) * dark
    amp = (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.28)
    r = t > dur
    amp[r] *= np.exp(-(t[r] - dur) / 0.05)
    return fade_edges(out * amp * (0.35 + 0.65 * vel) * 0.6, 0.0003, 0.02)


def pulse_cue(f, dur, vel):
    """Crystalline pluck: the Archive turn cue."""
    n = int(0.6 * SR)
    t = _t(n)
    out = (np.exp(-t / 0.14) * np.sin(TAU * f * t)
           + 0.6 * np.exp(-t / 0.06) * np.sin(TAU * 2 * f * t)
           + 0.35 * np.exp(-t / 0.03) * np.sin(TAU * 3 * f * t)
           + 0.25 * np.exp(-t / 0.02) * np.sin(TAU * 5.02 * f * t))
    out *= 1 - np.exp(-t / 0.0006)
    out += bp(noise(n), 2500, 7000) * np.exp(-t / 0.003) * 0.22
    return fade_edges(out * (0.4 + 0.6 * vel), 0.0002, 0.05)


def cello_lead(f, dur, vel):
    rel = 0.22
    n = int((dur + rel) * SR)

    def form(F):
        return ((0.45 + 1.0 * np.exp(-((F - 300) / 170) ** 2) + 0.8 * np.exp(-((F - 720) / 300) ** 2)
                 + 0.55 * np.exp(-((F - 2300) / 800) ** 2)) / (1 + (F / 3600) ** 2))

    amps = [form(f * k) / k for k in range(1, min(kmax(f), 48) + 1)]
    table = make_table(amps)
    out = np.zeros(n)
    for i, det in enumerate((-3.0, 3.5)):
        vib = vibrato(n, 5.4 + 0.2 * i, 11.0, delay=0.22, ramp=0.35, phase=0.9 * i)
        out += osc(table, f * cents(det) * vib, n, 0.37 * i)
    t = _t(n)
    out += bp(noise(n), 400, 3000) * np.exp(-t / 0.06) * 0.25
    out *= env_asr(n, dur, 0.07, rel)
    out *= 0.85 + 0.15 * np.clip(t / max(dur, 0.2), 0, 1)
    return lp(out, 4200) * (0.3 + 0.7 * vel) * 0.42


def sine_bell(f, dur, vel):
    n = int(1.6 * SR)
    t = _t(n)
    out = np.exp(-t / 0.5) * np.sin(TAU * f * t) + 0.3 * np.exp(-t / 0.2) * np.sin(TAU * f * 2.76 * t) \
        + 0.15 * np.exp(-t / 0.12) * np.sin(TAU * f * 5.4 * t)
    out *= 1 - np.exp(-t / 0.001)
    return fade_edges(out * (0.3 + 0.7 * vel), 0.0003, 0.1)


# ----------------------------------------- voices added for the traditional-tune worlds
def music_box(f, dur, vel):
    """Steel comb tine: a clean fundamental, a stretched second mode and a short pin click."""
    tau = float(np.clip(1.5 * (523.0 / f) ** 0.6, 0.35, 2.6))
    n = int(min(max(dur, 0.3) + 0.9, tau * 3.2) * SR)
    t = _t(n)
    out = np.exp(-t / tau) * np.sin(TAU * f * t)
    for k, a, d in ((2.0, 0.16, 0.45), (3.01, 0.10, 0.25), (5.4, 0.16 * (0.4 + vel), 0.09), (8.9, 0.05, 0.04)):
        if f * k < 13000:
            out += a * np.exp(-t / (tau * d)) * np.sin(TAU * f * k * t)
    out *= 1 - np.exp(-t / 0.0008)
    out += bp(noise(n), 2500, 7000) * np.exp(-t / 0.0022) * 0.16 * vel
    r = t > dur + 0.45
    out[r] *= np.exp(-(t[r] - dur - 0.45) / 0.25)
    return fade_edges(out * (0.3 + 0.7 * vel), 0.0002, 0.05)


def zither(f, dur, vel):
    """Plucked silk-and-steel string: a bright pluck over a soft body, with a small settling bend."""
    t60 = float(np.clip(3.4 * (220.0 / f) ** 0.45, 0.9, 5.0))
    x = pluck(f, max(dur, 0.5) + 0.35, vel, t60=t60, bright=0.42 + 0.4 * vel)
    n = len(x)
    t = _t(n)
    # the string starts a few cents sharp from the pull of the plectrum and settles
    pos = np.cumsum(cents(1) ** (9.0 * vel * np.exp(-t / 0.05)))
    x = np.interp(np.clip(pos - pos[0], 0, n - 1), np.arange(n), x)
    body = np.exp(-t / 0.5) * np.sin(TAU * f * t) * 0.22 * (1 - np.exp(-t / 0.004))
    return fade_edges(bell(x, 900, 2.0, 0.8) * 0.9 + body * (0.3 + 0.7 * vel), 0.0003, 0.04)


def bamboo_flute(f, dur, vel):
    """Transverse bamboo flute: near-sine column, breath noise around the note, slow vibrato."""
    rel = 0.14
    n = int((dur + rel) * SR)
    t = _t(n)
    # a short scoop into the note, then vibrato that grows with length
    fm = f * cents(1) ** (-28.0 * np.exp(-t / 0.028)) * vibrato(n, 5.1, 13.0, delay=0.28, ramp=0.5)
    ph = TAU * np.cumsum(fm) / SR
    out = np.sin(ph) + (0.22 + 0.2 * vel) * np.sin(2 * ph + 0.4) + 0.13 * vel * np.sin(3 * ph) + 0.05 * np.sin(4 * ph)
    breath = bp(noise(n), f * 0.8, min(f * 3.2, 11000), 1)
    out += breath * (0.05 + 0.32 * np.exp(-t / 0.035)) * (0.5 + 0.5 * vel)
    trem = 1 - 0.07 * np.clip((t - 0.28) / 0.5, 0, 1) * (0.5 + 0.5 * np.sin(TAU * 5.1 * t))
    out *= env_asr(n, dur, 0.035, rel) * trem
    return out * (0.3 + 0.7 * vel) * 0.5


def soft_brass(f, dur, vel):
    """Warm section horn: a filtered saw whose brightness swells with the note."""
    rel = 0.16
    n = int((dur + rel) * SR)
    t = _t(n)
    tab = make_table(saw_amps(f, 1.1, 0.35))
    dark = make_table([1, 0.5, 0.25, 0.1])
    out = np.zeros(n)
    low = np.zeros(n)
    for i, det in enumerate((-5.0, 4.0)):
        vib = vibrato(n, 4.9 + 0.3 * i, 5.0, delay=0.3, phase=i)
        out += osc(tab, f * cents(det) * vib, n, 0.29 * i)
        low += osc(dark, f * cents(det) * vib, n, 0.29 * i)
    e = (0.25 + 0.6 * vel) * (1 - np.exp(-t / 0.05)) * (0.6 + 0.4 * np.exp(-t / 0.3))
    out = e * lp(out, 1500 + 2200 * vel) + (1 - e) * low
    out *= env_asr(n, dur, 0.03, rel)
    return hp(out, 90) * (0.3 + 0.7 * vel) * 0.3


def sleigh_bells(level=1.0, length=0.16):
    """A strap of small bells shaken once: many detuned high partials in quick succession."""
    n = int((length * 3 + 0.05) * SR)
    t = _t(n)
    out = np.zeros(n)
    r = np.random.default_rng(2025)
    for _ in range(26):
        d = float(r.uniform(0, 0.035))
        fr = float(r.uniform(3600, 9800))
        m = t >= d
        out[m] += r.uniform(0.4, 1.0) * np.exp(-(t[m] - d) / (length * r.uniform(0.5, 1.1))) * np.sin(TAU * fr * (t[m] - d))
    out += hp(noise(n), 6500) * np.exp(-t / 0.018) * 0.8
    return fade_edges(out * level * 0.085, 0.0006, 0.03)


def wood_block(f=880.0, level=1.0):
    n = int(0.16 * SR)
    t = _t(n)
    out = np.exp(-t / 0.028) * np.sin(TAU * f * t) + 0.45 * np.exp(-t / 0.014) * np.sin(TAU * f * 1.74 * t)
    out += bp(noise(n), 1200, 4500) * np.exp(-t / 0.003) * 0.35
    return fade_edges(out * level * 0.6, 0.0004, 0.02)


def wind_chime(level=1.0, seed=4, notes=(1396.9, 1568.0, 1760.0, 2093.0, 2349.3), spread=1.6):
    """A handful of small tubes catching the wind (tuned to the notes given)."""
    n = int((spread + 1.8) * SR)
    t = _t(n)
    r = np.random.default_rng(seed)
    out = np.zeros(n)
    for _ in range(11):
        d = float(r.uniform(0, spread))
        f = float(notes[int(r.integers(len(notes)))])
        m = t >= d
        tt = t[m] - d
        out[m] += r.uniform(0.3, 1.0) * (np.exp(-tt / 0.6) * np.sin(TAU * f * tt) + 0.3 * np.exp(-tt / 0.18) * np.sin(TAU * f * 2.76 * tt))
    return fade_edges(out * level * 0.16, 0.001, 0.2)


# -------------------------------------------------------------- percussion
def count_tick(pitch=1100.0, level=1.0):
    n = int(0.12 * SR)
    t = _t(n)
    out = np.exp(-t / 0.018) * np.sin(TAU * pitch * t + 0.9) + 0.5 * np.exp(-t / 0.01) * np.sin(TAU * pitch * 1.5 * t + 0.5)
    out[:6] *= np.linspace(0.3, 1, 6)
    return fade_edges(out * level, 0.0, 0.02)


def brush_swish(length=0.17, level=1.0):
    n = int((length + 0.08) * SR)
    t = _t(n)
    e = np.clip(t / (length * 0.45), 0, 1) ** 1.5 * np.exp(-np.clip(t - length * 0.45, 0, None) / (length * 0.35))
    return fade_edges(bp(noise(n), 1500, 6500) * e * level * 0.6, 0.002, 0.03)


def brush_tap(level=1.0):
    n = int(0.14 * SR)
    t = _t(n)
    out = bp(noise(n), 900, 5500) * np.exp(-t / 0.022) * 0.7 + np.sin(TAU * 185 * t) * np.exp(-t / 0.03) * 0.5
    return fade_edges(out * level, 0.0005, 0.02)


def soft_kick(level=1.0, f0=92.0, f1=47.0):
    n = int(0.4 * SR)
    t = _t(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.045)
    out = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.15)
    return fade_edges(lp(out, 260) * level, 0.002, 0.05)


def shaker(level=1.0, length=0.05):
    n = int((length + 0.04) * SR)
    t = _t(n)
    e = np.clip(t / 0.008, 0, 1) * np.exp(-t / length * 2.2)
    return fade_edges(hp(noise(n), 5200) * e * level * 0.5, 0.001, 0.01)


def kick(level=1.0):
    n = int(0.5 * SR)
    t = _t(n)
    f = 43 + 115 * np.exp(-t / 0.032)
    out = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.2)
    out += lp(noise(n), 3000) * np.exp(-t / 0.003) * 0.25
    return fade_edges(np.tanh(out * 1.6) * level * 0.8, 0.0005, 0.05)


def snare(level=1.0):
    n = int(0.3 * SR)
    t = _t(n)
    out = bp(noise(n), 1300, 7500) * np.exp(-t / 0.085) * 0.8
    out += np.sin(TAU * 188 * t) * np.exp(-t / 0.055) * 0.7 + np.sin(TAU * 331 * t) * np.exp(-t / 0.03) * 0.3
    return fade_edges(out * level * 0.7, 0.0005, 0.03)


def clap(level=1.0):
    n = int(0.3 * SR)
    t = _t(n)
    e = np.zeros(n)
    for d in (0.0, 0.011, 0.023):
        m = t >= d
        e[m] += np.exp(-(t[m] - d) / 0.012)
    m = t >= 0.03
    e[m] += 0.8 * np.exp(-(t[m] - 0.03) / 0.09)
    return fade_edges(bp(noise(n), 900, 5000) * e * level * 0.45, 0.0005, 0.03)


def hat(level=1.0, length=0.03):
    n = int((length * 4 + 0.03) * SR)
    t = _t(n)
    return fade_edges(hp(noise(n), 7000, 4) * np.exp(-t / length) * level * 0.4, 0.0004, 0.01)


def tom(f=110.0, level=1.0):
    n = int(0.45 * SR)
    t = _t(n)
    fr = f * (1 + 0.6 * np.exp(-t / 0.04))
    out = np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / 0.16) + lp(noise(n), 1500) * np.exp(-t / 0.01) * 0.2
    return fade_edges(out * level * 0.7, 0.0005, 0.05)


def riser(seconds, level=1.0, lo=800.0):
    n = int(seconds * SR)
    t = _t(n)
    x = t / seconds
    out = hp(noise(n), lo) * x ** 2.5
    out = lp(out, 9000)
    cut = int(0.012 * SR)
    out[-cut:] *= np.linspace(1, 0, cut)
    return out * level * 0.3


def sub_boom(f=41.0, level=1.0):
    n = int(1.6 * SR)
    t = _t(n)
    fr = f * (1 + 0.8 * np.exp(-t / 0.06))
    return fade_edges(np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t / 0.5) * level, 0.003, 0.2)


def tick_tock(high=True, level=1.0):
    n = int(0.08 * SR)
    t = _t(n)
    fc = 2500.0 if high else 1750.0
    out = bp(noise(n), fc * 0.8, fc * 1.25, 2) * np.exp(-t / 0.007) * 2.0
    out += np.sin(TAU * fc * 0.5 * t) * np.exp(-t / 0.006) * 0.4
    return fade_edges(out * level * 0.5, 0.0003, 0.01)


def clank(f=520.0, level=1.0, tau=0.12):
    n = int((tau * 5 + 0.05) * SR)
    t = _t(n)
    out = np.zeros(n)
    for r, a in ((1, 1.0), (1.58, 0.7), (2.24, 0.55), (2.92, 0.4), (3.76, 0.3), (5.1, 0.15)):
        if f * r < 9000:
            out += a * np.exp(-t / (tau / r ** 0.5)) * np.sin(TAU * f * r * t + r)
    out += bp(noise(n), 2000, 6000) * np.exp(-t / 0.004) * 0.5
    return fade_edges(out * level * 0.3, 0.0003, 0.02)


def piston(level=1.0):
    n = int(0.35 * SR)
    t = _t(n)
    out = np.sin(TAU * 68 * t) * np.exp(-t / 0.09) + lp(noise(n), 900) * np.exp(-t / 0.03) * 0.6
    return fade_edges(out * level * 0.7, 0.001, 0.05)


def steam(seconds=0.4, level=1.0):
    n = int((seconds + 0.2) * SR)
    t = _t(n)
    e = np.clip(t / (seconds * 0.5), 0, 1) * np.exp(-np.clip(t - seconds * 0.5, 0, None) / (seconds * 0.4))
    return fade_edges(bp(noise(n), 2800, 8000) * e * level * 0.25, 0.005, 0.05)


# ------------------------------------------------------------------- mixer
class Mix:
    def __init__(self, seconds: float):
        self.n = int(seconds * SR)
        self.dry = np.zeros((self.n, 2))
        self.rev = np.zeros((self.n, 2))
        self.dly = np.zeros((self.n, 2))
        self.stems: dict[str, np.ndarray] = {}
        # accompaniment is kept apart so it can make room for the tune (see score.duck_gain)
        self.bed = {k: np.zeros((self.n, 2)) for k in ('dry', 'rev', 'dly')}

    def add(self, x, t, gain=1.0, pan=0.0, rev=0.0, dly=0.0, stem=None, bed=False):
        i = int(round(t * SR))
        if i >= self.n or i + len(x) <= 0:
            return
        if i < 0:
            x = x[-i:]
            i = 0
        x = x[: self.n - i]
        a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
        st = np.stack((x * np.cos(a), x * np.sin(a)), axis=1) * gain
        j = i + len(x)
        dry, wet, echo = (self.bed['dry'], self.bed['rev'], self.bed['dly']) if bed else (self.dry, self.rev, self.dly)
        dry[i:j] += st
        if rev:
            wet[i:j] += st * rev
        if dly:
            echo[i:j] += st * dly
        if stem:
            buf = self.stems.setdefault(stem, np.zeros(self.n))
            buf[i:j] += x * gain


def reverb_ir(rt60=2.2, predelay=0.018, damping=0.5, seed=7):
    r = np.random.default_rng(seed)
    n = int((rt60 * 1.15 + predelay) * SR)
    t = _t(n)
    ir = np.zeros((n, 2))
    bands = [(None, 700, 1.15), (700, 2800, 1.0), (2800, 9000, 1.0 - 0.75 * damping)]
    for ch in range(2):
        acc = np.zeros(n)
        for lo, hi, k in bands:
            x = r.standard_normal(n)
            x = lp(x, hi) if lo is None else bp(x, lo, hi)
            acc += x * np.exp(-6.91 * t / (rt60 * k))
        acc *= np.clip(t / 0.012, 0, 1) ** 0.5
        pd = int(predelay * SR)
        ir[pd:, ch] = acc[: n - pd]
    ir /= np.sqrt(np.sum(ir ** 2, axis=0, keepdims=True))
    return ir


def apply_reverb(send, ir):
    out = np.zeros_like(send)
    for ch in range(2):
        out[:, ch] = signal.fftconvolve(send[:, ch], ir[:, ch])[: len(send)]
    return out


def ping_pong(send, delay_sec, feedback=0.42, repeats=6, damp=3500.0):
    out = np.zeros_like(send)
    d = int(round(delay_sec * SR))
    cur = send.copy()
    for k in range(1, repeats + 1):
        cur = np.stack((lp(cur[:, 1], damp), lp(cur[:, 0], damp)), axis=1) * feedback
        if k * d >= len(send):
            break
        out[k * d:] += cur[: len(send) - k * d]
    return out


def _biquad(x, b, a):
    if x.ndim == 1:
        return signal.lfilter(b, a, x)
    return np.stack([signal.lfilter(b, a, x[:, c]) for c in range(x.shape[1])], axis=1)


def shelf(x, fc, gain_db, high=True, slope=0.8):
    """Causal RBJ shelving filter (no pre-ringing, so the silence before the sync marker stays silent)."""
    if abs(gain_db) < 1e-6:
        return x
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * fc / SR
    cs, sn = np.cos(w0), np.sin(w0)
    alpha = sn / 2 * np.sqrt((A + 1 / A) * (1 / slope - 1) + 2)
    k = 2 * np.sqrt(A) * alpha
    if high:
        b = [A * ((A + 1) + (A - 1) * cs + k), -2 * A * ((A - 1) + (A + 1) * cs), A * ((A + 1) + (A - 1) * cs - k)]
        a = [(A + 1) - (A - 1) * cs + k, 2 * ((A - 1) - (A + 1) * cs), (A + 1) - (A - 1) * cs - k]
    else:
        b = [A * ((A + 1) - (A - 1) * cs + k), 2 * A * ((A - 1) - (A + 1) * cs), A * ((A + 1) - (A - 1) * cs - k)]
        a = [(A + 1) + (A - 1) * cs + k, -2 * ((A - 1) + (A + 1) * cs), (A + 1) + (A - 1) * cs - k]
    return _biquad(x, np.array(b) / a[0], np.array(a) / a[0])


def bell(x, fc, gain_db, q=1.0):
    """Causal RBJ peaking filter."""
    if abs(gain_db) < 1e-6:
        return x
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * fc / SR
    alpha = np.sin(w0) / (2 * q)
    b = [1 + alpha * A, -2 * np.cos(w0), 1 - alpha * A]
    a = [1 + alpha / A, -2 * np.cos(w0), 1 - alpha / A]
    return _biquad(x, np.array(b) / a[0], np.array(a) / a[0])


def widen(x, amount, above=180.0):
    """Scale the side signal above `above` Hz (bass stays mono-compatible). amount 1 = unchanged."""
    if abs(amount - 1) < 1e-6:
        return x
    mid = (x[:, 0] + x[:, 1]) / 2
    side = (x[:, 0] - x[:, 1]) / 2
    side = side + (amount - 1) * hp(side, above)
    return np.stack((mid + side, mid - side), axis=1)


def true_peak_db(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(max(1e-12, np.max(np.abs(up))))


def limiter(x, ceiling_db=-1.3, look=0.004):
    thr = 10 ** (ceiling_db / 20)
    peak = np.max(np.abs(x), axis=1)
    w = int(look * SR) | 1
    env = maximum_filter1d(peak, size=2 * w + 1, mode='nearest')
    g = np.minimum(1.0, thr / np.maximum(env, 1e-9))
    win = np.hanning(w + 2)[1:-1]
    win /= win.sum()
    g = np.convolve(g, win, mode='same')
    return x * g[:, None]


def master(x, target_lufs=-15.0, ceiling_db=-1.7):
    import pyloudnorm as pyln
    x = np.stack((hp(x[:, 0], 28), hp(x[:, 1], 28)), axis=1)
    meter = pyln.Meter(SR)
    for _ in range(4):
        gain = 10 ** ((target_lufs - meter.integrated_loudness(x)) / 20)
        x = limiter(x * gain, ceiling_db)
    stats = {
        'lufs': float(meter.integrated_loudness(x)),
        'truePeakDb': float(true_peak_db(x)),
        'samplePeakDb': float(20 * np.log10(np.max(np.abs(x)))),
    }
    return x, stats
