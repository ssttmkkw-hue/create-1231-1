"""World 9 — Gallery of Keys / 琴键回廊.

Melody: "Für Elise", Bagatelle No. 25 in A minor (Ludwig van Beethoven, about 1810), public domain.
The first section (theme, middle part, theme) written out from the piece itself for one music box
and one harp: the right hand is the tune, the left-hand arpeggios are the accompaniment. The chart
is this project's.

A minor, 3/8 at 120 eighth notes per minute (one "beat" below is an eighth note). A light score only.
Form: Intro 2 · A 8 · A 8 · B 6 · A 8 · B 6 · A 8 · Coda 2.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from score import Song, parse, render, write_chart, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'elise')
BUILD = os.path.join(ROOT, 'build', 'audio')
HAS_MIX = False

# Right hand. The trill figure takes three quick turns; the arpeggio bars are long glides.
TRILL = "E5:.5! D#5:.5 E5:.5! B4:.5 D5:.5! C5:.5 |"
A_BODY = """
    A4:1! r:.5 C4:.5 E4:.5 A4:.5 | B4:1! r:.5 E4:.5 G#4:.5 B4:.5 | C5:1! r:.5 E4:.5 E5:.5! D#5:.5 |
    E5:.5! D#5:.5 E5:.5! B4:.5 D5:.5! C5:.5 | A4:1! r:.5 C4:.5 E4:.5 A4:.5 | B4:1! r:.5 E4:.5 C5:.5! B4:.5 |
"""
# busier version for the later repeats: the arpeggios get a turn of their own
A_BODY2 = """
    A4:1! r:.5 C4:.5! E4:.5 A4:.5 | B4:1! r:.5 E4:.5! G#4:.5 B4:.5 | C5:1! r:.5 E4:.5 E5:.5! D#5:.5 |
    E5:.5! D#5:.5 E5:.5! B4:.5 D5:.5! C5:.5 | A4:1! r:.5 C4:.5! E4:.5 A4:.5 | B4:1! r:.5 E4:.5 C5:.5! B4:.5 |
"""
END_REPEAT = "A4:1! r:1 E5:.5 D#5:.5 |"          # leads back into the theme
END_ON = "A4:1! r:.5 B4:.5 C5:.5! D5:.5 |"       # leads on into the middle part
B_PART = """
    E5:1.5! G4:.5 F5:.5! E5:.5 | D5:1.5! F4:.5 E5:.5! D5:.5 | C5:1.5! E4:.5 D5:.5! C5:.5 |
    B4:1! r:.5 E4:.5 E5:.5! r:.5 | r:.5 E5:.5 E6:.5! r:.5 r:.5 D#5:.5 | E5:.5! r:.5 r:.5 D#5:.5 E5:.5! D#5:.5 |
