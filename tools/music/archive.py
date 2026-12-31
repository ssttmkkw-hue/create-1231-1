"""World 3 — Aurora Archive / 极光档案馆.

Original composition: D minor, 132 BPM, 4/4, 48 bars (+1 bar count-in).
Electronic / chamber hybrid: a cello-like lead over synth arpeggios, pulsing analog bass,
string ensemble, bells and a four-on-the-floor kit.
Form: Intro 4 · A 8 (cello theme) · B 8 (arpeggio lead) · C 8 (weightless break)
      · Build 4 · D 12 (theme an octave up, full kit, final ascent) · Coda 4.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import synth as S
from score import Song, parse, render, write_chart, write_score, balance_report, auto_pickups

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'levels', 'archive')
BUILD = os.path.join(ROOT, 'build', 'audio')

# chord -> (bass root, arpeggio tones, pad triad)
CH = {
    'Dm': ('D2', ['D4', 'F4', 'A4', 'D5'], 'D3+F3+A3'),
    'Bb': ('A#1', ['D4', 'F4', 'A#4', 'D5'], 'D3+F3+A#3'),
    'F': ('F2', ['C4', 'F4', 'A4', 'C5'], 'C3+F3+A3'),
    'C': ('C2', ['C4', 'E4', 'G4', 'C5'], 'C3+E3+G3'),
    'Gm': ('G1', ['D4', 'G4', 'A#4', 'D5'], 'D3+G3+A#3'),
    'A': ('A1', ['C#4', 'E4', 'A4', 'C#5'], 'C#3+E3+A3'),
}


def bars(names, start):
    return [(n, start + 4 * i) for i, n in enumerate(names)]


def arp(prog, step=0.5, order=(0, 1, 2, 3, 2, 1), vel=0.5, octave=0, accent=4):
    txt = []
    for name, _b in prog:
        tones = CH[name][1]
        n = int(round(4 / step))
        for i in range(n):
            t = tones[order[i % len(order)]]
            t = t[:-1] + str(int(t[-1]) + octave)
            txt.append(f'{t}:{step}' + ('>' if i % accent == 0 else ''))
    return parse(' '.join(txt), prog[0][1], vel=vel, check_bars=False)


def pulse_bass(prog, step=0.5, vel=0.7, skip_downbeat=False):
    txt = []
    for name, _b in prog:
        root = CH[name][0]
        for i in range(int(round(4 / step))):
            if skip_downbeat and (i * step) % 1 == 0:
                txt.append(f'r:{step}')
            else:
                txt.append(f'{root}:{step}')
    return parse(' '.join(txt), prog[0][1], vel=vel, check_bars=False)


def pads(prog, vel=0.5, beats=4):
    return parse(' '.join(f'{CH[n][2]}:{beats}' for n, _b in prog), prog[0][1], vel=vel, check_bars=False)


def build():
    song = Song('archive', bpm=132, total_beats=192, tail_sec=5.5)

    # ---------------------------------------------------------------- melody
    intro = parse("D4:2 A4:2 | A4:2! D5:2! | F5:4! | E5:2! C5:2! |", 0, vel=0.6)
    theme_a = parse("""
        D4:2! F4:1! A4:1! | A#4:3! A4:1! | F4:2! A4:1! C5:1! | E5:3! D5:1 |
        D5:2! A4:1! F4:1! | G4:1.5! F4:1.5! D4:1! | G4:2! A#4:1! D5:1! | C#5:2! E5:2! |
    """, 16, vel=0.78)
    lead_b = parse("""
        D5:1! A4:.5 D5:.5 F5:1! A5:1! | A#5:1.5! F5:1.5! D5:1! | C5:1! F5:.5 A5:.5 C6:1! A5:1! | G5:1.5! E5:1.5! C5:1! |
        A#4:1! D5:.5 G5:.5 A#5:1! D6:1! | A5:1.5! F5:1.5! D5:1! | A#4:1! D5:1! F5:1! A#5:1! | A5:2! C#5:1! E5:1!> |
    """, 48, vel=0.74)
    float_c = parse("""
        D5:4! | E5:2! G5:2 | F5:4! | A4:2! D5:2! | A#4:4! | C#5:2! E5:2 | D5:2! F5:2! | E5:1! G5:1! C6:2! |
    """, 80, vel=0.6)
    build_up = parse("G5:2! A#5:2! | A5:2! C#6:2! | D6:1! A#5:1! F5:1! A#5:1! | E6:1! C6:1! G5:1! r:1 |", 112, vel=0.8)
    climax_d = parse("""
        D5:2!> F5:1! A5:1! | A#5:2! A5:1! F5:1! | F5:1! A5:1! C6:2! | E6:2! D6:1! C6:1! |
        D6:1! A5:1! F5:1! A5:1! | G5:1.5! F5:1.5! D5:1! | G5:1! A#5:1! D6:1! G6:1! | A6:2!> E6:1! C#6:1! |
        D6:1! A5:1! D6:1! F6:1! | A#5:1.5! D6:1.5! F6:1! | E6:1! G6:1! E6:1! C6:1! | D6:4!> |
    """, 128, vel=0.9)
    coda = parse("A5:2! F5:2! | D5:4! | D4+A4+D5+F5:8", 176, vel=0.7)

    cello = lambda part, g, t=0: song.play('cello_lead', S.cello_lead, part, gain=g, pan=-0.08, rev=0.3, dly=0.08, humanize=0.0, gate=0.97, transpose=t)
    bell = lambda part, g, name='bell': song.play(name, S.sine_bell, part, gain=g, pan=0.2, rev=0.45, dly=0.2)
    lead_arp = lambda part, g, name='arp_lead': song.play(name, S.synth_arp, part, gain=g, pan=0.1, rev=0.2, dly=0.25, humanize=0.0)

    bell(intro, 0.9, 'bell_lead')
    cello(theme_a, 0.72)
    lead_arp(lead_b, 1.0)
    bell(lead_b, 0.3)
    bell(float_c, 0.9, 'bell_lead')
    cello(float_c, 0.45, -12)
    lead_arp(build_up, 0.9)
    cello(climax_d, 0.72)
    lead_arp(climax_d, 0.55, 'arp_double')
    cello(coda, 0.65)
    bell(coda, 0.5)

    # --------------------------------------------------------------- harmony
    p_intro = bars(['Dm', 'Dm', 'Bb', 'C'], 0)
    p_a = bars(['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A'], 16)
    p_b = bars(['Dm', 'Bb', 'F', 'C', 'Gm', 'Dm', 'Bb', 'A'], 48)
    p_c = bars(['Bb', 'C', 'Dm', 'Dm', 'Gm', 'A', 'Bb', 'C'], 80)
    p_bu = bars(['Gm', 'A', 'Bb', 'C'], 112)
    p_d = bars(['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'C', 'Dm'], 128)
    p_coda = bars(['Bb', 'Dm'], 176)

    def arps(part, g, pan=-0.25):
        song.play('arp', S.synth_arp, part, gain=g * 1.5, pan=pan, rev=0.22, dly=0.3, humanize=0.0, gate=0.7)

    arps(arp(p_intro, 0.5, vel=0.45), 0.5)
    arps(arp(p_a, 0.5, vel=0.42), 0.42)
    arps(arp(p_b, 0.25, order=(0, 2, 1, 3, 2, 3, 1, 2), vel=0.4, octave=-1), 0.34)
    arps(arp(p_c, 1.0, order=(0, 2, 3, 1), vel=0.35, octave=1), 0.3, pan=0.3)
    arps(arp(p_bu, 0.5, vel=0.45), 0.42)
    arps(arp(p_d, 0.25, order=(0, 2, 1, 3, 2, 3, 1, 2), vel=0.45, octave=-1), 0.36)
    arps(arp(p_d, 0.5, vel=0.4, octave=1), 0.2, pan=0.3)
    arps(arp(p_coda, 1.0, order=(0, 1, 2, 3), vel=0.4), 0.36)

    bass = lambda part, g=0.42: song.play('analog_bass', S.analog_bass, part, gain=g, pan=0.0, rev=0.03, humanize=0.0, gate=0.8)
    bass(parse("D2:4 | D2:4 | A#1:4 | C2:4 |", 0, vel=0.55), 0.36)
    bass(pulse_bass(p_a, 1.0, 0.6), 0.38)
    bass(pulse_bass(p_b, 0.5, 0.7, skip_downbeat=True), 0.42)   # off-beat pulse: pumps against the kick
    bass(parse("A#1:4 | C2:4 | D2:4 | D2:4 | G1:4 | A1:4 | A#1:4 | C2:4 |", 80, vel=0.5), 0.34)
    bass(pulse_bass(p_bu, 0.5, 0.65), 0.38)
    bass(pulse_bass(p_d, 0.5, 0.75, skip_downbeat=True), 0.46)
    bass(parse("A#1:4 | D2:4 | D2:8", 176, vel=0.7), 0.42)

    pad = lambda part, g: song.play('pad', S.pad, part, gain=g, pan=0.0, rev=0.5, humanize=0.0, gate=1.0, spread=0.4)
    pad(pads(p_intro, 0.5), 0.5)
    pad(pads(p_a, 0.5), 0.42)
    pad(pads(p_b, 0.45), 0.3)
    pad(pads(p_c, 0.55), 0.5)
    pad(pads(p_bu, 0.55), 0.4)
    pad(pads(p_d, 0.55), 0.3)
    pad(parse("D3+F3+A#3:4 | D3+F3+A3:4 | D3+A3+D4+F4:8", 176, vel=0.6), 0.45)

    # chamber strings: sustained in the break, rhythmic lift in the climax
    strings = lambda part, g: song.play('strings', S.strings, part, gain=g, pan=0.15, rev=0.5, humanize=0.0, gate=1.0, spread=0.5)
    strings(parse("F4+A#4+D5:4 | E4+G4+C5:4 | F4+A4+D5:4 | F4+A4+D5:4 | G4+A#4+D5:4 | E4+A4+C#5:4 | F4+A#4+D5:4 | G4+C5+E5:4 |", 80, vel=0.5), 0.3)
    strings(parse("""A4+D5+F5:4 | A#4+D5+F5:4 | A4+C5+F5:4 | G4+C5+E5:4 | A4+D5+F5:4 | A#4+D5+F5:4 | A#4+D5+G5:4 | A4+C#5+E5:4 |
                     A4+D5+F5:4 | A#4+D5+F5:4 | G4+C5+E5:4 | A4+D5+F5:4 |""", 128, vel=0.7), 0.3)
    strings(parse("A#3+D4+F4:4 | A3+D4+F4:4 | A3+D4+F4+A4:8", 176, vel=0.55), 0.3)

    # the last ascent opens upwards: the string chords again, an octave higher and very light
    strings(parse("A5+D6:4 | A#5+D6:4 | G5+C6:4 | A5+D6:4 |", 160, vel=0.5), 0.13)

    # ------------------------------------------------------------------- kit
    song.hit(S.count_tick, [-4, -3, -2], gain=0.22, rev=0.3, pitch=1175.0)
    song.hit(S.count_tick, [-1], gain=0.24, rev=0.3, pitch=1568.0)

    def kit(first, n_bars, kick=0.6, clap=0.3, hat=0.1, shaker=0.0, four=True):
        for b in range(n_bars):
            o = first + 4 * b
            song.hit(S.kick, [o + i for i in range(4)] if four else [o, o + 2.5], gain=kick, rev=0.03)
            if clap:
                song.hit(S.clap, [o + 1, o + 3], gain=clap, pan=0.05, rev=0.22)
            if hat:
                song.hit(S.hat, [o + i + 0.5 for i in range(4)], gain=hat, pan=0.3, rev=0.08)
            if shaker:
                song.hit(S.shaker, [o + i * 0.25 for i in range(16)], gain=shaker, pan=-0.3, rev=0.1, jitter=0.002)

    song.hit(S.hat, [8 + i for i in range(8)], gain=0.07, pan=0.3, rev=0.1)
    kit(16, 8, kick=0.5, clap=0.0, hat=0.08, four=False)
    song.hit(S.riser, [44], gain=0.14, rev=0.3, seconds=4 * song.spb)
    song.hit(S.sub_boom, [48], gain=0.5, rev=0.1)
    kit(48, 8, kick=0.62, clap=0.3, hat=0.11)
    # break: only a heartbeat and bells
    song.hit(S.sub_boom, [80], gain=0.5, rev=0.15)
    song.hit(S.soft_kick, [80 + 4 * i for i in range(8)], gain=0.34, rev=0.2)
    song.hit(S.shaker, [96 + i * 0.5 for i in range(32)], gain=0.05, pan=-0.3, rev=0.15, jitter=0.003)
    # build: kick density doubles, snare roll, riser, one beat of air before the drop
    song.hit(S.kick, [112 + i for i in range(8)], gain=0.5, rev=0.03)
    song.hit(S.kick, [120 + i * 0.5 for i in range(14)], gain=0.5, rev=0.03)
    for i in range(22):
        song.hit(S.snare, [121.5 + i * 0.25], gain=0.08 + 0.012 * i, pan=0.0, rev=0.2)
    song.hit(S.riser, [112], gain=0.24, rev=0.35, seconds=15 * song.spb)
    song.hit(S.sub_boom, [128], gain=0.6, rev=0.12)
    kit(128, 12, kick=0.68, clap=0.34, hat=0.12, shaker=0.045)
    song.hit(S.tom, [174.5, 175, 175.5], gain=0.4, pan=-0.2, rev=0.25, f=98.0)
    song.hit(S.sub_boom, [176, 184], gain=0.5, rev=0.15)
    song.hit(S.kick, [176, 180], gain=0.55, rev=0.08)
    song.hit(S.hat, [176 + i + 0.5 for i in range(8)], gain=0.06, pan=0.3, rev=0.15)

    # turn cue: a short tuned pulse on every authored turn
    song.cues(S.pulse_cue, gain=0.26, pan=0.05, rev=0.22, transpose=12, lo=74, hi=98)
    return song


