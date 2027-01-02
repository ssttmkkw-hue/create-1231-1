# QA report

Everything below was measured in this repository by the commands shown. Where something was not
measured, it says so. Regenerate this file with `npm run qa:report` after `npm run build`,
`npm run test:e2e` and `npm run music:meter`.

## Summary

- Browser end-to-end suite: **338 of 338 checks passed** (run 2027-01-02T02:44:05.610Z → 2027-01-02T03:28:19.382Z).
- Unit suite (`npm test`): **571 of 571 tests passed** in 14 files (run 2027-01-02T03:28:34+00:00).
- All 11 worlds are cleared by a perfect replay in the real browser build and in the simulation at 30, 60 and 120 fps and with stalls.
- **Not tested here: any phone or tablet, any real GPU, Safari/Firefox, touch hardware, Bluetooth audio — and nobody has listened to the new music.** See "Not verified" at the end.

## Round 5: the music lab

The lab (title screen, or `?lab`) lets a person try 18 lead sounds, 14 arrangements and 8 tap designs on the
same tune and route; every entry is described in [`music-lab.md`](music-lab.md). The browser suite renders and
plays each arrangement, and drives each tap design with hand taps to check that it does what its label says.

| Arrangement (Ode to Joy) | Lead | Synthesis in a worker (ms) | Peak (dBFS) | RMS (dBFS) |
|---|---|---|---|---|
| original | celesta | 1271 | -2.82 | -20 |
| solo | musicbox | 630 | -3.08 | -20 |
| box | musicbox | 1164 | -3.25 | -20 |
| beat | musicbox | 834 | -3.61 | -20 |
| piano | piano | 1580 | -3.31 | -20 |
| guitar | guitar | 704 | -2.78 | -20 |
| guzheng | guzheng | 913 | -3.25 | -20 |
| flute | flute | 1720 | -5.91 | -20 |
| orch | glock | 1838 | -4.78 | -20 |
| ambient | glass | 1831 | -4.05 | -20 |
| lofi | epiano | 1394 | -4.35 | -20 |
| marimba | marimba | 1003 | -2.53 | -20 |
| chip | chipLead | 757 | -2.5 | -22.63 |
| synth | sawPluck | 2807 | -3.14 | -20 |

Lab checks: 24 of 24 passed (listed under Behaviour checks).
Synthesis times are from this container; on a phone they will be longer and were not measured.

## Round 5: two levels whose scenery misleads the eye

