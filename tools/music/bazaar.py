"""World 11 — Awning Bazaar / 彩篷集市.

Melody: the "Rondo alla Turca" from the Piano Sonata No. 11, K. 331 (W. A. Mozart, about 1783),
public domain: the A minor theme and its C major episode. Written out here from the tune itself;
the left hand, the form and the chart are this project's. The A major "janissary" section of the
original is not used.

A minor, 2/4 (counted in quarter beats), 120 BPM, then 132 for the second pass.
Piano over a light left hand. A light score only.
Form: Intro 4 bars · A 8 · A 8 · B 8 · A' 8 (120) · A 8 · B 8 · A' 8 (132) · Coda.

A "deceptive" level: cloth awnings hide the road and the head for a beat or two, side alleys look
like turnings, and the quick pairs and runs of three sit where the tune has its eighth notes.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from score import Song, parse, render, write_chart, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'bazaar')
BUILD = os.path.join(ROOT, 'build', 'audio')
HAS_MIX = False

RUN = [('B4', .25), ('A4', .25), ('G#4', .25), ('A4', .25)]          # the pickup
# bars of two beats: (pitch, beats); 'r' is a rest
A = [
    [('C5', .5), ('r', .5), ('D5', .25), ('C5', .25), ('B4', .25), ('C5', .25)],
    [('E5', .5), ('r', .5), ('F5', .25), ('E5', .25), ('D#5', .25), ('E5', .25)],
    [('B5', .25), ('A5', .25), ('G#5', .25), ('A5', .25), ('B5', .25), ('A5', .25), ('G#5', .25), ('A5', .25)],
    [('C6', 1), ('A5', .5), ('C6', .5)],
    [('B5', .5), ('A5', .5), ('G5', .5), ('A5', .5)],
    [('B5', .5), ('A5', .5), ('G5', .5), ('A5', .5)],
    [('B5', .5), ('A5', .5), ('G5', .5), ('F#5', .5)],
]
A_END_REPEAT = [('E5', 1)] + RUN                      # back to the theme
A_END_ON = [('E5', 1), ('E5', .5), ('F5', .5)]        # on to the episode
B = [
    [('G5', .5), ('G5', .5), ('A5', .25), ('G5', .25), ('F5', .25), ('E5', .25)],
    [('D5', 1), ('E5', .5), ('F5', .5)],
    [('G5', .5), ('G5', .5), ('A5', .25), ('G5', .25), ('F5', .25), ('E5', .25)],
    [('D5', 1), ('C5', .5), ('D5', .5)],
    [('E5', .5), ('E5', .5), ('F5', .25), ('E5', .25), ('D5', .25), ('C5', .25)],
    [('B4', 1), ('C5', .5), ('D5', .5)],
    [('E5', .5), ('E5', .5), ('F5', .25), ('E5', .25), ('D5', .25), ('C5', .25)],
    [('B4', 1)] + RUN,
]
A2 = A[:3] + [
    [('C6', 1), ('A5', .5), ('B5', .5)],
    [('C6', .5), ('B5', .5), ('A5', .5), ('G#5', .5)],
    [('A5', .5), ('E5', .5), ('F5', .5), ('D5', .5)],
    [('C5', 1), ('B4', 1)],
]
A2_END_REPEAT = [('A4', 1)] + RUN
A2_END = [('A4', 1), ('r', 1)]

# where the road turns in each bar (beats from the bar line)
T_A_EASY = [(0,), (0,), (0,), (0, 1), (0,), (0,), (0, 1), (0,)]
T_A = [(0, 1), (0, 1), (0, 1), (0, 1, 1.5), (0, 1), (0, 1), (0, 1, 1.5), (0,)]
T_B = [(0, 1), (0, 1), (0, 1), (0, 1), (0, 1), (0, 1), (0, 1), (0,)]
T_A2 = [(0, 1), (0, 1), (0, 1), (0, 1, 1.5), (0, 1), (0, 1), (0, 1), (0,)]
# second pass: runs of three on the eighth notes
T_A_FAST = [(0, 1), (0, 1), (0, 1), (0, 1, 1.5), (0, 1), (0, 1), (0, 1, 1.5), (0,)]
T_B_FAST = [(0, 1), (0, 1, 1.5), (0, 1), (0, 1), (0, 1), (0, 1, 1.5), (0, 1), (0,)]
T_A2_FAST = [(0, 1), (0, 1), (0, 1), (0, 1, 1.5), (0, 1), (0, 1, 1.5), (0, 1), (0,)]


def bars(theme, turns):
    out = []
    for notes, tn in zip(theme, turns):
        beat = 0.0
        for p, d in notes:
            flag = '!' if p != 'r' and any(abs(beat - x) < 1e-9 for x in tn) else ''
            out.append(f'{p}:{d}{flag}')
            beat += d
        out.append('|')
    return ' '.join(out)


# left hand: (bass, chord) per bar
CH = {
    'Am': ('A2', 'A3+C4+E4'), 'Em': ('E3', 'G3+B3+E4'), 'B': ('B2', 'A3+B3+D#4'), 'C': ('C3', 'G3+C4+E4'),
    'G': ('G2', 'G3+B3+D4'), 'E': ('E3', 'G#3+B3+E4'), 'Dm': ('D3', 'A3+D4+F4'), 'Am/E': ('E3', 'A3+C4+E4'),
}
H_A = ['Am', 'Am', 'Am', 'Am', 'Em', 'Em', 'B', 'Em']
H_B = ['C', 'G', 'C', 'G', 'Am', 'E', 'Am', 'E']
H_A2 = ['Am', 'Am', 'Am', 'Am', 'Dm', 'Dm', 'Am/E', 'Am']


def left(prog, start, vel):
    text = ' '.join(f'{CH[c][0]}:1 {CH[c][1]}:1 |' for c in prog)
    return parse(text, start, beats_per_bar=2, vel=vel)


def build():
    song = Song('bazaar', bpm=120, beats_per_bar=2, total_beats=128, tail_sec=4.0, tempo=[(72, 132)])
    two = dict(beats_per_bar=2)
    song.play('lead', None, parse("A4:1 E5:1 | A5:1 E5:1 | A4:1! E5:1 | A5:1! " + ' '.join(f'{p}:{d}' for p, d in RUN) + " |", 0, vel=0.6, **two))
    song.play('lead', None, parse(bars(A + [A_END_REPEAT], T_A_EASY), 8, vel=0.64, **two))
    song.play('lead', None, parse(bars(A + [A_END_ON], T_A), 24, vel=0.7, **two))
    song.play('lead', None, parse(bars(B, T_B), 40, vel=0.72, **two))
    song.play('lead', None, parse(bars(A2 + [A2_END_REPEAT], T_A2), 56, vel=0.74, **two))
    song.play('lead', None, parse(bars(A + [A_END_ON], T_A_FAST), 72, vel=0.78, **two))
    song.play('lead', None, parse(bars(B, T_B_FAST), 88, vel=0.8, **two))
    song.play('lead', None, parse(bars(A2 + [A2_END], T_A2_FAST), 104, vel=0.82, **two))
    song.play('lead', None, parse("E5:1! A5:1! | A4+E5+A5:2! |", 120, vel=0.85, **two))

    song.play('left', None, left(['Am', 'Am', 'Am', 'Am'], 0, 0.42))
    song.play('left', None, left(H_A, 8, 0.44))
    song.play('left', None, left(H_A, 24, 0.48))
    song.play('left', None, left(H_B, 40, 0.5))
    song.play('left', None, left(H_A2, 56, 0.5))
    song.play('left', None, left(H_A, 72, 0.54))
    song.play('left', None, left(H_B, 88, 0.56))
    song.play('left', None, left(H_A2, 104, 0.56))
    song.play('left', None, parse("E3:1 A3+C4+E4:1 | A2+E3+A3:2 |", 120, vel=0.58, **two))
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '城门', 'en': 'The gate'}, 'checkpoint': True},
    {'beat': 8, 'id': 'A1', 'name': {'zh': '进集市', 'en': 'Into the bazaar'}, 'checkpoint': True},
    {'beat': 24, 'id': 'A2', 'name': {'zh': '脚步加密', 'en': 'Quicker steps'}, 'checkpoint': True},
    {'beat': 40, 'id': 'B1', 'name': {'zh': '布篷底下', 'en': 'Under the awnings'}, 'checkpoint': True},
    {'beat': 56, 'id': 'A3', 'name': {'zh': '小巷子', 'en': 'Side alleys'}, 'checkpoint': True},
    {'beat': 72, 'id': 'A4', 'name': {'zh': '快一档', 'en': 'A notch faster'}, 'checkpoint': True},
    {'beat': 88, 'id': 'B2', 'name': {'zh': '篷连着篷', 'en': 'Awning after awning'}, 'checkpoint': True},
    {'beat': 104, 'id': 'A5', 'name': {'zh': '三连步', 'en': 'Runs of three'}, 'checkpoint': True},
    {'beat': 120, 'id': 'CODA', 'name': {'zh': '喷泉广场', 'en': 'Fountain square'}, 'checkpoint': False},
]

FINISH = 126


def deceptions(song):
    """Scenery that misleads: all of it is visual, none of it is in the corridor."""
    turns = [t['beat'] for t in song.turn_list()]
    cues = []

    def corners(a, b, every, offset, length):
        for i, t in enumerate([x for x in turns if a <= x < b]):
            if i % every == offset:
                cues.append({'beat': t, 'type': 'decoy', 'value': length})

    def branches(a, b, every, offset, length):
        straights = [(x, y) for x, y in zip(turns, turns[1:]) if a <= x < b and y - x >= 2 - 1e-9]
        for i, (x, y) in enumerate(straights):
            if i % every == offset:
                cues.append({'beat': round((x + y) / 2, 4), 'type': 'decoy', 'value': length})

    branches(8, 24, 2, 1, 6)
    corners(24, 40, 4, 2, 7)
    corners(56, 72, 2, 1, 8)
    corners(72, 88, 3, 1, 8)
    corners(104, 120, 3, 2, 9)
    # awnings: (first beat, beats)
    for beat, span in ((41.5, 2), (47.5, 2), (51.5, 3), (62, 2), (89.5, 2), (93.5, 3), (98.5, 3), (108, 2), (114, 2)):
        cues.append({'beat': beat, 'type': 'cover', 'value': span})
    return cues


CUES = [
    {'beat': -4, 'type': 'light', 'value': 0.5},
    {'beat': 0, 'type': 'lamps', 'zone': 0},
    {'beat': 40, 'type': 'lamps', 'zone': 1},
    {'beat': 40, 'type': 'light', 'value': 0.7},
    {'beat': 72, 'type': 'lamps', 'zone': 2},
    {'beat': 72, 'type': 'light', 'value': 0.85},
    {'beat': 104, 'type': 'lamps', 'zone': 3},
    {'beat': 120, 'type': 'light', 'value': 1.0},
    {'beat': 120, 'type': 'finale', 'value': 1},
]

LIGHT = {
    'lead': {'timbre': 'piano', 'gain': 1.0, 'pan': 0.0, 'send': 0.22, 'range': (64, 88)},
    'shift': {'lead': 0},
    'keep': {
        'left': {'timbre': 'pianoAcc', 'gain': 0.34, 'pan': -0.12, 'send': 0.2},
    },
    'backing': 2.45,
    'reverb': {'wet': 0.2, 'room': 0.8, 'damp': 0.38},
    'countin': ['A5', 'A5', 'A5', 'E6'],
    'chord': ['A4', 'C5', 'E5', 'A5'],
}


def main():
    song = build()
    files, stats = render(song, None, OUT, BUILD)
    avoid = [c['beat'] for c in deceptions(song) if c['type'] == 'decoy']
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.1,
        # a half-beat step needs a window under 15/bpm seconds (125 ms at 120, 113 ms at 132)
        tolerance=[(0, 150), (24, 120), (40, 118), (72, 108), (104, 102), (120, 135)],
        phrases=PHRASES, pickups=auto_pickups(song, FINISH, 24, avoid=avoid), cues=CUES + deceptions(song),
        finish_beat=FINISH,
        names={'zh': '彩篷集市', 'en': 'Awning Bazaar'},
        meta={'key': 'A minor', 'melody': 'Rondo alla Turca, from Piano Sonata No. 11, K. 331 (W. A. Mozart, c. 1783), public domain',
              'composer': 'W. A. Mozart (melody); arranged by the Resonant Atlas project',
              'difficulty': 3, 'headRadius': 0.2, 'finishPadBeats': 3, 'noPreview': True},
    )
    print(song.id, 'turns', len(song.turns), stats)
    return stats


if __name__ == '__main__':
    main()
