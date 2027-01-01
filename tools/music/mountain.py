"""World 10 — Glowcap Deep / 幽光矿洞.

Melody: "In the Hall of the Mountain King" from Peer Gynt (Edvard Grieg, 1875), public domain.
Written out here from the tune itself; accompaniment, form and chart are this project's.

B minor, 4/4. The tempo climbs in ten steps from 100 to 168 BPM, as the piece does: the road has
the same length per beat throughout, so the head speeds up with the music.
Plucked strings over a pizzicato bass and a harp on the off-beats. A light score only.
Form: Intro 2 · A 8 (100) · B 8 (110) · A an octave up 8 (124) · B an octave up 8 (140) · A 8 (160) · Coda 2.

This is the first of the "deceptive" levels: the chart's cue track also carries scenery that
misleads the eye (decoy roads, a dark stretch, roofs over the road). None of it changes the
corridor or the judging; the tune is the only thing to trust.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from score import Song, parse, render, write_chart, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'mountain')
BUILD = os.path.join(ROOT, 'build', 'audio')
HAS_MIX = False

TEMPO = [(24, 104), (40, 110), (56, 116), (72, 124), (88, 132), (104, 140), (120, 150), (136, 160), (152, 168)]

# the theme, bar by bar: (pitch, beats)
A1 = [('B3', .5), ('C#4', .5), ('D4', .5), ('E4', .5), ('F#4', .5), ('D4', .5), ('F#4', 1)]
A2 = [('F4', .5), ('C#4', .5), ('F4', 1), ('E4', .5), ('C4', .5), ('E4', 1)]
A3 = [('B3', .5), ('C#4', .5), ('D4', .5), ('E4', .5), ('F#4', .5), ('D4', .5), ('F#4', .5), ('B4', .5)]
A4 = [('A4', .5), ('F#4', .5), ('D4', .5), ('F#4', .5), ('A4', 2)]
A4_END = [('A4', .5), ('F#4', .5), ('D4', .5), ('F#4', .5), ('B4', 2)]
B1 = [('F#4', .5), ('G#4', .5), ('A#4', .5), ('B4', .5), ('C#5', .5), ('A#4', .5), ('C#5', 1)]
B2 = [('D5', .5), ('A#4', .5), ('D5', 1), ('C#5', .5), ('A#4', .5), ('C#5', 1)]
B4 = [('D5', .5), ('A#4', .5), ('D5', 1), ('C#5', 2)]
THEME_A = [A1, A2, A3, A4, A1, A2, A3, A4_END]
THEME_B = [B1, B2, B1, B4, B1, B2, B1, B4]

# where the road turns in each bar (beats from the bar line), section by section
TURNS = {
    # slow: the downbeat and the two long notes
    'S1': [(0, 2, 3), (0, 1, 2, 3), (0, 2, 3.5), (0, 2)] * 2,
    # every beat
    'S2': [(0, 1, 2, 3), (0, 1, 2, 3), (0, 1, 2, 3), (0, 1, 2)] * 2,
    # every beat, with one quick pair at the top of the run
    'S3': [(0, 1, 2, 3), (0, 1, 2, 3), (0, 1, 2, 3, 3.5), (0, 2)] * 2,
    # fast: the half bar, then the two long notes of the answer (off the half bar)
    'S4': [(0, 2), (1, 3), (0, 2), (0, 1, 2)] * 2,
    # fastest: halves and single beats mixed
    'S5': [(0, 2, 3), (1, 3), (0, 2, 3), (0, 2)] * 2,
}


def bars(theme, turns, accent=False):
    out = []
    for notes, tn in zip(theme, turns):
        beat = 0.0
        for p, d in notes:
            flag = '!' if any(abs(beat - x) < 1e-9 for x in tn) else ''
            if flag and accent:
                flag += '>'
            out.append(f'{p}:{d}{flag}')
            beat += d
        out.append('|')
    return ' '.join(out)


def pedal(root, fifth, start, n_bars, vel, every_beat=False):
    one = f'{root}:1 {fifth}:1 {root}:1 {fifth}:1 |' if every_beat else f'{root}:1 r:1 {fifth}:1 r:1 |'
    return parse(' '.join([one] * n_bars), start, vel=vel)


def offbeats(dyad, start, n_bars, vel):
    # the second bar of every four is left bare: the tune leans on the pedal there
    text = ' '.join(('r:4 |' if i % 4 == 1 else f'r:1 {dyad}:1 r:1 {dyad}:1 |') for i in range(n_bars))
    return parse(text, start, vel=vel)


def build():
    song = Song('mountain', bpm=100, total_beats=180, tail_sec=4.0, tempo=TEMPO)
    song.play('lead', None, parse("r:4 | B3:1! r:1 F#3:1! r:1 |", 0, vel=0.6))
    song.play('lead', None, parse(bars(THEME_A, TURNS['S1']), 8, vel=0.6))
    song.play('lead', None, parse(bars(THEME_B, TURNS['S2']), 40, vel=0.66))
    song.play('lead', None, parse(bars(THEME_A, TURNS['S3']), 72, vel=0.72), transpose=12)
    song.play('lead', None, parse(bars(THEME_B, TURNS['S4']), 104, vel=0.78), transpose=12)
    song.play('lead', None, parse(bars(THEME_A, TURNS['S5'], accent=True), 136, vel=0.8), transpose=12)
    song.play('lead', None, parse("B4:1! F#4:1 B4:1! F#4:1 | B3+F#4+B4:4! |", 168, vel=0.85))

    song.play('bass', None, pedal('B2', 'F#2', 0, 10, 0.55))
    song.play('bass', None, pedal('F#2', 'C#3', 40, 8, 0.58))
    song.play('bass', None, pedal('B2', 'F#2', 72, 8, 0.62))
    song.play('bass', None, pedal('F#2', 'C#3', 104, 8, 0.66))
    song.play('bass', None, pedal('B2', 'F#3', 136, 8, 0.7, every_beat=True))
    song.play('bass', None, parse("B2:1 F#2:1 B2:1 F#2:1 | B1+B2:4 |", 168, vel=0.72))

    song.play('harp', None, offbeats('F#3+C#4', 40, 8, 0.42))
    song.play('harp', None, offbeats('B3+F#4', 72, 8, 0.48))
    song.play('harp', None, offbeats('F#3+C#4', 104, 8, 0.52))
    song.play('harp', None, offbeats('B3+F#4', 136, 8, 0.56))
    song.play('harp', None, parse("r:4 | B3+D4+F#4:4 |", 168, vel=0.6))
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '洞口', 'en': 'The mouth of the mine'}, 'checkpoint': True},
    {'beat': 8, 'id': 'A1', 'name': {'zh': '蹑手蹑脚', 'en': 'On tiptoe'}, 'checkpoint': True},
    {'beat': 24, 'id': 'A2', 'name': {'zh': '再走一遍', 'en': 'Once more'}, 'checkpoint': True},
    {'beat': 40, 'id': 'B1', 'name': {'zh': '岔路口', 'en': 'Forks in the road'}, 'checkpoint': True},
    {'beat': 56, 'id': 'B2', 'name': {'zh': '哪条是真的', 'en': 'Which one is real'}, 'checkpoint': True},
    {'beat': 72, 'id': 'A3', 'name': {'zh': '灯灭了', 'en': 'Lights out'}, 'checkpoint': True},
    {'beat': 88, 'id': 'A4', 'name': {'zh': '跟着耳朵走', 'en': 'Follow your ears'}, 'checkpoint': True},
    {'beat': 104, 'id': 'B3', 'name': {'zh': '钻进岩缝', 'en': 'Under the rock'}, 'checkpoint': True},
    {'beat': 120, 'id': 'B4', 'name': {'zh': '越来越快', 'en': 'Faster'}, 'checkpoint': True},
    {'beat': 136, 'id': 'A5', 'name': {'zh': '山王追来了', 'en': 'The chase'}, 'checkpoint': True},
    {'beat': 152, 'id': 'A6', 'name': {'zh': '冲出去', 'en': 'Break out'}, 'checkpoint': True},
    {'beat': 168, 'id': 'CODA', 'name': {'zh': '水晶厅', 'en': 'The crystal hall'}, 'checkpoint': False},
]

FINISH = 176


def deceptions(song):
    """Scenery that misleads: all of it is visual, none of it is in the corridor."""
    turns = [t['beat'] for t in song.turn_list()]
    cues = []

    def corners(a, b, every, offset, length):
        for i, t in enumerate([x for x in turns if a <= x < b]):
            if i % every == offset:
                cues.append({'beat': t, 'type': 'decoy', 'value': length})

    def branches(a, b, every, offset, length, at=0.5):
        # false turnings: a side road half way along a straight of two beats or more
        straights = [(x, y) for x, y in zip(turns, turns[1:]) if a <= x < b and y - x >= 2 - 1e-9]
        for i, (x, y) in enumerate(straights):
            if i % every == offset:
                cues.append({'beat': round(x + (y - x) * at, 4), 'type': 'decoy', 'value': length})

    corners(24, 40, 4, 3, 7)        # two forks to meet the idea while it is still slow
    corners(40, 72, 3, 1, 9)        # the section of forks
    corners(104, 136, 2, 1, 8)
    branches(104, 136, 2, 0, 7)
    corners(136, 168, 3, 0, 10)
    branches(136, 168, 3, 1, 8)
    # roofs: the road and the head go out of sight for a few beats
    for beat, span in ((109, 3), (117, 3), (125, 4), (145, 3), (158, 3)):
        cues.append({'beat': beat, 'type': 'cover', 'value': span})
    # the dark stretch: only what is close to the head can be seen
    cues += [
        {'beat': -4, 'type': 'dark', 'value': 0},
        {'beat': 70, 'type': 'dark', 'value': 0},
        {'beat': 74, 'type': 'dark', 'value': 1},
        {'beat': 100, 'type': 'dark', 'value': 1},
        {'beat': 104, 'type': 'dark', 'value': 0},
        {'beat': 150, 'type': 'dark', 'value': 0},
        {'beat': 152, 'type': 'dark', 'value': 0.8},
        {'beat': 158, 'type': 'dark', 'value': 0.8},
        {'beat': 160, 'type': 'dark', 'value': 0},
    ]
    return cues


CUES = [
    {'beat': -4, 'type': 'light', 'value': 0.2},
    {'beat': 0, 'type': 'lamps', 'zone': 0},
    {'beat': 40, 'type': 'lamps', 'zone': 1},
    {'beat': 40, 'type': 'light', 'value': 0.5},
    {'beat': 72, 'type': 'lamps', 'zone': 2},
    {'beat': 72, 'type': 'light', 'value': 0.3},
    {'beat': 104, 'type': 'lamps', 'zone': 3},
    {'beat': 104, 'type': 'light', 'value': 0.6},
    {'beat': 136, 'type': 'light', 'value': 0.8},
    {'beat': 168, 'type': 'light', 'value': 1.0},
    {'beat': 168, 'type': 'finale', 'value': 1},
]

LIGHT = {
    'lead': {'timbre': 'guitar', 'gain': 1.0, 'pan': 0.0, 'send': 0.26, 'range': (54, 86)},
    'shift': {'lead': 0},
    'keep': {
        'bass': {'timbre': 'pizz', 'gain': 0.5, 'send': 0.12},
        'harp': {'timbre': 'harp', 'gain': 0.3, 'pan': 0.2, 'send': 0.25},
    },
    'backing': 1.15,
    'reverb': {'wet': 0.26, 'room': 0.88, 'damp': 0.3},
    'countin': ['B5', 'B5', 'B5', 'F#6'],
    'chord': ['B4', 'D5', 'F#5', 'B5'],
}


def main():
    song = build()
    files, stats = render(song, None, OUT, BUILD)
    avoid = [c['beat'] for c in deceptions(song) if c['type'] == 'decoy']
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.1,
        # a half-beat step needs a window under 15/bpm seconds, or its two corner pads would not fit on it
        tolerance=[(0, 140), (40, 134), (72, 118), (88, 110), (104, 108), (136, 102), (168, 130)],
        phrases=PHRASES, pickups=auto_pickups(song, FINISH, 30, avoid=avoid), cues=CUES + deceptions(song),
        finish_beat=FINISH,
        names={'zh': '幽光矿洞', 'en': 'Glowcap Deep'},
        meta={'key': 'B minor', 'melody': 'In the Hall of the Mountain King, from Peer Gynt (Edvard Grieg, 1875), public domain',
              'composer': 'E. Grieg (melody); arranged by the Resonant Atlas project',
              'difficulty': 3, 'headRadius': 0.2, 'finishPadBeats': 3, 'noPreview': True},
    )
    print(song.id, 'turns', len(song.turns), stats)
    return stats


if __name__ == '__main__':
    main()
