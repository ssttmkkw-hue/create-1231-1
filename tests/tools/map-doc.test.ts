/**
 * Writes docs/map-lab.md from the test field's own catalogue and measures every experiment by rays.
 * Run with `npm run map:doc`.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it } from 'vitest';
import { buildProfile } from '../../src/core/profile';
import { buildRoute } from '../../src/core/route';
import { LEVELS } from '../../src/levels';
import { CAM_IDS, planCamera } from '../../src/trial/cameras';
import { planScene, sliceTiles } from '../../src/trial/scene';
import { TIER_TEXT, TRIAL, TRIAL_LEVELS } from '../../src/trial/catalog';
import { measure } from '../../src/trial/measure';
import { OCCL_IDS, planOcclusion, type Box, type OcclPlan, type Strength } from '../../src/trial/plan';
import { coverRects } from '../../src/worlds/deceive';
import { loadChart } from '../unit/helpers';

const root = resolve(__dirname, '../..');
const pct = (x: number) => `${Math.round(x * 100)}%`;
const nameOf = (id: string) => LEVELS.find((l) => l.id === id)?.name.zh ?? id;

it('writes docs/map-lab.md', () => {
  const out: string[] = [];
  const w = (s = '') => out.push(s);
  w('# 地图试验场 / Map lab');
  w();
  w('> 本文件由 `npm run map:doc` 从试验场自己的目录 (`src/trial/catalog.ts`) 和射线测算生成，不要手改。调研与设计思路见 [`map-design-research.md`](map-design-research.md)。');
  w();
  w('入口：标题页的“🗺 地图试验场”按钮，或在网址后加 `?maplab`。');
  w();
  w(`试验场把同一条已经熟悉的路线（${TRIAL_LEVELS.map(nameOf).join('、')}三选一）套上不同的“遮挡方式”“镜头方式”和“场景互动方式”。三组各选一种、各有轻 / 中 / 重三档强度，可以任意组合：`);
  w();
  w(`- **D · 遮挡与隐藏** ${TRIAL.occl.length} 种（D0 是不加任何东西的对照）`);
  w(`- **E · 镜头** ${TRIAL.cams.length} 种（E0 是现在第 7–11 关的固定机位）`);
  w(`- **F · 场景互动** ${TRIAL.scenes.length} 种（F0 是对照）：路临时拼出来、落差与跳跃、缓坡、不是 90° 的转角、会拐弯的路线。目的是让画面有变化，不是加难度；规则层完全不变`);
  w();
  w('每个组合都可以 **看演示**（自动走完，专心看画面）或 **自己玩**（练习模式，不计成绩、不耗能量；可选显示引导标记）。卡片右上角的 👍 / 👎 会汇总成一段可复制的文字。');
  w();
  w('**重要说明：制作过程中没有人玩过这些变体。** “方法 / 技术”描述的是做了什么；表里的数字是用射线算出来的“挡了多少”，不是好不好玩的结论。路线、判定、音乐在所有变体里完全相同，变的只有画面。');
  w();
  w('档位标签是试玩之前按调研给出的初步归类：' + (['mid', 'care', 'hard'] as const).map((t) => `**${TIER_TEXT[t].zh}**`).join('、') + '。试玩后会修订。');
  w();
  for (const [title, list] of [['D · 遮挡与隐藏', TRIAL.occl], ['E · 镜头', TRIAL.cams], ['F · 场景互动', TRIAL.scenes]] as const) {
    w(`## ${title}`);
    w();
    w('| 编号 | 名称 | 初步归类 | 方法 | 技术实现 | 试的时候留意 |');
    w('|---|---|---|---|---|---|');
    for (const e of list) w(`| ${e.code} | ${e.name.zh} | ${TIER_TEXT[e.tier].zh} | ${e.method.zh} | ${e.tech.zh} | ${e.watch.zh} |`);
    w();
  }

  w('### F 组是怎么做的');
  w();
  w('F 组全部建立在同一个办法上（`src/render/bend.ts`）：**游戏规则里的关卡始终是平的**——路线、通道、判定、点击时间一个数都不改；画面则是把这张平的关卡通过一个连续的一一映射画出来。映射只和“沿行进方向走了多远”有关，在顶点着色器里算：');
  w();
  w('- 高度 h(u)：整个世界（地面、景物、路、方块、尾迹）在某处一起下降——窄的过渡是断崖，宽的过渡是缓坡；');
  w('- 横向缩放 s(u)：折线张开得更大或更小，也就是转角不再是 90°；');
  w('- 横向偏移 c(u)：整条路线向左或向右偏，镜头跟着转。');
  w();
  w('因为所有东西走同一个映射，不需要给每个系统（尾迹、标记、拾取物、景物……）分别加高度或角度；因为映射是一一对应的，“在不在路上”在画面里和规则里是同一件事。阴影在平的关卡里计算，再随画面一起映射。每个关卡最多 8 个变化点，着色器里是一个最多 8 次的循环；没有变化点时只多一次比较。');
  w();
  w('已知的代价：景物和方块会随横向缩放一起被压扁或拉宽（正式关卡应当按映射后的位置摆放景物而不变形）；视锥裁剪按平的位置算会出错，试验场里关掉了；雾的距离按平的位置算，偏移大时略有误差。');
  w();
  w('“拼装路面”是另一件事：把通道切成约 1.4 长的路砖，每块带自己的中心，着色器按“砖中心到前沿的距离”让它从下方、上方或两侧运动到位。判定仍用原通道。');
  w();
  {
    const lvls = TRIAL_LEVELS.map((id) => {
      const chart = loadChart(id);
      const route = buildRoute(chart);
      return { id, chart, route, profile: buildProfile(route) };
    });
    w('各条路线上实际排出来的数量（轻 / 中 / 重）：');
    w();
    w('| 编号 | 名称 | ' + lvls.map((l) => `${nameOf(l.id)}：变化点` + ' | 跳跃').join(' | ') + ` | 路砖（${nameOf(lvls[0].id)}） |`);
    w('|---|---|' + lvls.map(() => '---|---|').join('') + '---|');
    for (const e of TRIAL.scenes) {
      const cells = lvls.map((l) => {
        const ps = ([1, 2, 3] as Strength[]).map((st) => planScene(e.id, st, l.chart, l.route, l.profile));
        return `${ps.map((p) => p.count).join(' / ')} | ${ps.map((p) => p.jumps).join(' / ')}`;
      });
      const p = planScene(e.id, 2, lvls[0].chart, lvls[0].route, lvls[0].profile);
      w(`| ${e.code} | ${e.name.zh} | ${cells.join(' | ')} | ${p.tileRoad ? sliceTiles(lvls[0].route).length + ' 块' : '—'} |`);
    }
    w();
    w('跳跃只放在足够长的直道中间：缺口前后至少各 0.8 个行进单位（约 0.2 秒）没有转角，整个飞行过程在同一条直道上（单元测试 `tests/unit/scene.test.ts` 检查）。');
    w();
  }

  w('## 射线测算');
  w();
  w('测法（`src/trial/measure.ts`）：把镜头按实际算法从头跑到尾，每秒 30 次，从镜头向方块和前方 12 个转角各打一条射线，看有没有被遮挡物挡住（雾和迟现的路按它们各自的可见距离算）。竖屏 390×844。开头和结尾各 6 拍不放任何东西，也不计入。');
  w();
  w('- **方块被挡**：方块本身看不见的时间占比。');
  w('- **盲转**：在该转角到来前的最后一拍里，这个转角一次都没被看见过的转角数 / 总转角数。');
  w('- **点击时方块被挡**：轮到点的那一刻方块看不见的转角数。');
  w('- **最长盲区**：连续看不到“下一个转角”的最长时间（拍）。');
  w('- **前方可见转角**：平均能同时看到前面几个转角（最多数 12 个）。');
  w();
  const levels = TRIAL_LEVELS.map((id) => {
    const chart = loadChart(id);
    const route = buildRoute(chart);
    return { id, chart, route, profile: buildProfile(route) };
  });
  const STR: Strength[] = [1, 2, 3];
  for (const lv of levels) {
    const fixed = planCamera('fixed', 2, lv.chart, lv.route);
    const none = planOcclusion('none', 1, lv.chart, lv.route, lv.profile);
    w(`### ${nameOf(lv.id)}（${lv.id}，${lv.chart.tempoMap[0].bpm} BPM，${measure(lv.route, lv.profile, none, fixed).turns} 个计入的转角）`);
    w();
    w('遮挡（固定机位）。每格是 轻 / 中 / 重：');
    w();
    w('| 编号 | 名称 | 放了几处 | 方块被挡 | 盲转 | 点击时方块被挡 | 最长盲区（拍） | 前方可见转角 |');
    w('|---|---|---|---|---|---|---|---|');
    for (const e of TRIAL.occl) {
      const rows = STR.map((s) => {
        const plan = planOcclusion(e.id, s, lv.chart, lv.route, lv.profile);
        return { plan, m: measure(lv.route, lv.profile, plan, fixed) };
      });
      const cell = (f: (r: (typeof rows)[number]) => string) => (e.id === 'none' ? f(rows[0]) : rows.map(f).join(' / '));
      w(
        `| ${e.code} | ${e.name.zh} | ${cell((r) => String(r.plan.count))} | ${cell((r) => (r.m.headDimmed > 0.005 ? `变暗 ${pct(r.m.headDimmed)}` : pct(r.m.headHidden)))} | ${cell((r) => String(r.m.blindTurns))} | ${cell((r) => String(r.m.headHiddenAtTurn))} | ${cell((r) => r.m.longestBlindBeats.toFixed(1))} | ${cell((r) => r.m.cornersAhead.toFixed(1))} |`,
      );
    }
    w();
    w('镜头（无遮挡）。每格是 轻 / 中 / 重：');
    w();
    w('| 编号 | 名称 | 最大偏转 | 硬切次数 | 前方可见转角 | 方块在屏幕上的横向范围 | 纵向范围 |');
    w('|---|---|---|---|---|---|---|');
    for (const e of TRIAL.cams) {
      const rows = STR.map((s) => measure(lv.route, lv.profile, none, planCamera(e.id, s, lv.chart, lv.route)));
      const cell = (f: (r: (typeof rows)[number]) => string) => (e.id === 'fixed' ? f(rows[0]) : rows.map(f).join(' / '));
      const range = (r: [number, number]) => `${Math.round(r[0] * 100)}–${Math.round(r[1] * 100)}%`;
      w(`| ${e.code} | ${e.name.zh} | ${cell((r) => `${Math.round(r.maxYawDeg)}°`)} | ${cell((r) => String(r.cuts))} | ${cell((r) => r.cornersAhead.toFixed(1))} | ${cell((r) => range(r.headX))} | ${cell((r) => range(r.headY))} |`);
    }
    w();
  }

  // ------------------------------------------------------------------ the two shipped levels with roofs
  w('## 顺带复查：第 10、11 关的顶棚');
  w();
  w('第 5 轮给这两关做的是“柱子撑起的高顶棚 + 顶上的亮块”（即上面的 D4）。用同一套射线量一遍：');
  w();
  w('| 关卡 | 顶棚数 | 亮块数（顶棚下的转角） | 其中点击时方块真被挡住的 | 被挡住但没有亮块的转角 | 盲转 | 方块被挡 |');
  w('|---|---|---|---|---|---|---|');
  const audit: string[] = [];
  for (const [id, height, thick] of [['mountain', 2.0, 0.5], ['bazaar', 2.5, 0.1]] as const) {
    const chart = loadChart(id);
    const route = buildRoute(chart);
    const profile = buildProfile(route);
    const covers = coverRects(chart, route);
    const boxes: Box[] = covers.map((c) => ({ ...c.rect, y0: height - thick, y1: height, kind: 'solid', role: 'roof' }));
    const plan: OcclPlan = { id: 'roof', strength: 2, boxes, studs: [], lamps: [], posts: [], sight: null, reveal: null, cues: [], clear: [], covered: 0, count: covers.length };
    const m = measure(route, profile, plan, planCamera('fixed', 2, chart, route));
    const studded = new Set(covers.flatMap((c) => c.corners.map((k) => k.index)));
    const both = m.hiddenTurns.filter((i) => studded.has(i)).length;
    const unmarked = m.hiddenTurns.length - both;
    audit.push(`${nameOf(id)}：${studded.size} 个亮块里有 ${studded.size - both} 个下面的转角点击时其实看得见，另有 ${unmarked} 个被挡住的转角没有亮块`);
    w(`| ${nameOf(id)} | ${covers.length} | ${studded.size} | ${both} | ${unmarked} | ${m.blindTurns} | ${pct(m.headHidden)} |`);
  }
  w();
  w(`亮块和真正被挡住的转角并不一一对应（${audit.join('；')}）。原因：镜头是从斜上方看的，一片离地 2–2.5 的顶棚挡住的是它**后面**约 3.8–4.8 个单位的地面，不是正下方。要让“标出来的”和“挡住的”一致，应当用带墙的矮建筑（D3）或把遮挡物压低。这一条记入待办，等试玩后决定怎么改这两关。`);
  w();

  w('## 初步结论（只基于测算和调研，等试玩修订）');
  w();
  w('1. **“眨一下眼”类（D1 矮隧道、D7 立柱）**：方块被挡 2–13%，盲转恒为 0——只改变画面，不改变要做的事。最适合作为中等关的第一批遮挡。');
  w('2. **“少看几步”类（D8 矮墙轻/中、D9 浓雾、D10 迟现的路）**：方块始终可见、下一个转角始终可见，只是前方可见的转角从 11 个左右降到 2–7 个。把注意力从“看远”拉回到“听”，但不会出现完全盲打。');
  w('3. **“盲打”类（D2 门楼、D3 矮房子）**：会产生真正看不见的点击。轻档大约每五个转角一次（门楼）或每个乐句一处 1.5 拍（矮房子）。建议中等关里每关只用一种、只在副歌这样节奏已经听熟的段落用。');
  w('4. **D5 会镂空的顶棚、D6 半透明顶棚** 几乎不挡任何东西，是纯景观，可以放心用来打破“一马平川”。');
  w('5. **D4 高顶棚和 D11 假岔路** 不建议用在中等关：前者标记和实际遮挡不一致，后者是给错信息。');
  w('6. **镜头**：E1 慢摇、E2 摆镜（轻/中，≤28°）、E5 低机位（轻）、E6 俯视、E7 按密度推拉、E10 远视都不减少“下一个转角”的可见性；偏转超过 40° 之后竖屏上能看到的前方转角掉到一半以下（E4）。硬切（E3）和持续运动类（E8、E9、E11）风险在体感，测算看不出来，必须靠试玩。');
  w('7. 建议的中等关预算（起点）：盲转不超过总转角的 10%；单次盲区不超过 2 拍；方块被挡时间不超过 10%；镜头偏转不超过 30°，只在乐句交界处变化；同一个乐句里遮挡和镜头变化不叠加；有遮挡的段落判定窗口放宽 10–15 ms。');
  w();
  w('## 没有验证的');
  w();
  w('- 没有任何人玩过或看过这些变体的实机画面；我只逐张检查了自动演示的截图（软件渲染，竖屏），确认东西摆在了设计的位置。');
  w('- 测算只回答“看不看得见”，不回答“好不好玩”“晕不晕”“公平不公平”。');
  w('- 测算用的是竖屏 390×844；横屏的镜头更平，遮挡的位移更大，数字会不同（单元测试只保证横屏下方块不出画）。');
  w('- 遮挡物的外观是最简单的盒子，只为试验机制；真正用到关卡里时要按各关的主题重新做造型。');
  w('- F 组同样没有人玩过。我检查过的是：每一项的自动演示截图（竖屏；缓坡另看了横屏）、跳跃瞬间的一帧、浏览器测试里“方块确实离开路面、镜头确实跟着下降 / 转向”的数值。着色器里的公式和脚本里的公式是各写一遍的，只靠截图确认两者一致，没有逐像素比对。');
  w('- F 组的性能只在软件渲染下跑过（不出错、能跑完）；顶点着色器多出的循环在真机上花多少时间没有测。');
  w();
  writeFileSync(resolve(root, 'docs/map-lab.md'), out.join('\n'));
  // the ids in the tables are the plan's own
  if (OCCL_IDS.length !== TRIAL.occl.length || CAM_IDS.length !== TRIAL.cams.length) throw new Error('catalogue out of step');
}, 120000);
