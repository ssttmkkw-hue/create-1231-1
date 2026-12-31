"""World 1 — Dewglass Conservatory / 晨露温室.

Original composition: D major, 96 BPM, 4/4, 30 bars (+1 bar count-in).
Felt piano lead, celesta, soft string ensemble, brushed percussion.
Form: A (theme, 8 bars) · B (development, 8) · C (minor call-and-response, 4)
      · D (theme an octave up, climax, 8) · Coda (plagal echo, 2).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import synth as S
from score import Song, parse, render, write_chart, write_score, balance_report

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'conservatory')
BUILD = os.path.join(ROOT, 'build', 'audio')


def arp(chords, pattern, start=0.0):
    """chords: list of (tones, beats). pattern: [(tone index, beats)], looped."""
    out, beat = [], start
    for tones, beats in chords:
        b, i = 0.0, 0
        while b < beats - 1e-9:
            idx, d = pattern[i % len(pattern)]
            d = min(d, beats - b)
            out.append(f'{tones[idx % len(tones)]}:{d}')
            b += d
            i += 1
        beat += beats
    return parse(' '.join(out), start, check_bars=False)


def build():
    song = Song('conservatory', bpm=96, total_beats=120, tail_sec=5.0)

    # ---------------------------------------------------------- lead melody
    theme_a = parse("""
        F#4:1 A4:1 D5:2 | E5:1! D5:1 B4:2! | G4:1! B4:1 D5:1.5! E5:.5 | C#5:2! A4:2! |
        F#4:1! A4:1 F#5:2! | G5:1! F#5:1 D5:2! | E5:1! B4:1 C#5:1! E5:1! | D5:4! |
    """, 0, vel=0.62)
    dev_b = parse("""
        B4:1! D5:.5! E5:.5 D5:1 B4:1! | A4:1! D5:.5 E5:.5 F#5:2! | G5:1! E5:.5! D5:.5 E5:1 B4:1! | C#5:1.5! D5:.5! E5:2 |
        D5:1! F#5:.5 E5:.5 D5:1! B4:1! | B4:.5! D5:.5 G5:1! F#5:1 D5:1! | E5:1! G5:.5 F#5:.5 E5:1! D5:1 | C#5:1! E5:1! A5:2!> |
    """, 32, vel=0.7)
    call_c = parse("F#5:1.5! D5:.5 B4:2! | r:4 | G5:1.5! E5:.5 B4:2! | r:4 |", 64, vel=0.72)
    resp_c = parse("r:4 | r:1 D4:.5 G4:.5 B4:2! | r:4 | r:1 A4:.5 C#5:.5 E5:1! A5:1!> |", 64, vel=0.6)
    climax_d = parse("""
        F#5:1!> A5:1! D6:2! | E6:1! D6:1! B5:2! | G5:1! B5:1 D6:1.5! E6:.5! | C#6:2! A5:2! |
        F#5:1! A5:1! F#6:2!> | G6:1! F#6:1! D6:2! | E6:1! B5:1 C#6:1! E6:1! | D6:4!> |
    """, 80, vel=0.84)
    coda = parse("B4:1! D5:1 G5:2! | D5+F#5+A5+D6:4 |", 112, vel=0.6)

    for part in (theme_a, dev_b, resp_c, climax_d):
        song.play('piano_lead', S.felt_piano, part, gain=0.95, pan=-0.08, rev=0.22)
    song.play('piano_lead', S.felt_piano, coda, gain=0.9, pan=-0.08, rev=0.3, strum=0.03)
    song.play('celesta_call', S.celesta, call_c, gain=0.5, pan=0.25, rev=0.35)

    # celesta colour: answers and doublings
    song.play('celesta', S.celesta, parse("r:3 E5:.5 A5:.5 |", 12, vel=0.5), gain=0.36, pan=0.3, rev=0.4)
    song.play('celesta', S.celesta, parse("r:1 A5:.5 D6:.5 F#6:2 |", 28, vel=0.55), gain=0.36, pan=0.3, rev=0.4)
    song.play('celesta', S.celesta, parse("""
        D6:1 F#6:.5 E6:.5 D6:1 B5:1 | B5:.5 D6:.5 G6:1 F#6:1 D6:1 | E6:1 G6:.5 F#6:.5 E6:1 D6:1 | C#6:1 E6:1 A6:2 |
    """, 48, vel=0.5), gain=0.3, pan=0.3, rev=0.4)
    song.play('celesta', S.celesta, climax_d, gain=0.3, pan=0.3, rev=0.4, record=False)
    song.play('celesta', S.celesta, parse("r:1 D6:.5 F#6:.5 A6:1 D7:1 | r:1 D6:1 G6:2 | D6:.5 F#6:.5 A6:1 D7:2 |", 108, vel=0.5),
              gain=0.3, pan=0.3, rev=0.45)

    # ------------------------------------------------------------ left hand
    D, Bm7, G, A, DF, Em7, A7 = (['D2', 'A2', 'F#3', 'D3'], ['B1', 'F#2', 'D3', 'A2'], ['G2', 'D3', 'B3', 'G3'],
                                 ['A1', 'E2', 'C#3', 'A2'], ['F#2', 'D3', 'A3', 'F#3'], ['E2', 'B2', 'G3', 'D3'],
                                 ['A1', 'E2', 'G3', 'C#3'])
    Bm = ['B1', 'F#2', 'D3', 'B2']
    pat_a = [(0, 1), (1, 1), (2, 1), (1, 1)]
    pat_b = [(0, 1), (1, .5), (2, .5), (3, 1), (2, .5), (1, .5)]
    pat_c = [(0, .5), (1, .5), (2, .5), (1, .5), (3, .5), (1, .5), (2, .5), (1, .5)]
    lh_a = arp([(D, 4), (Bm7, 4), (G, 4), (A, 4), (DF, 4), (G, 4), (Em7, 2), (A7, 2)], pat_a, 0)
    lh_a8 = parse("D2:1 A2:1 F#3:2 |", 28)
    lh_b = arp([(G, 4), (DF, 4), (Em7, 4), (A, 4), (Bm, 4), (G, 4), (Em7, 4), (A7, 4)], pat_b, 32)
    lh_c = parse("B1+F#2:4 | G2:1 D3:3 | E2+B2:4 | A1:1 E2:1 A2:2 |", 64)
    lh_d = arp([(D, 4), (Bm7, 4), (G, 4), (A, 4), (DF, 4), (G, 4), (Em7, 2), (A7, 2)], pat_c, 80)
    lh_d8 = parse("D2:1 A2:1 D3:1 F#3:1 | G2+D3:2 B3:2 | D2+A2+D3:4 |", 108)
    for part, v in ((lh_a, 0.5), (lh_a8, 0.5), (lh_b, 0.55), (lh_c, 0.45), (lh_d, 0.62), (lh_d8, 0.55)):
        for nt in part:
            nt.vel = v
        song.play('piano_left', S.felt_piano, part, gain=0.72, pan=-0.2, rev=0.2, humanize=0.006)

    # --------------------------------------------------------------- strings
    st_b = parse("""G3+B3+D4:4 | F#3+A3+D4:4 | G3+B3+E4:4 | A3+C#4+E4:4 |
                    B3+D4+F#4:4 | B3+D4+G4:4 | B3+E4+G4:4 | A3+C#4+E4+G4:4 |""", 32, vel=0.5)
    st_c = parse("D4+F#4:4 | B3+D4:4 | B3+D4+G4:4 | D4+E4+G4:4 |", 64, vel=0.42)
    st_d = parse("""A3+D4+F#4:4 | B3+D4+F#4+A4:4 | B3+D4+G4:4 | C#4+E4+A4:4 |
                    A3+D4+F#4:4 | B3+D4+G4:4 | B3+E4+G4:2 C#4+E4+G4:2 | A3+D4+F#4+A4:4 |""", 80, vel=0.75)
    st_coda = parse("D3+G3+B3+D4:4 | D3+A3+D4+F#4:6", 112, vel=0.55)
    vln = parse("F#5:4 | F#5:4 | G5:4 | E5:4 | A5:4 | B5:4 | G5:2 G5:2 | F#5:4 |", 80, vel=0.6)
    cello_b = parse("G2:4 | F#2:4 | E2:4 | A2:4 | B2:4 | G2:4 | E2:4 | A2:4 |", 32, vel=0.5)
    cello_c = parse("B2:4 | G2:4 | E2:4 | A2:4 |", 64, vel=0.45)
    cello_d = parse("D2:4 | B2:4 | G2:4 | A2:4 | F#2:4 | G2:4 | E2:2 A2:2 | D2:4 | G2:4 | D2:6", 80, vel=0.7)
    for part in (st_b, st_c, st_d, st_coda):
        song.play('strings', S.strings, part, gain=0.3, pan=0.12, rev=0.5, humanize=0.0, gate=1.0, spread=0.5)
    song.play('violins', S.strings, vln, gain=0.3, pan=0.3, rev=0.55, humanize=0.0, gate=1.0)
    for part in (cello_b, cello_c, cello_d):
        song.play('cello', S.strings, part, gain=0.42, pan=-0.05, rev=0.4, humanize=0.0, gate=1.0)

    # pizzicato bass under the climax
    pizz = parse("D2:2 D2:2 | B1:2 B1:2 | G2:2 G2:2 | A1:2 A2:2 | F#2:2 F#2:2 | G2:2 G2:2 | E2:2 A1:2 | D2:4 |", 80, vel=0.7)
    song.play('pizz_bass', lambda f, d, v: S.pluck(f, d, v, bright=0.18), pizz, gain=0.85, pan=0.0, rev=0.15)

    # ------------------------------------------------------------ percussion
    song.hit(S.count_tick, [-4, -3, -2], gain=0.22, pan=0.0, rev=0.25, pitch=1100.0)
    song.hit(S.count_tick, [-1], gain=0.24, pan=0.0, rev=0.25, pitch=1466.0)

    def groove(first_bar_beat, bars, kick=0.4, swish=0.3, taps=0.14, shake=0.0):
        for b in range(bars):
            o = first_bar_beat + 4 * b
            song.hit(S.soft_kick, [o, o + 2], gain=kick, rev=0.1)
            song.hit(S.brush_swish, [o + 1 - 0.12, o + 3 - 0.12], gain=swish, pan=0.15, rev=0.3)
            if taps:
                song.hit(S.brush_tap, [o + .5, o + 1.5, o + 2.5, o + 3.5], gain=taps, pan=-0.2, rev=0.25, jitter=0.004)
            if shake:
                song.hit(S.shaker, [o + i * 0.5 for i in range(8)], gain=shake, pan=0.35, rev=0.2, jitter=0.003)

    groove(32, 8, kick=0.32, swish=0.26, taps=0.11)
    song.hit(S.brush_swish, [65 - 0.12, 67 - 0.12, 73 - 0.12, 75 - 0.12], gain=0.2, pan=0.15, rev=0.35)
    song.hit(S.brush_tap, [76 + i * 0.5 for i in range(4)], gain=0.1, pan=-0.2, rev=0.25)
    for i in range(8):  # brushed roll into the climax
        song.hit(S.brush_tap, [78 + i * 0.25], gain=0.07 + 0.022 * i, pan=-0.2 + 0.05 * i, rev=0.25)
    groove(80, 7, kick=0.44, swish=0.32, taps=0.15, shake=0.07)
    song.hit(S.soft_kick, [108], gain=0.46, rev=0.15)
    song.hit(S.brush_swish, [108 - 0.12], gain=0.34, pan=0.15, rev=0.4, length=0.3)
    song.hit(S.soft_kick, [116], gain=0.3, rev=0.2)

    # a quiet warm layer fills the space under the climax
    song.play('warmth', S.pad, parse("D3+A3:4 | B2+F#3:4 | G2+D3:4 | A2+E3:4 | F#2+D3:4 | G2+D3:4 | E2+B2:2 A2+E3:2 | D3+A3:4 |", 80, vel=0.5),
              gain=0.2, rev=0.4, humanize=0.0, gate=1.0, record=False)

    # turn cue: one dew-drop tap on every authored turn
    song.cues(S.glass_cue, gain=0.3, pan=0.1, rev=0.3, transpose=12, lo=74, hi=98)
    return song


