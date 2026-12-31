# Progress, decisions and limitations

Status: all four milestones of `docs/development-prompt.md` are implemented, and a second iteration
round (play-test substitutes → fixes → polish) is on the branch `claude/resonant-atlas`. Three
worlds are playable end to end. What was and was not verified is in
[`qa-report.md`](qa-report.md); the open limitations are listed at the bottom of this file.

## Milestones

| Milestone | Content | State |
|---|---|---|
| A — core | Chart format v1 + validator, tempo/speed maps, route geometry with real corridor polygons, fixed-step swept-collision simulation, scoring, energy, save with migration, state machine, input de-duplication, perfect-replay tooling, first original track | done |
| B — first playable | Web Audio transport, renderer, camera, ribbon, bilingual UI, calibration, Dewglass Conservatory | done |
| C — content | Clockwork Estuary and Aurora Archive (tracks, charts, worlds, hazards) | done |
| D — hardening | Browser end-to-end suite, level design sheets, docs, CI and Pages workflows, fixes from QA | done |
| Round 2 — iteration | Modelled play-test, frame-by-frame visual review, audio meters; resonance pull, timing feedback, latency hint, camera shots, water, Archive material pass, mix pass | done |

## Key decisions

**One clock.** Song time is the position in the audio file, read from `AudioContext.currentTime`
against the start time of an `AudioBufferSourceNode`. Pause and resume recreate the source at the
stored offset. Nothing in the game integrates its own time: the simulation, the camera, every
scenery animation and the HUD are functions of song time.

**Deterministic simulation.** The simulation advances in fixed 1/120 s steps and derives the head
position from the absolute distance travelled, so the result is bit-identical at 30, 60 and 120 fps
and across stalls. Taps carry the timestamp of their input event, converted to the audio clock, and are
applied at that song time rather than at the frame that noticed them (an event that arrives after the
simulation has already passed its time is applied at once; nothing is rewound). Rendering interpolates.

**Timing errors are spatial.** A tap that is early or late turns the ribbon early or late, which
shifts it sideways inside the corridor; the corridor half-width is `speed × tolerance`. There are
no invisible walls: support is an exact swept test of the head circle against the corridor
polygons, and obstacles are the circles and boxes you can see.

**Resonance pull (round 2).** In round 1 the offset persisted in full, so errors added up as a
random walk and a player tapping by ear (25–35 ms of jitter) essentially never finished a level
in the model. Now a tap that answers a charted corner *from that corner's pad* has half of its
error removed: an early tap is turned half-way toward the note (the turn is deferred by half the
error), and a late one slides half-way toward the point the music has reached, along the
anti-diagonal so the ribbon stays in step with the song. The window itself is unchanged and is
still a hard limit; un-charted taps get no help; the rule is part of the deterministic simulation
(same result at any frame rate) and applies to everyone, so records stay comparable. Three
variants were tried and measured before this one: pulling along the travel axis (desynchronised
the ribbon and hurt sight players), sliding only (left early taps uncorrected), and helping any
tap near a corner (rescued taps that should fail).

**Geometry comes from the music.** Each track is written as a text score in Python. Notes marked
as turn onsets become the chart's turns; the same script renders the audio and writes the chart,
so they cannot disagree. A cue instrument doubles every turn onset in the mix. An offline check
measures each cue's attack against its charted time (worst case 1.3 ms).

**Worlds are functions of song time.** Scenery never keeps per-frame state. Plants grow, lamps
light, gears turn, the tide falls and terraces assemble in vertex shaders from one `uSong` uniform
and per-instance start times, so pause, retry and practice checkpoints need no rewinding logic and
tens of thousands of instances cost nothing on the CPU.

**Fair hazards only.** World 2's gates open on a downbeat with a sound, a lamp and a door
animation, 1.55 s before an on-time ribbon arrives. Its bollards are static, beside the
centre line of long straights, with a visible footprint. Nothing is random.

**Energy.** Ten charges; a charge is taken only when a real run actually starts (after the audio
is ready), restored one per three minutes using wall-clock time, and never taken by practice,
pause/resume, loading errors or a double click. A free-play switch removes the cost.

**Assisted results are separate.** Practice runs and developer autoplay never write a clear, a
score or a record; practice keeps its own best-progress figure.

**Test switches are opt-in.** Autoplay, the click track, the forced render tier and the stall
bypass work only with the explicit `?dev` flag.

**Adaptive rendering.** Four steps (pixel ratio → bloom → shadows → pixel ratio) are shed when the
average frame time stays high, and one immediately on a stall. A frame gap over 250 ms during play
pauses the run rather than letting the player fail blind.

**No paid services.** Music synthesis, textures, models and tests all run locally; no AI or other
paid API was used in development or testing, and the game makes no network requests beyond its own
static files.

## Round 2: play-test substitutes, findings, changes

Nobody played the game, so "play-testing" was done three ways, each stated with its limits in the
QA report: (1) modelled players with human timing jitter driving the real simulation
(`npm run playtest`, 300 runs per cell); (2) an autoplay capture every three seconds of every
world at the high tier, looked at frame by frame; (3) meters in place of ears (tone by octave,
stereo width, loudness per phrase, turn-cue onset strength against every other sixteenth).

Findings and what was done:

- *Ear players could not finish.* → resonance pull (above). Clear rate of the modelled ear player
  at 25 ms jitter on the shipped charts: 19 % / 0 % / 0 % with the rule off, 100 % / 99 % / 95 %
  with it on (worlds 1 / 2 / 3).
