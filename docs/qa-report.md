# QA report

Everything below was measured in this repository by the commands shown. Where something was not
measured, it says so. Regenerate this file with `npm run qa:report` after `npm run build`,
`npm run test:e2e` and `npm run music:meter`.

## Summary

- Browser end-to-end suite: **209 of 209 checks passed** (run 2026-12-31T17:39:40.343Z → 2026-12-31T18:05:11.135Z).
- Unit suite (`npm test`): **200 of 200 tests passed** in 8 files (run 2026-12-31T18:07:48+00:00).
- All 9 worlds are cleared by a perfect replay in the real browser build and in the simulation at 30, 60 and 120 fps and with stalls.
- **Not tested here: any phone or tablet, any real GPU, Safari/Firefox, touch hardware, Bluetooth audio — and nobody has listened to the new music.** See "Not verified" at the end.

## Round 4: what the play-test found and what changed

Round 4 answers a person who played two levels on a phone. Their report, what the files showed, and what was changed:

| Reported | What was found | Change |
|---|---|---|
| Music feels heavy and split, with some noise; not crisp like a music box | The mixes layered 6–10 pitched voices (`music/scores/*.score.json`) plus percussion built from noise (shaker, brushes, wind chimes) and a soft kick. Noise meter (spectral flatness 2–10 kHz): 0.0067–0.0217 on those mixes | New music engine: one bright lead and two or three quiet voices, struck or plucked tones only, no percussion, no noise sources, no limiter. Same meter now 0.0–0.0002 |
| The sound on a tap feels out of place | There was no note on a tap at all; the only tap-related sound was a pickup chime walking up a fixed scale, unrelated to the tune | The tap plays the tune: every turn is a note of the melody, rendered in the lead instrument and started by the tap. No tap, no note. Crystals echo the last tune note an octave up |
| A level takes one to two minutes to load | Each level downloaded a 1470 kB audio file; on a 200 kbit/s link that alone took 64.9 s (measured below) | Music is a score of about 10 kB rendered in the browser; chart, score and scenery code load in parallel. Same link: 5.5 s, 14 kB |
| Wants different music; scenery may be simpler | — | Three new levels on well-known tunes (Ode to Joy, 送别, Für Elise) with one deliberately plain parametric scene in three themes |
| Routes repeat and there are no tricky spots | Not addressed in this round, as asked | — |

## Load time (`tools/qa/loadtime.cjs`)

Chromium with the network throttled through the DevTools protocol (150 ms latency added), cold cache,
files served gzipped as GitHub Pages does. *Old* is the build of the commit before round 4 (`a8994f8`);
*new* is this build. *Level* is the time from tapping a level card to the start button being visible,
and includes about a second of interface fade in both builds.

| Link | Build | Menu ready (s) | Menu download (kB) | Level ready (s) | Level download (kB) |
|---|---|---|---|---|---|
| slow-200kbit | old | 8.1 | 187 | 64.9 | 1470 |
| slow-200kbit | new | 8.3 | 193 | 5.5 | 14 |
| slow4g-1.6Mbit | old | 1.4 | 187 | 12.4 | 1470 |
| slow4g-1.6Mbit | new | 1.4 | 193 | 5 | 14 |
| unthrottled | old | 0.1 | 187 | 4.2 | 1470 |
| unthrottled | new | 0.1 | 193 | 4.6 | 14 |

On an unthrottled link the two builds are about equal here: rendering the score costs roughly what
decoding the audio file did. The time left is shader warm-up and scene building on the software
rasteriser of this container, plus the fade; on a phone those will differ and were not measured.
The menu itself (about 190 kB of script) is unchanged and takes 8 s on the 200 kbit/s link.

## Music meters (`npm run music:meter`)

The nine scores rendered to WAV by the game's own synthesiser (tune included, as a perfect player
hears it) at 44100 Hz, then measured. In the browser the same code renders at 32 kHz (partials above 14.4 kHz are
left out there). These are meters, not ears.

