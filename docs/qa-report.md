# QA report

Everything below was measured in this repository by the commands shown. Where something was not
measured, it says so. Regenerate this file with `npm run qa:report` after `npm run build` and `npm run test:e2e`.

## Summary

- Browser end-to-end suite: **94 of 94 checks passed** (run 2026-12-31T06:31:11.873Z → 2026-12-31T06:40:57.648Z).
- Unit suite (`npm test`): **101 of 101 tests passed** in 6 files (run 2026-12-31T06:42:05+00:00); also run by the CI workflow on GitHub.
- Round 2 added a modelled play-test (`npm run playtest`): simulated players with human timing jitter drive the real simulation. It is a model, not people; see "Modelled play-test".
- All three worlds are cleared by a perfect replay in the real browser build and in the simulation at 30, 60 and 120 fps and with stalls.
- **Not tested: any phone or tablet, any real GPU, Safari/Firefox, touch hardware, Bluetooth audio, and listening to the music.** See "Not verified" at the end.

## Round 2: what play-testing found and what changed

No person played the game. "Play-testing" here means three substitutes, each with its own limits:
modelled players driving the real simulation, frame-by-frame captures of autoplay runs looked at
one by one, and meters on the audio in place of ears.

| Finding | Evidence | Change |
|---|---|---|
| Tapping by ear almost never clears a level: timing errors add up as a sideways random walk | modelled players, table below (rule off) | resonance pull: a tap that answers a corner from its pad has half its error removed |
| World 1 too strict for a first level | same model | windows widened to ±160/150/140 ms |
| Bollards sat where a pulled line never goes | an earlier sweep with the old positions had no bollard deaths once the pull was on (that sweep was not kept) | moved in to leave 45 ms of sideways room; deaths with the shipped positions are below |
| No feedback on how well a turn was timed | captures | grade and early/late on each turn, streak, ripple and sparks scaled by grade |
| A steady latency goes unnoticed by the player | — | result screens report a steady early/late habit and offer one-tap compensation (checked below) |
| One fixed, steep camera for a whole level | captures | camera shots per musical section (tilt, distance, yaw), eased over bars |
| Flat, uniform water | captures | shader depth mottling and a drifting caustic network |
| Aurora Archive path and terraces read as flat saturated blue | captures | dark glass path with an inlaid lattice of light, darker terraces, rays in the aurora |
| Empty sides on wide screens in the Estuary | captures | far shore: warehouses, clock towers, cranes with windows that light at dusk |
| Masters dull above 6 kHz; Estuary narrow and bass-heavy; Archive has no dynamic arc into its drop | meters, table below | bus EQ, wider side signal, fader ride; limiter ceiling lowered |

## Modelled play-test (`npm run playtest`)

300 runs per cell through the real simulation. Model: `tap = (1 - visual) * note onset + visual * sight target + N(0, sigma)`.
*By ear* aims every tap at the note onset; *by sight* aims at the moment the head reaches the centre
line of the next leg; *mixed* is half-way. Jitter is the standard deviation of the tap error
(the model treats 15-25 ms as a practised player and 35-50 ms as a casual one; those labels are
an assumption of this model, not something measured here). Both columns use the shipped charts,
so the comparison isolates the rule.

| World | Player | Clear rate at 15 / 25 / 35 / 50 ms jitter, rule off | Clear rate, rule on (shipped) |
|---|---|---|---|
| Dewglass Conservatory | by ear | 63% / 19% / 5% / 0% | 100% / 100% / 97% / 54% |
| Dewglass Conservatory | mixed | 100% / 100% / 97% / 54% | 100% / 100% / 100% / 73% |
| Dewglass Conservatory | by sight | 100% / 100% / 100% / 83% | 100% / 100% / 100% / 83% |
| Clockwork Estuary | by ear | 11% / 0% / 0% / 0% | 100% / 99% / 76% / 7% |
| Clockwork Estuary | mixed | 98% / 66% / 32% / 4% | 100% / 99% / 89% / 24% |
| Clockwork Estuary | by sight | 99% / 80% / 49% / 8% | 100% / 100% / 96% / 31% |
| Aurora Archive | by ear | 11% / 0% / 0% / 0% | 100% / 95% / 32% / 0% |
| Aurora Archive | mixed | 100% / 94% / 33% / 0% | 100% / 97% / 62% / 1% |
| Aurora Archive | by sight | 100% / 100% / 67% / 2% | 100% / 100% / 67% / 2% |