PHRASES = [
    {'beat': 0, 'id': 'INTRO', 'name': {'zh': '星门 · 引子', 'en': 'Star gate · intro'}, 'checkpoint': True},
    {'beat': 16, 'id': 'A1', 'name': {'zh': '弦歌 · 主题', 'en': 'String song · theme'}, 'checkpoint': True},
    {'beat': 32, 'id': 'A2', 'name': {'zh': '主题 · 应答', 'en': 'Theme · answer'}, 'checkpoint': True},
    {'beat': 48, 'id': 'B1', 'name': {'zh': '琶音长廊', 'en': 'Arpeggio gallery'}, 'checkpoint': True},
    {'beat': 64, 'id': 'B2', 'name': {'zh': '长廊 · 攀升', 'en': 'Gallery · climb'}, 'checkpoint': True},
    {'beat': 80, 'id': 'C1', 'name': {'zh': '失重 · 间奏', 'en': 'Weightless · break'}, 'checkpoint': True},
    {'beat': 96, 'id': 'C2', 'name': {'zh': '间奏 · 星图', 'en': 'Break · star chart'}, 'checkpoint': True},
    {'beat': 112, 'id': 'BUILD', 'name': {'zh': '蓄势', 'en': 'Build'}, 'checkpoint': True},
    {'beat': 128, 'id': 'D1', 'name': {'zh': '极光 · 高潮', 'en': 'Aurora · climax'}, 'checkpoint': True},
    {'beat': 144, 'id': 'D2', 'name': {'zh': '高潮 · 回旋', 'en': 'Climax · turn'}, 'checkpoint': True},
    {'beat': 160, 'id': 'D3', 'name': {'zh': '最终攀升', 'en': 'Final ascent'}, 'checkpoint': True},
    {'beat': 176, 'id': 'CODA', 'name': {'zh': '天文台 · 尾声', 'en': 'Observatory · coda'}, 'checkpoint': False},
]

