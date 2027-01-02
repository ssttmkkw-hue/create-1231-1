# Progress, decisions and limitations

Status: all four milestones of `docs/development-prompt.md` are implemented; five iteration rounds
followed (round 5, a music lab for trying sound designs side by side and two levels whose
scenery misleads the eye, is at the end of this file). Eleven worlds are playable end to end. Nine worlds are playable end to end. Round 4 (the latest, described at the end of this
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

## 第 5 轮记录（中文）：音乐测试场与迷惑关卡

起点是第 4 轮上线后的反馈：新关卡加载快多了、场景不错；音乐方面“样本少，难以评价”，要求新开一个测试场，
把能尝试的音乐设计种类都实装上、标明每种的方法和技术实现手段，由玩家亲自体验；另外可以考虑做更难、更有变化、
场景有迷惑性的新关卡。

### 5.1 测试场是什么

标题页“🎵 音乐测试场”（或网址加 `?lab`）。同一首曲子、同一条关卡路线，三个维度自由组合：

- **A 旋律音色 18 种**——六类发声技术：加法合成（第 4 轮的做法，8 种）、Karplus–Strong 弦模型（吉他、古筝、拨弦）、
  调频合成（电钢琴、FM 铃）、减法合成（锯齿/方波过低通滤波器）、芯片波形（脉冲波）、带气声和揉音的持续音（竹笛、陶笛）。
- **B 编曲 14 种**——线上原版作对照，加上独奏、八音盒+分解和弦、+节拍、钢琴、指弹吉他、国风古筝、竹笛+竖琴、小型管弦、
  氛围、Lo-fi、马林巴律动、8-bit、电子。除原版外都由一个编曲器（`src/lab/arrange.ts`）从“旋律 + 每半小节一个和弦”的骨架现场生成。
- **C 点击方式 8 种**——点击弹旋律（线上现状）、对齐节拍、点准有泛音、旋律弱奏打底、点击无声、点击叠八度、点击是打击乐、点击扫和弦。

每一项都有编号、“方法”（听感上是怎么回事）和“技术实现”（具体怎么做的），全部列在 [`music-lab.md`](music-lab.md)
（由 `npm run lab:doc` 从测试场自己的目录生成）。三种体验方式：自动演奏、在测试场里亲手点（显示每一下早/晚多少毫秒）、
带进真实关卡试玩（练习模式：不计成绩、不耗体力）。每项可以 👍/👎，页面底部生成一段可复制的评价文字。

### 5.2 为此改了引擎的哪些地方

- `src/audio/instruments.ts`（新）：上述五类非加法的发声器和一套鼓（底鼓、边击、踩镲、沙锤、拍手、木鱼、刷子、芯片噪声），
  全部确定性（噪声用带种子的发生器），所以同一份乐谱永远合成出同一段声音。
- 乐谱格式（`LightScore`）多了可选的回声（反馈延迟）和“点击附加音”（打击乐、和弦）；
  持续音色的转角音按“音高 + 谱面时值”分别预渲染，点击时播放对应那一个。
- `NotePlayer.tap()` 统一处理八种点击方式；`Transport.melodyGain` 控制伴奏里旋律的音量（0 / 40% / 100%）。
- 游戏本体只加了一个入口：`game.lab` 不为空时，关卡用测试场给的乐谱和点击方式，并强制练习模式。正常游玩的路径不变。

### 5.3 实测（数字在 `music-lab.md` 和 `qa-report.md`，这里只说结论）

- 每件新乐器：音高（自相关估计，误差在几个音分内）、起音位置、止音、确定性、不削波——单元测试逐件检查。
- 每种编曲 × 三首曲子：转角音与谱面逐个一致；旋律比伴奏响 4.5–13 dB（各编曲的伴奏音量是照这个量出来再定的）；不削波。
- 浏览器里：14 种编曲逐个在后台线程合成并演奏；8 种点击方式逐个用真实按键验证“是否按它的定义出声”。
- 做的过程中抓到并修掉的真问题：测试场页面一度完全点不动（`#ui > *` 的 `pointer-events: none` 盖住了它）；
  Lo-fi 编曲合成要近 5 秒（调频用了 `Math.sin`，换成正弦表并提前结束已衰减的算子后约 1.5 秒）；
  离开测试场后调试快照仍显示测试场的点击方式。

### 5.4 两个更难的新关卡：场景会骗人

反馈里说“可以考虑再制作新关卡，难度也提升，增加变化、场景迷惑性”。做了两关（设计表见 `docs/levels/mountain.md`、`bazaar.md`）：

- **第 10 关 幽光矿洞**——《在山魔王的宫殿里》（格里格，1875）。速度分十级从 100 加到 168 BPM（谱面工具为此加了变速：
  `Song(tempo=[...])`，路面每拍长度不变，所以方块跟着音乐一起变快）。机关：假岔路 39 段、一段黑暗、5 处岩顶。拨弦音色（弦模型）主奏。
- **第 11 关 彩篷集市**——《土耳其进行曲》（莫扎特，约 1783）的 a 小调主题和 C 大调插段。机关：条纹布篷 9 处、假小巷 22 段，
  节奏里有八分音符的三连步。钢琴主奏。

“迷惑”的做法和边界：

- 机关写在谱面的 cue 里（`decoy` / `cover` / `dark`），位置由 `src/worlds/deceive.ts` 算出，`src/worlds/simple.ts` 负责画。
  **全部只是画面**：路线、碰撞、判定窗口与没有机关时完全相同。
- 假路用的是和真路同一套路面生成代码，所以看起来一样；它从真路的边缘长出去，长度到碰到真路、别的假路或终点地标之前为止，
  不足 2.5 个单位的自动不放。单元测试逐关检查：假路上（离开接缝 1 个单位之后）没有任何一点是可走的；假路之间不重叠。
- 屋顶盖住“这几拍里路线经过的整片矩形”，所以连路的形状也看不出来。原有的“镜头前的高物体会被点阵镂空”的机制对屋顶关闭（否则屋顶形同虚设）。
  为了不变成纯背板，屋顶上给每个被遮住的转角放了一个亮块：知道下面有几个弯、大概在哪，何时点仍然要听音乐。
- 黑暗用的是雾：雾的起止距离设成“镜头到方块的距离 + 4.5 / + 11”，于是比方块更远的东西淡出。
- 这两关正常模式不显示路线提示（练习模式照常显示），准备页上有一段说明；检查点都不在屋顶下面。
- 做的过程中测试抓到的问题：八分音符连点的那一小段路比两端转角的“垫子”还短（谱面校验报错）→ 按“窗口 < 15/BPM 秒”收窄这些段的判定窗口；
  集市关开头没有起步段 → 引子加到 4 小节；集市关竖屏镜头里方块会滑到屏幕边缘 → 每拍步距从 3.4 缩到 3.1；
  集市关伴奏比旋律轻了 16 dB → 调到 8.7 dB（矿洞关 8.4 dB，与其它关一致）。

### 5.5 没有验证的

- **没有人听过测试场里的任何声音。** “吉他”“古筝”“竹笛”是按这些乐器的发声原理做的模型，不是采样；像不像、好不好听没有判断过。
  这正是做测试场的原因：请直接听，然后把喜欢和不喜欢的编号发回来。
- 手机上的合成用时没有测。本容器里最慢的编曲约 2.4 秒，手机上会更久（期间界面不会卡住，显示“正在合成”）。
- 点击到出声的延迟取决于设备，没有测；C2（对齐节拍）和 C5（点击无声）就是为延迟大的设备准备的对照项。
- 只在 Chromium 里跑过，竖屏 390×844 和横屏 844×390 两种尺寸。
- **两个新关卡没有人试玩过。** 能自动完美通关、各项公平性测试通过，只说明“可以过、判定没变”；
  “迷惑”到底是有趣还是烦人、屋顶下盲点几个弯才合适、加速到 168 是否过头，都需要真人来试。“模型玩家”也没有为这两关重跑。
- 两首新旋律凭通行版本记写，没有逐音对照刊本；《土耳其进行曲》只用了主题和 C 大调插段。
- 矿洞关的主奏是弦模型拨弦，第一次用在正式关卡里，同样没有人听过。




## 第 6 轮记录（中文）：地图试验场——遮挡与镜头

起因（试玩反馈）：现在的地图“一马平川”，没有遮挡也没有变化；同类游戏的难关里路线有很多遮挡、镜头也在变。
目的不是把关卡做难，而是找出**中等难度**可以采纳的做法。顺序按要求来：先写文档，再调研，再实装成试验场，效果好的以后再用。

### 6.1 做了什么

1. **调研与方案文档** [`map-design-research.md`](map-design-research.md)：玩家社区怎么拆难度（视角 / 判定 / 连点分开打分；
   有一张具体的“视角加分表”：每转 90° +0.25、遮挡或低机位 +1、雾 +0.5、障碍出现晚 +0.5～2）、遮挡和镜头具体怎么让人觉得难、
   通用的可读性原则（先教再考、不靠牺牲可读性加难度、留安全锚点）、现状盘点、试验要回答的问题。
   局限写在文档里：本环境打不开那些页面，只有搜索摘要，也没看任何实机画面。
2. **试验场**（标题页“🗺 地图试验场”或 `?maplab`）：12 种遮挡 × 12 种镜头 × 各三档强度，套在第 7–9 关的路线上，
   可看自动演示或在练习模式里自己玩。清单、方法、技术实现和实测表在 [`map-lab.md`](map-lab.md)。
3. **射线测算**：遮挡方案是纯几何（一组盒子），渲染和测算用的是同一组盒子。把镜头从头跑到尾，每秒 30 次向方块和前方转角打射线，
   得到“方块被挡的时间、盲转数、最长盲区、前方可见转角数”。界面上实时显示当前组合的数字。

### 6.2 为此改了引擎的哪些地方

- `src/render/camera.ts`：镜头多了可选的“样式”（硬切、缓动速度、持续环绕、焦点游移、随拍前倾、旋转时把方块锚定在屏幕上同一位置），
  默认全关；近景镜头（距离 < 0.95）时自动回拉的计算把近景系数算进去，方块不会出画。单元测试保证不用这些样式的关卡镜头与之前逐帧相同。
- `src/render/atmosphere.ts`：着色器多了一个开关 `ATMOS_REVEAL`（“迟现的路”：行进方向超过某个前沿的片元按点阵丢弃）。
- `src/worlds/simple.ts`：把路面的网格和材质暴露出来（给“迟现的路”用），布景避开试验场放东西的地方。
- `src/game/game.ts`：`game.trial`（和音乐测试场的 `game.lab` 同样的做法）——带试验的关卡只能是练习模式；演示用自动演奏，不写任何记录。

### 6.3 测算里值得记下的发现

- **高处的遮挡物挡住的不是它正下方。** 镜头俯角约 27.5°，离地 2 的顶棚挡住的是它后面（屏幕上方）约 3.8 个单位的地面。
  所以第 5 轮在第 10、11 关做的“高顶棚 + 顶上亮块”并不准：第 11 关 28 个亮块里有 18 个下面的转角其实看得见，另有 15 个被挡住的转角没有亮块
  （第 10 关是 14 个里 3 个、0 个）。带墙的矮建筑没有这个问题。这两关暂时没改，等试玩后一起决定。
- “眨一下眼”类（矮隧道、立柱）方块被挡 2–13%，盲转为 0；“少看几步”类（矮墙、浓雾、迟现的路）方块和下一个转角始终可见，
  只是前方可见转角从 11 个左右降到 2–7 个；“盲打”类（门楼、矮房子）才会产生真正看不见的点击。
- 镜头偏转到 40° 以上，竖屏上能同时看到的前方转角掉到一半以下。

### 6.4 测试

- 单元测试 `tests/unit/trial.test.ts`（125 项）：三条路线 × 12 种遮挡 × 三档强度，墙和柱子在任何位置都不压在路上、开头结尾各 6 拍不放东西；
  各类遮挡“挡的正是设计要挡的”；12 种镜头 × 三档 × 竖屏横屏，方块始终在屏幕内；减弱动效时旋转、游移、律动都关闭。
- 浏览器测试 `maplab` 组：每种遮挡配一种镜头建出来并自动演示一段、测算数字出现、评价汇总、自己玩时按需显示引导标记、不写记录、返回后回到试验场。
  结果见 [`qa-report.md`](qa-report.md)。
- 同时修了浏览器测试脚本里的一个错误（第 5 轮改脚本时把一个函数参数名带到了函数外，导致 `input` 组的存档刷新检查和 `subpath` 组没跑完）。

### 6.5 没有验证的

- **没有任何人玩过这 24 种变体。** 我只检查了自动演示的截图（软件渲染，竖屏），确认东西摆在设计的位置。
  好不好玩、晕不晕、公平不公平，测算回答不了。
- 调研只基于搜索摘要。
- 遮挡物的外观是最简单的盒子，只为试机制。
- [`map-lab.md`](map-lab.md) 末尾的“中等关预算”是推断出来的起点，不是试出来的。

## 第 7 轮记录（中文）：卡顿调查、候选曲、场景互动、朋友分享版规划

起因：试玩反馈最后一关（土耳其进行曲）在三台手机上都卡顿，而茉莉花、送别没有问题；以及下一步的方向——做一个 8 关的朋友分享版，
要更多的场景变化（路临时拼装、落差跳跃、非 90° 转角、镜头更丰富），音乐保持现在的风格但和弦要好听、拾取音要在和弦里，
并先提供十首候选曲供选择。

### 7.1 卡顿调查

结论和过程在 [`lessons.md`](lessons.md) 第 1 条：场景负载、着色器、脚本时间、削波都量过并排除（软件渲染下）；
区别最大的指标是“伴奏里的旋律音和点击弹出的旋律音挨得多近”——第 11 关有 127 处小于 300 ms，茉莉花和送别是 0 处。
这是推断，没有在手机上验证；验证办法写在同一份文档里。没有改任何关卡。`tools/music/meter.py` 现在会把这个指标写进实测表。

### 7.2 十首候选曲

`tools/music/candidates.py`：每首写成“和弦表 + 旋律”，伴奏由和弦表按第 7–9 关的织体生成。`npm run tunes` 渲染并压成 MP3。
试听页 `?tunes`（`src/lab/tunes.ts`）。清单、核对情况和实测见 [`candidate-tunes.md`](candidate-tunes.md)。

### 7.3 拾取物弹和弦音

`src/audio/music.ts`：`chordAt(score, t)` 给出某一刻的和弦（乐谱带 `harmony` 和弦表时直接读，否则从伴奏最近弹过的音里推，越新的音权重越大）；
`pickupPitch(chord, lastMidi)` 在“上一个旋律音高八度”附近选一个和弦音，尽量不和旋律音同名。播放时用最近的已渲染音符变调得到。
单元测试 `tests/unit/harmony.test.ts`：11 关里每个拾取物都能得到一个和弦内的音。

### 7.4 场景互动（试验场 F 组）

- `src/render/bend.ts`：画面的弯折。规则层的关卡保持平的；顶点着色器按“沿行进方向的距离”改变高度、横向缩放、横向偏移。
  同一组公式在脚本里再写一遍，供镜头、跳跃弧线和测试使用。
- `src/trial/scene.ts`：九项试验的编排（拼装路面三种、落差跳跃、缓坡、转角角度、拐弯、组合）和“把通道切成路砖”。
- `src/trial/sceneBuild.ts`：路砖网格；`src/render/camera.ts`：镜头看向映射后的焦点、高度带滞后、可跟随路线方向；
  `src/game/actors.ts`：方块跳跃时离地。
- 另加一种镜头 E12 摇臂升降。
- 调研补充在 [`map-design-research.md`](map-design-research.md) 第 7 节；每项的方法、技术和数量表在 [`map-lab.md`](map-lab.md)。

### 7.5 朋友分享版规划

[`friends-edition-plan.md`](friends-edition-plan.md)：8 关的难度阶梯、每关三段式场景、曲目建议（由用户选）、制作规矩、还要补的工程。只是规划，没有开始做关卡。

### 7.6 测试

- 单元测试新增 `tests/unit/harmony.test.ts`（14 项）和 `tests/unit/scene.test.ts`（16 项）：弯折公式的连续性和“偏移是方向的积分”、
  跳跃起落点在地面、路砖恰好铺满通道、每项试验在三条路线三档强度下都保持一一映射、跳跃附近没有转角。
- 浏览器测试新增 `tunes` 组和 `scenes` 组；`maplab` 组的数量检查更新为 12 / 13 / 9。结果见 [`qa-report.md`](qa-report.md)。

### 7.7 没有验证的

- 没有人听过任何候选曲，也没有人玩过 F 组的任何一项。我检查的是：仪表读数、自动演示的截图、浏览器测试里的数值。
- 卡顿的原因是推断。
- 候选曲里五首凭记忆写出，没有核对乐谱。
- 调研只基于搜索摘要。
- F 组的性能只在软件渲染下跑过。
- 着色器和脚本里的弯折公式各写一遍，只靠截图确认一致。