Bollard deaths in the Estuary with the rule on, tapping by ear: 0 of 0 at 15 ms, 2 of 2 at 25 ms, 18 of 71 at 35 ms, 43 of 278 at 50 ms (deaths out of 300 runs).

What this does and does not show: with the rule on, the three worlds separate cleanly by difficulty
for an ear player, and a sight player is not made worse. It does not show that people find the
game fair or fun, and real players are not Gaussian.

## Test environment

- Chromium 159.0.8154.112 (headless, Playwright), Node v22.24.0, Linux container.
- GPU: SwiftShader software rasteriser — frame times are NOT representative of real devices.
- Render tier: low (forced with ?dev&q=low for the automated runs).
- Viewports: portrait 390×844 (touch), landscape 844×390 (touch), desktop 1280×800.

Because rendering ran on a CPU rasteriser, the frame times below are a worst-case curiosity, not a
performance result. No claim is made about frame rate on real devices.

## Perfect replay in the browser

`?dev&auto=1&q=low`: the developer autoplay taps every charted turn exactly on time, through the
same input path as a player, with the real audio transport running.

| World | Result | Load (ms) | Audio-clock drift median / max (ms) | Decode offset (ms) | Avg / max frame, software GPU (ms) | Triangles | Draw calls | Stall pauses |
|---|---|---|---|---|---|---|---|---|
| Dewglass Conservatory | cleared, all crystals, 10000 points | 2168 | 3.83 / 14.04 | 0.003 | 86.1 / 133.3 | 79760 | 43 | 0 |
| Clockwork Estuary | cleared, all crystals, 10000 points | 1643 | 4.13 / 12.78 | 0.003 | 72.7 / 100.1 | 53250 | 50 | 0 |
| Aurora Archive | cleared, all crystals, 10000 points | 1478 | 4.47 / 14.24 | 0.003 | 51.4 / 166.7 | 42302 | 70 | 0 |

- *Load* is the time from choosing a level to the first rendered frame of the ready screen (fetch from
  localhost, audio decode, world build). Network time on a real connection is not included.
- *Audio-clock drift* is the difference between the smoothed frame clock used for drawing and the
  audio clock, sampled four times a second; the simulation itself reads the audio clock.
- *Decode offset* is the measured position of the sync marker in the decoded audio against the
  chart (codec priming would show up here).
- Autoplay runs spend no energy and are not written to the records (checked).

## Behaviour checks

