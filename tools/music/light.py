"""Light score export: the notes the game renders in the browser (src/audio/synth.ts).

The studio mixes of rounds 1-3 layered ten or more voices, noise percussion and bus processing. Play-
testing by a person showed that this was the wrong direction for a one-tap game: the music felt heavy
and a tap had nothing to do with it. The light score keeps the tune and a sparse accompaniment, all
in clean struck or plucked colours, and hands every tune note that sits on a turn to the player:
the track plays the rest, the tap plays that note.

A level describes its light arrangement with a dict:

    LIGHT = {
        'lead': {'timbre': 'musicbox', 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (72, 91)},
        'keep': {'piano_left': {'timbre': 'harp', 'gain': 0.4, 'pan': -0.2, 'send': 0.25}},
        'reverb': {'wet': 0.2, 'room': 0.8, 'damp': 0.35},
        'countin': ['C6', 'C6', 'C6', 'G6'],
        'chord': ['C5', 'E5', 'G5', 'C6'],
    }

  lead    colour of the tune. Every voice that carries turns is a tune voice; each is moved by whole
          octaves (the same shift for all its notes) so that it sits inside 'range'.
  keep    accompaniment voices of the score to keep, with their colour. Everything else is left out.
          Options per voice: transpose (semitones), every (keep one note in N), vel (scale).
  backing one factor on all accompaniment gains: the tune should sit clearly above everything else
          (tools/music/meter.py reports tuneOverBackingDb; aim for 5 dB or more).
  chord   pitches of the closing flourish (played when the level is cleared).
"""
import json
import os

from synth import note_to_midi, midi_to_name

TIMBRE_NAMES = {
    'musicbox': 'music box', 'celesta': 'celesta', 'glock': 'glockenspiel', 'kalimba': 'kalimba',
    'marimba': 'marimba', 'zither': 'zither', 'glass': 'glass bells', 'harp': 'harp', 'felt': 'felt piano', 'bass': 'soft bass', 'pad': 'pad',
    'guitar': 'plucked strings', 'pizz': 'pizzicato bass', 'piano': 'piano', 'pianoAcc': 'piano (left hand)',
}
FREE_RINGING = {'musicbox', 'celesta', 'glock', 'kalimba', 'marimba', 'zither', 'glass', 'guitar', 'piano'}


