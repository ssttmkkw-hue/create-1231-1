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
| Timing window | ±140 ms → ±128 → ±120 → ±115 ms in the clockwork run (round 2: each widened by 5–6 ms) |
| Obstacles | 2 timed tide gates, 6 static mooring bollards |
| Sources | `tools/music/estuary.py`, `music/scores/estuary.score.json`, `public/levels/estuary/chart.json` |

## Beat / phrase sheet

The signature rhythm is the 3+3+2 "tide" figure (turns on beats 1, 2½ and 4). A dry wooden knock
doubles every turn.

| Phrase | Bars | Beats | Music | Turns | Shortest gap | Window | Scenery / hazard cue |
|---|---|---|---|---|---|---|---|
| Intro Wind-up | 1–4 | 0–16 | Escapement ticks, bass pedal, marimba fragments | 5 | 1.03 s | ±140 | works at quarter power, daylight |
| A1 Quay · theme | 5–8 | 16–32 | Marimba theme in 3+3+2, bass locks to it, pistons on 2 and 4 | 10 | 0.52 s | ±140 | lamps light in a wave (zone 0); bollard at beat 29.5 |
| A2 Theme · answer | 9–12 | 32–48 | Theme answered, cadence on E | 9 | 0.52 s | ±140 | bollard at beat 46 |
| B1 Gear arcade · plucked | 13–16 | 48–64 | Plucked-string lead over a marimba machine pattern, hi-hats | 10 | 0.52 s | ±128 | gantries, lamps zone 1; bollard at 61.5 |
| B2 Plucked · climb | 17–20 | 64–80 | Sequence climbs to a suspended B chord | 10 | 0.52 s | ±128 | bollard at 74 |
| Bridge Tide gates | 21–24 | 80–96 | Engine idles: pad, ticking, two low clanks with sub hits | 5 | 0.52 s | ±140 | tide ebbs; gate 1 opens on beat 80 (arrival beat 83), gate 2 on beat 88 (arrival 91) |
| A3 Full steam · reprise | 25–28 | 96–112 | Theme with octave doubling and plucked counter-line, full engine | 10 | 0.52 s | ±120 | tide returns, lamps zone 2; bollard at 109.5 |
| A4 Reprise · drive | 29–32 | 112–128 | Reprise continues, every corner of bar 31 is a turn | 11 | 0.52 s | ±120 | bollard at 125 |
| C Clockwork run | 33–36 | 128–144 | Running quarter notes, clank on every bar | 14 | 0.52 s | ±115 | full power, deepest dusk, all lamps |
| Coda Tidal sculpture | 37 | 144–148 | Two last notes, final E chord on the finish | 2 | 1.03 s | ±135 | armillary spins up, settles into one plane on the chord |

Form: Intro (4) · A (8) · B (8) · Bridge (4) · A′ (8) · C (4) · Coda (2).

## Hazards

- **Tide gates** are solid until their downbeat clank and then stay open. Each opens 3 beats
  (1.55 s) before a ribbon that is on time arrives. The cue is triple: a low clank and sub hit in
  the music, the signal lamp turning from pulsing red to green, and the doors sliding apart in
  0.42 s. Because progress along the journey is locked to the song, a player who is on the path
  always meets the gate open; the gates are choreography with a guaranteed safe window, never a
  reaction test.
- **Mooring bollards** stand on six straights, off to alternating sides, with a brass disc on the
  deck marking their exact footprint (the collision circle is the visible post, radius 0.13).
  Round 2 moved them in to match the pulled line: each leaves 45 ms of sideways room on its own
  side (centre 0.63 units from the centre line), which, with the pull halving every tap's error,
  forgives an isolated slip of about 90 ms on the turn before it and catches a ribbon that has
  been drifting. The other side keeps the full window. They never move and are never random.
  `tests/unit/levels.test.ts` checks that a clean line always passes, that a 70 ms slip is
  forgiven, and that each bollard can only be hit from its own side. In the modelled play-test
  (`docs/qa/playtest-sim.json`, 300 runs per cell, tapping by ear) bollards caused 18 of the 71
  deaths of the player with 35 ms jitter and 2 deaths in 300 runs of the player with 25 ms jitter.

## Route overview

![route](estuary-route.svg)

## Asset list (all procedural, built in `src/worlds/estuary.ts`)

- Plank deck with brass rivets on timber piles; verdigris plate deck across the gate section; brass bridge to the plaza
- Tidal water whose level follows the music (shader depth mottling and a caustic network that warms at dusk); mud flats with rocks, stranded wheels and striped tide posts
- Pontoons with gear trains (meshing wheels with correct phase, stacked pinions), cargo (crates, barrels) and harbour lamps
- Lamp posts with bulbs, halos and light pools that switch on in waves
- Brick-and-iron gantries with hanging lamps; rocking beam pumps; chimney stacks with steam
- Far shore (round 2): warehouses with pitched roofs, clock towers and dockside cranes; their windows light up with the quay lamps (fills landscape and desktop views)
- Tide gates (sliding copper doors, frame, signal lamp) and mooring bollards
- Hero: slate plaza with brass inlay, 56-tooth ring gear and pinion, four-ring armillary with glowing orb
- Lighting: golden hour to dusk driven by the `power` cue track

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
| −8 | −8° | 1.00 | −4° | open water, first quay |
| 14 | −12° | 1.02 | +5° | theme |
| 30 | −15° | 1.06 | +8° | lamps come on: look along the lit quay |
| 46 | −9° | 1.00 | −5° | gear arcade: steeper, so the gantries never hide the deck |
| 62 | −12° | 1.04 | −8° | climb |
| 78 | −6° | 1.08 | 0° | tide flats: seen from above, the bed is the picture |
| 94 | −14° | 1.05 | +6° | reprise |
| 110 | −17° | 1.10 | +9° | drive: widest |
| 126 | −13° | 1.06 | −6° | clockwork run |
| 142 | −10° | 1.04 | 0° | settle toward the armillary |

## Difficulty rationale

Difficulty 2 of 3. Faster tempo and narrower windows than world 1, syncopated 3+3+2 phrasing, and
the first hazards. The minimum gap stays at one beat (0.52 s) throughout: the challenge is rhythm
reading and keeping a clean line past the bollards, not speed. The gate bridge is a deliberate
rest (5 turns in 8 s, widest window) between the two halves.
