# World 2 — Clockwork Estuary / 潮汐工坊

A harbour workshop from golden hour to lamp-lit dusk. Gear trains tick one tooth per beat, the tide
drains away across the gate section and returns with the reprise, and the journey ends at a tidal
armillary standing on a great ring gear.

| | |
|---|---|
| Key / tempo / meter | E dorian · 116 BPM · 4/4 |
| Length | 38 bars (+1 bar count-in), 76.6 s of play, 86.0 s audio file |
| Instruments | marimba (lead + machine ostinato), plucked strings (lead in B, comping, counter-line), analog bass, mechanical percussion (escapement ticks, pistons, clanks, steam), pad |
| Turns / crystals | 86 / 28 |
| Speed | 6.77 units/s (3.5 units per beat) |
| Timing window | ±135 ms → ±122 → ±115 → ±110 ms in the clockwork run |
| Obstacles | 2 timed tide gates, 6 static mooring bollards |
| Sources | `tools/music/estuary.py`, `music/scores/estuary.score.json`, `public/levels/estuary/chart.json` |

## Beat / phrase sheet

The signature rhythm is the 3+3+2 "tide" figure (turns on beats 1, 2½ and 4). A dry wooden knock
doubles every turn.

| Phrase | Bars | Beats | Music | Turns | Shortest gap | Window | Scenery / hazard cue |
|---|---|---|---|---|---|---|---|
| Intro Wind-up | 1–4 | 0–16 | Escapement ticks, bass pedal, marimba fragments | 5 | 1.03 s | ±135 | works at quarter power, daylight |
| A1 Quay · theme | 5–8 | 16–32 | Marimba theme in 3+3+2, bass locks to it, pistons on 2 and 4 | 10 | 0.52 s | ±135 | lamps light in a wave (zone 0); bollard at beat 29.5 |
| A2 Theme · answer | 9–12 | 32–48 | Theme answered, cadence on E | 9 | 0.52 s | ±135 | bollard at beat 46 |
| B1 Gear arcade · plucked | 13–16 | 48–64 | Plucked-string lead over a marimba machine pattern, hi-hats | 10 | 0.52 s | ±122 | gantries, lamps zone 1; bollard at 61.5 |
| B2 Plucked · climb | 17–20 | 64–80 | Sequence climbs to a suspended B chord | 10 | 0.52 s | ±122 | bollard at 74 |
| Bridge Tide gates | 21–24 | 80–96 | Engine idles: pad, ticking, two low clanks with sub hits | 5 | 0.52 s | ±135 | tide ebbs; gate 1 opens on beat 80 (arrival beat 83), gate 2 on beat 88 (arrival 91) |
| A3 Full steam · reprise | 25–28 | 96–112 | Theme with octave doubling and plucked counter-line, full engine | 10 | 0.52 s | ±115 | tide returns, lamps zone 2; bollard at 109.5 |
| A4 Reprise · drive | 29–32 | 112–128 | Reprise continues, every corner of bar 31 is a turn | 11 | 0.52 s | ±115 | bollard at 125 |
| C Clockwork run | 33–36 | 128–144 | Running quarter notes, clank on every bar | 14 | 0.52 s | ±110 | full power, deepest dusk, all lamps |
| Coda Tidal sculpture | 37 | 144–148 | Two last notes, final E chord on the finish | 2 | 1.03 s | ±130 | armillary spins up, settles into one plane on the chord |

Form: Intro (4) · A (8) · B (8) · Bridge (4) · A′ (8) · C (4) · Coda (2).

## Hazards

- **Tide gates** are solid until their downbeat clank and then stay open. Each opens 3 beats
  (1.55 s) before a ribbon that is on time arrives. The cue is triple: a low clank and sub hit in
  the music, the signal lamp turning from pulsing red to green, and the doors sliding apart in
  0.42 s. Because progress along the journey is locked to the song, a player who is on the path
  always meets the gate open; the gates are choreography with a guaranteed safe window, never a
  reaction test.
- **Mooring bollards** stand on the lip of six straights, on alternating sides, with a brass
  disc on the deck marking their exact footprint (the collision circle is the visible post). Each
  narrows the lane on its side from the full window to about ±80 ms (±60 ms for the last pair)
  for a moment; the other side keeps the full window. They never move and are never random.
  `tests/unit/levels.test.ts` checks that a clean line always passes and that each bollard can only
  be hit from its own side.

## Route overview

![route](estuary-route.svg)

## Asset list (all procedural, built in `src/worlds/estuary.ts`)

- Plank deck with brass rivets on timber piles; verdigris plate deck across the gate section; brass bridge to the plaza
- Tidal water whose level follows the music; mud flats with rocks, stranded wheels and striped tide posts
- Pontoons with gear trains (meshing wheels with correct phase, stacked pinions), cargo (crates, barrels) and harbour lamps
- Lamp posts with bulbs, halos and light pools that switch on in waves
- Brick-and-iron gantries with hanging lamps; rocking beam pumps; chimney stacks with steam
- Tide gates (sliding copper doors, frame, signal lamp) and mooring bollards
- Hero: slate plaza with brass inlay, 56-tooth ring gear and pinion, four-ring armillary with glowing orb
- Lighting: golden hour to dusk driven by the `power` cue track

## Difficulty rationale

Difficulty 2 of 3. Faster tempo and narrower windows than world 1, syncopated 3+3+2 phrasing, and
the first hazards. The minimum gap stays at one beat (0.52 s) throughout: the challenge is rhythm
reading and keeping a clean line past the bollards, not speed. The gate bridge is a deliberate
rest (5 turns in 8 s, widest window) between the two halves.
