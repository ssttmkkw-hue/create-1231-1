"""World 7 — Morning Fields / 晨歌原野.

Melody: the "Ode to Joy" theme from Beethoven's Ninth Symphony (1824), public domain. Written out
here from the tune itself; harmony, accompaniment and chart are this project's.

D major, 112 BPM, 4/4. Celesta over a harp figure and a soft bass. A light score only: there is no
studio mix of this level.
Form: Intro 2 · Theme 16 (turns on the half bar) · Theme an octave up 16 (turns on the beat) · Coda 2.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from score import Song, parse, render, write_chart, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'ode')
BUILD = os.path.join(ROOT, 'build', 'audio')
HAS_MIX = False

# chord: (bass note, harp notes low to high)
CH = {
    'D': ('D3', ['A3', 'D4', 'F#4', 'A4']),
    'A': ('A2', ['A3', 'C#4', 'E4', 'A4']),
    'Bm': ('B2', ['B3', 'D4', 'F#4', 'B4']),
    'E': ('E3', ['B3', 'E4', 'G#4', 'B4']),
    'G': ('G2', ['B3', 'D4', 'G4', 'B4']),
}
# half bars
LINE_A1 = 'D D A A D D A A'.split()
LINE_A2 = 'D D A A D Bm A D'.split()
LINE_B = 'A D A D A Bm E A'.split()
VERSE = LINE_A1 + LINE_A2 + LINE_B + LINE_A2


def harp(prog, start, vel, order=(0, 2, 1, 2)):
    return parse(' '.join(f'{CH[c][1][i]}:.5' for c in prog for i in order), start, vel=vel, check_bars=False)


def roots(prog, start, vel):
    return parse(' '.join(f'{CH[c][0]}:2' for c in prog), start, vel=vel, check_bars=False)


def build():
    song = Song('ode', bpm=112, total_beats=148, tail_sec=4.5)
    intro = parse("D5:1 F#5:1 A5:1 F#5:1 | A5:2! D6:2! |", 0, vel=0.55)
    # first time: one turn on every half bar, and the dotted figure at the end of a line
    theme = parse("""
        F#5:1! F#5:1 G5:1! A5:1 | A5:1! G5:1 F#5:1! E5:1 | D5:1! D5:1 E5:1! F#5:1 | F#5:1.5! E5:.5 E5:2! |
        F#5:1! F#5:1 G5:1! A5:1 | A5:1! G5:1 F#5:1! E5:1 | D5:1! D5:1 E5:1! F#5:1 | E5:1.5! D5:.5 D5:2! |
        E5:1! E5:1 F#5:1! D5:1 | E5:1! F#5:.5 G5:.5 F#5:1! D5:1 | E5:1! F#5:.5 G5:.5 F#5:1! E5:1 | D5:1! E5:1 A4:2! |
        F#5:1! F#5:1 G5:1! A5:1 | A5:1! G5:1 F#5:1! E5:1 | D5:1! D5:1 E5:1! F#5:1 | E5:1.5! D5:.5 D5:2! |
    """, 8, vel=0.68)
    # second time, an octave up: a turn on nearly every beat
    high = parse("""
        F#6:1! F#6:1! G6:1! A6:1! | A6:1! G6:1! F#6:1! E6:1! | D6:1! D6:1 E6:1! F#6:1 | F#6:1.5! E6:.5 E6:2! |
        F#6:1! F#6:1! G6:1! A6:1! | A6:1! G6:1! F#6:1! E6:1! | D6:1! D6:1 E6:1! F#6:1 | E6:1.5! D6:.5 D6:2! |
        E6:1! E6:1! F#6:1! D6:1! | E6:1! F#6:.5 G6:.5 F#6:1! D6:1! | E6:1! F#6:.5 G6:.5 F#6:1! E6:1! | D6:1! E6:1! A5:2! |
        F#6:1! F#6:1! G6:1! A6:1! | A6:1! G6:1! F#6:1! E6:1! | D6:1! D6:1! E6:1! F#6:1! | E6:1.5!> D6:.5 D6:2! |
    """, 72, vel=0.78)
    coda = parse("A5:2! F#5:2! | D5+F#5+A5+D6:4 |", 136, vel=0.6)
    for part in (intro, theme, high, coda):
        song.play('lead', None, part)
    song.play('harp', None, harp(['D', 'D', 'A', 'A'], 0, 0.45))
    song.play('harp', None, harp(VERSE, 8, 0.5))
    song.play('harp', None, harp(VERSE, 72, 0.58, (0, 1, 2, 3)))
    song.play('harp', None, parse("A3+D4+F#4:2 A3+C#4+E4:2 | A3+D4+F#4:4 |", 136, vel=0.5))
    song.play('bass', None, roots(VERSE[8:], 24, 0.55))
    song.play('bass', None, roots(VERSE, 72, 0.62))
    song.play('bass', None, parse("D3:2 A2:2 | D3:4 |", 136, vel=0.55))
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '天亮了', 'en': 'First light'}, 'checkpoint': True},
    {'beat': 8, 'id': 'A1', 'name': {'zh': '欢乐女神', 'en': 'The theme'}, 'checkpoint': True},
    {'beat': 24, 'id': 'A2', 'name': {'zh': '再唱一遍', 'en': 'Once more'}, 'checkpoint': True},
    {'beat': 40, 'id': 'B1', 'name': {'zh': '田埂上', 'en': 'Across the fields'}, 'checkpoint': True},
    {'beat': 56, 'id': 'A3', 'name': {'zh': '回到主题', 'en': 'Home again'}, 'checkpoint': True},
    {'beat': 72, 'id': 'A4', 'name': {'zh': '高八度', 'en': 'An octave up'}, 'checkpoint': True},
    {'beat': 88, 'id': 'A5', 'name': {'zh': '步步踩点', 'en': 'Every beat'}, 'checkpoint': True},
    {'beat': 104, 'id': 'B2', 'name': {'zh': '麦浪', 'en': 'Waves of wheat'}, 'checkpoint': True},
    {'beat': 120, 'id': 'A6', 'name': {'zh': '太阳升起', 'en': 'Sunrise'}, 'checkpoint': True},
    {'beat': 136, 'id': 'CODA', 'name': {'zh': '早安', 'en': 'Good morning'}, 'checkpoint': False},
]

CUES = [
    {'beat': -4, 'type': 'light', 'value': 0.0},
    {'beat': 0, 'type': 'lamps', 'zone': 0},
    {'beat': 24, 'type': 'light', 'value': 0.25},
    {'beat': 40, 'type': 'lamps', 'zone': 1},
    {'beat': 56, 'type': 'light', 'value': 0.45},
    {'beat': 72, 'type': 'lamps', 'zone': 2},
    {'beat': 72, 'type': 'light', 'value': 0.7},
    {'beat': 104, 'type': 'lamps', 'zone': 3},
    {'beat': 120, 'type': 'light', 'value': 1.0},
    {'beat': 136, 'type': 'finale', 'value': 1},
]

LIGHT = {
    'lead': {'timbre': 'celesta', 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (69, 93)},
    'shift': {'lead': 0},
    'keep': {
        'harp': {'timbre': 'harp', 'gain': 0.3, 'pan': -0.18, 'send': 0.25},
        'bass': {'timbre': 'bass', 'gain': 0.3, 'send': 0.1},
    },
    'backing': 1.15,
    'reverb': {'wet': 0.22, 'room': 0.82, 'damp': 0.35},
    'countin': ['D6', 'D6', 'D6', 'A6'],
    'chord': ['D5', 'F#5', 'A5', 'D6'],
}


def main():
    song = build()
    files, stats = render(song, None, OUT, BUILD)
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.5,
        tolerance=[(0, 165), (72, 150), (136, 165)],
        phrases=PHRASES, pickups=auto_pickups(song, 140, 26), cues=CUES, finish_beat=140,
        names={'zh': '晨歌原野', 'en': 'Morning Fields'},
        meta={'key': 'D major', 'melody': 'Ode to Joy, from Symphony No. 9 (Ludwig van Beethoven, 1824), public domain',
              'composer': 'L. van Beethoven (melody); arranged by the Resonant Atlas project',
              'difficulty': 1, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    print(song.id, 'turns', len(song.turns), stats)
    return stats


if __name__ == '__main__':
    main()