- *World 1 too strict for a welcome level.* → windows ±160 / 150 / 140 ms; world 2 widened by 5 ms.
- *Bollards irrelevant once the line is pulled.* → moved in (45 ms of sideways room); they again
  cause 18 of the 71 deaths of the 35 ms-jitter ear player, and 2 deaths in 300 runs at 25 ms.
- *No sense of how well a turn was timed.* → grade + early/late label + streak in the HUD, ripple
  and sparks scaled by grade, instant flash on the tap itself, eased on-screen slide for the pull.
- *Device latency silently ruins runs.* → the result screens report a steady early/late habit
  (median of the judged taps, ≥ 6 taps, ≥ 30 ms) and offer one-tap compensation; verified in the
  browser suite with taps injected 60 ms late.
- *One fixed steep camera.* → per-section shots (tilt, distance, yaw) eased over a couple of bars;
  flatter and wider toward each climax, steep where the ground is the picture (pool, tide flats,
  the weightless break). Wide screens use 55 % of the tilt. Reduced motion drops the rotation.
- *Flat water.* → depth mottling and a soft drifting caustic network in the shader (no textures).
- *Aurora Archive looked like flat saturated blue.* → near-black glass path with an inlaid lattice
  of light that breathes with the kick, darker terraces, rays inside the aurora curtains.
- *Empty sides on wide screens in the Estuary.* → far shore with windows that light at dusk.
- *Dull, narrow masters; no arc into the Archive drop.* → bus air shelf (+6 / +5.5 / +7 dB above
  5 kHz), low cut on the Estuary, mud cut and fader ride on the Archive, wider side signal,
  limiter ceiling −1.7 dB. Meters before and after are in the QA report.

Tried and dropped: a painted horizon wrapped around the camera. The flattest shot still looks
13° below the horizon, so it was never in frame.

## Problems found and fixed during QA

- Ground and water were invisible in the first world (triangles wound face-down); fixed in the shared strip builder.
- The follow camera's spring diverged below about 10 fps and drifted off the path; replaced by a closed-form critically damped step, with a regression test at 4–120 fps.
- A software-GPU stall at the start of a run paused the game immediately; adaptive quality now starts before play and sheds one step on every stall.
- Music renders were not reproducible between runs (process-randomised string hash used as a seed); now a CRC seed, and two builds give identical files.
- A bollard placed on a corner made a perfect run fail; hazards are now only placed mid-straight and a fairness test covers every obstacle.
- Primary buttons were squashed in stacked sheets and wrapped in landscape cards; fixed in CSS.
- Autoplay could be enabled without the developer flag; now gated.

## Known limitations

- **No real-device testing.** Everything was run in desktop Chromium, headless, on a software
  rasteriser. Frame rate, thermal behaviour, touch latency, Bluetooth audio delay and Safari/iOS
  audio-session behaviour (silent switch, interruptions by calls) are untested. The code handles
  `visibilitychange`, `AudioContext` state changes and offers calibration, but treat phone
  behaviour as unverified until someone plays it on phones.
- **No one has listened to the music.** The tracks were composed and mixed by script and checked
  with meters (loudness, true peak, band energy, stereo correlation, onset alignment). Musical
  quality and mix balance have not been judged by ear, and synthesised timbres are simpler than
  recorded instruments.
- **Latency is not measured.** The game reads the browser's reported output latency and lets the
  player calibrate; no hardware loopback measurement was made, so no end-to-end latency figure is
  claimed.
- **Difficulty has not been play-tested by people.** Round 2 tuned it against modelled players
  (Gaussian tap jitter, three aiming strategies). That is evidence about the rules, not about how
  the game feels; whether the curve, the pull and the feedback feel right needs human players.
- **Motion was judged from stills.** Camera moves, water and ripples were reviewed as frames from a
  7–10 fps software rasteriser, never watched at speed.
- Three worlds only; no cloud saves, accounts or level editor (by design: no backend).
- The main JavaScript bundle is about 670 kB (180 kB gzipped), almost all of it three.js.

## 第 3 轮记录（中文）

### 3.0 熟悉关卡（公有领域旋律）

- 新增三关：纸月星河（《小星星》，1761 年刊印的曲调）、茉莉水巷（《茉莉花》，清代民歌）、雪谷铃程（《铃儿响叮当》，1857 年）。
  编曲、和声、谱面都在本仓库里写成并由脚本合成，出处写在 `docs/assets.md`。选关、练习、计分、存档沿用现有流程。
- 新增共享的“大气”着色模块（`src/render/atmosphere.ts`）、灯具/飘雪等小部件（`src/worlds/props.ts`）和可跳到任意时间截图的 `tools/qa/capture.mjs`。
- 修了一个旧 bug：路面侧面的三角形绕反了，朝镜头的侧面一直没画出来，路因此像一张纸。已加回归测试。
- 桌面宽度下卡片超过一屏时，第一张会被挤出左边够不着，已修并加了检查。
- 测试：单元 145/145；浏览器（标题、六关自动通关、横屏和桌面布局）81/85。没过的 4 项都是“音频时钟偏差 < 20 ms”，
  当时机器负载约 27（同机还有别的任务）；六关都通关且满分。茉莉那一关记录到一次 89.7 秒的时钟跳变，后面单独复测。
- 遗留：没有人听过这三首编曲；旋律凭通行版本记写，没有对照原始刊本。