CUES = [
    {'beat': -4, 'type': 'aurora', 'value': 0.05},
    {'beat': 16, 'type': 'aurora', 'value': 0.2},
    {'beat': 48, 'type': 'aurora', 'value': 0.5},
    {'beat': 48, 'type': 'pulse', 'value': 1},
    {'beat': 80, 'type': 'aurora', 'value': 0.35},
    {'beat': 80, 'type': 'pulse', 'value': 0},
    {'beat': 80, 'type': 'float', 'value': 1},
    {'beat': 112, 'type': 'aurora', 'value': 0.5},
    {'beat': 128, 'type': 'aurora', 'value': 1.0},
    {'beat': 128, 'type': 'pulse', 'value': 1},
    {'beat': 128, 'type': 'float', 'value': 0},
    {'beat': 128, 'type': 'drop', 'value': 1},
    {'beat': 176, 'type': 'observatory', 'value': 1},
    {'beat': 176, 'type': 'pulse', 'value': 0},
    {'beat': 184, 'type': 'finale', 'value': 1},
]

LIGHT = {
    'lead': {'timbre': 'glass', 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (66, 90)},
    'keep': {
        'analog_bass': {'timbre': 'bass', 'gain': 0.24, 'send': 0.08, 'transpose': 12},
        'pad': {'timbre': 'pad', 'gain': 0.07, 'send': 0.3},
    },
    'backing': 1.95,
    'reverb': {'wet': 0.24, 'room': 0.86, 'damp': 0.4},
    'countin': ['D6', 'D6', 'D6', 'A6'],
    'chord': ['D5', 'F5', 'A5', 'D6'],
}


