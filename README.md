# 音律旅迹 · Resonant Atlas

一款原创的单指 3D 节奏冒险网页游戏：一条发光的光带沿着音乐前进，每一次轻点让它转一个直角，
**同时弹出旋律的下一个音**——曲子是你点出来的。十一个微缩世界，竖屏手机优先，桌面浏览器同样可玩。

An original one-touch 3D rhythm adventure for the mobile web. A luminous ribbon travels with the
music; each tap turns it ninety degrees **and plays the next note of the tune**. Eleven miniature worlds.

| 世界 World | 旋律 Tune | 调 / 速度 | 你弹的乐器 Your instrument | 时长 | 转角 | 难度 |
|---|---|---|---|---|---|---|
| 晨露温室 Dewglass Conservatory | 原创 original | D major · 96 BPM | 钢片琴 celesta | 72 s | 65 | ●○○ |
| 潮汐工坊 Clockwork Estuary | 原创 original | E dorian · 116 BPM | 马林巴 marimba | 77 s | 86 | ●●○ |
| 极光档案馆 Aurora Archive | 原创 original | D minor · 132 BPM | 玻璃琴 glass harp | 84 s | 114 | ●●● |
| 纸月星河 Paper Moon Sky | 《小星星》 | C major · 104 BPM | 八音盒 music box | 72 s | 85 | ●○○ |
| 茉莉水巷 Jasmine Waterway | 《茉莉花》 | F pentatonic · 88 BPM | 筝 zither | 79 s | 80 | ●●○ |
| 雪谷铃程 Sleighbell Valley | 《铃儿响叮当》 | G major · 126 BPM | 钟琴 glockenspiel | 78 s | 120 | ●●○ |
| 晨歌原野 Morning Fields | 《欢乐颂》 Ode to Joy | D major · 112 BPM | 钢片琴 celesta | 75 s | 87 | ●○○ |
| 长亭晚照 Pavilion at Dusk | 《送别》 | C major · 84 BPM | 拇指琴 kalimba | 77 s | 73 | ●●○ |
| 琴键回廊 Gallery of Keys | 《致爱丽丝》 Für Elise | A minor · 3/8 | 八音盒 music box | 71 s | 87 | ●●● |
| 幽光矿洞 Glowcap Deep | 《在山魔王的宫殿里》 Hall of the Mountain King | B minor · 100→168 BPM | 拨弦 plucked strings | 83 s | 127 | ●●● 迷惑 |
| 彩篷集市 Awning Bazaar | 《土耳其进行曲》 Rondo alla Turca | A minor · 120→132 BPM | 钢琴 piano | 61 s | 114 | ●●● 迷惑 |

**音乐是“轻”的**（第 4 轮按试玩反馈重做）：每关只有一件清脆的主奏乐器加两三件很轻的伴奏（竖琴、软低音），
没有鼓、没有噪声音源、没有压缩和限幅。音乐不再是下载的音频文件，而是一份约 10 kB 的乐谱（`score.json`），
进关时由浏览器在后台线程里现场合成（纯 TypeScript，约 1 秒）。你点的每个转角就是旋律里的一个音：点了才响，不点不响；
点早点晚，音就早响晚响。设置里可以改成“旋律随伴奏自动播放”。

The music is light: one bright lead instrument over two or three quiet accompaniment voices, no drums, no
noise sources, no compression. It is not a downloaded audio file but a ~10 kB score rendered in the browser
(pure TypeScript, in a worker, about a second). Every turn is a note of the tune and sounds when you tap.

### 迷惑关卡 Deceptive levels（第 5 轮）

第 10、11 关的场景会骗人，能信的只有曲子：**假岔路**（看起来和真路一样、走上去就掉下去的路）、**黑暗段**（只看得见方块附近）、
**屋顶**（岩板或布篷遮住路和方块，顶上的亮块标出被遮住的转角）、**不显示路线提示**，第 10 关还**越走越快**（100→168 BPM）。
这些机关全部只是画面，不改变路线和判定（单元测试保证假路永远不压在真路上、检查点不在屋顶下）；练习模式会显示接下来的转角。

