"""World 8 — Pavilion at Dusk / 长亭晚照.

Melody: "Dreaming of Home and Mother" by John P. Ordway (1851), known in China as 送别 with words by
Li Shutong (1915). The melody is in the public domain; the words are not used. Written out here
from the tune itself; harmony, accompaniment and chart are this project's.

C major, 84 BPM, 4/4. Kalimba over a rising harp figure and a soft bass. A light score only.
Form: Intro 2 · Verse 8 · Bridge 4 · Verse 4 · Bridge 4 (busier turns) · Verse 4 · Coda 2.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from score import Song, parse, render, write_chart, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'farewell')
BUILD = os.path.join(ROOT, 'build', 'audio')
HAS_MIX = False

CH = {
    'C': ('C3', ['G3', 'C4', 'E4', 'G4']),
    'F': ('F3', ['A3', 'C4', 'F4', 'A4']),
    'G': ('G2', ['G3', 'B3', 'D4', 'G4']),
    'Am': ('A2', ['A3', 'C4', 'E4', 'A4']),
}
# half bars
LINE1 = 'C C F C C C G G'.split()
LINE2 = 'C C F C G G C C'.split()
BRIDGE = 'F F G C F C G G'.split()


def harp(prog, start, vel, order=(0, 1, 2, 3)):
    return parse(' '.join(f'{CH[c][1][i]}:.5' for c in prog for i in order), start, vel=vel, check_bars=False)


def roots(prog, start, vel):
    return parse(' '.join(f'{CH[c][0]}:2' for c in prog), start, vel=vel, check_bars=False)


def build():
    song = Song('farewell', bpm=84, total_beats=124, tail_sec=5.0)
    intro = parse("r:2 G5:2 | E5:2! G5:2! |", 0, vel=0.5)
    line1 = "G5:1! E5:.5! G5:.5 C6:2! | A5:1! C6:1! G5:2! | G5:1! C5:.5! D5:.5 E5:1! D5:.5! C5:.5 | D5:4! |"
    line2 = "G5:1! E5:.5! G5:.5 C6:1.5! B5:.5 | A5:1! C6:1! G5:2! | G5:1! D5:.5! E5:.5 F5:1.5! B4:.5 | C5:4! |"
    bridge = "A5:1! C6:1! C6:2! | B5:1! A5:.5! B5:.5 C6:2! | A5:.5! B5:.5 C6:.5! A5:.5 A5:.5! G5:.5 E5:.5! C5:.5 | D5:4! |"
    # the second bridge asks for a turn on more of the short notes
    bridge2 = "A5:1! C6:1! C6:2! | B5:1! A5:.5! B5:.5! C6:2! | A5:.5! B5:.5! C6:.5! A5:.5 A5:.5! G5:.5! E5:.5! C5:.5 | D5:4! |"
    last = "G5:1! E5:.5! G5:.5! C6:1.5! B5:.5 | A5:1! C6:1! G5:2! | G5:1! D5:.5! E5:.5! F5:1.5! B4:.5! | C5:4! |"
    song.play('lead', None, intro)
    song.play('lead', None, parse(line1 + ' ' + line2, 8, vel=0.66))
    song.play('lead', None, parse(bridge + ' ' + line2, 40, vel=0.7))
    song.play('lead', None, parse(bridge2 + ' ' + last, 72, vel=0.76))
    song.play('lead', None, parse("E5:2! G5:2! | E5+G5+C6:4 |", 104, vel=0.58))
    song.play('harp', None, harp(['C', 'C', 'C', 'C'], 0, 0.42))
    song.play('harp', None, harp(LINE1 + LINE2, 8, 0.46))
    song.play('harp', None, harp(BRIDGE + LINE2, 40, 0.5))
    song.play('harp', None, harp(BRIDGE + LINE2, 72, 0.55))
    song.play('harp', None, parse("G3+C4+E4:2 G3+B3+D4:2 | G3+C4+E4:4 |", 104, vel=0.46))
    song.play('bass', None, roots(LINE2, 24, 0.5))
    song.play('bass', None, roots(BRIDGE + LINE2, 40, 0.55))
    song.play('bass', None, roots(BRIDGE + LINE2, 72, 0.6))
    song.play('bass', None, parse("C3:2 G2:2 | C3:4 |", 104, vel=0.5))
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '日头偏西', 'en': 'Late afternoon'}, 'checkpoint': True},
    {'beat': 8, 'id': 'A1', 'name': {'zh': '长亭外', 'en': 'Beyond the pavilion'}, 'checkpoint': True},
    {'beat': 24, 'id': 'A2', 'name': {'zh': '晚风拂柳', 'en': 'Evening wind'}, 'checkpoint': True},
    {'beat': 40, 'id': 'B1', 'name': {'zh': '天之涯', 'en': 'The far horizon'}, 'checkpoint': True},
    {'beat': 56, 'id': 'A3', 'name': {'zh': '一壶浊酒', 'en': 'One last cup'}, 'checkpoint': True},
    {'beat': 72, 'id': 'B2', 'name': {'zh': '地之角', 'en': 'The far shore'}, 'checkpoint': True},
    {'beat': 88, 'id': 'A4', 'name': {'zh': '今宵别梦', 'en': 'Tonight'}, 'checkpoint': True},
    {'beat': 104, 'id': 'CODA', 'name': {'zh': '夕阳山外山', 'en': 'Hills beyond hills'}, 'checkpoint': False},
]

CUES = [
    {'beat': -4, 'type': 'light', 'value': 1.0},
    {'beat': 0, 'type': 'lamps', 'zone': 0},
    {'beat': 24, 'type': 'light', 'value': 0.8},
    {'beat': 40, 'type': 'lamps', 'zone': 1},
    {'beat': 40, 'type': 'light', 'value': 0.55},
    {'beat': 72, 'type': 'lamps', 'zone': 2},
    {'beat': 72, 'type': 'light', 'value': 0.3},
    {'beat': 88, 'type': 'lamps', 'zone': 3},
    {'beat': 100, 'type': 'light', 'value': 0.0},
    {'beat': 104, 'type': 'finale', 'value': 1},
]

LIGHT = {
    'lead': {'timbre': 'kalimba', 'gain': 1.0, 'pan': 0.0, 'send': 0.32, 'range': (69, 88)},
    'shift': {'lead': 0},
    'keep': {
        'harp': {'timbre': 'harp', 'gain': 0.3, 'pan': -0.18, 'send': 0.28},
        'bass': {'timbre': 'bass', 'gain': 0.3, 'send': 0.1},
    },
    'backing': 1.0,
    'reverb': {'wet': 0.26, 'room': 0.86, 'damp': 0.4},
    'countin': ['C6', 'C6', 'C6', 'G6'],
    'chord': ['C5', 'E5', 'G5', 'C6'],
}


def main():
    song = build()
    files, stats = render(song, None, OUT, BUILD)
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.9,
        tolerance=[(0, 150), (40, 145), (72, 135), (104, 150)],
        phrases=PHRASES, pickups=auto_pickups(song, 108, 22), cues=CUES, finish_beat=108,
        names={'zh': '长亭晚照', 'en': 'Pavilion at Dusk'},
        meta={'key': 'C major', 'melody': 'Dreaming of Home and Mother (John P. Ordway, 1851), public domain; known as 送别',
              'composer': 'J. P. Ordway (melody); arranged by the Resonant Atlas project',
              'difficulty': 2, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    print(song.id, 'turns', len(song.turns), stats)
    return stats


if __name__ == '__main__':
    main()
