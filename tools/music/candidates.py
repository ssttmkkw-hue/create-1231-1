"""Ten candidate tunes for future levels, as light scores to listen to (not levels yet).

Every tune is a melody in the public domain that most people can hum. Each is written here as a
plain melody line over a chord chart; the accompaniment (a soft arpeggio and a bass note per chord)
is generated from the chords, in the same music-box style as worlds 7-9. All tune notes are marked
as taps, so the numbers of `docs/lessons.md` (no tune note handed between track and tap) hold by
construction; a level made from a tune will thin the taps out and has to respect that rule then.

Where a public score was available the notes were checked against it (see SOURCES in each entry);
the rest were written from memory and are marked so.

    python3 tools/music/candidates.py      -> public/tunes/<id>/score.json and public/tunes/index.json
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import light as light_mod
from score import Song, parse, Note
from synth import note_to_midi, midi_to_name

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'public', 'tunes')

PC = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def chord(name):
    """'C', 'Dm', 'G7', 'F#m', 'E5' -> (bass midi, four rising tones from about G3)."""
    root = name[:2] if len(name) > 1 and name[1] in '#b' else name[:1]
    kind = name[len(root):]
    pc = PC[root]
    steps = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], '5': [0, 7]}[kind]
    pcs = [(pc + s) % 12 for s in steps]
    bass = (36 if pc >= 7 else 48) + pc
    tones = []
    m = 55
    while len(tones) < 4:
        if m % 12 in pcs:
            tones.append(m)
        m += 1
    return bass, tones, sorted(set(pcs))


def spans(chart, beats_per_bar):
    """'C | G7 | C:2 G:2' -> [(beat, beats, name)] with whole bars unless a length is given."""
    out = []
    beat = 0.0
    for bar in chart.split('|'):
        items = bar.split()
        if not items:
            continue
        used = 0.0
        for it in items:
            name, _, n = it.partition(':')
            n = float(n) if n else beats_per_bar / len(items)
            out.append((beat + used, n, name))
            used += n
        if abs(used - beats_per_bar) > 1e-6:
            raise ValueError(f'chord bar "{bar}" has {used} beats')
        beat += beats_per_bar
    return out


def accompany(sp, start, figure, step, vel):
    """Arpeggio notes and bass notes for chord spans."""
    arp, bass = [], []
    for b, n, name in sp:
        root, tones, _ = chord(name)
        bass.append(Note(start + b, n, [root], vel + 0.05))
        k = 0
        t = 0.0
        while t < n - 1e-6:
            arp.append(Note(start + b + t, step, [tones[figure[k % len(figure)]]], vel * (1.0 if k % len(figure) == 0 else 0.86)))
            t += step
            k += 1
    return arp, bass


def tune(text, start, bpb, vel):
    """A melody line in which every note is a tap."""
    notes = parse(text, start, beats_per_bar=bpb, vel=vel)
    for n in notes:
        n.turn = True
    return notes


TUNES = [
    dict(
        id='frere', zh='两只老虎', en='Frère Jacques', year='18 世纪', origin='法国儿歌（传统）',
        checked='凭记忆写出（旋律极简单，把握高）', bpm=104, bpb=4, key='C 大调', timbre='musicbox',
        mood='最简单，四个音一句，句句重复——适合做教学关',
        sections=[
            ('C | C', None),
            ('C | C | C | C | C | C | C:2 G:2 | C', "C5:1 D5:1 E5:1 C5:1 | C5:1 D5:1 E5:1 C5:1 | E5:1 F5:1 G5:2 | E5:1 F5:1 G5:2 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | C5:1 G4:1 C5:2 | C5:1 G4:1 C5:2 |"),
            ('C | Am | C | Am | F | C | C:2 G:2 | C', "C5:1 D5:1 E5:1 C5:1 | C5:1 D5:1 E5:1 C5:1 | E5:1 F5:1 G5:2 | E5:1 F5:1 G5:2 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | G5:.5 A5:.5 G5:.5 F5:.5 E5:1 C5:1 | C5:1 G4:1 C5:2 | C5:1 G4:1 C5:2 |"),
        ],
        figure=[0, 1, 2, 3], step=0.5, end='C',
    ),
    dict(
        id='xinnian', zh='新年好', en='Happy New Year (Oh My Darling, Clementine)', year='1884', origin='美国民歌 Clementine（Percy Montrose 1884），中文儿歌《新年好》用的是这个调',
        checked='凭记忆写出（按通行的简谱）', bpm=132, bpb=3, key='C 大调', timbre='glock',
        mood='三拍子，轻快，每句节奏都一样——也可以做教学关或第二关',
        sections=[
            ('C | C', None),
            ('C | C | C | G | G | C | C:1 G:2 | G:1 C:2', "C5:.5 C5:.5 C5:1 G4:1 | E5:.5 E5:.5 E5:1 C5:1 | C5:.5 E5:.5 G5:1 G5:1 | F5:.5 E5:.5 D5:2 | D5:.5 E5:.5 F5:1 F5:1 | E5:.5 D5:.5 E5:1 C5:1 | C5:.5 E5:.5 D5:1 G4:1 | B4:.5 D5:.5 C5:2 |"),
            ('C | Am | C | G | Dm | C | C:1 G:2 | G:1 C:2', "C5:.5 C5:.5 C5:1 G4:1 | E5:.5 E5:.5 E5:1 C5:1 | C5:.5 E5:.5 G5:1 G5:1 | F5:.5 E5:.5 D5:2 | D5:.5 E5:.5 F5:1 F5:1 | E5:.5 D5:.5 E5:1 C5:1 | C5:.5 E5:.5 D5:1 G4:1 | B4:.5 D5:.5 C5:2 |"),
            ('C | C | C | G | G | C | C:1 G:2 | G:1 C:2', "C5:.5 C5:.5 C5:1 G4:1 | E5:.5 E5:.5 E5:1 C5:1 | C5:.5 E5:.5 G5:1 G5:1 | F5:.5 E5:.5 D5:2 | D5:.5 E5:.5 F5:1 F5:1 | E5:.5 D5:.5 E5:1 C5:1 | C5:.5 E5:.5 D5:1 G4:1 | B4:.5 D5:.5 C5:2 |"),
        ],
        figure=[0, 2, 3], step=1, end='C',
    ),
    dict(
        id='auld', zh='友谊地久天长', en='Auld Lang Syne', year='1788', origin='苏格兰民歌（传统曲调）',
        checked='凭记忆写出（五声音阶旋律，把握高）', bpm=88, bpb=4, key='C 大调', timbre='celesta',
        mood='舒缓、温暖，附点节奏；五声音阶，八音盒音色很合适',
        sections=[
            ('C | C:3 G:1', "r:4 | r:3 G4:1 |"),
            ('C | G | C | F | C | G | F:3 G:1 | C', "C5:1.5 C5:.5 C5:1 E5:1 | D5:1.5 C5:.5 D5:1 E5:1 | C5:1.5 C5:.5 E5:1 G5:1 | A5:3 A5:1 | G5:1.5 E5:.5 E5:1 C5:1 | D5:1.5 C5:.5 D5:1 E5:1 | C5:1.5 A4:.5 A4:1 G4:1 | C5:3 A5:1 |"),
            ('C | G | C | F | C | G | F:3 G:1 | C', "G5:1.5 E5:.5 E5:1 C5:1 | D5:1.5 C5:.5 D5:1 A5:1 | G5:1.5 E5:.5 E5:1 G5:1 | A5:3 C6:1 | G5:1.5 E5:.5 E5:1 C5:1 | D5:1.5 C5:.5 D5:1 E5:1 | C5:1.5 A4:.5 A4:1 G4:1 | C5:4 |"),
        ],
        figure=[0, 1, 2, 3], step=0.5, end='C',
    ),
    dict(
        id='sakura', zh='樱花', en='Sakura Sakura', year='江户时代', origin='日本传统民谣',
        checked='凭记忆写出（音阶只有五个音，把握高）', bpm=76, bpb=4, key='A 小调（都节音阶）', timbre='zither',
        mood='慢、空灵、带一点东方的忧伤；适合安静的关或有雾、有遮挡的关',
        sections=[
            ('Am | Am', None),
            ('Am | Am | Am | Am:2 F:2 | Am | Am:2 E5:2 | Am | Am:2 F:2 | Am | Am:2 E5:2 | Am | Am | F | E5',
             "A4:1 A4:1 B4:2 | A4:1 A4:1 B4:2 | A4:1 B4:1 C5:1 B4:1 | A4:1 B4:.5 A4:.5 F4:2 | E4:1 C4:1 E4:1 F4:1 | E4:1 E4:.5 C4:.5 B3:2 | A4:1 B4:1 C5:1 B4:1 | A4:1 B4:.5 A4:.5 F4:2 | E4:1 C4:1 E4:1 F4:1 | E4:1 E4:.5 C4:.5 B3:2 | A4:1 A4:1 B4:2 | A4:1 A4:1 B4:2 | E4:1 F4:1 B4:.5 A4:.5 F4:1 | E4:4 |"),
        ],
        figure=[0, 2, 1, 3], step=1, end='E5',
    ),
    dict(
        id='silent', zh='平安夜', en='Silent Night (Stille Nacht)', year='1818', origin='Franz Xaver Gruber 曲（奥地利）',
        checked='与 Mutopia 乐谱逐音核对', bpm=100, bpb=3, key='C 大调', timbre='celesta',
        mood='摇篮曲一样的三拍子，很慢很静；适合雪景或夜景',
        sections=[
            ('C | C', None),
            ('C | C | C | C | G | G | C | C | F | F | C | C | F | F | C | C | G | G7 | C | C | C | G7 | C | C',
             "G5:1.5 A5:.5 G5:1 | E5:3 | G5:1.5 A5:.5 G5:1 | E5:3 | D6:2 D6:1 | B5:3 | C6:2 C6:1 | G5:3 | A5:2 A5:1 | C6:1.5 B5:.5 A5:1 | G5:1.5 A5:.5 G5:1 | E5:3 | A5:2 A5:1 | C6:1.5 B5:.5 A5:1 | G5:1.5 A5:.5 G5:1 | E5:3 | D6:2 D6:1 | F6:1.5 D6:.5 B5:1 | C6:3 | E6:3 | C6:1 G5:1 E5:1 | G5:1.5 F5:.5 D5:1 | C5:3 | r:3 |"),
        ],
        figure=[0, 1, 2, 3, 2, 1], step=0.5, end='C',
    ),
    dict(
        id='canon', zh='D 大调卡农', en='Canon in D', year='约 1680', origin='Johann Pachelbel 曲（德国）',
        checked='与 Mutopia 乐谱（第一小提琴）逐音核对；只取开头最熟悉的三段', bpm=84, bpb=4, key='D 大调', timbre='musicbox',
        mood='先是一拍一个音的长句，再变成两倍密的流动句——天然的“前段简单、中段变化”',
        sections=[
            ('D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2', None),
            ('D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2', "F#5:1 E5:1 D5:1 C#5:1 | B4:1 A4:1 B4:1 C#5:1 | D5:1 C#5:1 B4:1 A4:1 | G4:1 F#4:1 G4:1 E4:1 |"),
            ('D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2', "D4:.5 F#4:.5 A4:.5 G4:.5 F#4:.5 D4:.5 F#4:.5 E4:.5 | D4:.5 B3:.5 D4:.5 A4:.5 G4:.5 B4:.5 A4:.5 G4:.5 | F#4:.5 D4:.5 E4:.5 C#5:.5 D5:.5 F#5:.5 A5:.5 A4:.5 | B4:.5 G4:.5 A4:.5 F#4:.5 D4:.5 D5:.5 D5:.75 C#5:.25 |"),
            ('D:2 A:2 | Bm:2 F#m:2 | G:2 D:2 | G:2 A:2', "F#5:1 E5:1 D5:1 C#5:1 | B4:1 A4:1 B4:1 C#5:1 | D5:1 C#5:1 B4:1 A4:1 | G4:1 F#4:1 G4:1 E4:1 |"),
        ],
        figure=[0, 1, 2, 3], step=0.5, end='D',
    ),
    dict(
        id='lullaby', zh='摇篮曲（勃拉姆斯）', en="Brahms' Lullaby (Wiegenlied, Op. 49 No. 4)", year='1868', origin='Johannes Brahms 曲（德国）',
        checked='与 Mutopia 乐谱逐音核对（两处装饰音按通行唱法简化）', bpm=92, bpb=3, key='C 大调', timbre='musicbox',
        mood='八音盒里最常见的曲子；三拍子，摇晃感',
        sections=[
            ('C | C', "r:3 | r:2 E5:.5 E5:.5 |"),
            ('C:1 Em:2 | C:1 Em:2 | C:1 Em:2 | Dm:1 G:2 | Dm:1 G:2 | Dm:1 G7:2 | G7 | C:2 C7:1 | F | C | Dm:1 G:2 | C:2 C7:1 | F | C | Dm:1 Em:1 G7:1 | C',
             "G5:1.5 E5:.5 E5:1 | G5:2 E5:.5 G5:.5 | C6:1 B5:1.5 A5:.5 | A5:1 G5:1 D5:.5 E5:.5 | F5:1 D5:1 D5:.5 E5:.5 | F5:2 D5:.5 F5:.5 | B5:.5 A5:.5 G5:1 B5:1 | C6:2 C5:.5 C5:.5 | C6:2 A5:.5 F5:.5 | G5:2 E5:.5 C5:.5 | F5:1 G5:1 A5:1 | G5:2 C5:.5 C5:.5 | C6:2 A5:.5 F5:.5 | G5:2 E5:.5 C5:.5 | F5:1 E5:1 D5:1 | C5:3 |"),
        ],
        figure=[0, 1, 2, 3, 2, 1], step=0.5, end='C',
    ),
    dict(
        id='minuet', zh='G 大调小步舞曲', en='Minuet in G (BWV Anh. 114)', year='约 1725', origin='Christian Petzold 曲，收在《安娜·玛格达莱娜·巴赫笔记本》（过去署名巴赫）',
        checked='与 Mutopia 乐谱逐音核对', bpm=116, bpb=3, key='G 大调', timbre='celesta',
        mood='端正、明亮的三拍子；“一个长音 + 一串跑动”的句型，跑动可以整串交给点击（中高难度）或整串放伴奏',
        sections=[
            ('G | G | C | G | Am | G | D | D | G | G | C | G | Am | G | D | G',
             "D5:1 G4:.5 A4:.5 B4:.5 C5:.5 | D5:1 G4:1 G4:1 | E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 | G5:1 G4:1 G4:1 | C5:1 D5:.5 C5:.5 B4:.5 A4:.5 | B4:1 C5:.5 B4:.5 A4:.5 G4:.5 | F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 | A4:3 | D5:1 G4:.5 A4:.5 B4:.5 C5:.5 | D5:1 G4:1 G4:1 | E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 | G5:1 G4:1 G4:1 | C5:1 D5:.5 C5:.5 B4:.5 A4:.5 | B4:1 C5:.5 B4:.5 A4:.5 G4:.5 | A4:1 B4:.5 A4:.5 G4:.5 F#4:.5 | G4:3 |"),
            ('G | D | G | A | A | A | A | D | G | C | G | D | D | D7 | G:2 D:1 | G',
             "B5:1 G5:.5 A5:.5 B5:.5 G5:.5 | A5:1 D5:.5 E5:.5 F#5:.5 D5:.5 | G5:1 E5:.5 F#5:.5 G5:.5 D5:.5 | C#5:1 B4:.5 C#5:.5 A4:1 | A4:.5 B4:.5 C#5:.5 D5:.5 E5:.5 F#5:.5 | G5:1 F#5:1 E5:1 | F#5:1 A4:1 C#5:1 | D5:3 | D5:1 G4:.5 F#4:.5 G4:1 | E5:1 G4:.5 F#4:.5 G4:1 | D5:1 C5:1 B4:1 | A4:.5 G4:.5 F#4:.5 G4:.5 A4:1 | D4:.5 E4:.5 F#4:.5 G4:.5 A4:.5 B4:.5 | C5:1 B4:1 A4:1 | B4:.5 D5:.5 G4:1 F#4:1 | G4:3 |"),
        ],
        figure=[0, 2, 3], step=1, end='G',
    ),
    dict(
        id='nachtmusik', zh='小夜曲（莫扎特）', en='Eine kleine Nachtmusik, K. 525 (opening)', year='1787', origin='W. A. Mozart 曲（奥地利）',
        checked='与 Mutopia 乐谱（第一小提琴）核对；颤音和倚音按八音盒能弹的样子简化', bpm=126, bpb=4, key='G 大调', timbre='piano',
        mood='精神、跳跃，开头一响就认得；速度快，适合放在后半的关',
        sections=[
            ('G | G | D7 | D7 | G | D7 | G | D7 | G | G:2 D:2',
             "G5:1 r:.5 D5:.5 G5:1 r:.5 D5:.5 | G5:.5 D5:.5 G5:.5 B5:.5 D6:1 r:1 | C6:1 r:.5 A5:.5 C6:1 r:.5 A5:.5 | C6:.5 A5:.5 F#5:.5 A5:.5 D5:1 r:1 | G5:.5 r:.5 G5:1.5 B5:.5 A5:.5 G5:.5 | G5:.5 F#5:.5 F#5:1.5 A5:.5 C6:.5 F#5:.5 | A5:.5 G5:.5 G5:1.5 B5:.5 A5:.5 G5:.5 | G5:.5 F#5:.5 F#5:1.5 A5:.5 C6:.5 F#5:.5 | G5:.5 G5:.5 F#5:.5 F#5:.5 G5:.5 G5:.5 A5:.5 A5:.5 | B5:.5 B5:.5 C6:.5 C6:.5 D6:1 r:1 |"),
            ('G:2 C:2 | D:2 G:2 | D7 | G | G:2 C:2 | D:2 G:2 | D7 | G',
             "D5:2 E5:2 | C5:1 C5:1 B4:1 B4:1 | A4:1 A4:1 G4:.5 F#4:.5 E4:.5 F#4:.5 | G4:.5 r:.5 A4:.5 r:.5 B4:.5 r:1.5 | D5:2 E5:2 | D5:.5 C5:.5 C5:.5 C5:.5 C5:.5 B4:.5 B4:.5 B4:.5 | B4:.5 A4:.5 A4:.5 A4:.5 G4:.5 F#4:.5 E4:.5 F#4:.5 | G4:2 r:2 |"),
        ],
        figure=[0, 2, 1, 2], step=0.5, end='G',
    ),
    dict(
        id='cancan', zh='康康舞曲', en='Can-Can (Galop infernal, from Orphée aux enfers)', year='1858', origin='Jacques Offenbach 曲（法国）',
        checked='凭记忆写出（只取最熟悉的主句，反复四遍）', bpm=138, bpb=4, key='C 大调', timbre='glock',
        mood='最快最闹，压轴用；“两下重拍 + 一串下行”的句型',
        sections=[
            ('C | G7', None),
            ('C:2 Dm:2 | G | Dm:2 G:2 | C:2 G:2', "C5:1 C5:1 D5:.5 F5:.5 E5:.5 D5:.5 | G5:1 G5:1 G5:.5 A5:.5 E5:.5 F5:.5 | D5:1 D5:1 D5:.5 F5:.5 E5:.5 D5:.5 | C5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 |"),
            ('C:2 Dm:2 | G | Dm:2 G:2 | C:2 G:2', "C5:1 C5:1 D5:.5 F5:.5 E5:.5 D5:.5 | G5:1 G5:1 G5:.5 A5:.5 E5:.5 F5:.5 | D5:1 D5:1 D5:.5 F5:.5 E5:.5 D5:.5 | C5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 |"),
            ('C:2 Dm:2 | G | Dm:2 G:2 | C:2 G:2', "C5:1 C5:1 D5:.5 F5:.5 E5:.5 D5:.5 | G5:1 G5:1 G5:.5 A5:.5 E5:.5 F5:.5 | D5:1 D5:1 D5:.5 F5:.5 E5:.5 D5:.5 | C5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 |"),
            ('C:2 Dm:2 | G | Dm:2 G:2 | C:2 G:2', "C5:1 C5:1 D5:.5 F5:.5 E5:.5 D5:.5 | G5:1 G5:1 G5:.5 A5:.5 E5:.5 F5:.5 | D5:1 D5:1 D5:.5 F5:.5 E5:.5 D5:.5 | C5:.5 C6:.5 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 |"),
        ],
        figure=[0, 2, 1, 2], step=0.5, end='C',
    ),
]


# Accompaniment level per tune, set so that the tune sits about 9 dB over it (worlds 7-9 measure 8 dB;
# the meter is tuneOverBackingDb in build/tunes/report.json). The chords should be heard, not guessed.
BACKING = {'frere': 1.46, 'xinnian': 2.48, 'auld': 1.6, 'sakura': 1.7, 'silent': 1.24, 'canon': 1.4, 'lullaby': 1.41, 'minuet': 2.0, 'nachtmusik': 2.1, 'cancan': 2.14}


def build(t):
    bpb = t['bpb']
    beat = 0.0
    lead, arp, bass, harmony = [], [], [], []
    for i, (chart, melody) in enumerate(t['sections']):
        sp = spans(chart, bpb)
        length = sp[-1][0] + sp[-1][1]
        # the accompaniment grows a little with each section
        vel = min(0.56, 0.42 + 0.04 * i)
        a, b = accompany(sp, beat, t['figure'], t['step'], vel)
        arp += a
        if i > 0 or melody is None:
            bass += b
        for b0, n, name in sp:
            harmony.append((beat + b0, name))
        if melody:
            lead += tune(melody, beat, bpb, min(0.8, 0.64 + 0.04 * i))
        beat += length
    root, tones, _ = chord(t['end'])
    final = beat
    arp.append(Note(final, bpb, tones[:3], 0.46))
    bass.append(Note(final, bpb, [root], 0.5))
    harmony.append((final, t['end']))
    song = Song(t['id'], bpm=t['bpm'], beats_per_bar=bpb, countin_beats=1, total_beats=final + bpb, tail_sec=4.0)
    song.play('lead', None, lead)
    song.play('harp', None, arp)
    song.play('bass', None, bass)
    return song, harmony


def main():
    os.makedirs(OUT, exist_ok=True)
    index = []
    for t in TUNES:
        song, harmony = build(t)
        out = os.path.join(OUT, t['id'])
        os.makedirs(out, exist_ok=True)
        root, tones, _ = chord(t['end'])
        cfg = {
            'lead': {'timbre': t['timbre'], 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (69, 91)},
            'keep': {
                'harp': {'timbre': 'pianoAcc' if t['timbre'] == 'piano' else 'harp', 'gain': 0.3, 'pan': -0.18, 'send': 0.28},
                'bass': {'timbre': 'bass', 'gain': 0.3, 'send': 0.1},
            },
            'backing': BACKING.get(t['id'], 1.0),
            'reverb': {'wet': 0.26, 'room': 0.86, 'damp': 0.4},
            'chord': [midi_to_name(m + 12) for m in tones[:3]] + [midi_to_name(tones[0] + 24)],
        }
        info = light_mod.export(song, out, cfg)
        path = os.path.join(out, 'score.json')
        score = json.load(open(path))
        # the chord under every moment, for the pickups: [time, pitch classes]
        score['harmony'] = [[round(song.t(b), 4), chord(name)[2]] for b, name in harmony]
        json.dump(score, open(path, 'w'), separators=(',', ':'))
        times = [x[0] for x in score['turns']]
        gaps = sorted(b - a for a, b in zip(times, times[1:]))
        index.append({
            'id': t['id'], 'zh': t['zh'], 'en': t['en'], 'year': t['year'], 'origin': t['origin'], 'checked': t['checked'],
            'bpm': t['bpm'], 'meter': f"{t['bpb']}/4", 'key': t['key'], 'timbre': t['timbre'], 'mood': t['mood'],
            'seconds': round(score['durationSec'], 1), 'tuneNotes': len(times),
            'notesPerSec': round(len(times) / (times[-1] - times[0]), 2), 'shortestGapMs': round(gaps[0] * 1000),
            'range': list(info['turnRange']),
        })
        print(t['id'], index[-1]['seconds'], 's', len(times), 'notes', index[-1]['notesPerSec'], '/s, shortest gap', index[-1]['shortestGapMs'], 'ms', info['turnRange'])
    json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