| World | Loudness (LUFS) | True peak (dBTP) | Noise meter: flatness 2–10 kHz | Tune over accompaniment (dB) | Share of the tune played by taps | 6–16 kHz band (dB rel. total) | Clipped samples |
|---|---|---|---|---|---|---|---|
| Dewglass Conservatory | -16.98 | -3.55 | 0.0 | 8.6 | 64% | -33.3 | 0 |
| Clockwork Estuary | -18.56 | -2.47 | 0.0002 | 7.4 | 78% | -31.3 | 0 |
| Aurora Archive | -17.55 | -2.49 | 0.0 | 8.4 | 87% | -35.8 | 0 |
| Paper Moon Sky | -16.49 | -3.14 | 0.0 | 7.7 | 79% | -20.6 | 0 |
| Jasmine Waterway | -17.31 | -1.83 | 0.0 | 7.2 | 58% | -15.8 | 0 |
| Sleighbell Valley | -16.6 | -2.72 | 0.0 | 8.0 | 86% | -25.1 | 0 |
| Morning Fields | -16.41 | -2.81 | 0.0 | 8.0 | 64% | -27.9 | 0 |
| Pavilion at Dusk | -17.21 | -2.49 | 0.0 | 7.6 | 76% | -36.2 | 0 |
| Gallery of Keys | -16.57 | -4.13 | 0.0 | 8.3 | 46% | -23.2 | 0 |

The studio mixes shipped before round 4, same meters (`docs/music/round3-mix-meters.json`):

| World | Loudness (LUFS) | True peak (dBTP) | Noise meter: flatness 2–10 kHz | 6–16 kHz band (dB rel. total) |
|---|---|---|---|---|
| Dewglass Conservatory | -15.06 | -1.23 | 0.0176 | -25.7 |
| Clockwork Estuary | -15.05 | -1.03 | 0.0217 | -23.0 |
| Aurora Archive | -15.06 | -1.61 | 0.011 | -25.9 |
| Paper Moon Sky | -15.04 | -1.76 | 0.0067 | -25.4 |
| Jasmine Waterway | -15.08 | -1.3 | 0.0196 | -21.2 |
| Sleighbell Valley | -15.07 | -1.53 | 0.0117 | -19.8 |

- *Flatness* is the median spectral flatness between 2 and 10 kHz: near 0 for clean tones, near 1 for noise.
  It is the meter that corresponds to "some noise" in the report; it says the noise component is gone.
- The new music is about 2 dB quieter and has less energy above 6 kHz than the old mixes, which had a
  treble shelf and noise percussion there. Whether it sounds crisp is for ears to say.
- *Tune over accompaniment* was set to 7–9 dB on purpose so that the notes the player plays lead.
- Timing: for every level, each tap note of the score is within 1.5 ms of the charted turn time, each
  note starts on the exact sample, and a perfect performance peaks below −2 dBFS (`tests/unit/synth.test.ts`).

## Test environment

- Chromium 159.0.8154.112 (headless, Playwright), Node v22.24.0, Linux container.
- GPU: SwiftShader software rasteriser — frame times are NOT representative of real devices.
- Render tier: low (forced with ?dev&q=low for the automated runs).
- Viewports: portrait 390×844 (touch), landscape 844×390 (touch), desktop 1280×800.

Because rendering ran on a CPU rasteriser, the frame times below are a worst-case curiosity, not a
performance result. No claim is made about frame rate on real devices.

## Perfect replay in the browser

`?dev&auto=1&q=low`: the developer autoplay taps every charted turn exactly on time, through the
same input path as a player, with the real audio transport running and each tap playing its note.

