"""Score DSL, song timeline and chart/audio export for Resonant Atlas.

A voice is written as a compact string:

    "F#4:1 A4:1 D5:2! | E5:1! D5:1 B4:2!"

  token   = pitches ':' beats [flags]
  pitches = note name, chord 'D3+A3+F#4', or 'r' for a rest
  beats   = duration in quarter-note beats (decimals allowed)
  flags   = '!' this onset is a TURN in the chart
            '>' accent, '<' soft, '~' legato (played 1.0 of its length)
  '|'     = bar line (checked against the meter)

The chart is derived from the score, never the other way round: every turn
timestamp is the onset of a note of the tune.

Two outputs exist. The shipped one is the *light* score (see light.py): the notes themselves, which
the game renders in the browser. The earlier full studio mix can still be rendered for reference
with `build_all.py --mix`; it goes to build/mix and is not shipped.
"""
from __future__ import annotations

import json
import os
import subprocess
import zlib
from dataclasses import dataclass, field

import numpy as np
from scipy.io import wavfile

import synth
from synth import SR, Mix, note_to_midi, midi_to_name, hz


# True: only collect notes and turns (fast, no audio). False: also synthesise the studio mix.
DRY = True


def set_dry(flag: bool):
    global DRY
    DRY = flag


@dataclass
class Note:
    beat: float
    dur: float
    pitches: list[int]
    vel: float = 0.7
    turn: bool = False
    legato: bool = False


def parse(text: str, start: float = 0.0, beats_per_bar: int = 4, vel: float = 0.7, check_bars=True) -> list[Note]:
    notes: list[Note] = []
    beat = start
    bar_start = start
    for tok in text.split():
        if tok == '|':
            if check_bars and abs((beat - bar_start) - beats_per_bar) > 1e-6:
                raise ValueError(f'bar length {beat - bar_start} != {beats_per_bar} before beat {beat} in: {text[:60]}...')
            bar_start = beat
            continue
        body, _, rest = tok.partition(':')
        flags = ''
        while rest and rest[-1] in '!><~':
            flags = rest[-1] + flags
            rest = rest[:-1]
        dur = float(rest)
        if body != 'r':
            v = vel * (1.18 if '>' in flags else 1.0) * (0.78 if '<' in flags else 1.0)
            notes.append(Note(beat, dur, [note_to_midi(p) for p in body.split('+')], min(v, 1.0), '!' in flags, '~' in flags))
        beat += dur
    return notes


# Voices that carry the harmony, not the tune: they step back a little while the tune sounds.
BED = {'piano_left', 'strings', 'cello', 'pad', 'arp', 'harp', 'pluck_comp', 'marimba_machine', 'pizz_chords',
       'strings_run', 'pizz_bass', 'violins', 'zither_low', 'warmth'}