Worlds 10 and 11 mislead the eye: decoy roads, a dark stretch, roofs over the road (studs on top mark the hidden
turns), no route preview, and in world 10 a tempo that climbs from 100 to 168 BPM. All of it is scenery: the
corridor and the judging are untouched, and practice mode shows the coming turns.

### 音乐测试场 Music lab（第 5 轮）

标题页的 **🎵 音乐测试场**（或网址后加 `?lab`）把“做音乐的方法”摆成一张可以试听的清单：同一首曲子、同一条路线，
换 **18 种旋律音色**（A1–A18：加法合成、弦模型、调频、减法、芯片波形、吹管）、**14 种编曲**（B0–B13：独奏、八音盒、
钢琴、指弹吉他、古筝、竹笛、小型管弦、氛围、Lo-fi、马林巴律动、8-bit、电子……）和 **8 种点击方式**（C1–C8：点击弹旋律、
对齐节拍、点准有泛音、弱奏打底、点击无声、叠八度、打击乐、扫和弦）。每一项都写了“方法”和“技术实现”，可以自动演奏、
亲手点、或带进真实关卡试玩（练习模式，不计成绩、不耗体力），用 👍/👎 标记后一键复制评价。
全部说明与实测数据见 [`docs/music-lab.md`](docs/music-lab.md)。**这些声音同样没有人听过**——测试场就是为了让人来听。

The **music lab** (title screen, or `?lab`) lays out the ways of making the music as a list to try: 18 lead
sounds, 14 arrangements and 8 tap designs on the same tune and route, each labelled with its method and
technique, playable automatically, by hand, or inside the real level. See `docs/music-lab.md`.

### 地图试验场 Map lab（第 6 轮）

标题页的 **🗺 地图试验场**（或网址后加 `?maplab`）用来试“遮挡”和“镜头”：同一条已经熟悉的路线（第 7–9 关三选一），
套上 **12 种遮挡与隐藏**（D0–D11：直道矮隧道、转角门楼、矮房子、高顶棚、会镂空的顶棚、半透明顶棚、前景立柱、夹道矮墙、
浓雾、迟现的路、假岔路）和 **12 种镜头**（E0–E11：乐段慢摇、左右摆镜、硬切、大转向、低机位、俯视、按密度推拉、持续环绕、
呼吸式跟随、远视、随拍律动），各有轻 / 中 / 重三档，可任意组合。每一项都写了方法、技术实现和“试的时候留意什么”；
可以看自动演示，也可以自己玩（练习模式，不计成绩）。界面上实时显示用射线算出的“方块被挡多少、有几个盲转、能看到前面几个转角”。
路线、判定和音乐在所有变体里完全相同。调研与设计思路见 [`docs/map-design-research.md`](docs/map-design-research.md)，
每一项的说明和实测表见 [`docs/map-lab.md`](docs/map-lab.md)。**这些变体同样没有人玩过**——试验场就是为了让人来试，
试出来效果好的再用到以后的中等难度关卡里。

第 7 轮给试验场加了第三组 **F · 场景互动**（F0–F8）和一种镜头（E12 摇臂升降）：路从下面升起 / 从天上落下 / 从两侧滑入拼好，
落差与跳跃，缓坡，不是 90° 的转角，会拐弯的路线，以及把它们合在一起的一项。这一组不是为了变难：规则层（路线、判定、点击时间）
一个数都不改，画面是把平的关卡通过顶点着色器里一个连续的一一映射画出来（`src/render/bend.ts`）；跳跃不需要操作。

The **map lab** (title screen, or `?maplab`) tries occlusion and camera work on a route you already know:
12 ways of hiding the road and 12 cameras at three strengths each, in any combination, as a demo that plays
itself or in practice mode. The route, the judging and the music never change. Ray-cast visibility numbers
are shown live; see `docs/map-design-research.md` and `docs/map-lab.md`.
Round 7 adds a third group, **F: the scene takes part** — a road that assembles itself ahead of the head, drops
and jumps, slopes, corners that are not 90°, a route that curves — and a crane camera. None of it changes a
rule: the level stays flat for route, collision and timing, and is drawn through a one-to-one map in the vertex
shader (`src/render/bend.ts`).

