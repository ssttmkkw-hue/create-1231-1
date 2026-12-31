# World 1 — Dewglass Conservatory / 晨露温室

A miniature botanical glasshouse at dawn. The ribbon wakes the garden bed by bed, crosses the
mirror pool, opens the glass roof of the nave and reaches the golden seed in its rotunda.

| | |
|---|---|
| Key / tempo / meter | D major · 96 BPM · 4/4 |
| Length | 30 bars (+1 bar count-in), 72.5 s of play, 82.8 s of music |
| Instruments | round 4 light score: celesta plays the tune (one note per tap), over felt piano, soft bass, music box. No percussion, no noise sources. Rendered in the browser from `score.json` |
| Turns / crystals | 65 / 22 |
| Speed | 6.0 units/s (3.75 units per beat) |
| Timing window | ±160 ms → ±150 ms → ±140 ms in the climax (round 2: widened from 150/140/125) |
| Obstacles | none (the first world teaches turning and timing only) |
| Sources | `tools/music/conservatory.py` (score + arrangement), `music/scores/conservatory.score.json`, `public/levels/conservatory/chart.json` |

## Beat / phrase sheet

Every turn sits on a note onset of the lead line (marked `!` in the score source). A dew-drop
glass tone doubles each turn so the attack is audible over the arrangement.

| Phrase | Bars | Beats | Music | Turns | Shortest gap | Window | Scenery cue |
|---|---|---|---|---|---|---|---|
| A1 First light · theme | 1–4 | 0–16 | Solo felt piano states the theme, left-hand arpeggios | 6 | 1.25 s | ±160 | dawn light 0, first bed blooms |
| A2 Theme · answer | 5–8 | 16–32 | Theme answered, celesta echoes | 8 | 0.63 s | ±160 | bloom wave 2, light 0.2 |
| B1 Fern walk · development | 9–12 | 32–48 | Strings and brushes enter, eighth-note pickups | 10 | 0.63 s | ±150 | bloom wave 3, light 0.4 |
| B2 Development · lift | 13–16 | 48–64 | Celesta doubles, phrase rises to the dominant | 11 | 0.63 s | ±150 | bloom wave 4 |
| C Mirror pool · call & response | 17–20 | 64–80 | B minor: celesta calls, piano answers; drums drop out | 7 | 0.63 s | ±160 | pale causeway over water, lotus opens |
| D1 Roof opens · climax | 21–24 | 80–96 | Theme an octave up, full strings, pizzicato bass, shaker | 11 | 0.31 s | ±140 | glass roof wings swing open (cue at beat 78), light 0.85 |
| D2 Climax · return | 25–27 | 96–108 | Climax resolves through ii–V | 9 | 0.63 s | ±140 | last bloom wave |
| Coda Seed bridge | 28–29 | 108–116 | Plagal echo, final D major chord on the finish | 3 | 1.25 s | ±160 | petals of the seed open; glow and light shafts on the final chord |

Form: A (8) · B (8) · C (4) · D (8) · Coda (2). The quiet C section is the breath before the climax;
the single 0.31 s gap in D1 is the hardest moment of the level and comes after 60 s of preparation.

## Route overview

![route](conservatory-route.svg)

The corridor is generated from the chart: half-width = speed × timing window (0.84–0.96 units).
The route drifts gently around its diagonal (lateral spread 18.6 units) so that the camera can
stay on a smooth spine. Statistics are in `route-stats.json`.

## Asset list (all procedural, built in `src/worlds/conservatory.ts`)

- Mosaic walk (three tile palettes: garden, pool marble, nave gold) with chamfered stone curb and foundation wall
- Pool causeway piers; stone embankments; soil beds; animated water (ripple normal map, depth mottling and a drifting caustic network in the shader)
- Instanced plants: ferns, broad-leaf rosettes, faceted shrubs, palms, rocks, flowers that bloom in waves, dew drops, lily pads and lotus
- Cast-iron ribs with finials and stone footings, purlins, fixed glass bays over the gallery
- Hinged glass roof wings over the nave (open on the `roof` cue)
- Hanging planters
- Hero: island plaza with sun-disc mosaic, open rotunda, golden seed with bronze seams and cradle, eight great petals, glow and light shafts
- Lighting: dawn-to-day sky, sun and hemisphere light driven by the `light` cue track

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
| −8 | −5° | 0.97 | 0° | close and steep while the first turns are learned |
| 14 | −10° | 1.00 | +5° | theme answered: the beds come into depth |
| 30 | −13° | 1.04 | −5° | fern walk |
| 46 | −9° | 1.00 | +4° | lift |
| 62 | −4° | 1.06 | 0° | mirror pool: look down into the water |
| 78 | −15° | 1.10 | −7° | nave, roof about to open |
| 94 | −18° | 1.14 | +7° | climax: widest view of the open roof |
| 106 | −11° | 1.05 | 0° | settle toward the seed |

## Difficulty rationale

Difficulty 1 of 3. Slowest tempo, widest windows, long straights at the start (first turn four beats
in, then 1.25 s apart), no obstacles. Eighth-note pairs appear only after the first 20 s; the tightest
window (±140 ms) is reserved for the climax. One isolated error inside the window is always
survivable for at least the next two corners (verified by `tests/unit/levels.test.ts`).