"""

# Left hand: one rising arpeggio per bar, exactly where the piece has it.
LH = {
    'Am': 'A2:.5 E3:.5 A3:.5 r:1.5',
    'E': 'E2:.5 E3:.5 G#3:.5 r:1.5',
    'C': 'C3:.5 G3:.5 C4:.5 r:1.5',
    'G': 'G2:.5 G3:.5 B3:.5 r:1.5',
    'E8': 'E2:.5 E3:.5 E4:.5 r:1.5',
    '-': 'r:3',
}
A_LH = '- Am E Am - Am E Am'.split()
B_LH = 'C G Am E8 - -'.split()


def left(prog, start, vel):
    return parse(' '.join(LH[c] for c in prog), start, vel=vel, check_bars=False)


def build():
    song = Song('elise', bpm=120, beats_per_bar=3, countin_beats=6, total_beats=150, tail_sec=5.0)
    P = lambda text, start, vel: parse(text, start, beats_per_bar=3, vel=vel)
    lead = lambda part: song.play('lead', None, part)
    # intro: two bars of A minor rising out of the bass, then the upbeat
    lead(parse("r:5 E5:.5 D#5:.5", 0, vel=0.6, check_bars=False))
    lead(P(TRILL + A_BODY + END_REPEAT, 6, 0.64))
    lead(P(TRILL + A_BODY + END_ON, 30, 0.68))
    lead(P(B_PART, 54, 0.72))
    lead(P(TRILL + A_BODY2 + END_ON, 72, 0.7))
    lead(P(B_PART, 96, 0.76))
    lead(P(TRILL + A_BODY2 + "A4:1! r:2 |", 114, 0.72))
    lead(P("r:1 E5:1! C5:1 | A4+C5+E5:3 |", 138, 0.58))
    harp = lambda prog, start, vel: song.play('harp', None, left(prog, start, vel))
    song.play('harp', None, parse("A2:.5 E3:.5 A3:.5 C4:.5 E4:.5 A4:.5 A2:.5 E3:.5 A3:.5 r:1.5", 0, vel=0.5, check_bars=False))
    harp(A_LH, 6, 0.5)
    harp(A_LH, 30, 0.52)
    harp(B_LH, 54, 0.56)
    harp(A_LH, 72, 0.54)
    harp(B_LH, 96, 0.6)
    harp(A_LH, 114, 0.56)
    song.play('harp', None, parse("A2:.5 E3:.5 A3:.5 r:1.5 A2+E3+A3:3", 138, vel=0.5, check_bars=False))
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '掀开琴盖', 'en': 'Lifting the lid'}, 'checkpoint': True},
    {'beat': 6, 'id': 'A1', 'name': {'zh': '致爱丽丝', 'en': 'For Elise'}, 'checkpoint': True},
    {'beat': 30, 'id': 'A2', 'name': {'zh': '再弹一遍', 'en': 'Once more'}, 'checkpoint': True},
    {'beat': 54, 'id': 'B1', 'name': {'zh': '明亮的中段', 'en': 'The bright middle'}, 'checkpoint': True},
    {'beat': 72, 'id': 'A3', 'name': {'zh': '烛光里', 'en': 'By candlelight'}, 'checkpoint': True},
    {'beat': 96, 'id': 'B2', 'name': {'zh': '转个圈', 'en': 'A turn about the room'}, 'checkpoint': True},
    {'beat': 114, 'id': 'A4', 'name': {'zh': '最后一遍', 'en': 'One last time'}, 'checkpoint': True},
    {'beat': 138, 'id': 'CODA', 'name': {'zh': '合上琴盖', 'en': 'Closing the lid'}, 'checkpoint': False},
]

CUES = [
    {'beat': -6, 'type': 'light', 'value': 0.0},
    {'beat': 0, 'type': 'lamps', 'zone': 0},
    {'beat': 30, 'type': 'light', 'value': 0.3},
    {'beat': 54, 'type': 'lamps', 'zone': 1},
    {'beat': 54, 'type': 'light', 'value': 0.8},
    {'beat': 72, 'type': 'light', 'value': 0.4},
    {'beat': 96, 'type': 'lamps', 'zone': 2},
    {'beat': 96, 'type': 'light', 'value': 0.9},
    {'beat': 114, 'type': 'lamps', 'zone': 3},
    {'beat': 114, 'type': 'light', 'value': 0.6},
    {'beat': 138, 'type': 'finale', 'value': 1},
]

LIGHT = {
    'lead': {'timbre': 'musicbox', 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (60, 88)},
    'shift': {'lead': 12},
    'keep': {
        'harp': {'timbre': 'harp', 'gain': 0.42, 'pan': -0.15, 'send': 0.28, 'transpose': 12},
    },
    'backing': 1.5,
    'reverb': {'wet': 0.24, 'room': 0.84, 'damp': 0.35},
    'countin': ['A5', 'E5', 'E5', 'A5', 'E5', 'E5'],
    'chord': ['A4', 'C5', 'E5', 'A5'],
}


def main():
    song = build()
    files, stats = render(song, None, OUT, BUILD)
    write_chart(
        song, files, stats, OUT, light=LIGHT, beat_unit=8,
        units_per_beat=2.9,
        tolerance=[(0, 140), (54, 132), (72, 136), (96, 126), (114, 130), (138, 145)],
        phrases=PHRASES, pickups=auto_pickups(song, 141, 26), cues=CUES, finish_beat=141,
        names={'zh': '琴键回廊', 'en': 'Gallery of Keys'},
        meta={'key': 'A minor', 'melody': 'Für Elise, Bagatelle No. 25 (Ludwig van Beethoven, c. 1810), public domain',
              'composer': 'L. van Beethoven; set for music box and harp by the Resonant Atlas project',
              'difficulty': 3, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    print(song.id, 'turns', len(song.turns), stats)
    return stats


if __name__ == '__main__':
    main()