### 候选曲试听 Candidate tunes（第 7 轮）

标题页的 **🎼 候选曲试听**（或 `?tunes`）：十首耳熟能详、没有版权问题的旋律，按现在的音乐风格（清脆的主音色 + 淡淡的分解和弦）
合成，可以逐首播放、下载 WAV、点 👍 / 👎。`npm run tunes` 会把它们渲染成音频并压成 MP3（`build/tunes/`）。
五首对着公开乐谱核对过，五首凭记忆写出，见 [`docs/candidate-tunes.md`](docs/candidate-tunes.md)。**没有人听过这些音频。**

同一轮里：拾取物弹的音改成了“当时和弦里的音”（原来是重复上一个旋律音），见 `src/audio/music.ts` 的 `chordAt` / `pickupPitch`。
“朋友分享版”8 关的规划草案见 [`docs/friends-edition-plan.md`](docs/friends-edition-plan.md)。

前三关旋律为原创；第 4–11 关用公有领域的旋律（1761 年、清代民歌、1857 年、1824 年、1851 年、约 1810 年、1875 年、约 1783 年），出处见 [`docs/assets.md`](docs/assets.md)。
谱面、编曲、3D 模型、贴图与界面均为本项目所作并由脚本程序化生成；不含任何第三方录音或素材，
也不复刻任何现有游戏的关卡、旋律、角色或界面。运行时没有后端、登录、广告或外部 AI 服务。
第 7–11 关的场景是有意做简单的（一个参数化场景的五种主题），先把音乐做对。

Worlds 1–3 have original tunes; worlds 4–11 use public-domain melodies (sources in `docs/assets.md`). Charts,
arrangements, models, textures and UI are generated from source in this repository; no third-party
recordings or assets. No backend, login, ads or runtime AI services.

## 玩法 How to play

- **轻点屏幕 / 空格键 / 鼠标点击**：光带在 +X 与 +Z 之间转向，同时弹出旋律的这一个音。转角都落在旋律的音头上，跟着伴奏把曲子点出来。
  Tap, click or press Space to turn; the tap plays that note of the tune. Every corner sits on a note of the melody.
- **共鸣牵引**：只要点在转角的落点范围内，偏差的一半会被旋律“吸”回去（点早了会稍等一下再转，点晚了会滑回一半），
  所以小误差不会越积越多；但点在范围之外不会被救回。每次转向都会显示判定（精准 / 良好 / 勉强，以及偏早还是偏晚）和连击数。
  Resonance pull: a tap that lands inside a corner's window has half of its error taken back (an early tap turns a
  moment later, a late one slides half-way back), so small errors do not pile up; a tap outside the window is never
  rescued. Every turn shows its grade, whether it was early or late, and the current streak.
- 离开路面或撞上障碍即失败；正式模式从头再来，**练习模式**可从任意乐句的检查点开始、免费、带路线提示，但不计入通关。
  Leaving the path or hitting an obstacle ends the run. Practice mode has phrase checkpoints, is free and never counts as a clear.
- **能量**：共 10 格，每次正式出发消耗 1 格，每 3 分钟恢复 1 格；练习不耗能量，设置里可开启"自由游玩"。
  Energy: 10 charges, one per real start, one restored every 3 minutes; practice is free, and a free-play setting removes the cost.
- 得分 = 完成度 6000 + 晶体 2000 + 节拍精度 2000，结算页逐项列出。
- 设置：旋律（我来弹 / 随伴奏自动播放）、音乐/音效音量、静音、辉光、画质、减弱动态、路线提示、判定显示、**延迟校准**（跟着 12 声节拍点击，取中位数；也可手动微调音频/输入/画面三项补偿）。
- 如果一局里的点击整体偏早或偏晚 30 ms 以上，结算页会直接告诉你，并提供“一键修正延迟”。
  If your taps run steadily early or late, the result screen says so and offers a one-tap compensation.
