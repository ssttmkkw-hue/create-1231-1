"""Meters for the music the game renders (and, for comparison, any other WAV).

    npm run music:render            # writes build/music/<id>.wav, .tune.wav, .accomp.wav
    python3 tools/music/meter.py    # writes docs/music/light-measurements.json

Nobody listens here; these numbers stand in for ears and say only what they measure:
  lufs / truePeakDb      loudness and headroom (ITU-R BS.1770)
  crestDb                peak over RMS: high for sparse struck notes, low for a dense mix
  flatness2to10k         median spectral flatness between 2 and 10 kHz, 0..1. Noise is near 1,
                         clean tones near 0: this is the meter for hiss, brushes and shakers
  bands                  share of the energy per band (dB relative to the total)
  centroidHz             spectral centre of gravity
  tuneOverAccompDb       level of the tune (all notes of the lead voice) over the accompaniment
  tapShareOfTune         share of the tune's notes that a tap plays (the rest the track plays)
  onsetsPerSec           struck notes per second in the score (light scores only)
  handoffMinMs           shortest gap between a tune note the track plays and a neighbouring tune
                         note a tap plays. A tap note sounds late by the device's output delay and
                         the player's own error, so a short gap turns that lateness into a limp
  handoffsUnder300ms     how many such neighbours are closer than 300 ms (0 is the aim for a level
                         whose taps play the tune; see docs/lessons.md)
"""
import json
import os
import sys

import numpy as np
import pyloudnorm as pyln
from scipy import signal
from scipy.io import wavfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))


def read(path):
    sr, x = wavfile.read(path)
    x = x.astype(np.float64) / 32768.0
    if x.ndim == 1:
        x = np.stack((x, x), axis=1)
    return sr, x


def true_peak_db(x, sr):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(max(np.max(np.abs(up)), 1e-9))


def measure(path):
    sr, x = read(path)
    mono = x.mean(axis=1)
    out = {
        'lufs': round(float(pyln.Meter(sr).integrated_loudness(x)), 2),
        'truePeakDb': round(float(true_peak_db(x, sr)), 2),
    }
    active = np.abs(mono) > 10 ** (-60 / 20)
    rms = np.sqrt(np.mean(mono[active] ** 2)) if active.any() else 1e-9
    out['crestDb'] = round(float(20 * np.log10(np.max(np.abs(mono)) / rms)), 1)
    f, t, S = signal.stft(mono, sr, nperseg=4096, noverlap=2048)
    P = np.abs(S) ** 2
    frame_power = P.sum(axis=0)
    loud = frame_power > frame_power.max() * 1e-4
    band = (f >= 2000) & (f <= 10000)
    Pb = P[band][:, loud] + 1e-18
    flat = np.exp(np.mean(np.log(Pb), axis=0)) / np.mean(Pb, axis=0)
    out['flatness2to10k'] = round(float(np.median(flat)), 4)
    total = P[:, loud].sum()
    bands = {}
    for lo, hi in ((20, 120), (120, 500), (500, 2000), (2000, 6000), (6000, 16000)):
        m = (f >= lo) & (f < hi)
        bands[f'{lo}-{hi}Hz'] = round(float(10 * np.log10(P[m][:, loud].sum() / total + 1e-18)), 1)
    out['bands'] = bands
    out['centroidHz'] = round(float((f[:, None] * P[:, loud]).sum() / total))
    lr = np.corrcoef(x[:, 0], x[:, 1])[0, 1]
    out['stereoCorrelation'] = round(float(lr), 3)
    out['clippedSamples'] = int(np.sum(np.abs(x) >= 0.9999))
    out['dcOffset'] = round(float(abs(mono.mean())), 6)
    return out


def main():
    build = os.path.join(ROOT, 'build', 'music')
    render = json.load(open(os.path.join(build, 'render.json')))
    out = {'sampleRate': render['sampleRate'], 'levels': {}}
    for lid, info in sorted(render['levels'].items()):
        score = json.load(open(os.path.join(ROOT, 'public', 'levels', lid, 'score.json')))
        m = measure(os.path.join(build, f'{lid}.wav'))
        _, tune = read(os.path.join(build, f'{lid}.tune.wav'))
        _, acc = read(os.path.join(build, f'{lid}.accomp.wav'))
        def level(x):
            mono = x.mean(axis=1)
            act = np.abs(mono) > 10 ** (-60 / 20)
            return 20 * np.log10(np.sqrt(np.mean(mono[act] ** 2)))
        m['tuneOverAccompDb'] = round(float(level(tune) - level(acc)), 1)
        first, last = score['turns'][0][0], score['turns'][-1][0]
        struck = [n for n in score['notes'] if first <= n[1] <= last]
        m['onsetsPerSec'] = round((len(struck) + len(score['turns'])) / (last - first), 2)
        m['tapShareOfTune'] = round(len(score['turns']) / (len(score['turns']) + sum(1 for n in score['notes'] if n[0] == score['lead'])), 2)
        tune_events = sorted([(n[1], 0) for n in score['notes'] if n[0] == score['lead']] + [(t[0], 1) for t in score['turns']])
        gaps = [b[0] - a[0] for a, b in zip(tune_events, tune_events[1:]) if a[1] != b[1] and b[0] - a[0] > 0.01]
        m['handoffMinMs'] = round(min(gaps) * 1000) if gaps else None
        m['handoffsUnder300ms'] = sum(1 for g in gaps if g < 0.3)
        m['voices'] = [f"{v['name']}: {v['timbre']}" for v in score['voices']]
        m.update({k: info[k] for k in ('scoreBytes', 'renderMs', 'trackNotes', 'turnNotes', 'tapPitches')})
        out['levels'][lid] = m
        print(lid, {k: m[k] for k in ('lufs', 'truePeakDb', 'crestDb', 'flatness2to10k', 'centroidHz', 'tuneOverAccompDb', 'onsetsPerSec', 'tapShareOfTune', 'handoffMinMs', 'handoffsUnder300ms')}, m['bands'])
    with open(os.path.join(ROOT, 'docs', 'music', 'light-measurements.json'), 'w') as f:
        json.dump(out, f, indent=1)


if __name__ == '__main__':
    if len(sys.argv) > 1:
        for p in sys.argv[1:]:
            print(os.path.basename(p), json.dumps(measure(p)))
    else:
        main()
