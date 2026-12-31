"""Measure the rendered masters: loudness, true peak, band balance, clipping.

Usage: python3 tools/music/analyze.py  (after the tracks are rendered to build/audio)
Writes docs/music/measurements.json with real measured values.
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
    out = {}
    for lvl in ('conservatory', 'estuary', 'archive'):
        path = os.path.join(ROOT, 'build', 'audio', f'{lvl}.wav')
        if os.path.exists(path):
            out[lvl] = analyze(path)
            print(lvl, json.dumps(out[lvl]))
    os.makedirs(os.path.join(ROOT, 'docs', 'music'), exist_ok=True)
    with open(os.path.join(ROOT, 'docs', 'music', 'measurements.json'), 'w') as f:
        json.dump(out, f, indent=1)


if __name__ == '__main__':
    main()
