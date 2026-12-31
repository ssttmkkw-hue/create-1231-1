"""World 5 — Jasmine Waterway / 茉莉水巷.

Melody: 茉莉花 (Mo Li Hua), a Qing-dynasty folk song; a Western notation of it was printed in John
Barrow's "Travels in China" (1804) — traditional, public domain. Written out here from the common
folk tune without words; harmony, inner parts, interlude and chart are written for this project.
No recording, edition or other arrangement was used.

F pentatonic, 88 BPM, 4/4. Zither lead, bamboo flute, soft strings, wood blocks, low drum.
Form: Intro 2 · Stanza 14 · Interlude 2 · Second stanza from its third line 10 · Coda 1.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import synth as S
from score import Song, parse, render, write_chart, write_score, balance_report, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'jasmine')
BUILD = os.path.join(ROOT, 'build', 'audio')

CH = {
    'F': ('F2', ['F3', 'C4', 'F4', 'A4'], 'C4+F4+A4'),
    'Dm': ('D2', ['D3', 'A3', 'D4', 'F4'], 'A3+D4+F4'),
    'C': ('C2', ['C3', 'G3', 'C4', 'G4'], 'G3+C4+D4'),      # open fifth with an added second
    'Bb': ('A#1', ['A#2', 'F3', 'C4', 'D4'], 'A#3+D4+F4'),
    'Gm': ('G2', ['G2', 'D3', 'G3', 'D4'], 'G3+A#3+D4'),
}
STANZA = ['F Dm', 'C C', 'F Dm', 'C C', 'F F', 'Dm F', 'F C', 'F F', 'Dm Gm', 'F C', 'Gm Dm', 'C Dm', 'Gm Dm', 'C C']


def prog(bars):
    return [c for b in bars for c in b.split()]


def ripple(chords, start, vel, order=(0, 1, 2, 3)):
    return parse(' '.join(f'{CH[c][1][i]}:.5' for c in chords for i in order), start, vel=vel, check_bars=False)


def held(chords, start, vel):
    return parse(' '.join(f'{CH[c][2]}:2' for c in chords), start, vel=vel, check_bars=False)


def roots(chords, start, vel):
    return parse(' '.join(f'{CH[c][0]}:2' for c in chords), start, vel=vel, check_bars=False)


def build():
    song = Song('jasmine', bpm=88, total_beats=120, tail_sec=5.5)
    intro = parse("C4:1 F4:1 G4:1 C5:1 | D5:1! C5:1 A4:1! G4:1 |", 0, vel=0.5)
    stanza = parse("""
        A4:1! A4:.5 C5:.5 D5:.5! F5:.5 F5:.5! D5:.5 | C5:1! C5:.5 D5:.5 C5:2! |
        A4:1! A4:.5 C5:.5 D5:.5! F5:.5 F5:.5! D5:.5 | C5:1! C5:.5 D5:.5 C5:2! |
        C5:1! C5:1! C5:1! A4:.5 C5:.5 | D5:1! D5:1! C5:2! |
        A4:1! G4:.5 A4:.5 C5:1! A4:.5 G4:.5 | F4:1! F4:.5 G4:.5 F4:2! |
        A4:.5! G4:.5 F4:.5! A4:.5 G4:1.5! A4:.5 | C5:1! D5:.5 F5:.5 C5:2! |
        G4:1! A4:.5 C5:.5 G4:.5! A4:.5 F4:.5! D4:.5 | C4:2! D4:1! F4:1! |
        G4:1.5! A4:.5 F4:.5! G4:.5 F4:.5! D4:.5 | C4:2! r:2 |
    """, 8, vel=0.68)
    inter = parse("F5:1! D5:1! C5:1! A4:1! | G4:1! A4:1! C5:2! |", 64, vel=0.56)
    second = parse("""
        C5:1!> C5:1! C5:1! A4:.5! C5:.5 | D5:1! D5:1! C5:1! A4:1! |
        A4:1! G4:.5! A4:.5 C5:1! A4:.5! G4:.5 | F4:1! F4:.5 G4:.5 F4:1! C5:1! |
        A4:.5! G4:.5 F4:.5! A4:.5 G4:1.5! A4:.5 | C5:1! D5:.5! F5:.5 C5:2! |
        G4:1! A4:.5! C5:.5 G4:.5! A4:.5 F4:.5! D4:.5 | C4:1! C5:1! D4:1! F4:1! |
        G4:1.5! A4:.5 F4:.5! G4:.5 F4:.5! D4:.5 | C4:2! C5:2!> |
    """, 72, vel=0.84)
    coda = parse("F5:2! C5:2! | F4+C5+F5+A5:4 |", 112, vel=0.62)

    zither = lambda part, g, **k: song.play('zither', S.zither, part, gain=g, pan=-0.1, rev=0.26, dly=0.05, **k)
    flute = lambda part, g, t=12: song.play('flute', S.bamboo_flute, part, gain=g, pan=0.16, rev=0.42, dly=0.06, humanize=0.0, gate=0.97, transpose=t, record=False)
    zither(intro, 0.72)
    zither(stanza, 0.92)
    zither(inter, 0.8)
    zither(second, 0.95)
    zither(coda, 0.85, strum=0.05)
    # the flute joins for the second half of the first stanza, then carries the second an octave up
    flute([n for n in stanza if n.beat >= 24], 0.3)
    flute(second, 0.46)
    flute([n for n in coda if n.beat < 116], 0.36)
    # sixteenth-note flourishes (up the pentatonic) into the interlude and the second stanza
    run = 'C4 D4 F4 G4 A4 C5 D5 F5 G5 A5 C6 D6'.split()
    for start, k in ((2.5, 6), (61, 12), (70.5, 6), (109.5, 10)):
        song.play('flourish', S.zither, parse(' '.join(f'{n}:.125' for n in run[-k:]), start, vel=0.4, check_bars=False), gain=0.4, pan=-0.3, rev=0.4, gate=3.0)
    # a second zither answers low while the tune holds its long notes
    song.play('zither_low', S.zither, parse("r:2 F4:.5 G4:.5 C5:1 |", 12, vel=0.42), gain=0.42, pan=-0.4, rev=0.3)
    song.play('zither_low', S.zither, parse("r:2 G4:.5 F4:.5 D4:1 |", 20, vel=0.42), gain=0.42, pan=-0.4, rev=0.3)
    song.play('zither_low', S.zither, parse("r:2 A4:.5 F4:.5 C4:1 |", 36, vel=0.42), gain=0.42, pan=-0.4, rev=0.3)

    p1, p2 = prog(STANZA), prog(STANZA[4:])
    harp = lambda f, d, v: S.pluck(f, d, v, bright=0.26)
    song.play('harp', harp, ripple(p1, 8, 0.42), gain=0.5, pan=0.3, rev=0.32, humanize=0.006)
    song.play('harp', harp, ripple(prog(['Bb F', 'C C']), 64, 0.4), gain=0.5, pan=0.3, rev=0.36, humanize=0.006)
    song.play('harp', harp, ripple(p2, 72, 0.55, (0, 2, 1, 3)), gain=0.56, pan=0.3, rev=0.3, humanize=0.006)
    st = lambda part, g: song.play('strings', S.strings, part, gain=g, pan=0.1, rev=0.55, humanize=0.0, gate=1.0, spread=0.5)
    st(parse("C4+F4:4 | C4+G4:4 |", 0, vel=0.34), 0.22)
    st(held(p1[8:], 24, 0.4), 0.22)
    st(held(prog(['Bb F', 'C C']), 64, 0.42), 0.26)
    st(held(p2, 72, 0.62), 0.27)
    st(parse("A3+C4+F4:4 | A3+C4+F4+A4:6", 112, vel=0.5), 0.26)
    song.play('cello', S.strings, roots(p1[8:], 24, 0.42), gain=0.34, pan=-0.05, rev=0.4, humanize=0.0, gate=1.0)
    song.play('cello', S.strings, roots(prog(['Bb F', 'C C']) + p2, 64, 0.58), gain=0.42, pan=-0.05, rev=0.4, humanize=0.0, gate=1.0)
    song.play('cello', S.strings, parse("F2:4 | F2:6", 112, vel=0.5), gain=0.4, pan=-0.05, rev=0.4, humanize=0.0, gate=1.0)

    song.hit(S.count_tick, [-4, -3, -2], gain=0.2, rev=0.25, pitch=1046.5)
    song.hit(S.count_tick, [-1], gain=0.22, rev=0.25, pitch=1396.9)
    song.hit(S.wind_chime, [0.5], gain=0.3, pan=0.35, rev=0.5, seed=2)
    song.hit(S.wind_chime, [62.5], gain=0.36, pan=-0.3, rev=0.5, seed=6)
    song.hit(S.wind_chime, [116], gain=0.36, pan=0.2, rev=0.5, seed=9)
    for b in range(24, 60, 4):
        song.hit(S.wood_block, [b + 1, b + 3], gain=0.13, pan=0.3, rev=0.3, f=1046.5)
        song.hit(S.soft_kick, [b], gain=0.3, rev=0.15)
    for b in range(72, 112, 4):
        song.hit(S.soft_kick, [b, b + 2.5], gain=0.46, rev=0.14)
        song.hit(S.tom, [b + 2], gain=0.2, pan=-0.15, rev=0.3, f=87.3)
        song.hit(S.wood_block, [b + 1, b + 3], gain=0.18, pan=0.3, rev=0.28, f=1046.5)
        song.hit(S.wood_block, [b + 1.5, b + 3.75], gain=0.09, pan=0.42, rev=0.28, f=1396.9)
        song.hit(S.shaker, [b + i * 0.5 for i in range(8)], gain=0.055, pan=-0.35, rev=0.2, jitter=0.004)
    song.hit(S.sub_boom, [72, 116], gain=0.34, rev=0.2, f=43.65)
    song.cues(S.glass_cue, gain=0.25, pan=0.05, rev=0.28, transpose=12, lo=76, hi=98)
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '推窗', 'en': 'Opening the shutters'}, 'checkpoint': True},
    {'beat': 8, 'id': 'A1', 'name': {'zh': '水巷 · 起', 'en': 'Waterway · first line'}, 'checkpoint': True},
    {'beat': 24, 'id': 'A2', 'name': {'zh': '花香 · 承', 'en': 'Fragrance · third line'}, 'checkpoint': True},
    {'beat': 40, 'id': 'A3', 'name': {'zh': '石桥 · 转', 'en': 'Stone bridge · turn'}, 'checkpoint': True},
    {'beat': 52, 'id': 'A4', 'name': {'zh': '归舟 · 合', 'en': 'Boats home · close'}, 'checkpoint': True},
    {'beat': 64, 'id': 'INTER', 'name': {'zh': '涟漪', 'en': 'Ripples'}, 'checkpoint': True},
    {'beat': 72, 'id': 'B1', 'name': {'zh': '满园花开', 'en': 'The whole garden'}, 'checkpoint': True},
    {'beat': 88, 'id': 'B2', 'name': {'zh': '月门 · 再现', 'en': 'Moon gates'}, 'checkpoint': True},
    {'beat': 100, 'id': 'B3', 'name': {'zh': '花落满舟', 'en': 'Petals on the boats'}, 'checkpoint': True},
    {'beat': 112, 'id': 'CODA', 'name': {'zh': '远山', 'en': 'Far hills'}, 'checkpoint': False},
]

CUES = [
    {'beat': -4, 'type': 'light', 'value': 0.0},
    {'beat': 8, 'type': 'bloom', 'zone': 0},
    {'beat': 24, 'type': 'light', 'value': 0.35},
    {'beat': 24, 'type': 'bloom', 'zone': 1},
    {'beat': 40, 'type': 'bloom', 'zone': 2},
    {'beat': 64, 'type': 'light', 'value': 0.5},
    {'beat': 72, 'type': 'bloom', 'zone': 3},
    {'beat': 74, 'type': 'light', 'value': 0.9},
    {'beat': 88, 'type': 'bloom', 'zone': 4},
    {'beat': 112, 'type': 'light', 'value': 1.0},
    {'beat': 112, 'type': 'pavilion', 'value': 1},
    {'beat': 116, 'type': 'finale', 'value': 1},
]


LIGHT = {
    'lead': {'timbre': 'zither', 'gain': 1.0, 'pan': 0.0, 'send': 0.28, 'range': (69, 91)},
    'keep': {
        'harp': {'timbre': 'harp', 'gain': 0.24, 'pan': -0.2, 'send': 0.25},
        'cello': {'timbre': 'bass', 'gain': 0.28, 'send': 0.1, 'transpose': 12},
        'flourish': {'timbre': 'zither', 'gain': 0.3, 'pan': 0.25, 'send': 0.35},
        'zither_low': {'timbre': 'harp', 'gain': 0.26, 'pan': 0.1, 'send': 0.25},
    },
    'backing': 2.3,
    'reverb': {'wet': 0.24, 'room': 0.85, 'damp': 0.4},
    'countin': ['F5', 'F5', 'F5', 'C6'],
    'chord': ['F4', 'A4', 'C5', 'F5'],
}


def main():
    song = build()
    ir = S.reverb_ir(rt60=2.8, predelay=0.025, damping=0.55, seed=17)
    rides = [(-4, 2.5), (8, 2.8), (22, 2.8), (24, 1.0), (60, 1.2), (64, 0.8), (70, 0.5), (72, 0.0), (100, 0.8), (112, 0.8), (118, 0.0)]
    files, stats = render(song, ir, OUT, BUILD, rev_gain=0.85, air_db=5.0, air_hz=5500, mud_db=-1.0, mud_hz=320, low_db=2.0, low_hz=130, presence_db=0.8, width=1.2, rides=rides)
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=4.0,
        tolerance=[(0, 150), (24, 145), (64, 150), (72, 135), (112, 150)],
        phrases=PHRASES, pickups=auto_pickups(song, 116, 24), cues=CUES, finish_beat=116,
        names={'zh': '茉莉水巷', 'en': 'Jasmine Waterway'},
        meta={'key': 'F pentatonic', 'melody': 'Mo Li Hua (Qing-dynasty folk song), traditional, public domain',
              'composer': 'Traditional melody; arranged and procedurally rendered by the Resonant Atlas project',
              'instruments': ['zither', 'bamboo flute', 'harp', 'string ensemble', 'wood blocks'],
              'difficulty': 2, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    write_score(song, os.path.join(ROOT, 'music', 'scores', 'jasmine.score.json'),
                {'title': 'Jasmine Waterway', 'key': 'F pentatonic', 'form': 'Intro2 A14 Inter2 A\'10 Coda1'})
    print(song.id, 'turns', len(song.turns), stats)
    for row in balance_report(song):
        print('  stem %-14s rms %6.1f dB  peak %6.1f dB  active %3d%%' % row)
    return stats


if __name__ == '__main__':
    main()