| Check | Result | Detail |
|---|---|---|
| title/portrait: three playable worlds listed | pass | cards=3 |
| title/portrait: Chinese by default | pass | zh-CN "音律旅迹" |
| title/portrait: no audio before interaction | pass | none |
| title/portrait: no horizontal page overflow | pass | 390 vs 390 |
| title: language toggle switches to English | pass | en "Resonant Atlas" |
| title/landscape: three playable worlds listed | pass | cards=3 |
| title/landscape: Chinese by default | pass | zh-CN "音律旅迹" |
| title/landscape: no audio before interaction | pass | none |
| title/landscape: no horizontal page overflow | pass | 844 vs 844 |
| title/desktop: three playable worlds listed | pass | cards=3 |
| title/desktop: Chinese by default | pass | zh-CN "音律旅迹" |
| title/desktop: no audio before interaction | pass | none |
| title/desktop: no horizontal page overflow | pass | 1280 vs 1280 |
| layout/landscape/conservatory: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/estuary: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/archive: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/conservatory: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/estuary: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/archive: playing at 12 s with HUD inside the viewport | pass | state=playing |
| energy: double click on start spends one charge | pass | 10 -> 9 |
| input: clicking UI does not turn the ribbon | pass | turns=0 |
| input: six Space presses on the beat make six turns | pass | turns=6 alive=true |
| fail: missing a turn fails the run with an explanation | pass | 晨露温室光带中断14.0%进度离开了路面 · 第 7 个转角没有点到（应在落下前 160 ms）新纪录最佳 14% · 分数 1390 · 晶体 4/22再来一次练习这一段回到地图 |
| fail: progress is partial | pass | progress=0.140 |
| save: failed run stores best progress | pass | {"bestProgress":0.14014132976102223,"bestScore":1390,"bestPickups":4,"cleared":false,"attempts":1,"practiceBestProgress":0,"practiceRuns":0} |
| retry: back in the run in under one second | pass | 79 ms from click to the first frame of the new run (reset code 0.6 ms) |
| retry: costs one more charge | pass | 9 -> 8 |
| fail: an early turn leaves the path | pass | cause=edge |
| save: energy and records survive a refresh | pass | energy=8 |
| feedback: eight taps 60 ms late all turn the ribbon and it survives | pass | turns=8 alive=true |
| feedback: each turn shows its timing grade, and that it was late | pass | {"cls":"judge good late show","text":"良好偏晚"} |
| feedback: the run reports a late tendency close to the injected 60 ms | pass | median 60.9 ms |
| feedback: the fail panel offers to compensate | pass | 晨露温室光带中断17.4%进度离开了路面 · 第 9 个转角没有点到（应在落下前 180 ms）新纪录这一局的点击整体偏晚约 61 ms一键修正延迟最佳 17% · 分数 1652 · 晶体 5/22再来一次练习这一段回到地图 |
| feedback: one tap stores the compensation as the input offset | pass | inputOffsetMs=61 |
| feedback: after compensating, the same taps are judged within 25 ms of the beat | pass | median 0.0 ms |
| pause: song position is frozen while paused | pass | 5.565 -> 5.565 |
| pause: resumes in sync and keeps clearing turns | pass | turns 2 -> 4, drift -2.8 ms |
| background: hiding the tab pauses and never advances the run | pass | 9.667 -> 9.667 |
| background: returning does not auto-resume | pass | paused |
| background: resume after backgrounding continues cleanly | pass | state=playing |
| pause: energy unchanged by pause/resume | pass | 10 -> 10 |
| practice: phrase checkpoints are offered | pass | 11 phrases |
| practice: starts from the chosen phrase | pass | song=22.12 |
| practice: free of charge | pass | 10 -> 10 |
| practice: respawns at the checkpoint after a fall | pass | state=countdown |
| practice: results are kept apart from normal records | pass | {"bestProgress":0,"bestScore":0,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0.27303043478260874,"practiceRuns":1} |
| calibration: taps sent 80 ms late measure as about 80 ms | pass | 中位偏移 79 ms（离散 ±0 ms，有效 10 次） → 音频延迟补偿 47 ms |
| calibration: applying stores the measured offset minus the reported output latency | pass | stored 47 ms |
| calibration: the offset is saved | pass | saved 47 ms |
| subpath: the build loads and plays from /create-1231-1/ | pass | state=playing turns=3 |
| subpath: no request left the project path and none failed | pass |  |
| save: a corrupted save is recovered instead of crashing | pass | state=title energy=10 |
| save: recovery raises no errors | pass |  |
| save: a version 1 save migrates with its record and language | pass | {"lang":"en","best":{"bestProgress":0.42,"bestScore":3100,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0,"practiceRuns":0},"… |
| endurance: 8 retries do not leak GPU resources | pass | geometries 66 -> 66, textures 7 -> 7 |
| endurance: every retry under one second | pass | max 79 ms |
| endurance: switching levels releases the previous world | pass | estuary:46g/9t archive:47g/8t conservatory:57g/7t estuary:46g/9t archive:47g/8t conservatory:57g/7t estuary:46g/9t archive:47g/8t conservatory:57g/7t |
| endurance: retained JS heap is flat between the 2nd and 3rd visit of each level | pass | largest growth 0.3 MB (after forced GC) |

Console errors and uncaught exceptions: 18 of 18 page sessions were clean.

## Retry, memory and disposal

- Retry after a fail, click to first frame of the new run: 79 ms; eight further retries: 78, 74, 77, 74, 73, 79, 76, 75 ms (reset code alone: 0.6 ms).
- Eight retries of one level: GPU geometries 66 → 66, textures 7 → 7, JS heap 54.2 → 45.2 MB.
- Nine level switches (three visits to each world), JS heap read after a forced garbage collection:

| Visit | World | Geometries | Textures | JS heap (MB) | Load (ms) |
|---|---|---|---|---|---|
| 1 | estuary | 46 | 9 | 77.5 | 1352 |
| 2 | archive | 47 | 8 | 101.2 | 1098 |
| 3 | conservatory | 57 | 7 | 106 | 1600 |
| 4 | estuary | 46 | 9 | 109.9 | 1192 |
| 5 | archive | 47 | 8 | 101.4 | 961 |
| 6 | conservatory | 57 | 7 | 106.3 | 1599 |
| 7 | estuary | 46 | 9 | 110.1 | 1212 |
| 8 | archive | 47 | 8 | 101.6 | 955 |
| 9 | conservatory | 57 | 7 | 106.6 | 1604 |

Counts return to the same value on every visit, and the heap is flat between the second and third
visits. (This check found a real leak during development: the environment map render target was
not released on level change, one texture per load. Fixed.)

## Timing feedback and one-tap compensation

Eight real key presses were sent 60 ms after each turn. The ribbon survived, each turn showed its grade,
and the fail panel reported a median tap error of **60.9 ms** and offered to compensate.
After one tap on that offer the same late presses were judged at a median of **0 ms**.

## Calibration

Twelve taps were sent 80 ms after each calibration click (scheduled against the audio clock).
The screen reported a median offset of **79 ms**; the browser reported 32 ms of output latency,
and the difference was stored as the audio offset. This verifies the arithmetic of the calibration,
not the latency of any real device.

## Simulation tests (`npm test`)

For every shipped chart (`tests/unit/levels.test.ts`):

- chart passes validation (format, ordering, turns on the tempo grid, pickups reachable, minimum segment length);
- a perfect replay clears at 30, 60 and 120 fps with every crystal, and with injected frame stalls;
- every tap shifted early or late inside the tolerance survives; shifted outside it, the run fails;
- omitting any single turn fails the run at the expected corner;
- gates open with more than a second of margin, each bollard can only be hit by a ribbon that is wide on its side, and a 70 ms slip before a bollard is forgiven;
- every practice checkpoint can be cleared from;
- chart beats agree with the tempo grid and the audio length.

Resonance pull (`tests/unit/sim.test.ts`): a late turn slides half-way back and stays in step with the
music; an early tap turns half-way toward its note; a second tap while an early turn is pending
turns at once; alternating ±70 ms errors fail with the rule off and clear with it on, identically at
30/60/144 fps; a tap outside the window is never rescued; un-charted taps get no help.

Core (`sim`, `route`, `tempo`, `misc`, `camera` tests): identical results at 30/60/120/144 fps and at
different internal step rates, swept collision across stalls, head-radius obstacle collision, timed
gates, no double turn from one physical tap (touch + synthetic mouse, key repeat), finish/fail race
resolved in time order, single pickup collection, score breakdown, energy spend/regeneration,
save migration (v1, v2) and corrupted-save recovery, state machine transitions, calibration median,
camera stability from 4 to 120 fps, camera shots (start on the current shot, ease at the same pace at
12/30/120 fps, tilt less on wide screens, no rotation with reduced motion, every world within range).

## Charts

| World | Turns | Play time (s) | Shortest gap (s) | Window (ms) | Crystals | Obstacles |
|---|---|---|---|---|---|---|
| Dewglass Conservatory | 65 | 72.5 | 0.312 | ±160 → ±140 | 22 | 0 |
| Clockwork Estuary | 86 | 76.6 | 0.517 | ±140 → ±115 | 28 | 8 |
| Aurora Archive | 114 | 83.6 | 0.455 | ±120 → ±92 | 36 | 0 |

## Audio (offline meters, `tools/music/analyze.py`)

| Track | Length (s) | Integrated loudness (LUFS) | True peak (dBTP) | Clipped samples | Stereo correlation | Turn-cue alignment max / mean (ms) | Sync shift after AAC / MP3 (ms) |
|---|---|---|---|---|---|---|---|
| Dewglass Conservatory | 82.8 | -15.0 | -1.5 | 0 | 0.645 | 1.27 / 0.721 | 0.0 / 0.0 |
| Clockwork Estuary | 85.99 | -15.0 | -1.14 | 0 | 0.807 | 1.111 / 0.496 | 0.0 / 0.0 |
| Aurora Archive | 94.89 | -15.0 | -1.57 | 0 | 0.738 | 1.315 / 0.662 | 0.0 / 0.0 |

- Target was −16 to −14 LUFS with true peak at or below −1 dBTP: all three meet it.

Round 2 mix pass, same meters on the round-1 masters and on the shipped ones:

| Track | 6–16 kHz band (dB rel. total) | 2–6 kHz band | 20–120 Hz band | Stereo correlation |
|---|---|---|---|---|
| Dewglass Conservatory | -31.1 → -26.6 | -14.9 → -14.0 | -9.2 → -9.3 | 0.698 → 0.645 |
| Clockwork Estuary | -27.6 → -23.0 | -14.3 → -12.9 | -4.6 → -5.6 | 0.919 → 0.807 |
| Aurora Archive | -34.2 → -26.3 | -16.3 → -12.9 | -6.1 → -4.6 | 0.747 → 0.738 |

Loudness by phrase (LUFS), the dynamic arc of each track:

- Dewglass Conservatory: A1 -20.0, A2 -19.4, B1 -16.0, B2 -14.8, C -16.9, D1 -12.5, D2 -11.4, CODA -14.4
- Clockwork Estuary: INTRO -17.5, A1 -15.7, A2 -16.0, B1 -15.8, B2 -16.8, BRIDGE -16.6, A3 -13.5, A4 -13.3, C -12.9, CODA -16.6
- Aurora Archive: INTRO -19.8, A1 -17.6, A2 -18.0, B1 -16.5, B2 -16.4, C1 -19.0, C2 -18.4, BUILD -17.6, D1 -12.0, D2 -11.8, D3 -12.0, CODA -15.1

Turn-cue audibility: onset strength (spectral flux, 1.5–9 kHz) at the turn times against every other
sixteenth-note slot of the track.

| Track | Turns: median / 10th percentile | Other slots: median / 90th percentile | Other slots as strong as a median turn |
|---|---|---|---|
| Dewglass Conservatory | 3.29 / 2.07 | 0.89 / 2.36 | 11 of 399 |
| Clockwork Estuary | 11.18 / 5.16 | 0.86 / 6.39 | 8 of 506 |
| Aurora Archive | 4.57 / 2.02 | 0.68 / 1.9 | 3 of 622 |

These are meters, not ears: they say the masters are brighter and wider than in round 1, that each
track has a loudness arc, and that turn onsets stand out of the arrangement. They do not say the
music is good.

- *Turn-cue alignment*: attack of the cue note that doubles each turn, measured in the rendered cue stem against the charted turn time. Worst case 1.315 ms, against a 20 ms requirement.
- *Sync shift*: position of the sync marker after encoding and decoding with ffmpeg, against the source render. The browser decoder is checked separately at load (decode offset above).
- Reproducibility: SHA-256 of each shipped track is in `docs/music/render-stats.json`; `npm run music` is deterministic (fixed seeds).

## Build

- `npm run build`: 10.4 MB in `dist/` — 9.6 MB audio (3 tracks × AAC and MP3; one format is fetched per level, on demand), main bundle 670 kB (176 kB gzipped), world chunks 7–19 kB each. Budget in the brief: about 15 MB.
- All asset URLs are relative. The suite also serves the build from `/create-1231-1/` (the layout of a GitHub Pages project site) and plays a level there with no request outside that path ("subpath" checks above).

## Screenshots

`docs/qa/screens/` holds the captures from this run: title in three viewports (Chinese and English),
settings, calibration, ready and practice sheets, three moments of each world in portrait, each world
in landscape and desktop, pause, fail and clear panels, the timing grade and the latency hint.
In round 2 every world was also captured every three seconds of an autoplay run at the high tier
and looked at frame by frame, before and after the changes (those working captures are not in the
repository). Problems found that way are listed at the top of this report.

## Not verified

- **Real devices.** No phone, tablet or hardware GPU was available. Frame rate, heat, memory
  pressure, touch feel, safe-area insets on notched screens, and the adaptive-quality steps on real
  hardware are untested.
- **Other browsers.** Only Chromium was run. Safari (iOS audio unlock, the silent switch,
  interruptions) and Firefox are untested.
- **Audio latency.** No hardware measurement was made. The game uses the latency the browser
  reports and the player's own calibration.
- **How the music sounds.** Loudness, peaks, spectrum balance and timing were metered; nobody has
  listened to the tracks.
- **Human play.** Difficulty, readability at speed, the feel of the resonance pull and the tutorial
  have not been tried by a person. The modelled players are a model; the manual-input checks cover
  a handful of real key presses and the failure paths, not a full human run.
- **Motion.** The camera shots, water and ripples were judged from still frames on a software
  rasteriser at 7-10 frames per second; how they move at 60 fps has not been watched.
- **GitHub Pages itself.** The deploy workflow ran on `main` after round 1 and failed at the deploy step because GitHub Pages is not enabled for the repository (Settings → Pages → Source: GitHub Actions). The live site has not been opened; only the sub-path layout was simulated locally.
- **Long sessions.** The longest continuous session was the endurance test (eight retries and nine
  level loads).