| World | Result | Load (ms): total / music / scene build / warm-up | Tune notes played / turns | Rendered peak (dBFS) | Audio-clock drift median / max (ms) | Avg / max frame, software GPU (ms) | Triangles | Draw calls |
|---|---|---|---|---|---|---|---|---|
| Dewglass Conservatory | cleared, all crystals, 10000 points | 3688 / 1025 / 394 / 1773 | 65 / 65 | -3.57 | 4.23 / 14.3 | 124.3 / 200.1 | 78868 | 48 |
| Clockwork Estuary | cleared, all crystals, 10000 points | 3124 / 1125 / 268 / 1383 | 86 / 86 | -2.5 | 4.19 / 13.07 | 90.2 / 183.3 | 55034 | 59 |
| Aurora Archive | cleared, all crystals, 10000 points | 3010 / 1436 / 131 / 1138 | 114 / 114 | -2.5 | 4.26 / 14.53 | 54.6 / 216.7 | 43016 | 72 |
| Paper Moon Sky | cleared, all crystals, 10000 points | 2983 / 1296 / 208 / 1174 | 85 / 85 | -3.24 | 4.71 / 12.53 | 80.8 / 250 | 157572 | 52 |
| Jasmine Waterway | cleared, all crystals, 10000 points | 3165 / 1062 / 310 / 1388 | 80 / 80 | -2.5 | 4.66 / 14.28 | 80.5 / 166.7 | 54232 | 52 |
| Sleighbell Valley | cleared, all crystals, 10000 points | 2660 / 902 / 270 / 1198 | 120 / 120 | -2.93 | 4.51 / 13.67 | 79.5 / 166.6 | 108684 | 46 |
| Morning Fields | cleared, all crystals, 10000 points | 2762 / 1345 / 144 / 911 | 87 / 87 | -2.82 | 4.46 / 15.17 | 48.9 / 100.1 | 54438 | 28 |
| Pavilion at Dusk | cleared, all crystals, 10000 points | 2731 / 1087 / 129 / 1101 | 73 / 73 | -2.5 | 3.5 / 13.91 | 51 / 83.4 | 50778 | 27 |
| Gallery of Keys | cleared, all crystals, 10000 points | 2482 / 759 / 181 / 1247 | 87 / 87 | -4.23 | 4.8 / 14 | 50.5 / 83.4 | 91078 | 30 |

- *Load* is measured inside the page from choosing a level to the ready screen, with files from localhost.
  *Music* is the fetch of the score plus its rendering in a worker; it runs while the scene is built.
- *Audio-clock drift* is the difference between the smoothed frame clock used for drawing and the
  audio clock, sampled four times a second; the simulation itself reads the audio clock.
- Autoplay runs spend no energy and are not written to the records (checked).

## Behaviour checks

