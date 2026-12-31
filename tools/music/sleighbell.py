"""World 6 — Sleighbell Valley / 雪谷铃程.

Melody: "Jingle Bells" (James Lord Pierpont, "One Horse Open Sleigh", 1857; the chorus in the form
that became traditional in the nineteenth century) — public domain. Arrangement, harmony, fills,
break and chart are written for this project; no recording, edition or other arrangement was used.

G major, 126 BPM, 4/4. Glockenspiel and warm horns over pizzicato, strings and sleigh bells.
Form: Intro 4 · Verse 8 · Chorus 16 · Break 4 (snow-muffled) · Chorus 8 · Coda 1.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import synth as S
from score import Song, parse, render, write_chart, write_score, balance_report, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'sleighbell')
BUILD = os.path.join(ROOT, 'build', 'audio')

CH = {
    'G': ('G2', 'D2', 'B3+D4+G4', ['G3', 'B3', 'D4', 'G4']),
    'C': ('C2', 'G2', 'C4+E4+G4', ['G3', 'C4', 'E4', 'G4']),
    'D': ('D2', 'A2', 'A3+D4+F#4', ['A3', 'D4', 'F#4', 'A4']),
    'Am': ('A1', 'E2', 'C4+E4+A4', ['A3', 'C4', 'E4', 'A4']),
    'A': ('A1', 'E2', 'C#4+E4+A4', ['A3', 'C#4', 'E4', 'A4']),
    'Em': ('E2', 'B1', 'B3+E4+G4', ['G3', 'B3', 'E4', 'G4']),
}
VERSE = 'G G G C C D D G'.split()
CHORUS_A = 'G G G G C G A D'.split()
CHORUS_B = 'G G G G C G D G'.split()


def oompah(prog, start, vel):
    """Root and fifth on the beat."""
    return parse(' '.join(f'{CH[c][0]}:1 r:1 {CH[c][1]}:1 r:1' for c in prog), start, vel=vel, check_bars=False)


def stabs(prog, start, vel):
    return parse(' '.join(f'r:1 {CH[c][2]}:.5 r:1.5 {CH[c][2]}:.5 r:.5' for c in prog), start, vel=vel, check_bars=False)


def held(prog, start, vel, beats=4):
    return parse(' '.join(f'{CH[c][2]}:{beats}' for c in prog), start, vel=vel, check_bars=False)


def runs(prog, start, vel, order=(0, 2, 1, 3, 2, 3, 1, 2)):
    return parse(' '.join(f'{CH[c][3][i]}:.5' for c in prog for i in order), start, vel=vel, check_bars=False)


CH_A = """
    B4:1!> B4:1! B4:2! | B4:1! B4:1! B4:2! | B4:1! D5:1! G4:1.5! A4:.5 | B4:4! |
    C5:1! C5:1! C5:1.5! C5:.5 | C5:1! B4:1! B4:1! B4:.5 B4:.5 | B4:1! A4:1! A4:1! B4:1! | A4:2! D5:2! |
"""
CH_B = """
    B4:1!> B4:1! B4:2! | B4:1! B4:1! B4:2! | B4:1! D5:1! G4:1.5! A4:.5 | B4:4! |
    C5:1! C5:1! C5:1.5! C5:.5 | C5:1! B4:1! B4:1! B4:.5 B4:.5 | D5:1! D5:1! C5:1! A4:1! | G4:4! |
