"""Measure the rendered masters: loudness, true peak, band balance, clipping.

These are the full studio mixes of rounds 1-3, which are no longer shipped (the game now renders a
light score in the browser; its meters are in meter.py). Kept for reference builds only.

Usage: python3 tools/music/build_all.py --mix && python3 tools/music/analyze.py
Writes build/mix/measurements.json.
"""
import json
import os
import sys

import numpy as np
from scipy import signal
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(__file__))
import synth

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BANDS = [(20, 120), (120, 500), (500, 2000), (2000, 6000), (6000, 16000)]


OCTAVES = [63, 125, 250, 500, 1000, 2000, 4000, 8000, 12500]


def _band_db(x, sr, lo, hi):
    f, p = signal.welch(x, sr, nperseg=8192)
    m = (f >= lo) & (f < hi)
    return 10 * np.log10(np.trapezoid(p[m], f[m]) + 1e-20)


def analyze_arc(path, chart_path):
    """Tone, width, dynamic arc and cue audibility: the numbers a listening pass would check by ear."""
    import pyloudnorm as pyln
    sr, x = wavfile.read(path)
    x = x.astype(float) / 32768
    mono = x.mean(axis=1)
    side = (x[:, 0] - x[:, 1]) / 2
    with open(chart_path) as fh:
        chart = json.load(fh)
    spb = 60 / chart['tempoMap'][0]['bpm']
    b0 = chart['beatZeroSec']
    meter = pyln.Meter(sr)
    ref = _band_db(mono, sr, 707, 1414)
    octaves = {f'{c:g}Hz': round(_band_db(mono, sr, c / 1.414, c * 1.414) - ref, 1) for c in OCTAVES}
    width = {f'{c:g}Hz': round(_band_db(side, sr, c / 1.414, c * 1.414) - _band_db(mono, sr, c / 1.414, c * 1.414), 1)
             for c in (125, 500, 2000, 8000)}
    phrases = {}
    ph = chart['phrases']
    for i, p in enumerate(ph):
        t0 = b0 + p['beat'] * spb
        t1 = b0 + (ph[i + 1]['beat'] if i + 1 < len(ph) else chart['finishBeat']) * spb
        seg = x[int(t0 * sr):int(t1 * sr)]
        if len(seg) > sr * 0.5:
            phrases[p['id']] = round(float(meter.integrated_loudness(seg)), 1)
    # Onset strength (spectral flux, 1.5-9 kHz) at the turn times against every other 16th-note slot:
    # the turn cue has to stand out of the arrangement to be playable by ear.
    f, t, S = signal.stft(mono, sr, nperseg=1024, noverlap=1024 - 128)
    band = (f >= 1500) & (f < 9000)
    flux = np.maximum(0, np.diff(np.log1p(60 * np.abs(S[band])), axis=1)).sum(axis=0)
    ft = t[1:]

    def strength(ts):
        i = int(np.searchsorted(ft, ts))
        return float(flux[max(0, i - 3):min(len(flux), i + 5)].max())

    turns = [b0 + tn['beat'] * spb for tn in chart['turns']]
    grid = [b0 + k * spb / 4 for k in range(int(chart['finishBeat'] * 4))]
    others = [g for g in grid if min(abs(g - tt) for tt in turns) > 0.06]
    st = np.array([strength(tt) for tt in turns])
    so = np.array([strength(g) for g in others])
    return {
        'octaveBandsDbRel1k': octaves,
        'sideToMidDb': width,
        'phraseLufs': phrases,
        'cueOnsetStrength': {
            'turnsMedian': round(float(np.median(st)), 2),
            'turns10thPct': round(float(np.percentile(st, 10)), 2),
            'otherSixteenthsMedian': round(float(np.median(so)), 2),
            'otherSixteenths90thPct': round(float(np.percentile(so, 90)), 2),
            'otherSlotsAsStrongAsMedianTurn': int(np.sum(so > np.median(st))),
            'otherSlots': int(len(so)),
        },
    }


def analyze(path):
    import pyloudnorm as pyln
    sr, x = wavfile.read(path)
    x = x.astype(float) / 32768
    meter = pyln.Meter(sr)
    f, p = signal.welch(x.mean(axis=1), sr, nperseg=8192)
    total = np.trapezoid(p, f)
    bands = {f'{lo}-{hi}Hz': round(10 * np.log10(np.trapezoid(p[(f >= lo) & (f < hi)], f[(f >= lo) & (f < hi)]) / total), 1)
             for lo, hi in BANDS}
    # short-term loudness range over 3 s windows (dynamics / phrase variety indicator)
    win = 3 * sr
    st = [meter.integrated_loudness(x[i:i + win]) for i in range(0, len(x) - win, sr)]
    st = [v for v in st if np.isfinite(v) and v > -50]
    return {
        'durationSec': round(len(x) / sr, 2),
        'integratedLufs': round(float(meter.integrated_loudness(x)), 2),
        'truePeakDbTP': round(synth.true_peak_db(x), 2),
        'samplePeakDbFS': round(float(20 * np.log10(np.max(np.abs(x)))), 2),
        'clippedSamples': int(np.sum(np.abs(x) >= 0.9999)),
        'shortTermLufsMin': round(float(min(st)), 1),
        'shortTermLufsMax': round(float(max(st)), 1),
        'bandEnergyDbRelTotal': bands,
        'stereoCorrelation': round(float(np.corrcoef(x[:, 0], x[:, 1])[0, 1]), 3),
    }


def main():
    dst = os.path.join(ROOT, 'build', 'mix', 'measurements.json')
    out = json.load(open(dst)) if os.path.exists(dst) else {}  # levels not rebuilt keep their figures
    for lvl in ('conservatory', 'estuary', 'archive', 'starlight', 'jasmine', 'sleighbell'):
        path = os.path.join(ROOT, 'build', 'audio', f'{lvl}.wav')
        if os.path.exists(path):
            out[lvl] = analyze(path)
            chart = os.path.join(ROOT, 'public', 'levels', lvl, 'chart.json')
            if os.path.exists(chart):
                out[lvl].update(analyze_arc(path, chart))
            print(lvl, json.dumps(out[lvl]))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, 'w') as f:
        json.dump(out, f, indent=1)


if __name__ == '__main__':
    main()
