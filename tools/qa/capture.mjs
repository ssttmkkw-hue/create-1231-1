// Still frames from any song time, without playing the level in real time.
//
//   npm run build && node tools/qa/capture.mjs <level|all> <seconds,seconds,...|auto> [portrait|desktop|landscape] [outDir] [query]
//
// The page's own simulation is fed the charted turns up to each time and one frame is rendered, so a
// frame shows exactly what a perfect run looks like there. Needs Playwright (NODE_PATH is fine).
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const [which = 'all', timesArg = 'auto', view = 'portrait', outDir = 'build/shots', query = 'q=high'] = process.argv.slice(2);
const VIEW = { portrait: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 }, landscape: { width: 844, height: 390 } }[view];
const PORT = process.env.PORT || '4181';
const BASE = `http://127.0.0.1:${PORT}/`;
const ALL = ['conservatory', 'estuary', 'archive', 'starlight', 'jasmine', 'sleighbell', 'ode', 'farewell', 'elise'];
mkdirSync(join(ROOT, outDir), { recursive: true });

const srv = spawn('npx', ['vite', 'preview', ...(process.env.DIST ? ['--outDir', process.env.DIST] : []), '--host', '127.0.0.1', '--port', PORT, '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true });
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (let i = 0; i < 60; i++) {
    if (await fetch(BASE).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  await Promise.all((which === 'all' ? ALL : which.split(',')).map(async (id) => {
    const page = await (await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 })).newPage();
    let shown = 0; // one broken shader repeats on every frame: the first messages say it all
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && shown++ < 2 && console.log(id, m.type(), m.text().slice(0, 600)));
    page.on('pageerror', (e) => console.log(id, 'pageerror', e.message));
    await page.goto(`${BASE}?dev&overlay=0&nostall&${query}`);
    await page.click(`[data-play=${id}]`);
    await page.waitForSelector('#begin', { timeout: 240000 });
    const [t0, t1] = await page.evaluate(() => {
      const g = window.__atlas;
      cancelAnimationFrame(g.rafId);
      g.loop = () => {};
      g.sm.state = 'playing';
      document.getElementById('ui').style.display = 'none';
      return [g.level.route.startTime, g.level.route.finishTime];
    });
    const times = timesArg === 'auto' ? [0.06, 0.2, 0.36, 0.52, 0.68, 0.84, 0.97].map((k) => t0 + (t1 - t0) * k) : timesArg.split(',').map(Number);
    for (const t of times) {
      const url = await page.evaluate((time) => {
        const g = window.__atlas;
        const lv = g.level;
        g.sm.state = 'playing';
        lv.sim.reset();
        lv.ribbon.reset();
        lv.pickups.reset(lv.sim.moveStart);
        for (const tt of lv.route.turnTimes) if (tt <= time) lv.sim.queueInput(tt);
        lv.sim.setClock(lv.route.startTime - 0.5);
        for (const ev of lv.sim.advanceTo(time)) if (ev.type === 'pickup') lv.pickups.take(ev.id);
        g.viewSong = time;
        g.clockTime = time;
        g.rig.snap();
        g.renderFrame(1 / 60, performance.now());
        // read back in the same task, before the drawing buffer is cleared
        return document.getElementById('stage').toDataURL('image/jpeg', 0.9);
      }, t);
      writeFileSync(join(ROOT, outDir, `${id}-${view}-${t.toFixed(0).padStart(3, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
    const st = await page.evaluate(() => ({ calls: window.__atlas.stage.stats.calls, tris: window.__atlas.stage.stats.triangles }));
    console.log(id, times.map((t) => t.toFixed(0)).join(' '), JSON.stringify(st));
  }));
} finally {
  await browser.close();
  try {
    process.kill(-srv.pid);
  } catch {
    /* the server had already stopped */
  }
}