"""


def build():
    song = Song('sleighbell', bpm=126, total_beats=168, tail_sec=5.0)
    intro = parse("r:4 | D5:1! B4:1! G4:2! | G5:2! D5:2 | D5:1! E5:1! D5:2! |", 0, vel=0.56)
    verse = parse("""
        D4:1! B4:1! A4:1! G4:1! | D4:3! D4:.5 D4:.5 | D4:1! B4:1! A4:1! G4:1! | E4:4! |
        E4:1! C5:1! B4:1! A4:1! | F#4:4! | D5:1! D5:1! C5:1! A4:1! | B4:4! |
    """, 16, vel=0.66)
    chorus1 = parse(CH_A, 48, vel=0.78) + parse(CH_B, 80, vel=0.8)
    brk = parse("B4:2! B4:2! | B4:4! | B4:2! D5:2! | G4:2! D5:2! |", 112, vel=0.5)
    chorus2 = parse(CH_B, 128, vel=0.9)
    coda = parse("G5:2!> D5:2! | G4+B4+D5+G5:4 |", 160, vel=0.78)
    # bell fills that keep the road turning under the tune's long notes
    fills = []
    for b, txt in ((22, 'B5:1! D6:1!'), (30, 'G5:1! C6:1!'), (38, 'A5:1! D6:1!'), (46, 'D6:1! B5:1!'), (62, 'D6:1! G6:1!'),
                   (94, 'D6:1! B5:1!'), (110, 'B5:1! G5:1!'), (118, 'D6:1! B5:1!'), (142, 'G6:1! D6:1!'), (158, 'B5:1! D6:1!')):
        fills += parse(txt, b, vel=0.6, check_bars=False)

    glock = lambda part, g, t=12, rec=False: song.play('glockenspiel', S.celesta, part, gain=g, pan=0.2, rev=0.28, dly=0.04, transpose=t, record=rec)
    horn = lambda part, g: song.play('horns', S.soft_brass, part, gain=g, pan=-0.1, rev=0.28, humanize=0.0, gate=0.86)
    song.play('music_box', S.music_box, intro, gain=0.62, pan=0.05, rev=0.32)
    pizz_lead = lambda f, d, v: S.pluck(f, d, v, bright=0.4)
    song.play('pizz_lead', pizz_lead, verse, gain=1.15, pan=-0.05, rev=0.2)
    glock(verse, 0.24)
    horn(chorus1, 0.6)
    glock(chorus1, 0.34)
    song.play('music_box', S.music_box, brk, gain=0.66, pan=0.0, rev=0.45, dly=0.12)
    horn(chorus2, 0.68)
    glock(chorus2, 0.42)
    horn(coda, 0.6)
    glock(coda, 0.4)
    song.play('fill_bells', S.music_box, fills, gain=0.46, pan=0.34, rev=0.35, dly=0.08)

    full = CHORUS_A + CHORUS_B
    bass = lambda f, d, v: S.pluck(f, d, v, bright=0.16)
    song.play('pizz_bass', bass, oompah(['G'] * 2, 8, 0.55), gain=0.7, rev=0.1)
    song.play('pizz_bass', bass, oompah(VERSE, 16, 0.6), gain=0.8, rev=0.1)
    song.play('pizz_bass', bass, oompah(full, 48, 0.74), gain=0.95, rev=0.1)
    song.play('pizz_bass', bass, oompah(CHORUS_B, 128, 0.82), gain=1.0, rev=0.1)
    pz = lambda f, d, v: S.pluck(f, d, v, bright=0.3)
    song.play('pizz_chords', pz, stabs(VERSE, 16, 0.42), gain=0.42, pan=0.26, rev=0.22, strum=0.006)
    song.play('pizz_chords', pz, stabs(full, 48, 0.5), gain=0.44, pan=0.26, rev=0.22, strum=0.006)
    song.play('pizz_chords', pz, stabs(CHORUS_B, 128, 0.58), gain=0.46, pan=0.26, rev=0.22, strum=0.006)
    st = lambda part, g: song.play('strings', S.strings, part, gain=g, pan=0.12, rev=0.5, humanize=0.0, gate=1.0, spread=0.5)
    st(held(CHORUS_A, 48, 0.42), 0.17)
    st(held(CHORUS_B, 80, 0.52), 0.21)
    st(held(['Em', 'C', 'G', 'D'], 112, 0.44), 0.3)
    st(held(CHORUS_B, 128, 0.68), 0.25)
    st(parse("B3+D4+G4:4 | B3+D4+G4+B4:6", 160, vel=0.6), 0.25)
    song.play('strings_run', S.pluck, runs(CHORUS_B, 80, 0.36), gain=0.36, pan=-0.34, rev=0.24, humanize=0.003)
    song.play('strings_run', S.pluck, runs(CHORUS_B, 128, 0.46), gain=0.42, pan=-0.34, rev=0.24, humanize=0.003)
    # descant over the last chorus
    song.play('violins', S.strings, parse("D5:4 | D5:4 | G5:2 B5:2 | D6:4 | E6:4 | D6:4 | C6:2 A5:2 | B5:4 |", 128, vel=0.55),
              gain=0.24, pan=0.34, rev=0.55, humanize=0.0, gate=1.0)
    song.play('cello', S.strings, parse("E2:4 | C2:4 | G2:4 | D2:4 |", 112, vel=0.5), gain=0.4, pan=-0.05, rev=0.4, humanize=0.0, gate=1.0)
    song.play('cello', S.strings, parse("G2:4 | G2:6", 160, vel=0.6), gain=0.4, rev=0.4, humanize=0.0, gate=1.0)

    # cellos walk with the bass in the choruses: the octave above the plucked roots was empty
    walk = lambda prog: ' '.join(f'{CH[c][0]}:2 {CH[c][1]}:2' for c in prog)
    song.play('cello', S.strings, parse(walk(full), 48, vel=0.5, check_bars=False), gain=0.42, pan=-0.05, rev=0.25, humanize=0.0, gate=0.9, record=False)
    song.play('cello', S.strings, parse(walk(CHORUS_B), 128, vel=0.62, check_bars=False), gain=0.5, pan=-0.05, rev=0.25, humanize=0.0, gate=0.9, record=False)
    song.hit(S.count_tick, [-4, -3, -2], gain=0.2, rev=0.2, pitch=1174.7)
    song.hit(S.count_tick, [-1], gain=0.22, rev=0.2, pitch=1568.0)

    def trot(first, bars, bells, kick=0.0, snare=0.0, hoof=0.0):
        for b in range(first, first + bars * 4, 4):
            song.hit(S.sleigh_bells, [b, b + 1, b + 2, b + 3], gain=bells, pan=0.3, rev=0.18)
            song.hit(S.sleigh_bells, [b + .5, b + 1.5, b + 2.5, b + 3.5], gain=bells * 0.5, pan=-0.3, rev=0.18)
            if kick:
                song.hit(S.soft_kick, [b, b + 2], gain=kick, rev=0.06)
            if snare:
                song.hit(S.brush_tap, [b + 1, b + 3], gain=snare, pan=0.05, rev=0.18)
            if hoof:
                song.hit(S.wood_block, [b, b + 1, b + 2, b + 3], gain=hoof, pan=-0.2, rev=0.2, f=587.0)
                song.hit(S.wood_block, [b + .75, b + 1.75, b + 2.75, b + 3.75], gain=hoof * 0.6, pan=-0.28, rev=0.2, f=494.0)

    trot(0, 4, 0.36)
    trot(16, 8, 0.24, kick=0.3, hoof=0.11)
    trot(48, 8, 0.34, kick=0.5, snare=0.24, hoof=0.08)
    trot(80, 8, 0.38, kick=0.56, snare=0.3, hoof=0.1)
    song.hit(S.sleigh_bells, [112, 116, 120, 124], gain=0.24, pan=0.2, rev=0.5)
    song.hit(S.wind_chime, [112], gain=0.3, pan=-0.2, rev=0.5, seed=12, notes=(1174.7, 1568.0, 1975.5, 2349.3))
    for i in range(12):
        song.hit(S.brush_tap, [125 + i * 0.25], gain=0.06 + 0.02 * i, pan=0.0, rev=0.2)
    trot(128, 8, 0.44, kick=0.64, snare=0.36, hoof=0.11)
    song.hit(S.sleigh_bells, [160, 161, 162, 163, 164], gain=0.44, pan=0.2, rev=0.3)
    song.hit(S.soft_kick, [160, 162, 164], gain=0.6, rev=0.12)
    song.hit(S.wind_chime, [164], gain=0.34, rev=0.5, seed=14, notes=(1174.7, 1568.0, 1975.5, 2349.3))
    song.cues(S.pulse_cue, gain=0.2, pan=0.05, rev=0.22, transpose=12, lo=76, hi=98)
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '套上雪橇', 'en': 'Harness up'}, 'checkpoint': True},
    {'beat': 16, 'id': 'V1', 'name': {'zh': '冲过大雪', 'en': 'Dashing through the snow'}, 'checkpoint': True},
    {'beat': 32, 'id': 'V2', 'name': {'zh': '松林坡', 'en': 'Pine slope'}, 'checkpoint': True},
    {'beat': 48, 'id': 'C1', 'name': {'zh': '叮叮当', 'en': 'Jingle bells'}, 'checkpoint': True},
    {'beat': 64, 'id': 'C2', 'name': {'zh': '铃儿响', 'en': 'Jingle all the way'}, 'checkpoint': True},
    {'beat': 80, 'id': 'C3', 'name': {'zh': '村庄灯火', 'en': 'Village lights'}, 'checkpoint': True},
    {'beat': 96, 'id': 'C4', 'name': {'zh': '下坡', 'en': 'Downhill'}, 'checkpoint': True},
    {'beat': 112, 'id': 'BREAK', 'name': {'zh': '静雪', 'en': 'Hush of snow'}, 'checkpoint': True},
    {'beat': 128, 'id': 'D1', 'name': {'zh': '全速铃声', 'en': 'Full jingle'}, 'checkpoint': True},
    {'beat': 144, 'id': 'D2', 'name': {'zh': '最后一段路', 'en': 'Home stretch'}, 'checkpoint': True},
    {'beat': 160, 'id': 'CODA', 'name': {'zh': '归家', 'en': 'Home'}, 'checkpoint': False},
]

CUES = [
    {'beat': -4, 'type': 'dusk', 'value': 0.0},
    {'beat': 16, 'type': 'lamps', 'zone': 0},
    {'beat': 48, 'type': 'dusk', 'value': 0.35},
    {'beat': 48, 'type': 'lamps', 'zone': 1},
    {'beat': 80, 'type': 'dusk', 'value': 0.6},
    {'beat': 80, 'type': 'lamps', 'zone': 2},
    {'beat': 112, 'type': 'dusk', 'value': 0.8},
    {'beat': 128, 'type': 'dusk', 'value': 1.0},
    {'beat': 128, 'type': 'lamps', 'zone': 3},
    {'beat': 160, 'type': 'tree', 'value': 1},
    {'beat': 164, 'type': 'finale', 'value': 1},
]


LIGHT = {
    'lead': {'timbre': 'glock', 'gain': 1.0, 'pan': 0.0, 'send': 0.26, 'range': (74, 93)},
    'keep': {
        'pizz_bass': {'timbre': 'bass', 'gain': 0.3, 'send': 0.1, 'transpose': 12},
        'pizz_chords': {'timbre': 'harp', 'gain': 0.2, 'pan': 0.2, 'send': 0.2},
    },
    'backing': 1.75,
    'reverb': {'wet': 0.2, 'room': 0.78, 'damp': 0.35},
    'countin': ['G5', 'G5', 'G5', 'D6'],
    'chord': ['G5', 'B5', 'D6', 'G6'],
}


def main():
    song = build()
    ir = S.reverb_ir(rt60=2.0, predelay=0.018, damping=0.5, seed=21)
    rides = [(-4, 1.0), (16, 1.4), (46, 1.4), (48, 0.6), (80, 0.8), (111, 0.8), (113, -0.5), (124, -0.5), (128, 1.0), (160, 1.2), (166, 0.0)]
    files, stats = render(song, ir, OUT, BUILD, rev_gain=0.8, air_db=3.0, air_hz=6500, low_db=3.0, low_hz=140, presence_db=0.8, width=1.2, rides=rides)
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.4,
        tolerance=[(0, 145), (48, 132), (112, 140), (128, 122), (160, 140)],
        phrases=PHRASES, pickups=auto_pickups(song, 164, 32), cues=CUES, finish_beat=164,
        names={'zh': '雪谷铃程', 'en': 'Sleighbell Valley'},
        meta={'key': 'G major', 'melody': 'Jingle Bells (James Lord Pierpont, 1857), public domain',
              'composer': 'J. L. Pierpont (melody); arranged and procedurally rendered by the Resonant Atlas project',
              'instruments': ['glockenspiel', 'horn section', 'pizzicato strings', 'string ensemble', 'sleigh bells'],
              'difficulty': 2, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    write_score(song, os.path.join(ROOT, 'music', 'scores', 'sleighbell.score.json'),
                {'title': 'Sleighbell Valley', 'key': 'G major', 'form': 'Intro4 V8 C16 Break4 C8 Coda1'})
    print(song.id, 'turns', len(song.turns), stats)
    for row in balance_report(song):
        print('  stem %-14s rms %6.1f dB  peak %6.1f dB  active %3d%%' % row)
    return stats


if __name__ == '__main__':
    main()