- 键盘：`Space` 转向（菜单里 `Enter`/`Space` 开始），`Esc`/`P` 暂停。

## 运行 Run locally

```bash
npm install
```

```bash
npm run dev
```

打开终端里显示的本地地址即可。生产构建与本地预览：

```bash
npm run build
```

```bash
npm run preview
```

构建产物在 `dist/`，是纯静态文件（相对路径），可直接放到任何静态托管上。

## 部署到 GitHub Pages / Deploy

仓库自带工作流 `.github/workflows/pages.yml`：推送到 `main` 后自动测试、构建并发布 `dist/`。
只需在仓库 **Settings → Pages → Source** 选择 **GitHub Actions**（一次性设置）。
`vite.config.ts` 使用 `base: './'`，所以项目页（`https://<user>.github.io/<repo>/`）无需额外配置。

The included workflow tests, builds and publishes `dist/` on every push to `main`; set
Settings → Pages → Source to "GitHub Actions" once. Asset URLs are relative, so project pages work as is.

## 测试 Tests

```bash
npm test
```

单元测试（Vitest，数量见 QA 报告）：谱面校验、路线几何、节拍/速度换算、扫掠碰撞与模拟、共鸣牵引、输入去重、计分、
能量、存档迁移与损坏恢复、状态机、相机稳定性与分段镜头；每个关卡的“完美回放在 30/60/120 帧与卡顿下通关、
每个转角漏点/早点/晚点必然失败、练习检查点可通关、障碍公平性”；以及合成器（音符起点精确到采样、音高、确定性、
每关乐谱与谱面逐个转角对齐、电平不削波）、
每件合成乐器（音高、起音、止音、确定性）与测试场的每种编曲（转角音与谱面一致、旋律高于伴奏、不削波）。

```bash
npm run test:e2e
```

真实浏览器端到端测试（Playwright + Chromium，需先 `npm run build`）：竖屏 390×844、横屏、桌面三种视口，
自动演奏通关十一关、**点一下弹一个音 / 不点不响 / 重试后从第一个音开始**、真实按键、判定与延迟修正、失败与重试、
暂停/切后台、练习、延迟校准、存档、子路径部署、反复重试与切关的资源泄漏检查；
**音乐测试场**：14 种编曲逐个合成并演奏、8 种点击方式逐个按其定义验证、带进关卡试玩、评价与选择在刷新后保留。
**地图试验场**：12 种遮挡各配一种镜头逐个建出来并自动演示、射线测算、练习模式不写记录、返回后回到试验场。
结果写入 `docs/qa/e2e-report.json`，截图在 `docs/qa/screens/`；`npm run qa:report` 据此生成 [`docs/qa-report.md`](docs/qa-report.md)。

```bash
npm run music:meter
```

用游戏自己的合成器把十一首乐谱渲染成 WAV（`build/music/`），再测响度、峰值、频段、旋律与伴奏的电平差、
2–10 kHz 的频谱平坦度（噪声成分的仪表），写入 `docs/music/light-measurements.json`。它是仪表，不是耳朵。

```bash
npm run playtest
```

“模型玩家”试玩：带有人类节拍抖动（标准差 15/25/35/50 ms）的模拟玩家驱动真实的玩法内核，每格 300 局，
统计通关率、死亡段落与原因，写入 `docs/qa/playtest-sim.json`。它是模型，不是真人。

注意：以上都在无显卡的容器里用 Chromium 软件渲染完成，**我这边没有在真实手机上测试，也没有人试听过新的音乐**
——详见 QA 报告末尾的“Not verified”。

开发者模式（仅用于测试，正常游玩没有自动演奏）：在地址后加 `?dev` 显示调试面板（歌曲时间、小节/拍、
下一转角、输入偏差、音频漂移等）；`?dev&auto=1` 自动完美回放；`?dev&click=1` 叠加节拍器。

## 重新生成音乐 Rebuild the music