def shaped(nt, notes, group=8.0):
    """Small, musical velocity differences: downbeats lean in, off-beats step back, and a line swells
    towards its highest note. At most about +/-10 %, and never a change of timing."""
    near = [max(m.pitches) for m in notes if int(m.beat // group) == int(nt.beat // group)]
    lo, hi = min(near), max(near)
    k = 1.0
    if abs(nt.beat % 4) < 1e-6:
        k += 0.05
    elif abs(nt.beat % 1) > 1e-6:
        k -= 0.06
    if hi > lo:
        k += 0.08 * ((max(nt.pitches) - lo) / (hi - lo) - 0.5)
    return k


def duck_gain(mix, depth_db):
    """Gain curve for the accompaniment, driven by how loud the tune and the turn cue are."""
    lead = np.zeros(mix.n)
    for name, buf in mix.stems.items():
        if name not in BED and name != 'percussion':
            lead += buf
    step = 64
    n = mix.n // step
    e = np.sqrt(np.mean(lead[: n * step].reshape(n, step) ** 2, axis=1))
    # fast up (12 ms), slow down (220 ms), so the bed breathes instead of pumping
    up, down = 1 - np.exp(-step / SR / 0.012), 1 - np.exp(-step / SR / 0.22)
    out = np.empty(n)
    y = 0.0
    for i, v in enumerate(e):
        y += (v - y) * (up if v > y else down)
        out[i] = y
    active = out[out > 1e-4]
    ref = np.percentile(active, 70) if len(active) else 1.0
    db = -depth_db * np.clip(out / ref, 0, 1)
    return 10 ** (np.interp(np.arange(mix.n), np.arange(n) * step, db) / 20)


@dataclass
class Song:
    id: str
    bpm: float
    beats_per_bar: int = 4
    countin_beats: int = 4
    lead_silence: float = 0.30
    total_beats: float = 0.0
    tail_sec: float = 4.5
    turns: dict = field(default_factory=dict)
    score_dump: dict = field(default_factory=dict)
    # Tempo changes after beat 0: [(beat, bpm), ...]. `bpm` is the tempo at beat 0 and of the count-in.
    tempo: list = field(default_factory=list)

    def __post_init__(self):
        self.spb = 60.0 / self.bpm
        self.beat_zero = self.lead_silence + self.countin_beats * self.spb
        self._marks = [(0, self.bpm)] + sorted((b, v) for b, v in self.tempo)
        self.duration = self.t(self.total_beats) + self.tail_sec
        self.mix = None if DRY else Mix(self.duration)
        self._rng = np.random.default_rng(zlib.crc32(self.id.encode()) % 10000 + 11)  # stable across runs

    def t(self, beat: float) -> float:
        """Time (s) of a beat: piecewise linear over the tempo marks."""
        if beat <= 0 or len(self._marks) == 1:
            return self.beat_zero + beat * self.spb
        sec = self.beat_zero
        for i, (b0, bpm) in enumerate(self._marks):
            b1 = self._marks[i + 1][0] if i + 1 < len(self._marks) else float('inf')
            if beat <= b1:
                return sec + (beat - b0) * 60.0 / bpm
            sec += (b1 - b0) * 60.0 / bpm
        return sec

    def sec(self, beat: float, dur: float) -> float:
        """Length in seconds of `dur` beats starting at `beat`."""
        return self.t(beat + dur) - self.t(beat)

    def bpm_at(self, beat: float) -> float:
        cur = self._marks[0][1]
        for b, v in self._marks:
            if b <= beat + 1e-9:
                cur = v
        return cur

    def play(self, name, fn, notes, gain=1.0, pan=0.0, rev=0.2, dly=0.0, transpose=0, humanize=0.004,
             vel_jitter=0.06, gate=0.92, spread=0.0, strum=0.0, stem=None, record=True):
        """Render a parsed voice. Turn-flagged onsets are never humanised."""
        if record:
            self.score_dump.setdefault(name, [])
        for nt in notes:
            if record:
                self.score_dump[name].append({
                    'beat': round(nt.beat, 4), 'dur': nt.dur,
                    'notes': [midi_to_name(p + transpose) for p in nt.pitches],
                    'vel': round(nt.vel, 3), **({'turn': True} if nt.turn else {}),
                })
            if nt.turn:
                key = round(nt.beat, 6)
                top = max(nt.pitches) + transpose
                prev = self.turns.get(key)
                if prev is None or top > prev['midi']:
                    self.turns[key] = {'beat': nt.beat, 'midi': top, 'voice': name}
            if DRY:
                continue
            dur_sec = self.sec(nt.beat, nt.dur) * (1.0 if nt.legato else gate)
            for j, p in enumerate(sorted(nt.pitches)):
                off = 0.0 if nt.turn else float(self._rng.normal(0, humanize))
                off += strum * j
                v = float(np.clip(nt.vel * (1.0 if name in BED else shaped(nt, notes)) * (1 + self._rng.normal(0, vel_jitter)), 0.05, 1.0))
                x = fn(hz(p + transpose), dur_sec, v)
                pn = pan + (spread * ((p % 12) / 11.0 - 0.5) * 2 if spread else 0.0)
                self.mix.add(x, self.t(nt.beat) + off, gain, pn, rev, dly, stem or name, bed=name in BED)

    def hit(self, fn_or_buf, beats, gain=1.0, pan=0.0, rev=0.1, dly=0.0, jitter=0.0, **kw):
        if DRY:
            return
        for b in beats:
            x = fn_or_buf(**kw) if callable(fn_or_buf) else fn_or_buf
            g = gain * (1 + float(self._rng.normal(0, 0.05)))
            self.mix.add(x, self.t(b) + (float(self._rng.normal(0, jitter)) if jitter else 0.0), g, pan, rev, dly, 'percussion')

    def cues(self, fn, gain=0.5, pan=0.0, rev=0.25, transpose=12, lo=72, hi=96):
        """One consistent, pitched accent on every turn onset (stem 'cue')."""
        if DRY:
            return
        for key in sorted(self.turns):
            tn = self.turns[key]
            m = tn['midi'] + transpose
            while m < lo:
                m += 12
            while m > hi:
                m -= 12
            self.mix.add(fn(hz(m), 0.3, 0.8), self.t(tn['beat']), gain, pan, rev, 0.0, 'cue')

    def turn_list(self):
        return [self.turns[k] for k in sorted(self.turns)]


def first_onset(x, limit_sec=1.5, frac=0.25):
    """Sync-marker detector shared (same algorithm) with the web runtime."""
    mono = np.abs(x if x.ndim == 1 else x.mean(axis=1))
    seg = mono[: int(limit_sec * SR)]
    thr = frac * seg.max()
    return int(np.argmax(seg >= thr)) / SR


def cue_alignment(song: Song):
    """Measure the cue-stem onset against every authored turn time (ms).

    The cue stem is high-passed so the ringing tail of the previous cue does not
    mask the attack; the onset is the steepest 2 ms energy rise in a +/-50 ms window.
    """
    stem = song.mix.stems.get('cue')
    errs = []
    if stem is None:
        return errs
    e = np.abs(synth.hp(stem, 1800, 4))
    w = int(0.002 * SR)
    e = np.convolve(e, np.ones(w) / w, mode='full')[: len(e)]  # causal 2 ms mean
    rise = e - np.concatenate((np.zeros(w), e[:-w]))
    for tn in song.turn_list():
        i = int(round(song.t(tn['beat']) * SR))
        a, b = max(0, i - int(0.05 * SR)), i + int(0.05 * SR)
        idx = a + int(np.argmax(rise[a:b]))
        # the causal mean peaks its rise ~w samples after the true onset
        errs.append((idx - w - i) / SR * 1000.0)
    return errs


def balance_report(song: Song):
    rows = []
    if song.mix is None:
        return rows
    for name, buf in sorted(song.mix.stems.items()):
        active = np.abs(buf) > 1e-4
        if active.sum() < 100:
            continue
        rms = np.sqrt(np.mean(buf[active] ** 2))
        rows.append((name, round(20 * np.log10(rms), 1), round(20 * np.log10(np.max(np.abs(buf))), 1),
                     round(active.mean() * 100)))
    return rows


def render(song: Song, ir, out_dir: str, build_dir: str, delay_beats=0.75, delay_fb=0.4, rev_gain=1.0,
           target_lufs=-15.0, air_db=0.0, air_hz=5500.0, mud_db=0.0, mud_hz=380.0, low_db=0.0, low_hz=90.0,
           width=1.0, rides=None, duck_db=2.0, presence_db=0.0, presence_hz=3200.0):
    """Mix bus: reverb and delay returns, tone shaping, section rides, loudness master.

    air/mud/low are gentle bus EQ moves, width scales the side signal, and `rides` is a list of
    (beat, dB) points: a slow fader ride that gives the song its dynamic arc.

    In the default (dry) mode nothing is synthesised: the function only reports the timeline.
    """
    if DRY:
        return [], {'durationSec': round(song.duration, 3), 'syncOnsetSec': round(song.lead_silence, 5)}
    out_dir = os.path.join(build_dir, '..', 'mix', song.id)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(build_dir, exist_ok=True)
    m = song.mix
    g = duck_gain(m, duck_db)[:, None]
    for bus, part in m.bed.items():
        getattr(m, bus)[:] += part * g
    wet = synth.apply_reverb(m.rev, ir) * rev_gain
    dl = synth.ping_pong(m.dly, delay_beats * song.spb, delay_fb)
    dl_rev = synth.apply_reverb(dl * 0.25, ir)
    x = m.dry + wet + dl + dl_rev
    # hard digital silence before the sync marker (first count-in tick)
    x[: int((song.lead_silence - 0.002) * SR)] = 0.0
    x = synth.shelf(x, air_hz, air_db, high=True)
    x = synth.bell(x, mud_hz, mud_db, q=0.9)
    x = synth.bell(x, presence_hz, presence_db, q=0.7)
    x = synth.shelf(x, low_hz, low_db, high=False)
    x = synth.widen(x, width)
    if rides:
        tt = np.array([song.t(b) for b, _ in rides])
        gg = np.array([g for _, g in rides], dtype=float)
        ride = np.interp(np.arange(len(x)) / SR, tt, gg)
        x = x * (10 ** (ride / 20))[:, None]
    x, stats = synth.master(x, target_lufs)
    fade = int(1.5 * SR)
    x[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
    sync = first_onset(x)
    wav = os.path.join(build_dir, f'{song.id}.wav')
    wavfile.write(wav, SR, np.round(np.clip(x, -1, 1) * 32767).astype(np.int16))
    files = []
    for ext, args in (('m4a', ['-c:a', 'aac', '-b:a', '144k', '-movflags', '+faststart']),
                      ('mp3', ['-c:a', 'libmp3lame', '-q:a', '4'])):
        dst = os.path.join(out_dir, f'track.{ext}')
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, *args, dst], check=True)
        files.append(f'track.{ext}')
        # decode back and measure where the sync marker landed after the codec
        tmp = os.path.join(build_dir, f'{song.id}.{ext}.wav')
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', dst, '-ar', str(SR), tmp], check=True)
        _, dec = wavfile.read(tmp)
        stats[f'{ext}SyncShiftMs'] = round((first_onset(dec.astype(float) / 32768) - sync) * 1000, 2)
        stats[f'{ext}Bytes'] = os.path.getsize(dst)
    errs = cue_alignment(song)
    stats.update({
        'durationSec': round(len(x) / SR, 3),
        'syncOnsetSec': round(sync, 5),
        'cueAlignMaxAbsMs': round(float(np.max(np.abs(errs))), 3) if errs else None,
        'cueAlignMeanMs': round(float(np.mean(errs)), 3) if errs else None,
    })
    return files, stats


def straights(song: "Song", finish_beat: float, min_len: float = 1.0, start_beat: float = 0.0):
    """Stretches between consecutive turns (and the lead-in / run-out) at least min_len beats long."""
    beats = [start_beat] + [t['beat'] for t in song.turn_list()] + [finish_beat]
    return [(a, b) for a, b in zip(beats, beats[1:]) if b - a >= min_len - 1e-9]


def auto_pickups(song: "Song", finish_beat: float, count: int, avoid=(), min_len: float = 1.0, clear: float = 0.9):
    """Evenly spread pickups on the midpoints of straights, never near a turn or an avoided beat."""
    mids = [round((a + b) / 2, 4) for a, b in straights(song, finish_beat, min_len)]
    mids = [m for m in mids if 1.0 < m < finish_beat - 0.5 and all(abs(m - x) >= clear for x in avoid)]
    if count >= len(mids):
        return mids
    return [mids[int(round(i * (len(mids) - 1) / (count - 1)))] for i in range(count)]


def write_chart(song: Song, files, stats, out_dir, *, units_per_beat, tolerance, phrases, pickups, cues,
                finish_beat, start_beat=0.0, initial_axis='x', obstacles=(), names=None, meta=None, widen=(),
                light=None, beat_unit=4):
    """Writes chart.json and, next to it, the light score the game plays (score.json)."""
    if not DRY:
        return None  # studio-mix runs are for listening and metering only
    import light as light_mod
    os.makedirs(out_dir, exist_ok=True)
    info = light_mod.export(song, out_dir, light or {})
    meta = {**(meta or {}), 'instruments': info['instruments']}
    turns = [{'beat': round(t['beat'], 6), 'note': midi_to_name(t['midi']), 'voice': t['voice']}
             for t in song.turn_list()]
    chart = {
        'format': 'resonant-atlas-chart',
        'version': 1,
        'id': song.id,
        'name': names or {},
        'meta': meta or {},
        'audio': {
            'score': 'score.json',
            'durationSec': stats['durationSec'],
            'syncOnsetSec': stats['syncOnsetSec'],
        },
        'meter': {'beatsPerBar': song.beats_per_bar, 'beatUnit': beat_unit},
        'tempoMap': [{'beat': b, 'bpm': v} for b, v in song._marks],
        'beatZeroSec': round(song.beat_zero, 6),
        'countInBeats': song.countin_beats,
        'startBeat': start_beat,
        'finishBeat': finish_beat,
        # the road has the same length per beat throughout, so the head speeds up with the tempo
        'speedMap': [{'beat': start_beat if b <= start_beat else b, 'unitsPerSec': round(units_per_beat * v / 60.0, 6)}
                     for i, (b, v) in enumerate(song._marks)
                     if i + 1 == len(song._marks) or song._marks[i + 1][0] > start_beat],
        'initialAxis': initial_axis,
        'turns': turns,
        'tolerance': [{'beat': b, 'ms': ms} for b, ms in tolerance],
        'phrases': phrases,
        'pickups': [{'beat': b} for b in pickups],
        'obstacles': list(obstacles),
        'cues': cues,
    }
    with open(os.path.join(out_dir, 'chart.json'), 'w') as f:
        json.dump(chart, f, indent=1, ensure_ascii=False)
    return chart


def write_score(song: Song, path, extra=None):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as f:
        json.dump({'id': song.id, 'bpm': song.bpm, 'meter': f'{song.beats_per_bar}/4',
                   'note': 'beat 0 = first downbeat after the count-in; durations in quarter-note beats',
                   **(extra or {}), 'voices': song.score_dump}, f, indent=None, separators=(',', ':'))
