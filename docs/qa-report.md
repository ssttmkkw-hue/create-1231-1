# QA report

Everything below was measured in this repository by the commands shown. Where something was not
measured, it says so. Regenerate this file with `python3 tools/qa/report.py` after `npm run test:e2e`.

## Summary

- Browser end-to-end suite: **87 of 87 checks passed** (run 2026-12-31T03:57:06.898Z → 2026-12-31T04:06:15.063Z).
- Unit suite (`npm test`): 87 tests in 6 files, all passing; also run by the CI workflow on GitHub.
- All three worlds are cleared by a perfect replay in the real browser build and in the simulation at 30, 60 and 120 fps and with stalls.
- **Not tested: any phone or tablet, any real GPU, Safari/Firefox, touch hardware, Bluetooth audio, and listening to the music.** See "Not verified" at the end.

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
| Dewglass Conservatory | cleared, all crystals, 10000 points | 2027 | 4.54 / 13.94 | 0.003 | 73.3 / 100.1 | 79760 | 43 | 0 |
| Clockwork Estuary | cleared, all crystals, 10000 points | 1653 | 3.93 / 13.02 | 0.003 | 65 / 133.4 | 42052 | 41 | 0 |
| Aurora Archive | cleared, all crystals, 10000 points | 1414 | 4.04 / 13.67 | 0.003 | 49.5 / 233.3 | 40358 | 70 | 0 |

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
| fail: missing a turn fails the run with an explanation | pass | 晨露温室光带中断13.9%进度离开了路面 · 第 7 个转角没有点到（应在落下前 148 ms）新纪录最佳 13% · 分数 1389 · 晶体 4/22再来一次练习这一段回到地图 |
| fail: progress is partial | pass | progress=0.140 |
| save: failed run stores best progress | pass | {"bestProgress":0.1399742342772247,"bestScore":1389,"bestPickups":4,"cleared":false,"attempts":1,"practiceBestProgress":0,"practiceRuns":0} |
| retry: back in the run in under one second | pass | 80 ms from click to the first frame of the new run (reset code 0.9 ms) |
| retry: costs one more charge | pass | 9 -> 8 |
| fail: an early turn leaves the path | pass | cause=edge |
| save: energy and records survive a refresh | pass | energy=8 |
| pause: song position is frozen while paused | pass | 5.544 -> 5.544 |
| pause: resumes in sync and keeps clearing turns | pass | turns 2 -> 4, drift -11.6 ms |
| background: hiding the tab pauses and never advances the run | pass | 9.618 -> 9.618 |
| background: returning does not auto-resume | pass | paused |
| background: resume after backgrounding continues cleanly | pass | state=playing |
| pause: energy unchanged by pause/resume | pass | 10 -> 10 |
| practice: phrase checkpoints are offered | pass | 11 phrases |
| practice: starts from the chosen phrase | pass | song=22.12 |
| practice: free of charge | pass | 10 -> 10 |
| practice: respawns at the checkpoint after a fall | pass | state=countdown |
| practice: results are kept apart from normal records | pass | {"bestProgress":0,"bestScore":0,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0.27303043478260874,"practiceRuns":1} |
| calibration: taps sent 80 ms late measure as about 80 ms | pass | 中位偏移 83 ms（离散 ±0 ms，有效 10 次） → 音频延迟补偿 51 ms |
| calibration: applying stores the measured offset minus the reported output latency | pass | stored 51 ms |
| calibration: the offset is saved | pass | saved 51 ms |
| subpath: the build loads and plays from /create-1231-1/ | pass | state=playing turns=3 |
| subpath: no request left the project path and none failed | pass |  |
| save: a corrupted save is recovered instead of crashing | pass | state=title energy=10 |
| save: recovery raises no errors | pass |  |
| save: a version 1 save migrates with its record and language | pass | {"lang":"en","best":{"bestProgress":0.42,"bestScore":3100,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0,"practiceRuns":0},"… |
| endurance: 8 retries do not leak GPU resources | pass | geometries 61 -> 61, textures 7 -> 7 |
| endurance: every retry under one second | pass | max 86 ms |
| endurance: switching levels releases the previous world | pass | estuary:30g/8t archive:44g/7t conservatory:55g/7t estuary:30g/8t archive:44g/7t conservatory:55g/7t estuary:30g/8t archive:44g/7t conservatory:55g/7t |
| endurance: retained JS heap is flat between the 2nd and 3rd visit of each level | pass | largest growth 0.3 MB (after forced GC) |

Console errors and uncaught exceptions: 17 of 17 page sessions were clean.

## Retry, memory and disposal

- Retry after a fail, click to first frame of the new run: 80.1 ms; eight further retries: 82, 83, 77, 86, 85, 78, 81, 82 ms (reset code alone: 0.9 ms).
- Eight retries of one level: GPU geometries 61 → 61, textures 7 → 7, JS heap 52.2 → 45.8 MB.
- Nine level switches (three visits to each world), JS heap read after a forced garbage collection:

| Visit | World | Geometries | Textures | JS heap (MB) | Load (ms) |
|---|---|---|---|---|---|
| 1 | estuary | 30 | 8 | 76.7 | 1516 |
| 2 | archive | 44 | 7 | 101 | 1247 |
| 3 | conservatory | 55 | 7 | 105.9 | 1771 |
| 4 | estuary | 30 | 8 | 109.1 | 1234 |
| 5 | archive | 44 | 7 | 101.1 | 1012 |
| 6 | conservatory | 55 | 7 | 106.1 | 1654 |
| 7 | estuary | 30 | 8 | 109.3 | 1182 |
| 8 | archive | 44 | 7 | 101.4 | 983 |
| 9 | conservatory | 55 | 7 | 106.3 | 1671 |

Counts return to the same value on every visit, and the heap is flat between the second and third
visits. (This check found a real leak during development: the environment map render target was
not released on level change, one texture per load. Fixed.)

## Calibration

Twelve taps were sent 80 ms after each calibration click (scheduled against the audio clock).
The screen reported a median offset of **83 ms**; the browser reported 32 ms of output latency,
and the difference was stored as the audio offset. This verifies the arithmetic of the calibration,
not the latency of any real device.

## Simulation tests (`npm test`)

For every shipped chart (`tests/unit/levels.test.ts`):

- chart passes validation (format, ordering, turns on the tempo grid, pickups reachable, minimum segment length);
- a perfect replay clears at 30, 60 and 120 fps with every crystal, and with injected frame stalls;
- every tap shifted early or late inside the tolerance survives; shifted outside it, the run fails;
- omitting any single turn fails the run at the expected corner;
- gates open with more than a second of margin, and each bollard can only be hit by a ribbon that is wide on its side;
- every practice checkpoint can be cleared from;
- chart beats agree with the tempo grid and the audio length.

Core (`sim`, `route`, `tempo`, `misc`, `camera` tests): identical results at 30/60/120/144 fps and at
different internal step rates, swept collision across stalls, head-radius obstacle collision, timed
gates, no double turn from one physical tap (touch + synthetic mouse, key repeat), finish/fail race
resolved in time order, single pickup collection, score breakdown, energy spend/regeneration,
save migration (v1, v2) and corrupted-save recovery, state machine transitions, calibration median,
camera stability from 4 to 120 fps.

## Charts

| World | Turns | Play time (s) | Shortest gap (s) | Window (ms) | Crystals | Obstacles |
|---|---|---|---|---|---|---|
| Dewglass Conservatory | 65 | 72.5 | 0.312 | ±150 → ±125 | 22 | 0 |
| Clockwork Estuary | 86 | 76.6 | 0.517 | ±135 → ±110 | 28 | 8 |
| Aurora Archive | 114 | 83.6 | 0.455 | ±120 → ±92 | 36 | 0 |

## Audio (offline meters, `tools/music/analyze.py`)

| Track | Length (s) | Integrated loudness (LUFS) | True peak (dBTP) | Clipped samples | Stereo correlation | Turn-cue alignment max / mean (ms) | Sync shift after AAC / MP3 (ms) |
|---|---|---|---|---|---|---|---|
| Dewglass Conservatory | 82.8 | -15.0 | -1.18 | 0 | 0.698 | 1.27 / 0.721 | 0.0 / 0.0 |
| Clockwork Estuary | 85.99 | -15.0 | -1.01 | 0 | 0.919 | 1.111 / 0.496 | 0.0 / 0.0 |
| Aurora Archive | 94.89 | -15.0 | -1.29 | 0 | 0.747 | 1.315 / 0.662 | 0.0 / 0.0 |

- Target was −16 to −14 LUFS with true peak at or below −1 dBTP: all three meet it.
- *Turn-cue alignment*: attack of the cue note that doubles each turn, measured in the rendered cue stem against the charted turn time. Worst case 1.315 ms, against a 20 ms requirement.
- *Sync shift*: position of the sync marker after encoding and decoding with ffmpeg, against the source render. The browser decoder is checked separately at load (decode offset above).
- Reproducibility: `npm run music` was run again after the last change and reproduced the shipped audio files and charts exactly (same checksums; SHA-256 of each track is in `docs/music/render-stats.json`).

## Build

- `npm run build`: 9.8 MB in `dist/` — 9.1 MB audio (3 tracks × AAC and MP3; one format is fetched, 1.5–1.8 MB per level, on demand), main bundle 663 kB (174 kB gzipped), world chunks 13–17 kB each. Budget in the brief: about 15 MB.
- All asset URLs are relative. The suite also serves the build from `/create-1231-1/` (the layout of a GitHub Pages project site) and plays a level there with no request outside that path ("subpath" checks above).

## Screenshots

`docs/qa/screens/` holds the captures from this run: title in three viewports (Chinese and English),
settings, calibration, ready and practice sheets, three moments of each world in portrait, each world
in landscape and desktop, pause, fail and clear panels. Captures like these were inspected throughout
development (not every file of the final run); problems found that way — invisible ground, a
washed-out aurora, squashed buttons, landscape framing — were fixed.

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
- **Human play.** Difficulty, readability at speed and the tutorial have not been tried by a person.
  The manual-input check covers six real key presses and the failure paths, not a full human run.
- **GitHub Pages itself.** The deploy workflow is in the repository but has not run (it triggers on `main`), so the live site has not been opened. Only the sub-path layout was simulated locally.
- **Long sessions.** The longest continuous session was the endurance test (eight retries and nine
  level loads).