旋律和伴奏写在 `tools/music/<关卡>.py`（文本记谱）。构建脚本把它们导出成两份文件：`chart.json`（转角、晶体、
乐句、判定窗口）和 `score.json`（音符表：声部、时间、时值、音高、力度；转角上的旋律音单独列出，由点击触发）。
两份出自同一个乐谱对象，所以谱面和音乐不会对不上。

```bash
pip install numpy scipy
```

```bash
npm run music
```

只重建某几首：`python3 tools/music/build_all.py ode elise`。导出是确定性的。浏览器里的合成器在 `src/audio/synth.ts`：
每个音是几条指数衰减的正弦分音（音色表在文件开头），加一个 Freeverb 式的小混响，按整曲响度归一到约 −17 LUFS，
峰值不超过 −2.5 dBFS。第 1–3 轮的“录音棚混音”仍可用 `build_all.py --mix` 渲染到 `build/mix/` 作对照，但不再随游戏发布。

## 目录 Layout

```
src/core/      与渲染无关的玩法内核：谱面类型、节拍、路线几何、定步长模拟、计分、存档、状态机
src/audio/     乐谱合成器（synth.ts，纯函数）、合成乐器（instruments.ts：弦模型、调频、减法、芯片波形、吹管、鼓）、后台线程渲染、点击弹音、Web Audio 传输（单一音频时钟、暂停续播、延迟补偿）
src/render/    Three.js 舞台、相机、路面、光带、贴图与几何工具
src/worlds/    十一个世界的场景（全部是歌曲时间的纯函数；第 7–11 关共用 simple.ts，迷惑机关的位置在 deceive.ts）
src/lab/       音乐测试场：曲谱骨架（sheet.ts）、编曲器（arrange.ts）、目录与说明（catalog.ts）、界面（lab.ts）；地图试验场界面（maplab.ts）；候选曲试听（tunes.ts）
src/trial/     地图试验场：遮挡方案（plan.ts，纯几何）、镜头方案（cameras.ts）、射线测算（measure.ts）、渲染（build.ts）、目录与说明（catalog.ts）
src/game/      游戏主循环、角色与拾取物
src/ui/        中英双语界面
tools/music/   记谱 DSL、十一首曲目的源文件、乐谱导出（light.py）、电平表（meter.py）
tests/         单元测试、端到端测试、路线图生成
docs/          开发提示词、关卡设计表、进度与决策、QA 报告
```

## 文档 Docs

- [`docs/progress.md`](docs/progress.md) — 里程碑、技术决策、各轮迭代记录（第 4 轮：轻音乐引擎与加载时间；第 5 轮：音乐测试场与迷惑关卡；第 6 轮：地图试验场）、已知限制
- [`docs/map-design-research.md`](docs/map-design-research.md) — 第 6 轮：遮挡、镜头与难度设计的调研和试验方案
- [`docs/map-lab.md`](docs/map-lab.md) — 地图试验场：每种遮挡和镜头的方法与技术实现，射线测算表，初步结论
- [`docs/friends-edition-plan.md`](docs/friends-edition-plan.md) — 朋友分享版 8 关的规划草案：难度阶梯、三段式场景、曲目建议、制作规矩
- [`docs/candidate-tunes.md`](docs/candidate-tunes.md) — 十首候选曲（`?tunes` 试听）：出处、核对情况、实测
- [`docs/lessons.md`](docs/lessons.md) — 经验记录：查出来的问题、怎么查的、以后的规矩（第 1 条：点击音和伴奏里的旋律音不能挨得太近）
- [`docs/music-lab.md`](docs/music-lab.md) — 音乐测试场：每种音色、编曲、点击方式的方法与技术实现，实测电平与合成用时
- [`docs/qa-report.md`](docs/qa-report.md) — 实测证据（未测量的项目明确标注）
- [`docs/levels/`](docs/levels) — 每关的节拍/乐句表、路线总览、资产清单、难度依据
- [`docs/assets.md`](docs/assets.md) — 资产与原创性清单
- [`docs/development-prompt.md`](docs/development-prompt.md) — 原始开发提示词