| Check | Result | Detail |
|---|---|---|
| title/portrait: all 9 worlds listed | pass | cards=9 |
| title/portrait: Chinese by default | pass | zh-CN "音律旅迹" |
| title/portrait: no audio before interaction | pass | none |
| title/portrait: first and last card can be reached | pass | {"first":18,"last":372.34375,"w":390} |
| title/portrait: no horizontal page overflow | pass | 390 vs 390 |
| title: language toggle switches to English | pass | en "Resonant Atlas" |
| title/landscape: all 9 worlds listed | pass | cards=9 |
| title/landscape: Chinese by default | pass | zh-CN "音律旅迹" |
| title/landscape: no audio before interaction | pass | none |
| title/landscape: first and last card can be reached | pass | {"first":18,"last":826,"w":844} |
| title/landscape: no horizontal page overflow | pass | 844 vs 844 |
| title/desktop: all 9 worlds listed | pass | cards=9 |
| title/desktop: Chinese by default | pass | zh-CN "音律旅迹" |
| title/desktop: no audio before interaction | pass | none |
| title/desktop: first and last card can be reached | pass | {"first":18,"last":1262,"w":1280} |
| title/desktop: no horizontal page overflow | pass | 1280 vs 1280 |
| layout/landscape/conservatory: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/estuary: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/archive: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/starlight: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/jasmine: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/sleighbell: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/ode: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/farewell: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/elise: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/conservatory: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/estuary: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/archive: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/starlight: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/jasmine: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/sleighbell: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/ode: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/farewell: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/elise: playing at 12 s with HUD inside the viewport | pass | state=playing |
| music: default is "my taps play the tune" | pass | {"mode":"tap","inTrack":false} |
| music: no tune note sounds before the first tap | pass | 0 notes |
| music: five taps play five tune notes, in order | pass | turns=5 notes=5 cursor=5 |
| music: sound is leaving the output | pass | peak sample 0.1411 |
| music: a missed turn stays silent (no note without a tap) | pass | 5 notes |
| music: after a retry the first tap plays the first note again | pass | cursor=1 |
| music: no console errors (tap mode) | pass |  |
| music: with "tune in the track" the taps start no notes and the tune rides the transport | pass | inTrack=true notes=0 turns=7 |
| music: no console errors (track mode) | pass |  |
| music: a level visited again reuses its rendered music | pass | first 1016 ms, again 0 ms |
| energy: double click on start spends one charge | pass | 10 -> 9 |
| input: clicking UI does not turn the ribbon | pass | turns=0 |
| input: six Space presses on the beat make six turns | pass | turns=6 alive=true |
| fail: missing a turn fails the run with an explanation | pass | 晨露温室光带中断14.0%进度离开了路面 · 第 7 个转角没有点到（应在落下前 160 ms）新纪录最佳 14% · 分数 1390 · 晶体 4/22再来一次练习这一段回到地图 |
| fail: progress is partial | pass | progress=0.140 |
| save: failed run stores best progress | pass | {"bestProgress":0.14013860322253877,"bestScore":1390,"bestPickups":4,"cleared":false,"attempts":1,"practiceBestProgress":0,"practiceRuns":0} |
| retry: back in the run in under one second | pass | 131 ms from click to the first frame of the new run (reset code 0.6 ms) |
| retry: costs one more charge | pass | 9 -> 8 |
| fail: an early turn leaves the path | pass | cause=edge |
| save: energy and records survive a refresh | pass | energy=8 |
| feedback: eight taps 60 ms late all turn the ribbon and it survives | pass | turns=8 alive=true |
| feedback: each turn shows its timing grade, and that it was late | pass | {"cls":"judge good late show","text":"良好偏晚"} |
| feedback: the run reports a late tendency close to the injected 60 ms | pass | median 61.1 ms |
| feedback: the fail panel offers to compensate | pass | 晨露温室光带中断17.4%进度离开了路面 · 第 9 个转角没有点到（应在落下前 181 ms）新纪录这一局的点击整体偏晚约 61 ms一键修正延迟最佳 17% · 分数 1652 · 晶体 5/22再来一次练习这一段回到地图 |
| feedback: one tap stores the compensation as the input offset | pass | inputOffsetMs=61 |
| feedback: after compensating, the same taps are judged within 25 ms of the beat | pass | median -0.1 ms |
| pause: song position is frozen while paused | pass | 5.751 -> 5.751 |
| pause: resumes in sync and keeps clearing turns | pass | turns 2 -> 4, drift 1.5 ms |
| background: hiding the tab pauses and never advances the run | pass | 9.836 -> 9.836 |
| background: returning does not auto-resume | pass | paused |
| background: resume after backgrounding continues cleanly | pass | state=playing |
| pause: energy unchanged by pause/resume | pass | 10 -> 10 |
| practice: phrase checkpoints are offered | pass | 11 phrases |
| practice: starts from the chosen phrase | pass | song=22.19 |
| practice: free of charge | pass | 10 -> 10 |
| practice: respawns at the checkpoint after a fall | pass | state=countdown |
| practice: results are kept apart from normal records | pass | {"bestProgress":0,"bestScore":0,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0.27303043478260874,"practiceRuns":1} |
| calibration: taps sent 80 ms late measure as about 80 ms | pass | 中位偏移 81 ms（离散 ±0 ms，有效 10 次） → 音频延迟补偿 49 ms |
| calibration: applying stores the measured offset minus the reported output latency | pass | stored 49 ms |
| calibration: the offset is saved | pass | saved 49 ms |
| subpath: the build loads and plays from /create-1231-1/ | pass | state=playing turns=3 |
| subpath: no request left the project path and none failed | pass |  |
| save: a corrupted save is recovered instead of crashing | pass | state=title energy=10 |
| save: recovery raises no errors | pass |  |
| save: a version 1 save migrates with its record and language | pass | {"lang":"en","best":{"bestProgress":0.42,"bestScore":3100,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0,"practiceRuns":0},"… |
| endurance: 8 retries do not leak GPU resources | pass | geometries 109 -> 109, textures 9 -> 9 |
| endurance: every retry under one second | pass | max 134 ms |
| endurance: switching levels releases the previous world | pass | estuary:68g/11t archive:67g/9t starlight:54g/7t jasmine:66g/9t sleighbell:71g/8t ode:55g/6t farewell:53g/6t elise:44g/6t conservatory:97g/9t estuar… |
| endurance: retained JS heap is flat between the 2nd and 3rd visit of each level | pass | largest growth 0.5 MB (after forced GC) |

Console errors and uncaught exceptions: 38 of 38 page sessions were clean.

Music cache: first visit to a level spent 1016 ms on its music (score of 9997 bytes, 947 ms of synthesis in a worker); the second visit 0 ms.

## Retry, memory and disposal

- Retry after a fail, click to first frame of the new run: 130.5 ms; eight further retries: 134, 132, 128, 129, 128, 126, 129, 127 ms (reset code alone: 0.6 ms).
- Eight retries of one level: GPU geometries 109 → 109, textures 9 → 9, JS heap 76.5 → 75.2 MB.
- 27 level switches (three visits to each world), JS heap read after a forced garbage collection:

| Visit | World | Geometries | Textures | JS heap (MB) | Load (ms) |
|---|---|---|---|---|---|
| 1 | estuary | 68 | 11 | 121.6 | 2840 |
| 2 | archive | 67 | 9 | 121.4 | 2347 |
| 3 | starlight | 54 | 7 | 124.9 | 2221 |
| 4 | jasmine | 66 | 9 | 116 | 2651 |
| 5 | sleighbell | 71 | 8 | 116.3 | 2262 |
| 6 | ode | 55 | 6 | 110 | 2251 |
| 7 | farewell | 53 | 6 | 113.8 | 2113 |
| 8 | elise | 44 | 6 | 113.2 | 2015 |
| 9 | conservatory | 97 | 9 | 116 | 2939 |
| 10 | estuary | 68 | 11 | 122.9 | 2740 |
| 11 | archive | 67 | 9 | 122.5 | 2365 |
| 12 | starlight | 54 | 7 | 126 | 2268 |
| 13 | jasmine | 66 | 9 | 116.8 | 2692 |
| 14 | sleighbell | 71 | 8 | 116.8 | 2303 |
| 15 | ode | 55 | 6 | 110.5 | 2333 |
| 16 | farewell | 53 | 6 | 114.3 | 2051 |
| 17 | elise | 44 | 6 | 113.7 | 1954 |
| 18 | conservatory | 97 | 9 | 116.5 | 2936 |
| 19 | estuary | 68 | 11 | 123.4 | 2502 |
| 20 | archive | 67 | 9 | 123 | 2342 |
| 21 | starlight | 54 | 7 | 126.4 | 2321 |
| 22 | jasmine | 66 | 9 | 117.3 | 2694 |
| 23 | sleighbell | 71 | 8 | 117.3 | 2366 |
| 24 | ode | 55 | 6 | 110.9 | 2411 |
| 25 | farewell | 53 | 6 | 114.8 | 2015 |
| 26 | elise | 44 | 6 | 114 | 1939 |
| 27 | conservatory | 97 | 9 | 116.8 | 3151 |

The rendered music of the two most recent levels is kept in memory (about 20 MB each at 32 kHz), so
going back to a level does not render it again; older ones are dropped.

## Timing feedback and one-tap compensation

Eight real key presses were sent 60 ms after each turn. The ribbon survived, each turn showed its grade,
and the fail panel reported a median tap error of **61.1 ms** and offered to compensate.
After one tap on that offer the same late presses were judged at a median of **-0.1 ms**.

## Calibration

Twelve taps were sent 80 ms after each calibration click (scheduled against the audio clock).
The screen reported a median offset of **81 ms**; the browser reported 32 ms of output latency,
and the difference was stored as the audio offset. This verifies the arithmetic of the calibration,
not the latency of any real device.

## Simulation and synthesiser tests (`npm test`)

| File | Tests | Passed |
|---|---|---|
| `tests/unit/camera.test.ts` | 41 | 41 |
| `tests/unit/levels.test.ts` | 73 | 73 |
| `tests/unit/misc.test.ts` | 20 | 20 |
| `tests/unit/path.test.ts` | 11 | 11 |
| `tests/unit/route.test.ts` | 12 | 12 |
| `tests/unit/sim.test.ts` | 21 | 21 |
| `tests/unit/synth.test.ts` | 15 | 15 |
| `tests/unit/tempo.test.ts` | 7 | 7 |

For every shipped chart (`tests/unit/levels.test.ts`): validation; a perfect replay clears at 30, 60 and
120 fps with every crystal, and with injected frame stalls; every tap shifted early or late inside the
tolerance survives and outside it fails; omitting any single turn fails at the expected corner; obstacles
are fair; every practice checkpoint can be cleared from; chart beats agree with the tempo grid.

For the music (`tests/unit/synth.test.ts`): a note starts on the exact sample and dies away; the pitch
is right; two renders are bit-identical; turn notes are not in the track (they sound only when played);
broken scores are rejected; and for every shipped score: one tap note per charted turn within 1.5 ms,
small enough to load at once, peak below −2 dBFS, level inside the target range, silence at the end.

The camera test caught a real problem while the new levels were built: the long notes of 送别 and the
glides of Für Elise carried the head to the edge of a portrait screen. Both levels were given a shorter
step per beat until the test passed.

## Charts

| World | Turns | Play time (s) | Shortest gap (s) | Window (ms) | Crystals | Obstacles |
|---|---|---|---|---|---|---|
| Dewglass Conservatory | 65 | 72.5 | 0.312 | ±160 → ±140 | 22 | 0 |
| Clockwork Estuary | 86 | 76.6 | 0.517 | ±140 → ±115 | 28 | 8 |
| Aurora Archive | 114 | 83.6 | 0.455 | ±120 → ±92 | 36 | 0 |
| Paper Moon Sky | 85 | 71.5 | 0.577 | ±165 → ±150 | 24 | 0 |
| Jasmine Waterway | 80 | 79.1 | 0.682 | ±150 → ±135 | 24 | 0 |
| Sleighbell Valley | 120 | 78.1 | 0.476 | ±145 → ±122 | 32 | 0 |
| Morning Fields | 87 | 75.0 | 0.536 | ±165 → ±150 | 26 | 0 |
| Pavilion at Dusk | 73 | 77.1 | 0.357 | ±150 → ±135 | 22 | 0 |
| Gallery of Keys | 87 | 70.5 | 0.500 | ±145 → ±126 | 26 | 0 |

## Modelled play-test (`npm run playtest`, from round 2)

Simulated players with Gaussian timing jitter drive the real simulation, 300 runs per cell; it covers worlds
archive, conservatory, estuary and was not re-run for the newer levels. Their routes did not change in round 4, so the
figures in `docs/qa/playtest-sim.json` still describe them. It is a model, not people.

## Build

- `npm run build`: 1.02 MB in `dist/` — 182 kB for all 9 levels (charts and scores), 0 audio files, main bundle 710 kB (190 kB gzipped), scenery chunks 9–21 kB each. Budget in the brief: about 15 MB.
- All asset URLs are relative. The suite also serves the build from `/create-1231-1/` (the layout of a GitHub Pages project site) and plays a level there with no request outside that path ("subpath" checks above).

## Screenshots

`docs/qa/screens/` holds the captures from this run: title in three viewports (Chinese and English),
settings, calibration, ready and practice sheets, three moments of each world in portrait, each world
in landscape and desktop, pause, fail and clear panels, the timing grade and the latency hint.

## Not verified

- **How the music sounds.** This is the main change of round 4 and it was made without ears: loudness,
  peaks, spectrum, tune-to-accompaniment balance and timing were metered, and the code path was run in
  a real browser, but nobody has listened to any of the nine pieces or to a tap note.
- **Whether the tap note feels right.** A note started by a tap sounds as soon as the browser can play
  it; on a device with slow audio output (Bluetooth, some Android phones) it will lag the finger, and
  that lag was not measured. The setting "tune in the track" is the fallback for such devices.
- **Synthesis time on a phone.** Rendering a score takes about a second in this container; on a phone it
  may take several. It runs in a worker beside scene building, so it should not freeze the page.
- **Real devices.** No phone, tablet or hardware GPU was available here. Frame rate, heat, memory
  pressure, touch feel and safe-area insets are untested by this suite.
- **Other browsers.** Only Chromium was run. Safari (iOS audio unlock, the silent switch,
  interruptions, playback of a 32 kHz buffer) and Firefox are untested.
- **The melodies against a printed source.** The six public-domain tunes were written down from
  common knowledge and not compared note by note with an edition.
- **Human play of the new levels.** Difficulty and readability of worlds 7–9 have not been tried by a
  person; the modelled play-test was not re-run for them.
- **The look of the previous commit.** The block-shaped head and lower camera came with the commit this
  round started from; they were seen here only in the screenshots of this run.
- **The stall guard and frame cost.** Every browser run here has the stall guard switched off (`nostall`).
  With it on, runs on this software rasteriser were paused by the guard: frames take 50–220 ms here and
  sometimes pass the 250 ms limit. The build of the previous commit (`a8994f8`) behaved the same way when
  tried on the same day, and its first worlds render more slowly here than in the report committed before
  that commit's look changes (Conservatory about 86 ms a frame then, about 125 ms now, same triangle count).
  Whether that matters on a phone GPU was not measured; the cause was not investigated in this round.
- **GitHub Pages itself.** Only the sub-path layout was simulated locally.