PHRASES = [
    {'beat': 0, 'id': 'A1', 'name': {'zh': '晨光 · 主题', 'en': 'First light · theme'}, 'checkpoint': True},
    {'beat': 16, 'id': 'A2', 'name': {'zh': '主题 · 应答', 'en': 'Theme · answer'}, 'checkpoint': True},
    {'beat': 32, 'id': 'B1', 'name': {'zh': '蕨径 · 展开', 'en': 'Fern walk · development'}, 'checkpoint': True},
    {'beat': 48, 'id': 'B2', 'name': {'zh': '展开 · 推进', 'en': 'Development · lift'}, 'checkpoint': True},
    {'beat': 64, 'id': 'C', 'name': {'zh': '镜池 · 对答', 'en': 'Mirror pool · call & response'}, 'checkpoint': True},
    {'beat': 80, 'id': 'D1', 'name': {'zh': '穹顶开启 · 高潮', 'en': 'Roof opens · climax'}, 'checkpoint': True},
    {'beat': 96, 'id': 'D2', 'name': {'zh': '高潮 · 回归', 'en': 'Climax · return'}, 'checkpoint': True},
    {'beat': 108, 'id': 'CODA', 'name': {'zh': '种子之桥 · 尾声', 'en': 'Seed bridge · coda'}, 'checkpoint': True},
]