def _octave_shift(pitches, lo, hi):
    """Whole-octave shift that puts the middle of a voice inside [lo, hi]."""
    mid = sorted(pitches)[len(pitches) // 2]
    centre = (lo + hi) / 2
    shift = 12 * round((centre - mid) / 12)
    while min(pitches) + shift < lo - 7:
        shift += 12
    # the top wins: a tune that is a little low still sings, one that is too high turns shrill
    while max(pitches) + shift > hi + 5:
        shift -= 12
    return shift


def export(song, out_dir, cfg):
    lead = {'timbre': 'musicbox', 'gain': 1.0, 'pan': 0.0, 'send': 0.3, 'range': (72, 91), **cfg.get('lead', {})}
    if lead['timbre'] not in FREE_RINGING:
        raise ValueError(f"lead timbre {lead['timbre']} must ring freely")
    keep = cfg.get('keep', {})
    dump = song.score_dump
    tune_voices = [name for name, notes in dump.items() if any(n.get('turn') for n in notes)]
    for name in keep:
        if name not in dump:
            raise ValueError(f'{song.id}: unknown voice {name} in LIGHT.keep')
        if name in tune_voices:
            raise ValueError(f'{song.id}: {name} carries turns; it is a tune voice already')
    lo, hi = lead['range']
    shifts = {}
    for name in tune_voices:
        pitches = [note_to_midi(p) for n in dump[name] for p in n['notes']]
        shifts[name] = cfg.get('shift', {}).get(name, _octave_shift(pitches, lo, hi))

    voices = [{'name': 'lead', 'timbre': lead['timbre'], 'gain': lead['gain'], 'pan': lead['pan'], 'send': lead['send']}]
    notes = []   # [voice, t, dur, midi, vel]
    turns = []   # [t, dur, midi, vel]
    spb = song.spb
    echo = cfg.get('tune_vel', 1.0)
    # Which voice carries each turn. The score may double a turn in several voices (or in a part
    # that is not written out); the tap plays exactly one note: the listed voice if it is written
    # out, otherwise the highest written one.
    cands = {}
    for name in tune_voices:
        for n in dump[name]:
            if n.get('turn'):
                cands.setdefault(round(n['beat'], 6), []).append((max(note_to_midi(p) for p in n['notes']) + shifts[name], name))
    owner = {}
    for key, tn in song.turns.items():
        key = round(key, 6)
        opts = cands.get(key)
        if not opts:
            raise ValueError(f'{song.id}: the turn at beat {key} is not in any written voice')
        named = [o for o in opts if o[1] == tn['voice']]
        owner[key] = (named or [max(opts)])[0][1]
    for name in tune_voices:
        sh = shifts[name]
        for n in dump[name]:
            t = round(song.t(n['beat']), 5)
            dur = round(song.sec(n['beat'], n['dur']), 4)
            vel = round(min(1.0, n['vel'] * echo), 3)
            midis = sorted(note_to_midi(p) for p in n['notes'])
            if n.get('turn'):
                if owner[round(n['beat'], 6)] != name:
                    continue   # a doubling of the turn in another voice: the tap already plays it
                turns.append([t, dur, midis[-1] + sh, vel])
                rest = midis[:-1]
            else:
                rest = midis
            for m in rest:
                notes.append([0, t, dur, m + sh, round(vel * (0.8 if n.get('turn') else 1.0), 3)])
    turns.sort()
    if len(turns) != len(song.turns):
        raise ValueError(f'{song.id}: {len(turns)} turn notes for {len(song.turns)} turns')

    for name, opt in keep.items():
        vi = len(voices)
        voices.append({'name': name, 'timbre': opt['timbre'], 'gain': round(opt.get('gain', 0.4) * cfg.get('backing', 1.0), 3), 'pan': opt.get('pan', 0.0),
                       'send': opt.get('send', 0.2)})
        every = opt.get('every', 1)
        for i, n in enumerate(dump[name]):
            if every > 1 and i % every:
                continue
            for p in n['notes']:
                m = note_to_midi(p) + opt.get('transpose', 0)
                notes.append([vi, round(song.t(n['beat']), 5), round(song.sec(n['beat'], n['dur']) * opt.get('gate', 1.0), 4), m,
                              round(min(1.0, n['vel'] * opt.get('vel', 1.0)), 3)])

    countin = cfg.get('countin')
    if countin:
        vi = len(voices)
        voices.append({'name': 'count-in', 'timbre': 'tick', 'gain': cfg.get('countin_gain', 0.5), 'pan': 0.0, 'send': 0.25})
        for i, p in enumerate(countin):
            notes.append([vi, round(song.t(-song.countin_beats + i), 5), 0.1, note_to_midi(p), 0.7])

    # the same pitch struck twice at the same instant only makes it louder: keep the stronger one
    best = {}
    for n in notes:
        key = (round(n[1], 3), n[3])
        if key not in best or n[4] * voices[n[0]]['gain'] > best[key][4] * voices[best[key][0]]['gain']:
            best[key] = n
    taken = {(round(t[0], 3), t[2]) for t in turns}
    notes = [n for key, n in best.items() if key not in taken]
    notes.sort(key=lambda x: (x[1], x[0], x[3]))
    score = {
        'format': 'resonant-atlas-score',
        'version': 1,
        'id': song.id,
        'durationSec': round(song.duration, 3),
        'voices': voices,
        'lead': 0,
        'reverb': {'wet': 0.2, 'room': 0.8, 'damp': 0.35, **cfg.get('reverb', {})},
        'notes': notes,
        'turns': turns,
        'chord': [note_to_midi(p) for p in cfg.get('chord', [])],
    }
    with open(os.path.join(out_dir, 'score.json'), 'w') as f:
        json.dump(score, f, separators=(',', ':'))
    seen = []
    for v in voices:
        label = TIMBRE_NAMES.get(v['timbre'])
        if label and label not in seen:
            seen.append(label)
    return {
        'instruments': seen,
        'tuneShifts': shifts,
        'trackNotes': len(notes),
        'turnNotes': len(turns),
        'turnRange': (midi_to_name(min(t[2] for t in turns)), midi_to_name(max(t[2] for t in turns))),
    }
