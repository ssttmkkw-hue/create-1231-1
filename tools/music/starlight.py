"""World 4 — Paper Moon Sky / 纸月星河.

Melody: "Ah! vous dirai-je, maman" (French, printed 1761; known as 小星星 / Twinkle, Twinkle, Little
Star) — public domain. The arrangement, harmony, inner parts, interlude and chart are written for
this project; no recording, edition or other arrangement was used.

C major, 104 BPM, 4/4. Music box over felt piano, soft strings and pizzicato bass.
Form: Intro 2 · Theme 12 · Dream 4 (minor, half speed) · Theme an octave up 12 · Coda 2.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import synth as S
from score import Song, parse, render, write_chart, write_score, balance_report, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'starlight')
BUILD = os.path.join(ROOT, 'build', 'audio')

CH = {
    'C': ('C2', ['C3', 'E3', 'G3', 'C4'], 'E4+G4+C5'),
    'F': ('F2', ['C3', 'F3', 'A3', 'C4'], 'F4+A4+C5'),
    'G': ('G1', ['B2', 'D3', 'G3', 'B3'], 'D4+G4+B4'),
    'Am': ('A1', ['C3', 'E3', 'A3', 'C4'], 'E4+A4+C5'),
    'Dm': ('D2', ['D3', 'F3', 'A3', 'D4'], 'D4+F4+A4'),
    'E': ('E2', ['B2', 'E3', 'G#3', 'B3'], 'E4+G#4+B4'),
}
VERSE = 'C C F C F C G C'.split()          # half bars
MIDDLE = 'C F C G C F C G'.split()


def lh(prog, start, vel, order=(0, 1, 2, 1)):
    txt = [f'{CH[c][1][i]}:.5' for c in prog for i in order]
    return parse(' '.join(txt), start, vel=vel, check_bars=False)


def held(prog, start, vel, beats=2):
    return parse(' '.join(f'{CH[c][2]}:{beats}' for c in prog), start, vel=vel, check_bars=False)


def roots(prog, start, vel, beats=2):
    return parse(' '.join(f'{CH[c][0]}:{beats}' for c in prog), start, vel=vel, check_bars=False)


def build():
    song = Song('starlight', bpm=104, total_beats=128, tail_sec=5.0)
    intro = parse("C5:1 E5:1 G5:1 E5:1 | G5:2! C6:2! |", 0, vel=0.5)
    theme = parse("""
        C5:1! C5:1 G5:1! G5:1 | A5:1! A5:1! G5:2! | F5:1! F5:1 E5:1! E5:1 | D5:1! D5:1! C5:2! |
        G5:1! G5:1 F5:1! F5:1 | E5:1! E5:1! D5:2! | G5:1! G5:1 F5:1! F5:1 | E5:1! E5:1! D5:2! |
        C5:1! C5:1! G5:1! G5:1! | A5:1! A5:1! G5:2! | F5:1! F5:1! E5:1! E5:1! | D5:1! D5:1! C5:2! |
    """, 8, vel=0.66)
    dream = parse("A4:2! E5:2! | F5:2! E5:2! | D5:2! C5:2! | B4:2! G5:2! |", 56, vel=0.52)
    high = parse("""
        C6:1! C6:.5 D6:.5 G6:1! G6:1! | A6:1! A6:1! G6:2! | F6:1! F6:.5 G6:.5 E6:1! E6:1! | D6:1! D6:1! C6:2! |
        G6:1! G6:1! F6:1! F6:1! | E6:1! E6:.5 F6:.5 D6:2! | G6:1! G6:1! F6:1! F6:1! | E6:1! E6:1! D6:2! |
        C6:1!> C6:1! G6:1! G6:1! | A6:1! A6:1! G6:2!> | F6:1! F6:1! E6:1! E6:1! | D6:1! D6:1! C6:2!> |
    """, 72, vel=0.8)
    coda = parse("G5:2! E5:2! | C5+E5+G5+C6:4 |", 120, vel=0.6)

    box = lambda part, g, t=0, rec=True: song.play('music_box', S.music_box, part, gain=g, pan=0.06, rev=0.3, dly=0.07, transpose=t, record=rec)
    box(intro, 0.62)
    box(theme, 0.74)
    box(dream, 0.6)
    box(high, 0.6)
    box(coda, 0.62)
    # felt piano gives the tune a body: a unison under the first verse, an octave below in the last
    song.play('piano_tune', S.felt_piano, theme, gain=0.4, pan=-0.05, rev=0.22, record=False)
    song.play('piano_tune', S.felt_piano, high, gain=0.66, pan=-0.05, rev=0.22, transpose=-12, record=False)
    # answering stars in the gaps of the long notes
    for b, txt in ((14, 'C6:.5 E6:.5'), (22, 'E6:.5 G6:.5'), (30, 'B5:.5 D6:.5'), (38, 'D6:.5 G6:.5'), (46, 'E6:.5 C6:.5'), (54, 'G6:.5 C7:.5')):
        song.play('celesta', S.celesta, parse('r:.5 ' + txt, b, vel=0.42, check_bars=False), gain=0.32, pan=0.42, rev=0.45)

    v1, v2 = VERSE + MIDDLE + VERSE, VERSE + MIDDLE + VERSE
    song.play('piano_left', S.felt_piano, parse("C3+G3:4 | E3+C4:4 |", 0, vel=0.4), gain=0.5, pan=-0.22, rev=0.25)
    song.play('piano_left', S.felt_piano, lh(v1, 8, 0.4), gain=0.5, pan=-0.24, rev=0.2, humanize=0.005)
    song.play('piano_left', S.felt_piano, parse("A2+E3:4 | D3+A3:4 | F3+A3:4 | G2+D3:4 |", 56, vel=0.4), gain=0.6, pan=-0.2, rev=0.3, strum=0.03)
    song.play('piano_left', S.felt_piano, lh(v2, 72, 0.52, (0, 2, 1, 2)), gain=0.5, pan=-0.24, rev=0.2, humanize=0.005)

    st = lambda part, g: song.play('strings', S.strings, part, gain=g, pan=0.14, rev=0.5, humanize=0.0, gate=1.0, spread=0.5)
    st(held(MIDDLE, 24, 0.36), 0.2)
    st(held(VERSE, 40, 0.44), 0.22)
    st(parse("E4+A4+C5:4 | D4+F4+A4:4 | F4+A4+C5:4 | D4+G4+B4:4 |", 56, vel=0.42), 0.26)
    st(held(v2, 72, 0.6), 0.26)
    st(parse("E4+G4+C5:4 | E4+G4+C5:6", 120, vel=0.5), 0.24)
    song.play('cello', S.strings, roots(VERSE, 40, 0.45), gain=0.34, pan=-0.05, rev=0.4, humanize=0.0, gate=1.0, transpose=12)
    song.play('cello', S.strings, roots(v2, 72, 0.6), gain=0.4, pan=-0.05, rev=0.4, humanize=0.0, gate=1.0)
    # counter-melody that climbs while the tune falls
    song.play('violins', S.strings, parse("""
        E5:4 | F5:2 E5:2 | A5:2 G5:2 | B5:2 C6:2 | E5:2 A5:2 | G5:2 B5:2 | E5:2 A5:2 | G5:2 B5:2 |
        C6:4 | C6:2 B5:2 | A5:2 G5:2 | G5:2 E5:2 |""", 72, vel=0.5), gain=0.24, pan=0.32, rev=0.55, humanize=0.0, gate=1.0)
    pizz = lambda f, d, v: S.pluck(f, d, v, bright=0.2)
    song.play('pizz_bass', pizz, roots(MIDDLE + VERSE, 24, 0.6), gain=0.62, rev=0.12)
    song.play('pizz_bass', pizz, roots(v2, 72, 0.74), gain=0.8, rev=0.12)

    # a round low octave under the last verse, where the plucked bass alone was thin
    song.play('warmth', S.pad, roots(v2, 72, 0.6), gain=0.3, rev=0.2, humanize=0.0, gate=1.0, transpose=12, record=False)
    song.play('warmth', S.pad, roots(MIDDLE + VERSE, 24, 0.5), gain=0.2, rev=0.2, humanize=0.0, gate=1.0, transpose=12, record=False)
    song.hit(S.count_tick, [-4, -3, -2], gain=0.2, rev=0.25, pitch=1046.5)
    song.hit(S.count_tick, [-1], gain=0.22, rev=0.25, pitch=1568.0)
    stars = (1046.5, 1318.5, 1568.0, 2093.0, 2637.0)
    song.hit(S.wind_chime, [55], gain=0.34, pan=-0.3, rev=0.5, seed=3, notes=stars)
    song.hit(S.wind_chime, [70], gain=0.4, pan=0.3, rev=0.5, seed=8, notes=stars, spread=1.1)
    song.hit(S.wind_chime, [124], gain=0.4, pan=0.0, rev=0.5, seed=5, notes=stars)
    for b in range(24, 56, 4):
        song.hit(S.soft_kick, [b, b + 2], gain=0.26, rev=0.1)
        song.hit(S.shaker, [b + 1, b + 3], gain=0.09, pan=0.3, rev=0.2)
    for b in range(72, 120, 4):
        song.hit(S.soft_kick, [b, b + 2], gain=0.44, rev=0.08)
        song.hit(S.brush_swish, [b + 1 - 0.1, b + 3 - 0.1], gain=0.24, pan=0.15, rev=0.25)
        song.hit(S.shaker, [b + i * 0.5 for i in range(8)], gain=0.075, pan=0.35, rev=0.18, jitter=0.003)
    song.hit(S.soft_kick, [120, 124], gain=0.4, rev=0.15)
    song.cues(S.glass_cue, gain=0.24, pan=0.06, rev=0.28, transpose=12, lo=76, hi=100)
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '拧紧发条', 'en': 'Winding up'}, 'checkpoint': True},
    {'beat': 8, 'id': 'A1', 'name': {'zh': '一闪一闪', 'en': 'Twinkle, twinkle'}, 'checkpoint': True},
    {'beat': 24, 'id': 'B1', 'name': {'zh': '挂在天空', 'en': 'Up above the world'}, 'checkpoint': True},
    {'beat': 40, 'id': 'A2', 'name': {'zh': '好像眼睛', 'en': 'Like a diamond'}, 'checkpoint': True},
    {'beat': 56, 'id': 'DREAM', 'name': {'zh': '云下之梦', 'en': 'Dream under the clouds'}, 'checkpoint': True},
    {'beat': 72, 'id': 'A3', 'name': {'zh': '满天星斗', 'en': 'All the stars'}, 'checkpoint': True},
    {'beat': 88, 'id': 'B2', 'name': {'zh': '纸灯齐明', 'en': 'Every lantern lit'}, 'checkpoint': True},
    {'beat': 104, 'id': 'A4', 'name': {'zh': '最后一圈', 'en': 'Last turn'}, 'checkpoint': True},
    {'beat': 120, 'id': 'CODA', 'name': {'zh': '月亮晚安', 'en': 'Good night, moon'}, 'checkpoint': False},
]

CUES = [
    {'beat': -4, 'type': 'light', 'value': 0.0},
    {'beat': 0, 'type': 'lanterns', 'zone': 0},
    {'beat': 24, 'type': 'lanterns', 'zone': 1},
    {'beat': 24, 'type': 'light', 'value': 0.3},
    {'beat': 40, 'type': 'light', 'value': 0.5},
    {'beat': 56, 'type': 'light', 'value': 0.2},
    {'beat': 70, 'type': 'light', 'value': 0.4},
    {'beat': 72, 'type': 'lanterns', 'zone': 2},
    {'beat': 74, 'type': 'light', 'value': 0.9},
    {'beat': 120, 'type': 'light', 'value': 1.0},
    {'beat': 120, 'type': 'moon', 'value': 1},
    {'beat': 124, 'type': 'finale', 'value': 1},
]


LIGHT = {
    'lead': {'timbre': 'musicbox', 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (72, 93)},
    'keep': {
        'piano_left': {'timbre': 'harp', 'gain': 0.26, 'pan': -0.18, 'send': 0.25, 'transpose': 12},
        'pizz_bass': {'timbre': 'bass', 'gain': 0.3, 'send': 0.1, 'transpose': 12},
        'celesta': {'timbre': 'celesta', 'gain': 0.3, 'pan': 0.35, 'send': 0.4},
    },
    'backing': 1.3,
    'reverb': {'wet': 0.22, 'room': 0.82, 'damp': 0.35},
    'countin': ['C6', 'C6', 'C6', 'G6'],
    'chord': ['C5', 'E5', 'G5', 'C6'],
}


def main():
    song = build()
    ir = S.reverb_ir(rt60=2.6, predelay=0.02, damping=0.5, seed=13)
    rides = [(-4, 0.5), (8, 0.0), (24, 0.0), (54, 0.0), (57, 0.0), (69, 0.0), (72, 0.6), (104, 1.2), (120, 1.6), (126, 0.0)]
    files, stats = render(song, ir, OUT, BUILD, rev_gain=0.85, air_db=7.0, air_hz=5500, low_db=3.5, low_hz=170, presence_db=1.5, width=1.2, rides=rides)
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.6,
        tolerance=[(0, 165), (40, 155), (56, 165), (72, 150), (120, 165)],
        phrases=PHRASES, pickups=auto_pickups(song, 124, 24), cues=CUES, finish_beat=124,
        names={'zh': '纸月星河', 'en': 'Paper Moon Sky'},
        meta={'key': 'C major', 'melody': 'Ah! vous dirai-je, maman (printed 1761), public domain',
              'composer': 'Traditional melody; arranged and procedurally rendered by the Resonant Atlas project',
              'instruments': ['music box', 'felt piano', 'celesta', 'string ensemble', 'pizzicato bass'],
              'difficulty': 1, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    write_score(song, os.path.join(ROOT, 'music', 'scores', 'starlight.score.json'),
                {'title': 'Paper Moon Sky', 'key': 'C major', 'form': 'Intro2 A12 Dream4 A\'12 Coda2'})
    print(song.id, 'turns', len(song.turns), stats)
    for row in balance_report(song):
        print('  stem %-14s rms %6.1f dB  peak %6.1f dB  active %3d%%' % row)
    return stats


if __name__ == '__main__':
    main()