Worlds 10 (Glowcap Deep, "In the Hall of the Mountain King", 100 to 168 BPM) and 11 (Awning Bazaar, "Rondo alla
Turca") add decoy roads, a dark stretch and roofs over the road. All of it is scenery placed from the chart's cue
track (`src/worlds/deceive.ts`); the corridor and the judging are the same as without it.

- Unit tests (`tests/unit/deceive.test.ts`): beyond its join, no point of any decoy road is walkable; decoys do not
  overlap each other; every roof hides between one and five corners; no checkpoint lies under a roof.
- Both levels pass the same fairness tests as every other level (perfect replay at 30/60/120 fps and with stalls,
  every missed, early or late turn fails, practice checkpoints clear).
- Browser checks: 12 of 12 passed (decoys and roofs are built, the ready sheet
  warns, no route preview in normal play, preview in practice, the run continues through the dark stretch).
- Nobody has played either level; see "Not verified".

## Round 7: candidate tunes, chord-tone pickups, scene experiments

- **Candidate tunes** (`?tunes`, `docs/candidate-tunes.md`): ten public-domain melodies arranged like worlds
  7-9 (every tune note a tap, broken chords and a bass note under it). `npm run tunes` validates and renders
  them (peaks -4.0 to -6.5 dB, tune about 9 dB over the accompaniment, no tune note left in the track).
  Browser checks: 8 of 8 passed (ten cards, a tune renders and sounds,
  a WAV downloads, votes are summed up, fits a landscape phone).
- **Pickups** now sound a tone of the chord under them (`chordAt`, `pickupPitch` in `src/audio/music.ts`).
  Unit test: on all 11 levels every pickup gets a tone of the chord, within a fifth of the octave above the
  last tune note.
- **Scene experiments** (map lab, F0-F8): the picture is the flat level drawn through a one-to-one map in the
  vertex shader (`src/render/bend.ts`); route, collision and timing are untouched. Unit tests: the map is
  continuous and keeps the sideways order on all three routes at all strengths, the tiles cover the corridor
  exactly once, a jump starts and ends on the ground and has no corner within 0.8 journey units of its gap.
  Browser checks: 14 of 14 passed (each experiment builds and plays itself;
  at a drop the head leaves the road and the camera follows it down; on a curving route the camera turns;
  leaving the level unbends the world).
- The stutter of world 11 was investigated without changing a level: `docs/lessons.md`.
- Nobody has listened to a tune or played an experiment; see "Not verified".

## Round 6: the map and camera test field

Opened from the title screen or with `?maplab`: twelve ways of hiding the road (D0-D11) and thirteen cameras
(E0-E12), three strengths each, applied to the route of world 7, 8 or 9. The route, the judging and the music
are the same in every variant; a level built this way is practice only. Method and technique of every entry,
and the ray-cast tables, are in `docs/map-lab.md` (generated by `npm run map:doc`); the research behind it is
in `docs/map-design-research.md`.

- Unit tests (`tests/unit/trial.test.ts`): on all three routes and at all three strengths no wall or column
  stands anywhere on the corridor and the first and last six beats stay open; tunnels and columns never hide a
  tap; a gatehouse hides exactly its own corner; the dissolving and the glass roof never hide the head; with
  every camera at every strength the head stays on screen in portrait and landscape; reduced motion drops the
  rotation, the drift and the pulse; a level without the new camera styles is framed exactly as before.
- Browser checks: 30 of 30 passed (every occlusion is built and plays
  itself with one of the cameras, the visibility numbers appear, votes are summed up, markers on request,
  nothing is written to the records, leaving a level returns to the test field).
- The visibility numbers are geometry (rays from the camera to the head and the corners ahead). They say what
  is hidden, not whether it is fun. Nobody has played any variant; see "Not verified".
- A finding of the same measurement about round 5: on worlds 10 and 11 the studs on the roofs do not line up
  with the corners that are really hidden (table in `docs/map-lab.md`). Not changed yet.

## Round 4: what the play-test found and what changed

Round 4 answers a person who played two levels on a phone. Their report, what the files showed, and what was changed:

| Reported | What was found | Change |
|---|---|---|
| Music feels heavy and split, with some noise; not crisp like a music box | The mixes layered 6–10 pitched voices (`music/scores/*.score.json`) plus percussion built from noise (shaker, brushes, wind chimes) and a soft kick. Noise meter (spectral flatness 2–10 kHz): 0.0067–0.0217 on those mixes | New music engine: one bright lead and two or three quiet voices, struck or plucked tones only, no percussion, no noise sources, no limiter. Same meter now 0.0–0.0032 |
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

The scores rendered to WAV by the game's own synthesiser (tune included, as a perfect player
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
| Glowcap Deep | -17.34 | -2.43 | 0.0032 | 8.4 | 49% | -34.9 | 0 |
| Awning Bazaar | -17.01 | -5.14 | 0.0 | 8.7 | 42% | -27.0 | 0 |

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
| Dewglass Conservatory | cleared, all crystals, 10000 points | 5125 / 1205 / 309 / 2582 | 65 / 65 | -3.57 | 4.45 / 16.05 | 151.3 / 266.7 | 78868 | 48 |
| Clockwork Estuary | cleared, all crystals, 10000 points | 4333 / 1346 / 331 / 2057 | 86 / 86 | -2.5 | 3.92 / 15.41 | 106.5 / 266.7 | 55034 | 59 |
| Aurora Archive | cleared, all crystals, 10000 points | 3614 / 1416 / 246 / 1532 | 114 / 114 | -2.5 | 3.86 / 14.01 | 64.9 / 316.7 | 43016 | 72 |
| Paper Moon Sky | cleared, all crystals, 10000 points | 3516 / 1043 / 303 / 1763 | 85 / 85 | -3.24 | 4.29 / 13.44 | 92.6 / 350.1 | 157572 | 52 |
| Jasmine Waterway | cleared, all crystals, 10000 points | 4204 / 1212 / 363 / 2024 | 80 / 80 | -2.5 | 4.56 / 13 | 90.2 / 116.8 | 54232 | 52 |
| Sleighbell Valley | cleared, all crystals, 10000 points | 3732 / 1014 / 298 / 1893 | 120 / 120 | -2.93 | 4.9 / 12.87 | 89.9 / 166.7 | 108684 | 46 |
| Morning Fields | cleared, all crystals, 10000 points | 3304 / 1210 / 169 / 1357 | 87 / 87 | -2.82 | 4.53 / 13.22 | 54.6 / 100 | 54438 | 28 |
| Pavilion at Dusk | cleared, all crystals, 10000 points | 3402 / 1244 / 142 / 1482 | 73 / 73 | -2.5 | 4.28 / 13.3 | 59.2 / 116.7 | 50778 | 27 |
| Gallery of Keys | cleared, all crystals, 10000 points | 3268 / 881 / 204 / 1606 | 87 / 87 | -4.23 | 4.31 / 13.5 | 62.9 / 100 | 91078 | 30 |
| Glowcap Deep | cleared, all crystals, 10000 points | 3991 / 1299 / 180 / 1730 | 127 / 127 | -2.5 | 4.2 / 13.35 | 65.7 / 166.6 | 76790 | 32 |
| Awning Bazaar | cleared, all crystals, 10000 points | 4677 / 1871 / 184 / 1829 | 114 / 114 | -5.21 | 3.98 / 13.48 | 64.3 / 116.8 | 57648 | 44 |

- *Load* is measured inside the page from choosing a level to the ready screen, with files from localhost.
  *Music* is the fetch of the score plus its rendering in a worker; it runs while the scene is built.
- *Audio-clock drift* is the difference between the smoothed frame clock used for drawing and the
  audio clock, sampled four times a second; the simulation itself reads the audio clock.
- Autoplay runs spend no energy and are not written to the records (checked).

## Behaviour checks

| Check | Result | Detail |
|---|---|---|
| title/portrait: all 11 worlds listed | pass | cards=11 |
| title/portrait: Chinese by default | pass | zh-CN "音律旅迹" |
| title/portrait: no audio before interaction | pass | none |
| title/portrait: first and last card can be reached | pass | {"first":18,"last":371.53125,"w":390} |
| title/portrait: no horizontal page overflow | pass | 390 vs 390 |
| title: language toggle switches to English | pass | en "Resonant Atlas" |
| title/landscape: all 11 worlds listed | pass | cards=11 |
| title/landscape: Chinese by default | pass | zh-CN "音律旅迹" |
| title/landscape: no audio before interaction | pass | none |
| title/landscape: first and last card can be reached | pass | {"first":18,"last":826,"w":844} |
| title/landscape: no horizontal page overflow | pass | 844 vs 844 |
| title/desktop: all 11 worlds listed | pass | cards=11 |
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
| layout/landscape/mountain: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/landscape/bazaar: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/conservatory: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/estuary: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/archive: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/starlight: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/jasmine: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/sleighbell: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/ode: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/farewell: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/elise: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/mountain: playing at 12 s with HUD inside the viewport | pass | state=playing |
| layout/desktop/bazaar: playing at 12 s with HUD inside the viewport | pass | state=playing |
| music: default is "my taps play the tune" | pass | {"mode":"tap","inTrack":false} |
| music: no tune note sounds before the first tap | pass | 0 notes |
| music: five taps play five tune notes, in order | pass | turns=5 notes=5 cursor=5 |
| music: sound is leaving the output | pass | peak sample 0.1423 |
| music: a missed turn stays silent (no note without a tap) | pass | 5 notes |
| music: after a retry the first tap plays the first note again | pass | cursor=1 |
| music: no console errors (tap mode) | pass |  |
| music: with "tune in the track" the taps start no notes and the tune rides the transport | pass | inTrack=true notes=0 turns=7 |
| music: no console errors (track mode) | pass |  |
| music: a level visited again reuses its rendered music | pass | first 1270 ms, again 0 ms |
| lab: the title offers the music lab | pass |  |
| lab: lists 14 arrangements, 8 tap designs and 18 instruments | pass | {"styles":14,"taps":8,"instruments":18} |
| lab: every card carries a code, a method and a technique | pass | 40 codes |
| lab: every arrangement renders, plays its turn notes on time and reaches the output | pass | original:3/3 solo:3/3 box:3/3 beat:3/3 piano:3/3 guitar:3/3 guzheng:3/3 flute:3/3 orch:3/3 ambient:3/3 lofi:3/3 marimba:3/3 chip:3/3 synth:3/3 |
| lab: arrangements are rendered in a worker | pass | slowest 2807 ms |
| lab: stopping silences the lab | pass |  |
| lab: in every design that sounds on a tap, four taps start four sounds and the missed turn none | pass | {"tap":{"played":4,"tapped":4,"share":0,"design":"tap"},"quant":{"played":4,"tapped":4,"share":0,"design":"quant"},"reward":{"played":4,"tapped":4,… |
| lab: "tune in the track, silent taps" starts nothing on a tap | pass |  |
| lab: the track carries the tune fully, softly or not at all, as each design says | pass |  |
| lab: an instrument can be auditioned | pass | peak 0.141 |
| lab: another instrument can carry the tune of an arrangement | pass | lead flute, combo ode/B2/A17/C1 |
| lab: the other two tunes play as well | pass | true,true |
| lab: likes and dislikes are written out with their codes | pass | 音乐测试场 / 👍 B2 八音盒 + 分解和弦 / 👎 B13 电子 / 合成器 / 当前组合: starlight / B12 / A16 / C1 / 伴奏音量 100% |
| lab: "play in the level" loads the level with the lab music, in practice mode | pass | lab ode/guitar//100 |
| lab: in the level the taps follow the lab design | pass | design octave, sounds 4, turns 4 |
| lab: a lab run spends no energy | pass | 10 → 10 |
| lab: leaving the level returns to the lab | pass |  |
| lab: "back" returns to the title | pass |  |
| lab: after leaving the lab a level plays its own music again | pass | design tap |
| lab: ?lab opens the lab directly | pass |  |
| lab: a fresh visit starts from the default selection | pass | {"tune":"ode","style":"box","tap":"tap","lead":"","backing":100,"votes":{}} |
| lab: selection and verdicts survive a reload | pass | {"tune":"farewell","style":"box","tap":"tap","lead":"","backing":100,"votes":{"C1":1}} |
| lab: no console errors (deep link) | pass |  |
| energy: double click on start spends one charge | pass | 10 -> 9 |
| input: clicking UI does not turn the ribbon | pass | turns=0 |
| input: six Space presses on the beat make six turns | pass | turns=6 alive=true |
| fail: missing a turn fails the run with an explanation | pass | 晨露温室光带中断14.0%进度离开了路面 · 第 7 个转角没有点到（应在落下前 161 ms）新纪录最佳 14% · 分数 1390 · 晶体 4/22再来一次练习这一段回到地图 |
| fail: progress is partial | pass | progress=0.140 |
| save: failed run stores best progress | pass | {"bestProgress":0.14014902226003084,"bestScore":1390,"bestPickups":4,"cleared":false,"attempts":1,"practiceBestProgress":0,"practiceRuns":0} |
| retry: back in the run in under one second | pass | 154 ms from click to the first frame of the new run (reset code 0.8 ms) |
| retry: costs one more charge | pass | 9 -> 8 |
| fail: an early turn leaves the path | pass | cause=edge |
| save: energy and records survive a refresh | pass | energy=8 |
| feedback: eight taps 60 ms late all turn the ribbon and it survives | pass | turns=8 alive=true |
| feedback: each turn shows its timing grade, and that it was late | pass | {"cls":"judge good late show","text":"良好偏晚"} |
| feedback: the run reports a late tendency close to the injected 60 ms | pass | median 61.1 ms |
| feedback: the fail panel offers to compensate | pass | 晨露温室光带中断17.4%进度离开了路面 · 第 9 个转角没有点到（应在落下前 180 ms）新纪录这一局的点击整体偏晚约 61 ms一键修正延迟最佳 17% · 分数 1652 · 晶体 5/22再来一次练习这一段回到地图 |
| feedback: one tap stores the compensation as the input offset | pass | inputOffsetMs=61 |
| feedback: after compensating, the same taps are judged within 25 ms of the beat | pass | median -0.1 ms |
| pause: song position is frozen while paused | pass | 5.983 -> 5.983 |
| pause: resumes in sync and keeps clearing turns | pass | turns 2 -> 4, drift -5.5 ms |
| background: hiding the tab pauses and never advances the run | pass | 10.096 -> 10.096 |
| background: returning does not auto-resume | pass | paused |
| background: resume after backgrounding continues cleanly | pass | state=playing |
| pause: energy unchanged by pause/resume | pass | 10 -> 10 |
| practice: phrase checkpoints are offered | pass | 11 phrases |
| practice: starts from the chosen phrase | pass | song=22.25 |
| practice: free of charge | pass | 10 -> 10 |
| practice: respawns at the checkpoint after a fall | pass | state=countdown |
| practice: results are kept apart from normal records | pass | {"bestProgress":0,"bestScore":0,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0.27303043478260874,"practiceRuns":1} |
| deceptive: an ordinary level has no warning on its ready sheet | pass |  |
| deceptive: an ordinary level shows the route preview and has no decoys | pass | markers=3 {"decoys":0,"covers":0,"hiddenCorners":0} |
| deceptive/mountain: decoy roads and roofs are built from the chart | pass | {"decoys":39,"covers":5,"hiddenCorners":14} |
| deceptive/mountain: the ready sheet says that the scenery misleads | pass |  |
| deceptive/mountain: no route preview in normal play | pass | state=playing markers=0 |
| deceptive/mountain: the run goes on through the dark stretch | pass | state=playing song=50.0 |
| deceptive/mountain: practice shows the coming corners | pass | markers=4 |
| deceptive/bazaar: decoy roads and roofs are built from the chart | pass | {"decoys":22,"covers":9,"hiddenCorners":28} |
| deceptive/bazaar: the ready sheet says that the scenery misleads | pass |  |
| deceptive/bazaar: no route preview in normal play | pass | state=playing markers=0 |
| deceptive/bazaar: practice shows the coming corners | pass | markers=4 |
| scenes: the baseline changes nothing | pass | {"changes":0,"jumps":0,"tiles":false} |
| scenes: drops are planned on the chosen route and named under the choice | pass | 方块被挡 0% · 盲转 0/82 · 前方可见转角 11.6 · 场景变化点 4 · 跳跃 4（射线测算（竖屏），不是试玩结果） / 当前组合: D0 无遮挡（对照）·中 + E0 固定机位（对照）·中 + F4 落差与跳跃·中 @ 晨歌原野 |
| scenes: a stronger setting plans more drops | pass | 4 -> 6 |
| scenes: votes on scene experiments join the summary | pass |  |
| scenes/rise+fixed: builds and plays itself | pass | {"tiles":340,"bends":0,"jumps":0} lift=0.00 focusY=0.00 yaw=0.0 state=playing |
| scenes/fall+sections: builds and plays itself | pass | {"tiles":340,"bends":0,"jumps":0} lift=0.00 focusY=0.00 yaw=4.5 state=playing |
| scenes/sides+fixed: builds and plays itself | pass | {"tiles":340,"bends":0,"jumps":0} lift=0.00 focusY=0.00 yaw=0.0 state=playing |
| scenes/steps+fixed: builds and plays itself, the head jumps the gap and the camera follows it down | pass | {"tiles":340,"bends":4,"jumps":4} lift=0.41 focusY=-3.30 yaw=0.0 state=playing |
| scenes/hills+crane: builds and plays itself, the camera follows the slope | pass | {"tiles":340,"bends":6,"jumps":0} lift=0.00 focusY=-0.83 yaw=0.0 state=playing |
| scenes/angles+fixed: builds and plays itself | pass | {"tiles":0,"bends":7,"jumps":0} lift=0.00 focusY=0.00 yaw=0.0 state=playing |
| scenes/curve+fixed: builds and plays itself, the camera turns with the route | pass | {"tiles":0,"bends":6,"jumps":0} lift=0.00 focusY=0.00 yaw=6.5 state=playing |
| scenes/mix+crane: builds and plays itself, the head jumps the gap and the camera follows it down | pass | {"tiles":340,"bends":6,"jumps":2} lift=0.42 focusY=-2.97 yaw=0.0 state=playing |
| scenes: leaving the level unbends the world | pass | bends=0 |
| maplab: the title screen has a way in | pass |  |
| maplab: twelve ways to hide the road, thirteen cameras and nine scene experiments, each with method, technique and what to watch for | pass | {"occl":12,"cam":13,"scene":9,"tiers":34,"texts":true,"levels":3} |
| maplab: the baseline hides nothing | pass | {"turns":82,"headHidden":0,"headDimmed":0,"nextHidden":0,"blindTurns":0,"headHiddenAtTurn":0,"hiddenTurns":[],"longestBlindBeats":0,"cornersAhead":… |
| maplab: a building over the road hides the head and makes some turns blind | pass | 方块被挡 20% · 盲转 17/82 · 最长看不到下一个转角 4.0 拍 · 前方可见转角 9.1（射线测算（竖屏），不是试玩结果） |
| maplab: a stronger setting hides more | pass | 0.199 -> 0.256 |
| maplab: votes are summed up as text to copy | pass | 地图试验场 / 👍 D3 连续几拍的矮房子 / 👎 E4 大转向 / 当前组合: D3 连续几拍的矮房子·中 + E0 固定机位（对照）·中 @ 晨歌原野 |
| maplab: the level is built with the chosen experiments, in practice mode | pass | {"levelId":"ode","occl":"bridge","occlStrength":2,"cam":"swing","camStrength":2,"scene":"flat","sceneStrength":2,"guide":false,"demo":true,"boxes":… |
| maplab: the ready sheet names the experiments and offers no ranked run | pass | 地图试验场： D1 直道上的矮隧道 + E2 左右摆镜（自动演示，点“开始”后自己走） |
| maplab: the first phrase keeps the plain view | pass | yaw=0.0 |
| maplab: the demo plays itself through tunnels while the camera swings | pass | state=playing yaw=-26.1 markers=0 |
| maplab: leaving the level comes back to the test field | pass |  |
| maplab/none+fixed: builds and plays | pass | {"boxes":0,"studs":0,"lamps":0,"decoys":0} state=playing |
| maplab/bridge+sections: builds and plays | pass | {"boxes":105,"studs":0,"lamps":0,"decoys":0} state=playing |
| maplab/arch+swing: builds and plays | pass | {"boxes":189,"studs":27,"lamps":0,"decoys":0} state=playing |
| maplab/house+cut: builds and plays | pass | {"boxes":44,"studs":9,"lamps":0,"decoys":0} state=playing |
| maplab/roof+turn: builds and plays | pass | {"boxes":8,"studs":9,"lamps":0,"decoys":0} state=playing |
| maplab/cutaway+low: builds and plays | pass | {"boxes":8,"studs":0,"lamps":0,"decoys":0} state=playing |
| maplab/glass+high: builds and plays | pass | {"boxes":8,"studs":0,"lamps":0,"decoys":0} state=playing |
| maplab/pillars+zoom: builds and plays | pass | {"boxes":22,"studs":0,"lamps":0,"decoys":0} state=playing |
| maplab/walls+orbit: builds and plays | pass | {"boxes":162,"studs":0,"lamps":0,"decoys":0} state=playing |
| maplab/dark+drift: builds and plays | pass | {"boxes":0,"studs":0,"lamps":87,"decoys":0} state=playing |
| maplab/reveal+ahead: builds and plays | pass | {"boxes":0,"studs":0,"lamps":0,"decoys":0} state=playing |
| maplab/decoy+pulse: builds and plays | pass | {"boxes":0,"studs":0,"lamps":0,"decoys":20} state=playing |
| maplab: playing it oneself shows the markers when asked and is not a demo | pass | markers=3 demo=false |
| maplab: a run in the test field leaves the records alone | pass | {"bestProgress":0,"bestScore":0,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0.030771428571428564,"practiceRuns":1} |
| maplab: the choice is remembered | pass | {"level":"ode","occl":"arch","occlStrength":2,"cam":"fixed","camStrength":2,"scene":"flat","sceneStrength":2,"guide":true,"votes":{"D3":1,"E4":-1}} |
| maplab: the music lab is one tap away | pass |  |
| maplab: back on the title screen the levels are their normal selves | pass |  |
| maplab: opens from its own address and fits a landscape phone | pass |  |
| tunes: the title screen has a way in | pass |  |
| tunes: ten candidates, each with its source, how it was checked, play and download | pass | {"n":10,"texts":true} |
| tunes: a tune is rendered and sounds | pass | peak=0.060 {"tunes":10,"playing":"auld","votes":{},"rendered":1} |
| tunes: the same button stops it | pass | null |
| tunes: download gives a WAV file of the whole tune | pass | T01-frere.wav 6236588 bytes |
| tunes: marks are summed up as text to copy | pass | 👍 T6 D 大调卡农 / 👎 T10 康康舞曲 |
| tunes: opens from its own address | pass | 10 |
| calibration: taps sent 80 ms late measure as about 80 ms | pass | 中位偏移 87 ms（离散 ±0 ms，有效 10 次） → 音频延迟补偿 55 ms |
| calibration: applying stores the measured offset minus the reported output latency | pass | stored 55 ms |
| calibration: the offset is saved | pass | saved 55 ms |
| subpath: the build loads and plays from /create-1231-1/ | pass | state=playing turns=3 |
| subpath: no request left the project path and none failed | pass |  |
| save: a corrupted save is recovered instead of crashing | pass | state=title energy=10 |
| save: recovery raises no errors | pass |  |
| save: a version 1 save migrates with its record and language | pass | {"lang":"en","best":{"bestProgress":0.42,"bestScore":3100,"bestPickups":0,"cleared":false,"attempts":0,"practiceBestProgress":0,"practiceRuns":0},"… |
| endurance: 8 retries do not leak GPU resources | pass | geometries 109 -> 109, textures 9 -> 9 |
| endurance: every retry under one second | pass | max 208 ms |
| endurance: switching levels releases the previous world | pass | estuary:68g/11t archive:67g/9t starlight:54g/7t jasmine:66g/9t sleighbell:71g/8t ode:55g/6t farewell:53g/6t elise:44g/6t mountain:56g/6t bazaar:82g… |
| endurance: retained JS heap is flat between the 2nd and 3rd visit of each level | pass | largest growth 0.5 MB (after forced GC) |

Console errors and uncaught exceptions: 50 of 50 page sessions were clean.

Music cache: first visit to a level spent 1270 ms on its music (score of 9997 bytes, 1175 ms of synthesis in a worker); the second visit 0 ms.

## Retry, memory and disposal

- Retry after a fail, click to first frame of the new run: 154 ms; eight further retries: 157, 156, 158, 158, 208, 154, 155, 157 ms (reset code alone: 0.8 ms).
- Eight retries of one level: GPU geometries 109 → 109, textures 9 → 9, JS heap 75.3 → 73 MB.
- 33 level switches (three visits to each world), JS heap read after a forced garbage collection:

| Visit | World | Geometries | Textures | JS heap (MB) | Load (ms) |
|---|---|---|---|---|---|
| 1 | estuary | 68 | 11 | 122.2 | 3820 |
| 2 | archive | 67 | 9 | 121.9 | 3456 |
| 3 | starlight | 54 | 7 | 125.6 | 3325 |
| 4 | jasmine | 66 | 9 | 116.5 | 4230 |
| 5 | sleighbell | 71 | 8 | 116.9 | 3583 |
| 6 | ode | 55 | 6 | 110.6 | 3391 |
| 7 | farewell | 53 | 6 | 114.4 | 3053 |
| 8 | elise | 44 | 6 | 113.8 | 2932 |
| 9 | mountain | 56 | 6 | 116.6 | 3066 |
| 10 | bazaar | 82 | 10 | 109.3 | 3963 |
| 11 | conservatory | 97 | 9 | 109.9 | 4334 |
| 12 | estuary | 68 | 11 | 123.9 | 4028 |
| 13 | archive | 67 | 9 | 123.4 | 3657 |
| 14 | starlight | 54 | 7 | 126.8 | 3588 |
| 15 | jasmine | 66 | 9 | 117.6 | 4431 |
| 16 | sleighbell | 71 | 8 | 117.8 | 3840 |
| 17 | ode | 55 | 6 | 111.4 | 3500 |
| 18 | farewell | 53 | 6 | 115.3 | 3131 |
| 19 | elise | 44 | 6 | 114.5 | 3016 |
| 20 | mountain | 56 | 6 | 117.1 | 3190 |
| 21 | bazaar | 82 | 10 | 109.9 | 3990 |
| 22 | conservatory | 97 | 9 | 110.5 | 4453 |
| 23 | estuary | 68 | 11 | 124.4 | 4105 |
| 24 | archive | 67 | 9 | 123.8 | 3617 |
| 25 | starlight | 54 | 7 | 127.2 | 3353 |
| 26 | jasmine | 66 | 9 | 118 | 4239 |
| 27 | sleighbell | 71 | 8 | 118.2 | 3715 |
| 28 | ode | 55 | 6 | 111.8 | 3493 |
| 29 | farewell | 53 | 6 | 115.6 | 2917 |
| 30 | elise | 44 | 6 | 114.8 | 2867 |
| 31 | mountain | 56 | 6 | 117.5 | 3234 |
| 32 | bazaar | 82 | 10 | 110.3 | 3956 |
| 33 | conservatory | 97 | 9 | 110.9 | 4436 |

The rendered music of the two most recent levels is kept in memory (about 20 MB each at 32 kHz), so
going back to a level does not render it again; older ones are dropped.

## Timing feedback and one-tap compensation

Eight real key presses were sent 60 ms after each turn. The ribbon survived, each turn showed its grade,
and the fail panel reported a median tap error of **61.1 ms** and offered to compensate.
After one tap on that offer the same late presses were judged at a median of **-0.1 ms**.

## Calibration

Twelve taps were sent 80 ms after each calibration click (scheduled against the audio clock).
The screen reported a median offset of **87 ms**; the browser reported 32 ms of output latency,
and the difference was stored as the audio offset. This verifies the arithmetic of the calibration,
not the latency of any real device.

## Simulation and synthesiser tests (`npm test`)

| File | Tests | Passed |
|---|---|---|
| `tests/unit/camera.test.ts` | 49 | 49 |
| `tests/unit/deceive.test.ts` | 12 | 12 |
| `tests/unit/harmony.test.ts` | 14 | 14 |
| `tests/unit/instruments.test.ts` | 86 | 86 |
| `tests/unit/lab.test.ts` | 90 | 90 |
| `tests/unit/levels.test.ts` | 89 | 89 |
| `tests/unit/misc.test.ts` | 20 | 20 |
| `tests/unit/path.test.ts` | 13 | 13 |
| `tests/unit/route.test.ts` | 12 | 12 |
| `tests/unit/scene.test.ts` | 16 | 16 |
| `tests/unit/sim.test.ts` | 21 | 21 |
| `tests/unit/synth.test.ts` | 17 | 17 |
| `tests/unit/tempo.test.ts` | 7 | 7 |
| `tests/unit/trial.test.ts` | 125 | 125 |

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
| Glowcap Deep | 127 | 83.5 | 0.227 | ±140 → ±102 | 30 | 0 |
| Awning Bazaar | 114 | 60.5 | 0.227 | ±150 → ±102.00000000000001 | 24 | 0 |

## Modelled play-test (`npm run playtest`, from round 2)

Simulated players with Gaussian timing jitter drive the real simulation, 300 runs per cell; it covers worlds
archive, conservatory, estuary and was not re-run for the newer levels. Their routes did not change in round 4, so the
figures in `docs/qa/playtest-sim.json` still describe them. It is a model, not people.

## Build

- `npm run build`: 1.33 MB in `dist/` — 236 kB for all 11 levels (charts and scores), 0 audio files, main bundle 782 kB (218 kB gzipped), scenery chunks 8–56 kB each. Budget in the brief: about 15 MB.
- All asset URLs are relative. The suite also serves the build from `/create-1231-1/` (the layout of a GitHub Pages project site) and plays a level there with no request outside that path ("subpath" checks above).

## Screenshots

`docs/qa/screens/` holds the captures from this run: title in three viewports (Chinese and English),
settings, calibration, ready and practice sheets, three moments of each world in portrait, each world
in landscape and desktop, pause, fail and clear panels, the timing grade and the latency hint.

## Not verified

- **Whether any scene experiment (F group) is good, and whether it really adds no difficulty.** Assembled road,
  drops and jumps, slopes, corner angles and a curving route were checked by unit tests of the geometry, by
  screenshots of the demo and by values read in the browser (the head leaves the road, the camera follows).
  Nobody has played them. The shader and the script each hold a copy of the bend formulas; their agreement
  was judged from screenshots, not compared pixel by pixel. Performance was only run in software rendering.
- **The ten candidate tunes.** Nobody has listened to them. Five were compared note by note with Mutopia
  scores (with the simplifications listed in `docs/candidate-tunes.md`); five were written from memory.
- **The chord-tone pickup note.** Checked by unit test (always a tone of the chord read from the score); how it
  sounds was not judged by ear. Shipped levels have no chord chart, so their chord is inferred from the
  accompaniment.
- **Why world 11 stutters on phones.** `docs/lessons.md` gives an inference from measurements; it was not
  confirmed on a phone, and the scores of worlds 9-11 were not changed.
- **Whether any occlusion or camera variant of the map lab is good.** All 25 were built from research and
  reasoning and checked by rays and by screenshots of the demo; none was played by a person. Motion comfort
  (cuts, constant orbit, pulse) cannot be measured here at all.
- **The research itself.** The network here could not open the wiki, forum and video pages; the findings rest
  on search-result summaries, and no footage of any existing game was looked at.
- **How anything in the music lab sounds.** The 18 lead sounds, 14 arrangements and 8 tap designs were built
  from synthesis theory and checked with meters (pitch, onset, level, balance) and behaviour tests. Nobody has
  listened to them. The instrument names say which technique and which target sound was intended; whether a
  model resembles its namesake was not judged. The lab exists so that a person can do that.
- **The lab on a phone.** Layout was checked in Chromium at 390x844 and 844x390 only; synthesis time and tap
  latency on a device were not measured.
- **How the music sounds.** This is the main change of round 4 and it was made without ears: loudness,
  peaks, spectrum, tune-to-accompaniment balance and timing were metered, and the code path was run in
  a real browser, but nobody has listened to any of the pieces or to a tap note.
- **Whether the tap note feels right.** A note started by a tap sounds as soon as the browser can play
  it; on a device with slow audio output (Bluetooth, some Android phones) it will lag the finger, and
  that lag was not measured. The setting "tune in the track" is the fallback for such devices.
- **Synthesis time on a phone.** Rendering a score takes about a second in this container; on a phone it
  may take several. It runs in a worker beside scene building, so it should not freeze the page.
- **Real devices.** No phone, tablet or hardware GPU was available here. Frame rate, heat, memory
  pressure, touch feel and safe-area insets are untested by this suite.
- **Other browsers.** Only Chromium was run. Safari (iOS audio unlock, the silent switch,
  interruptions, playback of a 32 kHz buffer) and Firefox are untested.
- **The melodies against a printed source.** The public-domain tunes of worlds 4-9 were written down from
  common knowledge and not compared note by note with an edition.
- **Whether the deceptive levels are fun or merely unfair.** Worlds 10 and 11 were never played by a person.
  A perfect replay clears them and the fairness tests pass, which says the judging is intact, not that a
  player can read them. How many hidden turns a roof should cover, whether the decoys are too easy or too
  hard to tell apart, and whether 168 BPM is too fast were chosen by reasoning, not by trial.
- **The two new melodies against a printed source.** Written down from common knowledge; the rhythm at the
  start of the C major episode of the Rondo alla Turca is the least certain part.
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