CUES = [
    {'beat': -4, 'type': 'light', 'value': 0.0},
    {'beat': 0, 'type': 'bloom', 'zone': 0},
    {'beat': 16, 'type': 'bloom', 'zone': 1},
    {'beat': 16, 'type': 'light', 'value': 0.2},
    {'beat': 32, 'type': 'bloom', 'zone': 2},
    {'beat': 32, 'type': 'light', 'value': 0.4},
    {'beat': 48, 'type': 'bloom', 'zone': 3},
    {'beat': 64, 'type': 'bloom', 'zone': 4},
    {'beat': 64, 'type': 'pool', 'value': 1},
    {'beat': 64, 'type': 'light', 'value': 0.55},
    {'beat': 78, 'type': 'roof', 'value': 1},
    {'beat': 80, 'type': 'bloom', 'zone': 5},
    {'beat': 80, 'type': 'light', 'value': 0.85},
    {'beat': 96, 'type': 'bloom', 'zone': 6},
    {'beat': 108, 'type': 'seed', 'value': 1},
    {'beat': 108, 'type': 'light', 'value': 1.0},
    {'beat': 116, 'type': 'finale', 'value': 1},
]

PICKUPS = [2, 5, 9, 13, 17, 23, 30, 34.5, 39, 46.75, 49, 57, 62.75, 68, 76, 83, 87, 93, 99, 103, 110, 115]


