/**
 * Writes docs/music-lab.md from the lab's own catalogue and measures every arrangement.
 * Run with `npm run lab:doc` (after `ONLY=lab npm run test:e2e` if the browser timings should be included).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it } from 'vitest';
import { TAP_DESIGNS, trackMelodyGain } from '../../src/audio/music';
import { renderScore } from '../../src/audio/synth';
import { arrange, STYLES } from '../../src/lab/arrange';
import { CATALOG, GROUPS } from '../../src/lab/catalog';
import { LAB_TUNES } from '../../src/lab/sheet';
import { sheetOf, tuneOverBacking } from '../helpers/lab';

const root = resolve(__dirname, '../..');

it('writes docs/music-lab.md', () => {
  const out: string[] = [];
  const w = (s = '') => out.push(s);
  w('# 音乐测试场 / Music lab');
  w();
  w('> 本文件由 `npm run lab:doc` 从测试场自己的目录 (`src/lab/catalog.ts`) 和实测数据生成，不要手改。');
  w();
  w('入口：标题页的“🎵 音乐测试场”按钮，或在网址后加 `?lab`。');
  w();
  w('测试场用同一首曲子、同一条关卡路线，换不同的“做音乐的方法”来听。三个维度可以自由组合：');
  w();
  w(`- **A · 旋律音色（发声技术）** ${CATALOG.instruments.length} 种`);
  w(`- **B · 编曲方式** ${CATALOG.styles.length} 种`);
  w(`- **C · 点击方式** ${CATALOG.taps.length} 种`);
  w(`- 曲子 ${LAB_TUNES.length} 首：${LAB_TUNES.map((t) => t.name.zh).join('、')}`);
  w();
  w('每种组合都可以：**自动演奏**（每个转角都点准时的效果）、**我来点**（在测试场里亲手点，显示每次点击早了还是晚了多少毫秒）、**进关卡试玩**（把这套音乐带进真实关卡，练习模式）。');
  w();
  w('**重要说明：制作过程中没有人听过这些声音。** 下面的“方法”和“技术实现”描述的是做了什么；表里的数字是仪表量出来的。好不好听只能由人来判断，这正是测试场存在的原因。');
  w();
  w('## A · 旋律音色');
  w();
  for (const g of Object.keys(GROUPS)) {
    w(`### ${GROUPS[g].zh}`);
    w();
    w('| 编号 | 名称 | 方法 | 技术实现 |');
    w('|---|---|---|---|');
    for (const e of CATALOG.instruments.filter((i) => i.group === g)) w(`| ${e.code} | ${e.name.zh} | ${e.method.zh} | ${e.tech.zh} |`);
    w();
  }
  w('## B · 编曲方式');
  w();
  w('| 编号 | 名称 | 方法 | 技术实现 |');
  w('|---|---|---|---|');
  for (const e of CATALOG.styles) w(`| ${e.code} | ${e.name.zh} | ${e.method.zh} | ${e.tech.zh} |`);
  w();
  w('## C · 点击方式');
  w();
  w('| 编号 | 名称 | 伴奏里旋律的音量 | 方法 | 技术实现 |');
  w('|---|---|---|---|---|');
  for (const e of CATALOG.taps) w(`| ${e.code} | ${e.name.zh} | ${Math.round(trackMelodyGain(e.id as (typeof TAP_DESIGNS)[number]) * 100)}% | ${e.method.zh} | ${e.tech.zh} |`);
  w();
  w('## 实测数据');
  w();
  w('### 旋律比伴奏响多少（dB）');
  w();
  w('旋律和伴奏分别单独合成后测“门限均方根”之差。数字越大旋律越突出；十一个正式关卡是 7.2–8.7 dB。每种编曲的伴奏音量是按这个表校准的，测试场里的“伴奏音量”滑块可以再调。');
  w();
  w(`| 编曲 | ${LAB_TUNES.map((t) => t.name.zh).join(' | ')} | 合成后峰值 (dBFS，欢乐颂) | 声部数 | 音符数 |`);
  w(`|---|${LAB_TUNES.map(() => '---').join('|')}|---|---|---|`);
  const e2ePath = resolve(root, 'docs/qa/e2e-report.json');
  const e2eLab = resolve(root, 'docs/qa/e2e-report.lab.json');
  const report = [e2ePath, e2eLab].filter(existsSync).map((p) => JSON.parse(readFileSync(p, 'utf8'))).find((r) => r.measurements?.labStyles);
  for (const st of STYLES) {
    const entry = CATALOG.styles.find((c) => c.id === st.id)!;
    const vals = LAB_TUNES.map((t) => {
      const v = tuneOverBacking(arrange(sheetOf(t.id), st));
      return Number.isFinite(v) ? v.toFixed(1) : '—（无伴奏）';
    });
    const sc = arrange(sheetOf('ode'), st);
    const r = renderScore(sc, 16000);
    w(`| ${entry.code} ${entry.name.zh} | ${vals.join(' | ')} | ${r.peakDb.toFixed(1)} | ${sc.voices.length - 2} | ${sc.notes.length + sc.turns.length} |`);
  }
  w();
  w('（声部数不含预备拍和“点击扫和弦”用的备用声部。）');
  w();
  if (report) {
    w('### 浏览器里的合成用时');
    w();
    w(`无头 Chromium（本容器，Web Worker，32 kHz），曲子为欢乐颂，${report.startedAt.slice(0, 10)} 的测试运行。手机上的用时没有测过，预计更长。`);
    w();
    w('| 编曲 | 旋律音色 | 合成用时 (ms) | 峰值 (dBFS) | 响度 RMS (dBFS) |');
    w('|---|---|---|---|---|');
    for (const x of report.measurements.labStyles as { style: string; lead: string; renderMs: number; peakDb: number; rmsDb: number }[]) {
      const entry = CATALOG.styles.find((c) => c.id === x.style)!;
      w(`| ${entry.code} ${entry.name.zh} | ${x.lead} | ${x.renderMs} | ${x.peakDb} | ${x.rmsDb} |`);
    }
    w();
  }
  w('## 没有做的');
  w();
  w('- **真实乐器采样**（录音片段）：需要采样文件（体积和授权问题），本项目只用程序合成。');
  w('- **实时振荡器合成**（点击时现算）：现在所有点击音都是预先合成好的片段，点击时直接播放，这样点击到出声的环节最短。');
  w('- **变速、变调**：测试场里路线固定，所以不改速度。');
  w('- **其余八首关卡曲**：测试场只接了欢乐颂、送别、小星星三首（都是 4/4 拍，和弦表已写好）。');
  w();
  w('## 怎么反馈');
  w();
  w('每一项右侧有 👍 / 👎，页面最下方会生成一段文字（例如“👍 B5、C2；👎 B13”），点“复制评价”发回来即可。');
  w();
  writeFileSync(resolve(root, 'docs/music-lab.md'), out.join('\n'));
}, 300000);