def main():
    song = build()
    ir = S.reverb_ir(rt60=3.0, predelay=0.025, damping=0.5, seed=9)
    # Fader ride: the verse sits back, the break drops away, the build climbs into the drop.
    rides = [(-4, -2.5), (16, -2.5), (17, -1.5), (48, -1.5), (49, 0.0), (80, 0.0), (81, -3.5), (108, -3.5),
             (112, -2.5), (127.5, 0.5), (128, 3.0), (176, 3.0), (178, 0.5), (192, 0.0)]
    files, stats = render(song, ir, OUT, BUILD, rev_gain=0.85, air_db=7.0, air_hz=4500, mud_db=-3.0, mud_hz=400,
                          width=1.2, rides=rides, presence_db=1.5)
    write_chart(
        song, files, stats, OUT, light=LIGHT,
        units_per_beat=3.3,
        tolerance=[(0, 120), (48, 108), (80, 120), (112, 105), (128, 96), (160, 92), (176, 115)],
        phrases=PHRASES, pickups=auto_pickups(song, 184, 36), cues=CUES, finish_beat=184,
        names={'zh': '极光档案馆', 'en': 'Aurora Archive'},
        meta={'key': 'D minor', 'composer': 'Resonant Atlas project (original, procedurally rendered)',
              'instruments': ['cello-like lead', 'synth arpeggio', 'analog bass', 'string ensemble', 'bells', 'electronic kit'],
              'difficulty': 3, 'headRadius': 0.2, 'finishPadBeats': 3},
    )
    write_score(song, os.path.join(ROOT, 'music', 'scores', 'archive.score.json'),
                {'title': 'Aurora Archive', 'key': 'D minor', 'form': 'Intro4 A8 B8 C8 Build4 D12 Coda4'})
    print(song.id, 'turns', len(song.turns), stats)
    for row in balance_report(song):
        print('  stem %-14s rms %6.1f dB  peak %6.1f dB  active %3d%%' % row)
    return stats


if __name__ == '__main__':
    main()
