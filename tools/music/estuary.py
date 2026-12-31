"""World 2 — Clockwork Estuary / 潮汐工坊.

Original composition: E dorian, 116 BPM, 4/4, 38 bars (+1 bar count-in).
Marimba lead, plucked strings, analog bass, mechanical percussion (escapement ticks,
pistons, clanks, steam). The signature rhythm is the 3+3+2 "tide" figure.
Form: Intro 4 · A 8 (marimba theme) · B 8 (plucked answer) · Bridge 4 (tide gates)
      · A' 8 (theme with counter-line) · C 4 (clockwork run) · Coda 2.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import synth as S
from score import Song, parse, render, write_chart, write_score, balance_report, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'estuary')
BUILD = os.path.join(ROOT, 'build', 'audio')

# chord name -> (bass root, comping tones)
CH = {
    'Em': ('E2', ['E3', 'G3', 'B3', 'E4']),
    'A': ('A1', ['E3', 'A3', 'C#4', 'E4']),
    'D': ('D2', ['D3', 'F#3', 'A3', 'D4']),
    'Bm': ('B1', ['D3', 'F#3', 'B3', 'D4']),
    'G': ('G1', ['D3', 'G3', 'B3', 'D4']),
    'B': ('B1', ['F#3', 'B3', 'E4', 'F#4']),  # Bsus4: keeps the dorian colour open
}


def bars(progression, start):
    """[(chord, beats)] -> [(chord, start beat, beats)]"""
    out, b = [], start
    for name, beats in progression:
        out.append((name, b, beats))
        b += beats
    return out


def tide_bass(prog, vel=0.7, octave_pop=True):
    """3+3+2 bass figure per bar (or a plain root for half bars)."""
    txt = []
    for name, _b, beats in prog:
        root = CH[name][0]
        up = root[:-1] + str(int(root[-1]) + 1)
        if beats == 4:
            txt.append(f'{root}:1.5 {root}:1.5 {up if octave_pop else root}:1')
        else:
            txt.append(f'{root}:{beats}')
    return parse(' '.join(txt), prog[0][1], vel=vel, check_bars=False)


def comp(prog, pattern, vel=0.5):
    """Off-beat chord stabs. pattern: beats within the bar where a stab lands, with length."""
    txt, cursor, start = [], prog[0][1], prog[0][1]
    for name, b, beats in prog:
        tones = '+'.join(CH[name][1][:3])
        for off, d in pattern:
            if off >= beats:
                continue
            at = b + off
            if at > cursor + 1e-9:
                txt.append(f'r:{at - cursor}')
            txt.append(f'{tones}:{d}')
            cursor = at + d
    return parse(' '.join(txt), start, vel=vel, check_bars=False)


def ostinato(prog, order=(0, 2, 1, 3, 2, 1, 3, 2), vel=0.45, octave=1):
    """Eighth-note marimba machine pattern through the chord tones."""
    txt = []
    for name, _b, beats in prog:
        tones = CH[name][1]
        for i in range(int(beats * 2)):
            n = tones[order[i % len(order)] % len(tones)]
            n = n[:-1] + str(int(n[-1]) + octave)
            txt.append(f'{n}:.5')
    return parse(' '.join(txt), prog[0][1], vel=vel, check_bars=False)


def build():
    song = Song('estuary', bpm=116, total_beats=152, tail_sec=5.0)

    # ---------------------------------------------------------------- melody
    intro = parse("""
        E4:1 B4:1 E5:2 | D5:2! B4:2! | E4:1 B4:1 E5:2! | F#5:2! B4:1 D5:1! |
    """, 0, vel=0.62)
    theme = """
        E5:1.5! G5:1.5! B5:1! | A5:1! F#5:1 E5:2! | D5:1.5! F#5:1.5! A5:1! | B5:2! r:1 B4:1! |
        E5:1.5! G5:1.5! B5:1! | C#6:1! B5:1 A5:2! |
    """
    theme_a = parse(theme + "G5:1! F#5:1! E5:1 D5:1! | E5:3! r:1 |", 16, vel=0.74)
    answer_b = parse("""
        C#5:1! E5:.5 A5:1.5! E5:1! | B4:1! E5:1 G5:2! | A4:1! D5:.5 F#5:1.5! D5:1! | E5:2! B4:1 G4:1! |
        B4:1! D5:.5 G5:1.5! B5:1! | A5:1! E5:1 C#5:2! | D5:1! F#5:1! B5:1 A5:1! | F#5:2! B5:2!> |
    """, 48, vel=0.74)
    bridge = parse("E5:4! | D5:2 B4:2! | C#5:4! | B4:1 C#5:1 D5:1! F#5:1! |", 80, vel=0.6)
    theme_a2 = parse(theme + "G5:1! F#5:1! E5:1! D5:1! | E5:2! B5:2! |", 96, vel=0.84)
    run_c = parse("""
        E6:1!> B5:1! G5:1! B5:1! | A5:1.5! C#6:1.5! E6:1! | D6:1! A5:1! F#5:1! A5:1! | B5:1.5! D6:1.5! F#6:1! |
    """, 128, vel=0.9)
    coda = parse("E6:2!> B5:2! | E5+B5+E6:4 |", 144, vel=0.8)

    for part in (intro, theme_a, bridge, theme_a2, run_c, coda):
        song.play('marimba_lead', S.marimba, part, gain=1.0, pan=-0.14, rev=0.22, dly=0.06)
    pluck_lead = lambda f, d, v: S.pluck(f, d, v, bright=0.5)
    song.play('pluck_lead', pluck_lead, answer_b, gain=1.9, pan=0.12, rev=0.2, dly=0.12)
    # octave doubling on the reprise and the run
    song.play('marimba_high', S.marimba, theme_a2, gain=0.42, pan=0.2, rev=0.25, transpose=12, record=False)
    song.play('pluck_double', pluck_lead, run_c, gain=0.9, pan=0.25, rev=0.2, dly=0.1, record=False)

    # counter-line under the reprise (plucked, contrary motion)
    counter = parse("""
        B4:2 G4:2 | E4:2 A4:2 | A4:2 F#4:2 | D4:2 F#4:2 | B4:2 G4:2 | E4:2 A4:2 | B4:2 A4:2 | G4:2 B4:2 |
    """, 96, vel=0.55)
    song.play('pluck_counter', pluck_lead, counter, gain=1.2, pan=0.3, rev=0.25)

    # ------------------------------------------------------------- harmony
    p_intro = bars([('Em', 4)] * 4, 0)
    p_a = bars([('Em', 4), ('A', 4), ('D', 4), ('Bm', 4), ('Em', 4), ('A', 4), ('G', 2), ('D', 2), ('Em', 4)], 16)
    p_b = bars([('A', 4), ('Em', 4), ('D', 4), ('Em', 4), ('G', 4), ('A', 4), ('Bm', 4), ('B', 4)], 48)
    p_br = bars([('Em', 4), ('G', 4), ('A', 4), ('B', 4)], 80)
    p_a2 = bars([('Em', 4), ('A', 4), ('D', 4), ('Bm', 4), ('Em', 4), ('A', 4), ('G', 2), ('D', 2), ('Em', 4)], 96)
    p_c = bars([('Em', 4), ('A', 4), ('D', 4), ('Bm', 4)], 128)

    bass = lambda part, g=0.45: song.play('analog_bass', S.analog_bass, part, gain=g * 0.72, pan=0.0, rev=0.04, humanize=0.0)
    bass(parse("E2:4 | E2:4 | E2:1.5 E2:1.5 E2:1 | E2:1.5 E2:1.5 B1:1 |", 0, vel=0.6), 0.4)
    bass(tide_bass(p_a, 0.72))
    bass(tide_bass(p_b, 0.72))
    bass(parse("E2:4 | G1:4 | A1:4 | B1:2 B1:1 B1:.5 B1:.5 |", 80, vel=0.6), 0.4)
    bass(tide_bass(p_a2, 0.8))
    bass(tide_bass(p_c, 0.85))
    bass(parse("E2:1.5 E2:1.5 E2:1 | E2:4 |", 144, vel=0.8))

    stab = [(1, .5), (2.5, .5)]
    busy = [(.5, .5), (2, .5), (3.5, .5)]
    for prog, pat, v in ((p_a, stab, 0.5), (p_b, stab, 0.45), (p_a2, busy, 0.55), (p_c, busy, 0.6)):
        song.play('pluck_comp', lambda f, d, v_: S.pluck(f, d, v_, bright=0.3), comp(prog, pat, v),
                  gain=0.75, pan=0.28, rev=0.2, strum=0.012)
    song.play('marimba_machine', S.marimba, ostinato(p_b, vel=0.4, octave=0), gain=0.42, pan=-0.3, rev=0.2, humanize=0.003)
    song.play('marimba_machine', S.marimba, ostinato(p_a2, vel=0.42), gain=0.36, pan=-0.3, rev=0.2, humanize=0.003)
    song.play('marimba_machine', S.marimba, ostinato(p_c, vel=0.5), gain=0.4, pan=-0.3, rev=0.2, humanize=0.003)

    # warm air under the bridge and the last chord
    song.play('pad', S.pad, parse("E3+B3+E4:4 | D3+G3+B3:4 | E3+A3+C#4:4 | F#3+B3+E4:4 |", 80, vel=0.5),
              gain=0.4, pan=0.0, rev=0.5, humanize=0.0, gate=1.0)
    song.play('pad', S.pad, parse("E3+B3+E4+G4:6", 146, vel=0.5), gain=0.36, pan=0.0, rev=0.5, humanize=0.0, gate=1.0)

    # --------------------------------------------------- mechanical percussion
    song.hit(S.count_tick, [-4, -3, -2], gain=0.22, rev=0.2, pitch=988.0)
    song.hit(S.count_tick, [-1], gain=0.24, rev=0.2, pitch=1319.0)

    def escapement(first, n_bars, level=0.16):
        for i in range(n_bars * 8):
            song.hit(S.tick_tock, [first + i * 0.5], gain=level * (1.0 if i % 2 == 0 else 0.7), pan=-0.25 if i % 2 == 0 else 0.25,
                     rev=0.12, high=(i % 2 == 0))

    def engine(first, n_bars, kick=0.6, piston=0.3, hat=0.1, clank_every=4):
        for b in range(n_bars):
            o = first + 4 * b
            song.hit(S.kick, [o, o + 1.5], gain=kick * 0.8, rev=0.04)       # locks to the 3+3+2 bass
            song.hit(S.kick, [o + 3], gain=kick * 0.8, rev=0.04)
            song.hit(S.piston, [o + 1, o + 3], gain=piston, pan=0.1, rev=0.18)
            if hat:
                song.hit(S.hat, [o + i * 0.5 + 0.25 for i in range(8)], gain=hat, pan=0.3, rev=0.08, jitter=0.002)
            if clank_every and b % clank_every == 0:
                song.hit(S.clank, [o], gain=0.22, pan=-0.3, rev=0.35, f=392.0 if (b // clank_every) % 2 == 0 else 494.0)

    escapement(0, 4, 0.15)
    song.hit(S.piston, [9, 11, 13, 15], gain=0.2, pan=0.1, rev=0.2)
    song.hit(S.steam, [14.5], gain=0.2, pan=0.2, rev=0.3, seconds=0.7)
    escapement(16, 8, 0.11)
    engine(16, 8, kick=0.55, piston=0.28, hat=0.0)
    escapement(48, 8, 0.1)
    engine(48, 8, kick=0.58, piston=0.3, hat=0.09)
    song.hit(S.steam, [78.5], gain=0.24, pan=-0.2, rev=0.35, seconds=0.75)
    # bridge: the engine idles; two tide gates announce themselves on the downbeats
    escapement(80, 4, 0.13)
    song.hit(S.clank, [80, 88], gain=0.5, pan=0.0, rev=0.45, f=247.0, tau=0.3)
    song.hit(S.sub_boom, [80, 88], gain=0.5, rev=0.1)
    song.hit(S.steam, [80.1, 88.1], gain=0.2, pan=0.2, rev=0.4, seconds=1.0)
    for i in range(8):  # ratchet winding up into the reprise
        song.hit(S.tick_tock, [94 + i * 0.25], gain=0.1 + 0.02 * i, pan=-0.3 + 0.08 * i, rev=0.12, high=True)
    song.hit(S.riser, [92], gain=0.16, rev=0.3, seconds=4 * song.spb)
    escapement(96, 8, 0.1)
    engine(96, 8, kick=0.66, piston=0.34, hat=0.12)
    song.hit(S.steam, [126.5], gain=0.24, pan=0.2, rev=0.35, seconds=0.75)
    escapement(128, 4, 0.1)
    engine(128, 4, kick=0.7, piston=0.36, hat=0.14, clank_every=1)
    song.hit(S.tom, [143, 143.5], gain=0.4, pan=-0.2, rev=0.2, f=98.0)
    song.hit(S.kick, [144, 146], gain=0.7, rev=0.06)
    song.hit(S.clank, [144], gain=0.4, rev=0.45, f=330.0, tau=0.35)
    song.hit(S.clank, [148], gain=0.34, rev=0.5, f=165.0, tau=0.5)
    song.hit(S.sub_boom, [148], gain=0.5, rev=0.1)
    song.hit(S.steam, [148.1], gain=0.22, rev=0.45, seconds=1.6)

    # the harbour fills out when the theme returns: low warmth and a light shaker
    song.play('warmth', S.pad, parse("E3+B3:4 | E3+A3:4 | D3+A3:4 | D3+B3:4 | E3+B3:4 | E3+A3:4 | D3+G3:2 D3+A3:2 | E3+B3:4 | E3+B3:4 | E3+A3:4 | D3+A3:4 | D3+B3:4 |", 96, vel=0.5),
              gain=0.17, rev=0.4, humanize=0.0, gate=1.0, record=False)
    song.hit(S.shaker, [96 + i * 0.5 for i in range(96)], gain=0.05, pan=-0.34, rev=0.15, jitter=0.003)

    # turn cue: one dry wooden knock on every authored turn
    song.cues(S.wood_cue, gain=0.3, pan=0.05, rev=0.16, transpose=12, lo=76, hi=100)
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '启动 · 擒纵', 'en': 'Wind-up · escapement'}, 'checkpoint': True},
    {'beat': 16, 'id': 'A1', 'name': {'zh': '码头 · 主题', 'en': 'Quay · theme'}, 'checkpoint': True},
    {'beat': 32, 'id': 'A2', 'name': {'zh': '主题 · 应答', 'en': 'Theme · answer'}, 'checkpoint': True},
    {'beat': 48, 'id': 'B1', 'name': {'zh': '齿轮廊 · 拨弦', 'en': 'Gear arcade · plucked'}, 'checkpoint': True},
    {'beat': 64, 'id': 'B2', 'name': {'zh': '拨弦 · 攀升', 'en': 'Plucked · climb'}, 'checkpoint': True},
    {'beat': 80, 'id': 'BRIDGE', 'name': {'zh': '潮闸', 'en': 'Tide gates'}, 'checkpoint': True},
    {'beat': 96, 'id': 'A3', 'name': {'zh': '全速 · 再现', 'en': 'Full steam · reprise'}, 'checkpoint': True},
    {'beat': 112, 'id': 'A4', 'name': {'zh': '再现 · 推进', 'en': 'Reprise · drive'}, 'checkpoint': True},
    {'beat': 128, 'id': 'C', 'name': {'zh': '机芯疾走', 'en': 'Clockwork run'}, 'checkpoint': True},
    {'beat': 144, 'id': 'CODA', 'name': {'zh': '潮汐雕塑 · 尾声', 'en': 'Tidal sculpture · coda'}, 'checkpoint': False},
]

CUES = [
    {'beat': -4, 'type': 'steam', 'value': 0.0},
    {'beat': 0, 'type': 'power', 'value': 0.25},
    {'beat': 16, 'type': 'power', 'value': 0.5},
    {'beat': 16, 'type': 'lamps', 'zone': 0},
    {'beat': 48, 'type': 'lamps', 'zone': 1},
    {'beat': 48, 'type': 'power', 'value': 0.65},
    {'beat': 80, 'type': 'gate', 'zone': 0},
    {'beat': 80, 'type': 'tide', 'value': 0.0},
    {'beat': 88, 'type': 'gate', 'zone': 1},
    {'beat': 96, 'type': 'tide', 'value': 1.0},
    {'beat': 96, 'type': 'lamps', 'zone': 2},
    {'beat': 96, 'type': 'power', 'value': 0.85},
    {'beat': 128, 'type': 'power', 'value': 1.0},
    {'beat': 128, 'type': 'lamps', 'zone': 3},
    {'beat': 144, 'type': 'sculpture', 'value': 1},
    {'beat': 148, 'type': 'finale', 'value': 1},
]

SPEED = 3.5 * 116 / 60.0          # units per second
TOLERANCE = [(0, 140), (48, 128), (80, 140), (96, 120), (128, 115), (144, 135)]
GATE_BEATS = [(83.0, 80.0), (91.0, 88.0)]     # (arrival beat, opening beat)
BOLLARD_LANE_MS = 45
BOLLARD_RADIUS = 0.13
HEAD_RADIUS = 0.2
BOLLARD_BEATS = [(29.5, 1), (46.0, -1), (61.5, 1), (74.0, -1), (109.5, 1), (125.0, -1)]   # mid-straight, away from turns


def tolerance_at(beat):
    ms = TOLERANCE[0][1]
    for b, v in TOLERANCE:
        if beat >= b:
            ms = v
    return ms


def obstacles():
    out = []
    # Tide gates: solid until the downbeat clank, 3 beats (1.55 s) before the ribbon arrives.
    for beat, opens in GATE_BEATS:
        out.append({'beat': beat, 'lateral': 0.0, 'radius': 0.0, 'kind': 'gate', 'opensAtBeat': opens,
                    'halfDepth': 0.16, 'halfSpan': 1.4})
    # Mooring bollards stand on long straights, off to one side: static, visible from afar, never
    # random. With the resonance pull a clean player rides within a few centimetres of the centre
    # line; a bollard leaves BOLLARD_LANE_MS of sideways room on its side, so it only catches a
    # ribbon that has been drifting.
    for beat, side in BOLLARD_BEATS:
        lateral = SPEED * BOLLARD_LANE_MS / 1000.0 + BOLLARD_RADIUS + HEAD_RADIUS
        out.append({'beat': beat, 'lateral': round(side * lateral, 3), 'radius': BOLLARD_RADIUS, 'kind': 'bollard'})
    return out


LIGHT = {
    'lead': {'timbre': 'marimba', 'gain': 1.0, 'pan': 0.0, 'send': 0.24, 'range': (64, 88)},
    'keep': {
        'analog_bass': {'timbre': 'bass', 'gain': 0.26, 'send': 0.08, 'transpose': 12},
        'pluck_comp': {'timbre': 'harp', 'gain': 0.2, 'pan': 0.25, 'send': 0.2},
        'pluck_counter': {'timbre': 'kalimba', 'gain': 0.3, 'pan': -0.3, 'send': 0.3},
    },
    'backing': 0.9,
    'reverb': {'wet': 0.18, 'room': 0.72, 'damp': 0.4},
    'countin': ['E5', 'E5', 'E5', 'B5'],
    'chord': ['E5', 'G5', 'B5', 'E6'],
}


def main():
    song = build()
    ir = S.reverb_ir(rt60=1.5, predelay=0.012, damping=0.45, seed=5)
    files, stats = render(song, ir, OUT, BUILD, rev_gain=0.8, air_db=5.5, air_hz=5000, low_db=-2.0, low_hz=90, width=1.6, presence_db=1.2,
                          rides=[(-4, -0.5), (16, 0.0), (48, 0.4), (64, 1.0), (79, 1.0), (81, -1.0), (94, -0.5), (96, 0.6), (128, 1.2), (144, 1.2), (150, 0.5)])
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.5,
        tolerance=TOLERANCE,
        phrases=PHRASES, pickups=auto_pickups(song, 148, 28, avoid=[b for b, _ in GATE_BEATS] + [b for b, _ in BOLLARD_BEATS]),
        cues=CUES, finish_beat=148, obstacles=obstacles(),
        names={'zh': '潮汐工坊', 'en': 'Clockwork Estuary'},
        meta={'key': 'E dorian', 'composer': 'Resonant Atlas project (original, procedurally rendered)',
              'instruments': ['marimba', 'plucked strings', 'analog bass', 'mechanical percussion', 'pad'],
              'difficulty': 2, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    write_score(song, os.path.join(ROOT, 'music', 'scores', 'estuary.score.json'),
                {'title': 'Clockwork Estuary', 'key': 'E dorian', 'form': 'Intro4 A8 B8 Bridge4 A\'8 C4 Coda2'})
    print(song.id, 'turns', len(song.turns), stats)
    for row in balance_report(song):
        print('  stem %-16s rms %6.1f dB  peak %6.1f dB  active %3d%%' % row)
    return stats


if __name__ == '__main__':
    main()
