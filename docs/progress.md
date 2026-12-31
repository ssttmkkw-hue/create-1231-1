# Progress, decisions and limitations

Status: all four milestones of `docs/development-prompt.md` are implemented; four iteration rounds
followed. Nine worlds are playable end to end. Round 4 (the latest, described at the end of this
file in Chinese) replaced the downloaded studio mixes with a light music engine in which the
player's taps play the tune, cut the per-level download from about 1.5 MB to about 14 kB, and
added three levels. Sections above round 4 describe the game as it was when they were written;
where they mention audio files, mixes, AAC/MP3 or a decode offset, round 4 supersedes them. What was and was not verified is in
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
- No cloud saves, accounts or level editor (by design: no backend).
- The main JavaScript bundle is about 710 kB (190 kB gzipped), almost all of it three.js; on a 200 kbit/s link the menu takes about 8 s to appear.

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

## 第 4 轮记录（中文）：按真人试玩反馈重做音乐

这一轮的起点是一位玩家在手机上试玩两关之后的反馈（原话的要点）：

1. 场景感觉对；
2. 音乐有割裂感、偏重，有点杂音，不像八音盒那样清脆；
3. 点击时的声音很违和——不如换成轻的音乐、点一下出一个音；
4. 加载慢，一关要一两分钟；
5. 先做成可玩版；地图重复度高、没有迷惑点，可以以后再改；
6. 再设计三关，主要是换音乐，场景可以先不那么精致。

### 4.1 诊断（都有文件可查）

- **“重、有杂音”**：旧编曲每首叠了 6–10 个有音高的声部（见 `music/scores/*.score.json`），外加用噪声做的打击乐（沙锤、刷子、风铃）、软底鼓和高频提升。
  用同一把“噪声尺”（2–10 kHz 频谱平坦度）量，旧混音是 0.007–0.022（`docs/music/round3-mix-meters.json`），新音乐是 0–0.0002（`docs/music/light-measurements.json`）。
- **“点击的声音违和”**：查代码发现点击其实**没有任何音符**，唯一与操作有关的声音是吃晶体时按固定音阶往上走的提示音，和旋律无关。
- **“加载一两分钟”**：线上每关要下载一个约 1.5 MB 的音频文件。限速 200 kbit/s 实测旧版进关 65 秒左右，与反馈吻合（`docs/qa/load-time.json`）。

### 4.2 改了什么

- **轻音乐引擎**（`src/audio/synth.ts`、`synth.worker.ts`、`music.ts`）：音乐不再是音频文件，而是每关一份约 10 kB 的乐谱 `score.json`，
  进关时在后台线程里现场合成（纯 TypeScript，本容器里约 1 秒，32 kHz）。每个音由几条指数衰减的正弦分音组成
  （八音盒、钢片琴、钟琴、拇指琴、马林巴、玻璃琴、筝、竖琴、毡琴、软低音），外加一个很小的混响；
  没有鼓、没有噪声音源、没有压缩和限幅，响度按整曲归一、峰值留 2.5 dB 余量。
- **点一下弹一个音**：转角上的旋律音不在伴奏里，而是每个音高预先渲染一个单音，由玩家的点击触发——点了才响，不点不响，
  点早点晚音就早响晚响；吃晶体是“刚弹的那个音高八度的回声”，通关是主和弦的琶音，所以所有声音都在调内、同一种音色。
  设置里可改成“旋律随伴奏自动播放”（给蓝牙耳机等输出延迟大的设备）。
- **旋律与伴奏的比例**：把“旋律比伴奏高 7–9 dB”定为目标并逐关调到位（先前量错过一次：只拿点击的音去比整条伴奏，
  结果把伴奏压得过低；后来改为把旋律和伴奏分别渲染再比）。
- **原有六关**全部换成轻量配器（路线、转角、判定窗口不变），旧的音频文件从仓库里删掉；`public/levels` 从 19 MB 降到 0.25 MB。
- **三首新曲、三个简单场景**：《欢乐颂》（钢片琴，田野与风车）、《送别》（拇指琴，古道与长亭）、《致爱丽丝》（八音盒，烛光回廊与琴键）。
  场景共用一个参数化的简单场景 `src/worlds/simple.ts`（路、地面、两种会随旋律“长出来”的景物、路灯、终点地标），按反馈有意不做精致。
- **加载**：谱面、乐谱（含合成）、场景代码三路并行；玩过的最近两关的音乐留在内存里，回去不用再合成。

### 4.3 实测

- 加载（Chromium，DevTools 限速，冷缓存；`node tools/qa/loadtime.cjs`）：数字见 `docs/qa-report.md` 的 “Load time”。
  200 kbit/s 下进关由约 65 秒降到约 5 秒，单关下载量由 1470 kB 降到 14 kB；不限速时两版相当（都卡在本容器的软件渲染上）。
- 单元测试、浏览器端到端测试的通过数见 `docs/qa-report.md` 开头（由报告脚本从结果文件生成，这里不手抄）。
  新增的检查包括：每关只取 `chart.json` 和 `score.json`、没有音频请求；自动演奏时每个转角都弹出了自己的音；
  真实按键 5 次恰好弹出 5 个音、漏点时不出声、重试后从第一个音开始；“旋律随伴奏”模式下点击不再触发音符；输出端确实有声音且不削波。
- 镜头测试抓到一个真问题：《送别》的长音和《致爱丽丝》的滑行会把小方块带到竖屏边缘，两关已缩短每拍的步距直到测试通过。

### 4.4 没有验证、需要你来判断的

- **没有人听过新的音乐。** 这轮改的核心就是声音，但我这边只有仪表和代码路径的证据：音高、对拍、响度、无噪声、无削波是量过的，
  “清不清脆、好不好听、点击的音是否不再违和”量不出来，要靠你的耳朵。
- **点击到出声的延迟**取决于设备的音频输出（部分安卓机、蓝牙耳机会明显滞后），这里没法测。
- **手机上的合成耗时**没有测；它在后台线程里跑，不会卡住界面，但加载条会多等一会儿。
- 六首公有领域旋律是凭通行版本记写的，没有逐音对照刊本。
- 第 7–9 关没有真人试玩，也没有重跑“模型玩家”。
- 你提到的“地图重复度高、没有迷惑点”这轮按你的意思没有动。