LIGHT = {
    'lead': {'timbre': 'celesta', 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (69, 91)},
    'keep': {
        'piano_left': {'timbre': 'felt', 'gain': 0.3, 'pan': -0.2, 'send': 0.25, 'transpose': 12},
        'pizz_bass': {'timbre': 'bass', 'gain': 0.28, 'send': 0.1, 'transpose': 12},
        'celesta': {'timbre': 'musicbox', 'gain': 0.24, 'pan': 0.3, 'send': 0.4},
    },
    'backing': 1.5,
    'reverb': {'wet': 0.22, 'room': 0.82, 'damp': 0.4},
    'countin': ['D6', 'D6', 'D6', 'A6'],
    'chord': ['D5', 'F#5', 'A5', 'D6'],
}


def main():
    song = build()
    ir = S.reverb_ir(rt60=2.4, predelay=0.02, damping=0.6, seed=3)
    files, stats = render(song, ir, OUT, BUILD, rev_gain=0.9, air_db=6.5, air_hz=5000, width=1.15, presence_db=1.0,
                          rides=[(-4, 2.6), (28, 2.6), (32, 1.0), (62, 0.8), (66, 1.6), (78, 1.0), (80, 0.0), (106, 0.0), (110, 1.0)])
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.75,
        # The first world is the welcome mat: generous windows, tightening only for the climax.
        tolerance=[(0, 160), (32, 150), (64, 160), (80, 140), (108, 160)],
        phrases=PHRASES, pickups=PICKUPS, cues=CUES, finish_beat=116,
        names={'zh': '晨露温室', 'en': 'Dewglass Conservatory'},
        meta={'key': 'D major', 'composer': 'Resonant Atlas project (original, procedurally rendered)',
              'instruments': ['felt piano', 'celesta', 'string ensemble', 'brushed percussion', 'pizzicato bass'],
              'difficulty': 1, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    write_score(song, os.path.join(ROOT, 'music', 'scores', 'conservatory.score.json'),
                {'title': 'Dewglass Conservatory', 'key': 'D major', 'form': 'A8 B8 C4 D8 Coda2'})
    print(song.id, 'turns', len(song.turns), stats)
    for row in balance_report(song):
        print('  stem %-14s rms %6.1f dB  peak %6.1f dB  active %3d%%' % row)
    return stats


if __name__ == '__main__':
    main()
