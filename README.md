# 音律旅迹 · Resonant Atlas

一款原创的单指 3D 节奏冒险网页游戏：一条发光的光带沿着音乐前进，每一次轻点让它转一个直角，
把六个微缩世界重新"唱"醒。竖屏手机优先，桌面浏览器同样可玩。

An original one-touch 3D rhythm adventure for the mobile web. A luminous ribbon travels with the
music; each tap turns it ninety degrees. Six miniature worlds: three original tracks and three
well-known public-domain tunes in new arrangements.

| 世界 World | 曲目 Track | 时长 | 转角 | 难度 |
|---|---|---|---|---|
| 晨露温室 Dewglass Conservatory | D major · 96 BPM · felt piano, celesta, strings, brushes | 73 s | 65 | ●○○ |
| 潮汐工坊 Clockwork Estuary | E dorian · 116 BPM · marimba, plucked strings, analog bass, mechanical percussion | 77 s | 86 | ●●○ |
| 极光档案馆 Aurora Archive | D minor · 132 BPM · cello-like lead, arpeggios, strings, electronic kit | 84 s | 114 | ●●● |
| 纸月星河 Paper Moon Sky | 《小星星》 · C major · 104 BPM · music box, felt piano, strings | 72 s | 85 | ●○○ |
| 茉莉水巷 Jasmine Waterway | 《茉莉花》 · F pentatonic · 88 BPM · zither, bamboo flute, strings | 79 s | 80 | ●●○ |
| 雪谷铃程 Sleighbell Valley | 《铃儿响叮当》 · G major · 126 BPM · glockenspiel, horns, sleigh bells | 78 s | 120 | ●●○ |

前三关的音乐为原创；后三关用公有领域的旋律（1761 年、清代民歌、1857 年），由本项目重新编曲，出处见 [`docs/assets.md`](docs/assets.md)。
谱面、编曲、3D 模型、贴图与界面均为本项目所作并由脚本程序化生成；不含任何第三方录音或素材，
也不复刻任何现有游戏的关卡、旋律、角色或界面。运行时没有后端、登录、广告或外部 AI 服务。

Worlds 1–3 have original music; worlds 4–6 use public-domain melodies in arrangements written for this
project (sources in `docs/assets.md`). Charts, arrangements, models, textures and UI are generated
procedurally from source in this repository; no third-party recordings or assets. No backend, login, ads or runtime AI services.

## 玩法 How to play

- **轻点屏幕 / 空格键 / 鼠标点击**：光带在 +X 与 +Z 之间转向。转角都落在旋律的音头上，听到清脆的提示音时点。
  Tap, click or press Space to turn. Every corner sits on a note of the melody.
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
- 设置：音乐/音效音量、静音、辉光、画质、减弱动态、路线提示、判定显示、**延迟校准**（跟着 12 声节拍点击，取中位数；也可手动微调音频/输入/画面三项补偿）。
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

101 项单元测试（Vitest）：谱面校验、路线几何、节拍/速度换算、扫掠碰撞与模拟、共鸣牵引、输入去重、计分、
能量、存档迁移与损坏恢复、状态机、相机稳定性与分段镜头，以及每个关卡的"完美回放在 30/60/120 帧与卡顿下通关、
每个转角漏点/早点/晚点必然失败、练习检查点可通关、障碍公平性"。

```bash
npm run test:e2e
```

真实浏览器端到端测试（Playwright + Chromium，需先 `npm run build`）：竖屏 390×844、横屏、桌面三种视口，
自动演奏通关六关、真实按键、判定与延迟修正、失败与重试、暂停/切后台、练习、延迟校准、存档、子路径部署、反复重试与切关的资源泄漏检查。
结果写入 `docs/qa/e2e-report.json`，截图在 `docs/qa/screens/`；`npm run qa:report` 据此生成 [`docs/qa-report.md`](docs/qa-report.md)。

```bash
npm run playtest
```

“模型玩家”试玩：带有人类节拍抖动（标准差 15/25/35/50 ms）的模拟玩家驱动真实的玩法内核，每格 300 局，
统计通关率、死亡段落与原因，写入 `docs/qa/playtest-sim.json`。第 2 轮迭代的难度与“共鸣牵引”规则就是据此调的。
它是模型，不是真人。

注意：以上都在无显卡的容器里用 Chromium 软件渲染完成，**尚未在真实手机上测试，也没有真人试玩**，音乐也只做了仪表测量、没有人工试听——详见 QA 报告末尾的“Not verified”。

开发者模式（仅用于测试，正常游玩没有自动演奏）：在地址后加 `?dev` 显示调试面板（歌曲时间、小节/拍、
下一转角、输入偏差、音频漂移等）；`?dev&auto=1` 自动完美回放；`?dev&click=1` 叠加节拍器。

## 重新生成音乐 Rebuild the music

曲谱与编曲写在 `tools/music/*.py`（文本记谱 + 自制合成器），离线渲染为真实的立体声文件，并同时导出谱面：

```bash
pip install numpy scipy pyloudnorm
```

```bash
npm run music
```

只重建某几首：`python3 tools/music/build_all.py starlight jasmine`。需要 `ffmpeg`。渲染是确定性的（两次构建得到完全相同的文件）。输出：`public/levels/<id>/track.m4a`、
`track.mp3`（回退格式）、`chart.json`，乐谱导出在 `music/scores/`，响度等测量在 `docs/music/measurements.json`。

## 目录 Layout

```
src/core/      与渲染无关的玩法内核：谱面类型、节拍、路线几何、定步长模拟、计分、存档、状态机
src/audio/     Web Audio 传输（单一音频时钟、暂停续播、延迟补偿）与调内音效
src/render/    Three.js 舞台、相机、路面、光带、贴图与几何工具
src/worlds/    六个世界的场景（全部是歌曲时间的纯函数）
src/game/      游戏主循环、角色与拾取物
src/ui/        中英双语界面
tools/music/   合成器、记谱 DSL、六首曲目的源文件、测量脚本
tests/         单元测试、端到端测试、路线图生成
docs/          开发提示词、关卡设计表、进度与决策、QA 报告
```

## 文档 Docs

- [`docs/progress.md`](docs/progress.md) — 里程碑、技术决策、第 2 轮迭代记录、已知限制
- [`docs/qa-report.md`](docs/qa-report.md) — 实测证据（未测量的项目明确标注）
- [`docs/levels/`](docs/levels) — 每关的节拍/乐句表、路线总览、资产清单、难度依据
- [`docs/assets.md`](docs/assets.md) — 资产与原创性清单
- [`docs/development-prompt.md`](docs/development-prompt.md) — 原始开发提示词
