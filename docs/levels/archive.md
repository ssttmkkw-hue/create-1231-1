# World 3 — Aurora Archive / 极光档案馆

A star library floating over an abyss of aurora. The camera looks down past the terraces into the
light, so the sky of this world lies beneath the path. Scenery assembles on downbeats two bars
ahead of the ribbon; the journey ends at an observatory whose dome opens on the coda.

| | |
|---|---|
| Key / tempo / meter | D minor · 132 BPM · 4/4 |
| Length | 48 bars (+1 bar count-in), 83.6 s of play, 94.9 s of music |
| Instruments | round 4 light score: glass harp plays the tune (one note per tap), over soft bass, pad. No percussion, no noise sources. Rendered in the browser from `score.json` |
| Turns / crystals | 114 / 36 |
| Speed | 7.26 units/s (3.3 units per beat) |
| Timing window | ±120 ms → ±108 → ±96 → ±92 ms in the final ascent |
| Obstacles | none (tempo and density carry the difficulty) |
| Mix (round 2) | fader ride: verse −1.5 dB, break −3.5 dB, drop +3 dB (measured −17.6 / −19.0 / −12.0 LUFS) |
| Sources | `tools/music/archive.py`, `music/scores/archive.score.json`, `public/levels/archive/chart.json` |

## Beat / phrase sheet

A short tuned pulse doubles every turn.

| Phrase | Bars | Beats | Music | Turns | Shortest gap | Window | Scenery cue |
|---|---|---|---|---|---|---|---|
| Intro Star gate | 1–4 | 0–16 | Bells over an eighth-note arpeggio and pad | 5 | 0.91 s | ±120 | faint aurora (0.05) |
| A1 String song · theme | 5–8 | 16–32 | Cello-like lead states the theme, half-time kick | 9 | 0.45 s | ±120 | aurora 0.2, first star gate |
| A2 Theme · answer | 9–12 | 32–48 | Theme answered, ends on an A major chord | 11 | 0.45 s | ±120 | riser into B |
| B1 Arpeggio gallery | 13–16 | 48–64 | Synth arpeggio lead, four-on-the-floor, off-beat bass | 12 | 0.45 s | ±108 | aurora 0.5, rim pulses with the kick |
| B2 Gallery · climb | 17–20 | 64–80 | Sequence climbs, bar 19 turns on every beat | 13 | 0.45 s | ±108 | |
| C1 Weightless · break | 21–24 | 80–96 | Bells and low cello over sustained strings, heartbeat kick | 5 | 0.91 s | ±120 | terraces give way to drifting shards, aurora 0.35 |
| C2 Break · star chart | 25–28 | 96–112 | Break continues, rising to C | 7 | 0.45 s | ±120 | |
| Build | 29–32 | 112–128 | Kick doubles, snare roll, riser, one beat of silence before the drop | 11 | 0.45 s | ±105 | aurora 0.5 |
| D1 Aurora · climax | 33–36 | 128–144 | Theme an octave up, full kit, strings | 12 | 0.45 s | ±96 | drop flash, aurora 1.0 |
| D2 Climax · turn | 37–40 | 144–160 | Second half of the theme, bar 37 and 39 turn on every beat | 14 | 0.45 s | ±96 | |
| D3 Final ascent | 41–44 | 160–176 | Dm–Bb–C–Dm ascent to a held D | 12 | 0.45 s | ±92 | |
| Coda Observatory | 45–46 | 176–184 | Two falling notes, final D minor chord on the finish | 3 | 0.91 s | ±115 | dome leaves fold open, telescope rises, beam gathers on the chord |

Form: Intro (4) · A (8) · B (8) · C (8) · Build (4) · D (12) · Coda (4).

## Route overview

![route](archive-route.svg)

## Asset list (all procedural, built in `src/worlds/archive.ts`)

- Near-black indigo glass path with an inlaid lattice of light (and the odd pane carrying a small constellation) that breathes with the kick, and a luminous rim that outlines the exact walkable corridor
- Two star planes and two aurora sheets below the path (custom shader: three bands, slow folds, fine rays inside the curtains, beat pulse near the ribbon)
- Instanced hexagonal terraces with glowing rims, shelf towers with lit spines, columns with glowing capitals, drifting crystal shards — all assemble bar by bar
- Star gates (rings) at every phrase boundary that flare as the ribbon passes
- Hero: observatory platform with an inlaid star chart, ten hinged dome leaves, telescope on a fork mount, orrery, beam of light
- Lighting: moonlight plus the glow from below, driven by the `aurora`, `pulse` and `drop` cue tracks

## Resonance pull (round 2)

Modelled play-tests showed that timing errors accumulate as a sideways random walk, so a player
who taps by ear almost never finished a level. Since round 2 every tap that answers a charted
corner *from that corner's pad* has half of its error removed: an early tap turns half-way toward
the note, a late tap slides half-way back toward the line the music draws (`DEFAULT_PULL = 0.5` in
`src/core/sim.ts`). A tap outside the window is never rescued, and un-charted taps get no help.
The windows in the table are still the hard limits of each corner.

## Camera shots (round 2)

The camera changes framing with the sections of the music, easing over a couple of bars (never on a
tap). Offsets are relative to the base view (53° portrait / 44° landscape; wide screens use 55 % of the tilt).

| From beat | Tilt | Distance | Yaw | Why |
|---|---|---|---|---|
| −8 | −6° | 1.00 | 0° | star gate |
| 14 | −9° | 1.00 | −5° | theme |
| 30 | −11° | 1.03 | +5° | answer |
| 46 | −8° | 1.00 | −6° | arpeggio gallery |
| 62 | −12° | 1.04 | +6° | climb |
| 78 | −3° | 1.10 | 0° | weightless break: straight down into the light |
| 110 | −8° | 1.04 | −4° | build |
| 126 | −15° | 1.10 | +8° | the drop swings out wide |
| 142 | −12° | 1.08 | −8° | second half of the theme |
| 158 | −16° | 1.12 | +6° | final ascent, the observatory comes into view |
| 174 | −10° | 1.05 | 0° | settle toward the dome |

## Difficulty rationale

Difficulty 3 of 3. Fastest tempo and the narrowest windows (±92 ms at the end), with long runs of
one turn per beat (0.45 s). There are still no gaps shorter than one beat and no obstacles: the
level asks for sustained accuracy rather than reflexes. The eight-bar break (12 turns in 15 s, wide
window) is placed before the build so the last 48 beats start from rest.
