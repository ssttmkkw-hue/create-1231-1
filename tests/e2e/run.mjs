// End-to-end checks in a real browser (headless Chromium via Playwright).
//
//   npm run build && npm run test:e2e
//
// Writes docs/qa/e2e-report.json and screenshots to docs/qa/screens/.
// The run uses the explicit developer mode (?dev) for autoplay and a fixed render tier;
// normal play has no autoplay. Frame timings measured here come from a software GPU and
// say nothing about phones: they are recorded as measured, with that caveat in the report.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const BASE = process.env.ATLAS_URL || 'http://127.0.0.1:4173/';
const OUT = join(ROOT, 'docs', 'qa');
const SHOTS = join(OUT, 'screens');
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const LEVELS = ['conservatory', 'estuary', 'archive', 'starlight', 'jasmine', 'sleighbell', 'ode', 'farewell', 'elise', 'mountain', 'bazaar'];
const VIEWPORTS = {
  portrait: { width: 390, height: 844 },
  landscape: { width: 844, height: 390 },
  desktop: { width: 1280, height: 800 },
};
mkdirSync(SHOTS, { recursive: true });

const report = { startedAt: new Date().toISOString(), base: BASE, environment: {}, checks: [], measurements: {} };
const check = (name, pass, detail = '') => {
  report.checks.push({ name, pass: !!pass, detail: String(detail) });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ensureServer() {
  const up = async () => {
    try {
      return (await fetch(BASE)).ok;
    } catch {
      return false;
    }
  };
  if (await up()) return null;
  const child = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    if (await up()) return child;
    await sleep(250);
  }
  child.kill();
  throw new Error('preview server did not start; run "npm run build" first');
}

let browser;
// Every run that plays a level passes `nostall`: on this software rasteriser a frame takes 50-220 ms and
// now and then more than the 250 ms at which the game pauses itself, so with the guard on a run can
// stop for a reason that has nothing to do with what is being checked. (That is how the guard was seen
// working: it paused these very runs. It has no check of its own in this suite.)
async function open(viewport, query = '', storage = null, readySelector = '[data-play]') {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: viewport.width < 900 });
  if (storage !== null) await context.addInitScript((v) => localStorage.setItem('resonant-atlas.save', v), storage);
  // a shared CPU can take many seconds for the frames a click waits on
  context.setDefaultTimeout(180000);
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto(BASE + (query ? '?' + query : ''));
  await page.waitForFunction((sel) => window.__atlas && document.querySelector(sel), readySelector);
  return { page, context, errors };
}
const snap = (page) => page.evaluate(() => window.__atlas.snapshot());
const shot = (page, name) => page.screenshot({ path: join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 78 });
async function waitState(page, states, timeout = 30000) {
  const t0 = Date.now();
  for (;;) {
    const s = await snap(page);
    if (states.includes(s.state)) return s;
    if (Date.now() - t0 > timeout) throw new Error(`timeout waiting for ${states} (state ${s.state}, song ${s.song.toFixed(2)})`);
    await sleep(60);
  }
}
async function waitSong(page, t, timeout = 180000) {
  const t0 = Date.now();
  for (;;) {
    const s = await snap(page);
    if (s.song >= t || ['failed', 'cleared', 'error', 'paused'].includes(s.state)) return s;
    if (Date.now() - t0 > timeout) throw new Error(`timeout waiting for song ${t}`);
    await sleep(50);
  }
}
async function loadLevel(page, id, practice = false) {
  await page.click(`[data-${practice ? 'practice' : 'play'}=${id}]`);
  await page.waitForSelector('#begin', { timeout: 60000 });
  return waitState(page, ['ready']);
}
/**
 * Press Space when the song reaches `songSec`. The page reports the song position together with a
 * wall-clock stamp, so the remaining time is waited out in Node and the key event is not tied to
 * the (slow, software-rendered) frame cadence of the page.
 */
async function pressAt(page, songSec) {
  for (;;) {
    const s = await page.evaluate(() => {
      const x = window.__atlas.snapshot();
      return { state: x.state, songNow: x.songNow, epochMs: x.epochMs };
    });
    if (!['countdown', 'playing'].includes(s.state)) throw new Error(`pressAt: run is ${s.state}`);
    const remaining = (songSec - s.songNow) * 1000 - (Date.now() - s.epochMs);
    if (remaining > 400) {
      await sleep(Math.min(remaining - 300, 500));
      continue;
    }
    if (remaining > 0) await sleep(remaining);
    await page.keyboard.down('Space');
    await page.keyboard.up('Space');
    return;
  }
}
/** Time from the click on a button to the first frame drawn in the new run, measured in the page. */
function armRetryTimer(page, selector) {
  return page.evaluate(
    (sel) =>
      new Promise((resolve) => {
        const btn = document.querySelector(sel);
        let t0 = 0;
        btn.addEventListener('click', () => { t0 = performance.now(); }, { capture: true, once: true });
        const poll = () => {
          const st = window.__atlas.snapshot().state;
          if (t0 && (st === 'countdown' || st === 'playing')) requestAnimationFrame(() => resolve(performance.now() - t0));
          else requestAnimationFrame(poll);
        };
        requestAnimationFrame(poll);
      }),
    selector,
  );
}
async function chartOf(page, id) {
  return page.evaluate(async (lv) => (await fetch(`levels/${lv}/chart.json`)).json(), id);
}

const tests = {
  // ------------------------------------------------------------------ title and menus
  async title() {
    for (const [name, vp] of Object.entries(VIEWPORTS)) {
      const { page, context, errors } = await open(vp);
      await sleep(700);
      const info = await page.evaluate(() => ({
        cards: document.querySelectorAll('[data-play]').length,
        lang: document.documentElement.lang,
        h1: document.querySelector('h1')?.textContent,
        audio: window.__atlas.snapshot().audioState,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      }));
      check(`title/${name}: all ${LEVELS.length} worlds listed`, info.cards === LEVELS.length, `cards=${info.cards}`);
      check(`title/${name}: Chinese by default`, info.lang === 'zh-CN' && /音律旅迹/.test(info.h1 ?? ''), `${info.lang} "${info.h1}"`);
      check(`title/${name}: no audio before interaction`, info.audio === 'none' || info.audio === 'suspended', info.audio);
      // every card can be scrolled fully into view
      const reach = await page.evaluate(() => {
        const row = document.querySelector('.cards');
        const cards = [...row.children];
        row.style.scrollBehavior = 'auto';
        row.scrollLeft = 0;
        const first = cards[0].getBoundingClientRect().left;
        row.scrollLeft = 1e6;
        const last = cards[cards.length - 1].getBoundingClientRect().right;
        row.scrollLeft = 0;
        return { first, last, w: window.innerWidth };
      });
      check(`title/${name}: first and last card can be reached`, reach.first >= -1 && reach.last <= reach.w + 1, JSON.stringify(reach));
      check(`title/${name}: no horizontal page overflow`, info.scrollW <= info.innerW + 1, `${info.scrollW} vs ${info.innerW}`);
      await shot(page, `title-${name}`);
      if (name === 'portrait') {
        await page.click('text=EN');
        await sleep(200);
        const en = await page.evaluate(() => ({ lang: document.documentElement.lang, h1: document.querySelector('h1')?.textContent }));
        check('title: language toggle switches to English', en.lang === 'en' && /Resonant Atlas/.test(en.h1 ?? ''), `${en.lang} "${en.h1}"`);
        await shot(page, 'title-portrait-en');
        await page.click('[aria-label=Settings]');
        await page.waitForSelector('#settings');
        await sleep(450);
        await shot(page, 'settings-portrait-en');
      }
      check(`title/${name}: no console errors`, errors.length === 0, errors.slice(0, 2).join(' | '));
      await context.close();
    }
  },

  // ------------------------------------------------------------------ perfect replay clears every finished level
  async clears() {
    report.measurements.clears = {};
    for (const id of LEVELS) {
      // the stall guard is off: on a busy CPU the rasteriser can exceed 250 ms per frame, and what is
      // checked here is the replay, not the guard
      const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&auto=1&q=low&overlay=0&nostall');
      const fetched = [];
      page.on('response', (r) => fetched.push(new URL(r.url()).pathname));
      const ready = await loadLevel(page, id);
      await shot(page, `${id}-ready-portrait`);
      const levelFiles = fetched.filter((u) => u.includes('/levels/')).map((u) => u.split('/').slice(-2).join('/'));
      check(`clear/${id}: the level loads from a chart and a score, with no audio file`, levelFiles.length === 2 && levelFiles.includes(`${id}/chart.json`) && levelFiles.includes(`${id}/score.json`) && !fetched.some((u) => /\.(m4a|mp3|ogg|wav)$/.test(u)), levelFiles.join(' '));
      const notes0 = ready.music.turnsStarted;
      let loudest = 0;
      const energy0 = ready.energy;
      await page.click('#begin');
      const drift = [];
      const frame = [];
      let s;
      const shotsAt = { conservatory: [20, 48, 66], estuary: [14, 44.5, 66], archive: [15, 44, 70], starlight: [17, 42, 62], jasmine: [18, 45, 66], sleighbell: [18, 50, 70], ode: [18, 45, 70], farewell: [20, 50, 80], elise: [16, 40, 66], mountain: [24, 52, 80], bazaar: [22, 40, 56] }[id];
      let nextShot = 0;
      for (;;) {
        s = await snap(page);
        if (['cleared', 'failed', 'error'].includes(s.state)) break;
        if (s.state === 'paused') {
          // a stall pause on the software GPU: resume and note it
          await page.click('#resume');
        }
        if (s.state === 'playing') {
          if (s.driftMs !== null) drift.push(Math.abs(s.driftMs));
          if (s.stats) frame.push(s.stats.frameMs);
          loudest = Math.max(loudest, s.music?.outputPeak ?? 0);
          if (nextShot < shotsAt.length && s.song >= shotsAt[nextShot]) await shot(page, `${id}-play-portrait-${nextShot++}`);
        }
        await sleep(250);
      }
      await page.waitForSelector('#clear-panel', { timeout: 15000 }).catch(() => {});
      await sleep(4500);
      const end = await snap(page);
      await shot(page, `${id}-clear-portrait`);
      check(`clear/${id}: perfect replay clears`, end.state === 'cleared' && end.cleared, `state=${end.state} turns=${end.turns}`);
      check(`clear/${id}: every crystal collected`, end.pickups === end.pickupsTotal, `${end.pickups}/${end.pickupsTotal}`);
      check(`clear/${id}: a crystal sounds a note above the tune`, end.music.pickupMidi >= 55 && end.music.pickupMidi <= 110, `midi ${end.music.pickupMidi}`);
      check(`clear/${id}: score is 10000`, end.summary?.total === 10000, `total=${end.summary?.total}`);
      check(`clear/${id}: developer autoplay runs never spend energy`, energy0 === end.energy, `${energy0} -> ${end.energy}`);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('resonant-atlas.save') ?? 'null'));
      check(`clear/${id}: assisted run is not recorded as a clear or a score`, !saved?.levels?.[id]?.cleared && !(saved?.levels?.[id]?.bestScore > 0), JSON.stringify(saved?.levels?.[id] ?? null));
      check(`clear/${id}: no console errors`, errors.length === 0, errors.slice(0, 2).join(' | '));
      drift.sort((a, b) => a - b);
      report.measurements.clears[id] = {
        loadMs: Math.round(end.metrics.lastLoadMs),
        stallPauses: end.metrics.stalls,
        audioClockDriftMs: { median: +(drift[Math.floor(drift.length / 2)] ?? 0).toFixed(2), max: +(drift[drift.length - 1] ?? 0).toFixed(2), samples: drift.length },
        load: Object.fromEntries(Object.entries(end.metrics.lastLoad).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v) : v])),
        music: { peakDb: +end.music.peakDb.toFixed(2), rmsDb: +end.music.rmsDb.toFixed(2), distinctTapNotes: end.music.notes, tuneNotesPlayed: end.music.turnsStarted - notes0, loudestOutputSample: +loudest.toFixed(3) },
        avgFrameMsSoftwareGpu: +(frame.reduce((a, b) => a + b, 0) / Math.max(1, frame.length)).toFixed(1),
        maxFrameMs: +end.metrics.maxFrameMs.toFixed(1),
        triangles: end.stats?.triangles,
        drawCalls: end.stats?.calls,
        jsHeapMB: end.memory ? +(end.memory / 1048576).toFixed(1) : null,
      };
      check(`clear/${id}: every turn played its tune note`, end.music.turnsStarted - notes0 === end.turns && end.music.noteCursor === end.turns, `${end.music.turnsStarted - notes0} notes for ${end.turns} turns`);
      check(`clear/${id}: sound reached the output and never clipped`, loudest > 0.02 && loudest < 1 && end.music.peakDb < -2, `loudest sample ${loudest.toFixed(3)}, rendered peak ${end.music.peakDb.toFixed(2)} dBFS`);
      check(`clear/${id}: music was rendered off the main thread`, end.metrics.lastLoad.synthInWorker === true, `synth ${Math.round(end.metrics.lastLoad.synthMs)} ms`);
      check(`clear/${id}: transport stays within 20 ms of the audio clock`, (drift[drift.length - 1] ?? 0) < 20, `max ${report.measurements.clears[id].audioClockDriftMs.max} ms`);
      await context.close();
    }
  },

  // ------------------------------------------------------------------ landscape and desktop framing
  async layouts() {
    for (const name of ['landscape', 'desktop']) {
      for (const id of LEVELS) {
        // the stall guard is off here: at 1280x800 the software rasteriser exceeds 250 ms per frame
        const { page, context, errors } = await open(VIEWPORTS[name], 'dev&auto=1&q=low&overlay=0&nostall');
        await loadLevel(page, id);
        await page.click('#begin');
        const s = await waitSong(page, 12);
        await shot(page, `${id}-play-${name}`);
        const hud = await page.evaluate(() => {
          const p = document.querySelector('.hud-pause')?.getBoundingClientRect();
          return p ? { right: p.right, top: p.top, w: window.innerWidth } : null;
        });
        check(`layout/${name}/${id}: playing at 12 s with HUD inside the viewport`, s.state === 'playing' && s.alive && hud && hud.right <= hud.w && hud.top >= 0, `state=${s.state}`);
        check(`layout/${name}/${id}: no console errors`, errors.length === 0, errors.slice(0, 2).join(' | '));
        await context.close();
      }
    }
  },

  // ------------------------------------------------------------------ the tap plays the tune
  async music() {
    // 1. real key presses: each one starts exactly one tune note, and nothing plays without a tap
    {
      const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
      const chart = await chartOf(page, 'ode');
      const spb = 60 / chart.tempoMap[0].bpm;
      const turnTimes = chart.turns.map((t) => chart.beatZeroSec + t.beat * spb);
      const ready = await loadLevel(page, 'ode');
      check('music: default is "my taps play the tune"', ready.music.mode === 'tap' && ready.music.melodyInTrack === false, JSON.stringify({ mode: ready.music.mode, inTrack: ready.music.melodyInTrack }));
      const n0 = ready.music.turnsStarted;
      await page.click('#begin');
      await waitState(page, ['countdown', 'playing']);
      await waitSong(page, turnTimes[0] - 0.6);
      const before = await snap(page);
      check('music: no tune note sounds before the first tap', before.music.turnsStarted === n0, `${before.music.turnsStarted - n0} notes`);
      for (let i = 0; i < 5; i++) await pressAt(page, turnTimes[i]);
      await sleep(200);
      const mid = await snap(page);
      check('music: five taps play five tune notes, in order', mid.turns === 5 && mid.music.turnsStarted - n0 === 5 && mid.music.noteCursor === 5, `turns=${mid.turns} notes=${mid.music.turnsStarted - n0} cursor=${mid.music.noteCursor}`);
      check('music: sound is leaving the output', mid.music.outputPeak > 0.005, `peak sample ${mid.music.outputPeak.toFixed(4)}`);
      // stop tapping: the run fails at the 6th corner and no further note plays by itself
      await waitState(page, ['failed'], 20000);
      const failed = await snap(page);
      check('music: a missed turn stays silent (no note without a tap)', failed.music.turnsStarted - n0 === 5, `${failed.music.turnsStarted - n0} notes`);
      // retry: the tune starts again from its first note
      await page.click('#retry');
      await waitState(page, ['countdown', 'playing']);
      await pressAt(page, turnTimes[0]);
      await sleep(150);
      const again = await snap(page);
      check('music: after a retry the first tap plays the first note again', again.music.noteCursor === 1 && again.music.turnsStarted - n0 === 6, `cursor=${again.music.noteCursor}`);
      check('music: no console errors (tap mode)', errors.length === 0, errors.slice(0, 2).join(' | '));
      await context.close();
    }
    // 2. the other setting: the tune is part of the track and taps add nothing
    {
      const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&auto=1&q=low&overlay=0&nostall');
      await page.evaluate(() => {
        window.__atlas.save.settings.melody = 'track';
      });
      const ready = await loadLevel(page, 'elise');
      const n0 = ready.music.turnsStarted;
      await page.click('#begin');
      const s = await waitSong(page, 12);
      check('music: with "tune in the track" the taps start no notes and the tune rides the transport', s.state === 'playing' && s.music.melodyInTrack === true && s.music.turnsStarted === n0 && s.turns >= 6, `inTrack=${s.music.melodyInTrack} notes=${s.music.turnsStarted - n0} turns=${s.turns}`);
      check('music: no console errors (track mode)', errors.length === 0, errors.slice(0, 2).join(' | '));
      await context.close();
    }
    // 3. second visit: the rendered music is kept, so going back to a level does not render again
    {
      const { page, context } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
      await loadLevel(page, 'farewell');
      const first = (await snap(page)).metrics.lastLoad;
      await page.evaluate(() => window.__atlas.exitToTitle());
      await page.waitForSelector('[data-play=farewell]');
      await loadLevel(page, 'farewell');
      const second = (await snap(page)).metrics.lastLoad;
      report.measurements.musicCache = { firstLoadMusicMs: Math.round(first.musicMs), secondLoadMusicMs: Math.round(second.musicMs), synthMs: Math.round(first.synthMs), scoreBytes: first.scoreBytes };
      check('music: a level visited again reuses its rendered music', first.musicCached === false && second.musicCached === true && second.musicMs < first.musicMs, `first ${Math.round(first.musicMs)} ms, again ${Math.round(second.musicMs)} ms`);
      await context.close();
    }
  },

  // ------------------------------------------------------------------ real input, failure, retry
  async lab() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    const lab = () => page.evaluate(() => window.__lab.snapshot());
    const waitLab = async (pred, timeout = 60000) => {
      const t0 = Date.now();
      for (;;) {
        const s = await lab();
        if (pred(s)) return s;
        if (Date.now() - t0 > timeout) throw new Error(`lab: timeout (mode ${s.mode}, song ${s.songNow.toFixed(2)})`);
        await sleep(60);
      }
    };
    /** Press Space when the lab's song reaches `songSec` (same idea as pressAt). */
    const labPressAt = async (songSec) => {
      for (;;) {
        const s = await page.evaluate(() => {
          const x = window.__lab.snapshot();
          return { mode: x.mode, songNow: x.songNow, epochMs: x.epochMs };
        });
        if (s.mode !== 'manual') throw new Error(`labPressAt: lab is ${s.mode}`);
        const remaining = (songSec - s.songNow) * 1000 - (Date.now() - s.epochMs);
        if (remaining > 400) {
          await sleep(Math.min(remaining - 300, 500));
          continue;
        }
        if (remaining > 0) await sleep(remaining);
        await page.keyboard.down('Space');
        await page.keyboard.up('Space');
        return;
      }
    };
    const pick = (kind, id) => page.click(`[data-pick="${kind}:${id}"]`);

    check('lab: the title offers the music lab', (await page.locator('#open-lab').count()) === 1);
    await page.click('#open-lab');
    await page.waitForSelector('#lab');
    const counts = await page.evaluate(() => ({
      styles: document.querySelectorAll('[data-pick^="style:"]').length,
      taps: document.querySelectorAll('[data-pick^="tap:"]').length,
      instruments: document.querySelectorAll('[data-pick^="lead:"]').length,
      labelled: [...document.querySelectorAll('.lab-card')].every((c) => c.querySelectorAll('p').length === 2 && [...c.querySelectorAll('p')].every((p) => p.textContent.length > 12)),
      codes: [...document.querySelectorAll('.lab-code')].map((c) => c.textContent),
    }));
    check('lab: lists 14 arrangements, 8 tap designs and 18 instruments', counts.styles === 14 && counts.taps === 8 && counts.instruments === 18, JSON.stringify({ styles: counts.styles, taps: counts.taps, instruments: counts.instruments }));
    check('lab: every card carries a code, a method and a technique', counts.labelled && new Set(counts.codes).size === counts.codes.length, `${counts.codes.length} codes`);
    await shot(page, 'lab-portrait');

    // every arrangement plays on the first tune
    const styleIds = await page.evaluate(() => [...document.querySelectorAll('[data-pick^="style:"]')].map((c) => c.getAttribute('data-pick').split(':')[1]));
    const renders = [];
    let allPlayed = true;
    const detail = [];
    for (const id of styleIds) {
      await pick('style', id);
      await page.click('#lab-auto');
      const s = await waitLab((x) => x.mode === 'auto' && x.turns.length > 0 && x.songNow > x.turns[2] + 0.4, 90000);
      await sleep(250);
      const s2 = await lab();
      const expected = s2.turns.filter((t) => t <= s2.songNow).length;
      const ok = s2.played >= expected && s2.played > 0 && s2.outputPeak > 0.002 && s2.level.peakDb <= -2.4;
      if (!ok) allPlayed = false;
      detail.push(`${id}:${s2.played}/${expected}`);
      renders.push({ style: id, lead: s2.lead, voices: s2.voices.length, renderMs: Math.round(s.renderMs), inWorker: s.inWorker, peakDb: +s2.level.peakDb.toFixed(2), rmsDb: +s2.level.rmsDb.toFixed(2), outputPeak: +s2.outputPeak.toFixed(3) });
      await page.click('#lab-stop');
    }
    report.measurements.labStyles = renders;
    check('lab: every arrangement renders, plays its turn notes on time and reaches the output', allPlayed, detail.join(' '));
    check('lab: arrangements are rendered in a worker', renders.every((r) => r.inWorker), `slowest ${Math.max(...renders.map((r) => r.renderMs))} ms`);
    check('lab: stopping silences the lab', (await lab()).mode === 'idle');

    // every tap design, tapped by hand (Space at the times of the first four turns; the fifth is left out)
    await pick('style', 'box');
    const designs = await page.evaluate(() => [...document.querySelectorAll('[data-pick^="tap:"]')].map((c) => c.getAttribute('data-pick').split(':')[1]));
    const designResult = {};
    for (const d of designs) {
      await pick('tap', d);
      await page.click('#lab-manual');
      const s = await waitLab((x) => x.mode === 'manual' && x.turns.length > 0);
      // a stray tap long before the first note
      await labPressAt(Math.max(0.3, s.turns[0] - 1.2));
      for (let i = 0; i < 4; i++) await labPressAt(s.turns[i]);
      await waitLab((x) => x.songNow > s.turns[4] + 0.5);
      const after = await lab();
      designResult[d] = { played: after.played, tapped: after.tapped, share: after.melodyShare, design: after.design };
      await page.click('#lab-stop');
    }
    report.measurements.labTapDesigns = designResult;
    const sounding = designs.filter((d) => d !== 'track');
    check('lab: in every design that sounds on a tap, four taps start four sounds and the missed turn none', sounding.every((d) => designResult[d].played === 4 && designResult[d].tapped === 4), JSON.stringify(designResult));
    check('lab: "tune in the track, silent taps" starts nothing on a tap', designResult.track.played === 0 && designResult.track.tapped === 4);
    check('lab: the track carries the tune fully, softly or not at all, as each design says',
      ['tap', 'quant', 'reward'].every((d) => designResult[d].share === 0) && designResult.soft.share > 0 && designResult.soft.share < 1 && ['track', 'octave', 'perc', 'chord'].every((d) => designResult[d].share === 1));
    await page.click('#lab-manual');
    await waitLab((x) => x.mode === 'manual' && x.songNow > 1);
    await shot(page, 'lab-manual-portrait');
    await page.click('#lab-stop');

    // instruments: audition, and use one for the tune
    await pick('tap', 'tap');
    for (const ins of ['guitar', 'epiano', 'flute']) {
      await page.click(`[data-hear="${ins}"]`);
      await page.waitForFunction((x) => document.querySelector('#lab').getAttribute('data-heard') === x, ins);
      await sleep(700);
    }
    const heardPeak = (await lab()).outputPeak;
    check('lab: an instrument can be auditioned', heardPeak > 0.002, `peak ${heardPeak.toFixed(3)}`);
    await page.click('[data-use="flute"]');
    await page.click('#lab-auto');
    const flute = await waitLab((x) => x.mode === 'auto' && x.songNow > x.turns[3] + 0.3, 90000);
    check('lab: another instrument can carry the tune of an arrangement', flute.lead === 'flute' && flute.played >= 3, `lead ${flute.lead}, combo ${await page.getAttribute('#lab-now', 'data-combo')}`);
    await page.click('#lab-stop');
    await page.click('#lab-follow');

    // the other tunes
    const tuneOk = [];
    for (const [tune, style] of [['farewell', 'guzheng'], ['starlight', 'chip']]) {
      await page.click(`[data-tune="${tune}"]`);
      await pick('style', style);
      await page.click('#lab-auto');
      const s = await waitLab((x) => x.mode === 'auto' && x.turns.length > 0 && x.songNow > x.turns[2] + 0.4, 90000);
      tuneOk.push(s.played >= 2 && s.outputPeak > 0.002 && s.state.tune === tune);
      await page.click('#lab-stop');
    }
    check('lab: the other two tunes play as well', tuneOk.every(Boolean), tuneOk.join(','));

    // verdicts are kept and can be copied as text
    await page.click('[data-vote="B2:1"]');
    await page.click('[data-vote="B13:-1"]');
    const text = await page.inputValue('#lab-feedback');
    check('lab: likes and dislikes are written out with their codes', /👍[^\n]*B2/.test(text) && /👎[^\n]*B13/.test(text), text.replace(/\n/g, ' / '));

    // into the real level: the lab's music and tap design, practice mode, then back to the lab
    await page.click('[data-tune="ode"]');
    await pick('style', 'guitar');
    await pick('tap', 'octave');
    await page.click('#lab-level');
    await page.waitForSelector('#begin', { timeout: 120000 });
    const ready = await waitState(page, ['ready']);
    check('lab: "play in the level" loads the level with the lab music, in practice mode', ready.level === 'ode' && ready.practice === true && !!ready.music.lab, `lab ${ready.music.lab}`);
    const energyBefore = ready.energy;
    await page.click('#begin');
    await waitState(page, ['countdown', 'playing']);
    const chart = await chartOf(page, 'ode');
    const turnSec = (i) => chart.beatZeroSec + (chart.turns[i].beat * 60) / chart.tempoMap[0].bpm;
    for (let i = 0; i < 4; i++) await pressAt(page, turnSec(i));
    await waitSong(page, turnSec(3) + 0.4);
    const run = await snap(page);
    check('lab: in the level the taps follow the lab design', run.music.design === 'octave' && run.music.melodyInTrack === true && run.music.turnsStarted === 4 && run.turns >= 4, `design ${run.music.design}, sounds ${run.music.turnsStarted}, turns ${run.turns}`);
    check('lab: a lab run spends no energy', run.energy === energyBefore, `${energyBefore} → ${run.energy}`);
    await shot(page, 'lab-level-portrait');
    await page.keyboard.press('Escape');
    await waitState(page, ['paused']);
    await page.click('#pause-exit');
    await page.waitForSelector('#lab');
    check('lab: leaving the level returns to the lab', (await snap(page)).state === 'title' && (await page.locator('#lab').count()) === 1);
    await page.click('#lab-back');
    await page.waitForSelector('[data-play]');
    check('lab: "back" returns to the title', (await page.locator('#lab').count()) === 0);
    // a normal level afterwards has its own music again
    await loadLevel(page, 'ode');
    const normal = await snap(page);
    check('lab: after leaving the lab a level plays its own music again', normal.music.lab === null && normal.music.design === 'tap', `design ${normal.music.design}`);
    check('lab: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();

    // the choice survives a reload, and ?lab opens the lab directly
    const again = await open(VIEWPORTS.landscape, 'lab&dev&q=low&overlay=0&nostall', null, '#lab');
    await again.page.waitForSelector('#lab');
    await shot(again.page, 'lab-landscape');
    check('lab: ?lab opens the lab directly', (await again.page.locator('#lab').count()) === 1);
    const kept = await again.page.evaluate(() => window.__lab.snapshot().state);
    check('lab: a fresh visit starts from the default selection', kept.tune === 'ode' && kept.style === 'box' && kept.tap === 'tap' && kept.lead === '', JSON.stringify(kept));
    await again.page.click('[data-tune="farewell"]');
    await again.page.click('[data-vote="C1:1"]');
    await again.page.reload();
    await again.page.waitForSelector('#lab');
    const after = await again.page.evaluate(() => window.__lab.snapshot().state);
    check('lab: selection and verdicts survive a reload', after.tune === 'farewell' && after.votes.C1 === 1, JSON.stringify(after));
    check('lab: no console errors (deep link)', again.errors.length === 0, again.errors.slice(0, 2).join(' | '));
    await again.context.close();
  },

  async input() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    const chart = await chartOf(page, 'conservatory');
    const spb = 60 / chart.tempoMap[0].bpm;
    const turnTimes = chart.turns.map((t) => chart.beatZeroSec + t.beat * spb);
    await loadLevel(page, 'conservatory');
    const before = await snap(page);
    // a double click on the start button must start exactly one run
    await page.dblclick('#begin');
    await waitState(page, ['countdown', 'playing']);
    const started = await snap(page);
    check('energy: double click on start spends one charge', before.energy - started.energy === 1, `${before.energy} -> ${started.energy}`);
    check('input: clicking UI does not turn the ribbon', started.turns === 0, `turns=${started.turns}`);
    // six real key presses on the authored turn times
    for (let i = 0; i < 6; i++) await pressAt(page, turnTimes[i]);
    await sleep(250);
    const mid = await snap(page);
    check('input: six Space presses on the beat make six turns', mid.turns === 6 && mid.alive, `turns=${mid.turns} alive=${mid.alive}`);
    await shot(page, 'conservatory-manual-portrait');
    // then stop pressing: the 7th corner is missed
    const failed = await waitState(page, ['failed'], 20000);
    await page.waitForSelector('#fail-panel', { timeout: 5000 });
    const text = await page.textContent('#fail-panel');
    check('fail: missing a turn fails the run with an explanation', failed.summary?.cleared === false && /第 7|#7|7/.test(text ?? ''), (text ?? '').replace(/\s+/g, ' ').slice(0, 120));
    check('fail: progress is partial', failed.summary.progress > 0.05 && failed.summary.progress < 0.5, `progress=${failed.summary.progress.toFixed(3)}`);
    await shot(page, 'conservatory-fail-portrait');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('resonant-atlas.save')));
    check('save: failed run stores best progress', (saved.levels?.conservatory?.bestProgress ?? 0) > 0.05, JSON.stringify(saved.levels?.conservatory));
    // instant retry
    const timer = armRetryTimer(page, '#retry');
    await page.click('#retry');
    const retryMs = await timer;
    const again = await waitState(page, ['countdown', 'playing'], 5000);
    report.measurements.retryMs = { clickToFirstFrameOfNewRun: +retryMs.toFixed(1), resetCodeOnly: +again.metrics.lastRetryMs.toFixed(1) };
    check('retry: back in the run in under one second', retryMs < 1000, `${retryMs.toFixed(0)} ms from click to the first frame of the new run (reset code ${again.metrics.lastRetryMs.toFixed(1)} ms)`);
    check('retry: costs one more charge', started.energy - again.energy === 1, `${started.energy} -> ${again.energy}`);
    // an early tap on a straight: off the path
    await pressAt(page, turnTimes[0] - 0.8);
    const early = await waitState(page, ['failed'], 8000);
    check('fail: an early turn leaves the path', early.summary?.cleared === false, `cause=${early.summary?.cause}`);
    check('input: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    // the save survives a reload
    await page.reload();
    await page.waitForFunction(() => window.__atlas && document.querySelector('[data-play]'));
    const after = await snap(page);
    check('save: energy and records survive a refresh', after.energy === again.energy, `energy=${after.energy}`);
    await context.close();
  },

  // ------------------------------------------------------------------ pause, resume, backgrounding
  // ------------------------------------------------------------------ round 2: timing feedback, pull, latency hint
  async feedback() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    const chart = await chartOf(page, 'conservatory');
    const spb = 60 / chart.tempoMap[0].bpm;
    const turnTimes = chart.turns.map((t) => chart.beatZeroSec + t.beat * spb);
    await loadLevel(page, 'conservatory');
    await page.click('#begin');
    await waitState(page, ['countdown', 'playing']);
    // eight real key presses, every one 60 ms late
    const LATE = 0.06;
    let judgeSeen = null;
    for (let i = 0; i < 8; i++) {
      await pressAt(page, turnTimes[i] + LATE);
      if (i === 3) {
        await sleep(60);
        judgeSeen = await page.evaluate(() => {
          const j = document.querySelector('.judge');
          return j ? { cls: j.className, text: j.textContent } : null;
        });
      }
    }
    await sleep(200);
    const mid = await snap(page);
    check('feedback: eight taps 60 ms late all turn the ribbon and it survives', mid.turns === 8 && mid.alive, `turns=${mid.turns} alive=${mid.alive}`);
    check('feedback: each turn shows its timing grade, and that it was late', !!judgeSeen && /show/.test(judgeSeen.cls) && /late/.test(judgeSeen.cls) && (judgeSeen.text ?? '').length > 0, JSON.stringify(judgeSeen));
    await shot(page, 'conservatory-judge-portrait');
    const failed = await waitState(page, ['failed'], 20000);
    await page.waitForSelector('#fail-panel', { timeout: 5000 });
    const tend = failed.summary?.tendencyMs;
    report.measurements.tapTendency = { injectedLateMs: LATE * 1000, measuredMedianMs: tend === null || tend === undefined ? null : +tend.toFixed(1) };
    check('feedback: the run reports a late tendency close to the injected 60 ms', typeof tend === 'number' && Math.abs(tend - 60) < 25, `median ${tend?.toFixed?.(1)} ms`);
    const hasFix = await page.$('#tend-fix');
    check('feedback: the fail panel offers to compensate', !!hasFix, (await page.textContent('#fail-panel') ?? '').replace(/\s+/g, ' ').slice(0, 140));
    if (hasFix) {
      await shot(page, 'conservatory-tendency-portrait');
      await page.click('#tend-fix');
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('resonant-atlas.save')));
      const off = saved.settings.inputOffsetMs;
      check('feedback: one tap stores the compensation as the input offset', Math.abs(off - Math.round(tend)) <= 1, `inputOffsetMs=${off}`);
      // with the compensation in place, the same late taps are now judged as on time
      await page.click('#retry');
      await waitState(page, ['countdown', 'playing'], 5000);
      for (let i = 0; i < 8; i++) await pressAt(page, turnTimes[i] + LATE);
      await sleep(200);
      const second = await waitState(page, ['failed'], 20000);
      const tend2 = second.summary?.tendencyMs;
      report.measurements.tapTendency.afterCompensationMs = typeof tend2 === 'number' ? +tend2.toFixed(1) : null;
      check('feedback: after compensating, the same taps are judged within 25 ms of the beat', typeof tend2 === 'number' && Math.abs(tend2) < 25, `median ${tend2?.toFixed?.(1)} ms`);
    }
    check('feedback: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  },

  async pause() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&auto=1&q=low&overlay=0&nostall');
    await loadLevel(page, 'estuary');
    await page.click('#begin');
    await waitSong(page, 5);
    await page.click('.hud-pause');
    const p0 = await waitState(page, ['paused']);
    await sleep(1200);
    const p1 = await snap(page);
    check('pause: song position is frozen while paused', Math.abs(p1.song - p0.song) < 0.02 && p1.turns === p0.turns, `${p0.song.toFixed(3)} -> ${p1.song.toFixed(3)}`);
    await shot(page, 'estuary-pause-portrait');
    await page.click('#resume');
    await waitState(page, ['countdown', 'playing']);
    const r = await waitSong(page, p0.song + 4);
    check('pause: resumes in sync and keeps clearing turns', r.state === 'playing' && r.alive && r.turns > p0.turns, `turns ${p0.turns} -> ${r.turns}, drift ${r.driftMs?.toFixed(1)} ms`);
    // tab goes to the background
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const h0 = await waitState(page, ['paused'], 3000);
    await sleep(1500);
    const h1 = await snap(page);
    check('background: hiding the tab pauses and never advances the run', Math.abs(h1.song - h0.song) < 0.02 && h1.alive, `${h0.song.toFixed(3)} -> ${h1.song.toFixed(3)}`);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await sleep(300);
    const h2 = await snap(page);
    check('background: returning does not auto-resume', h2.state === 'paused', h2.state);
    await page.click('#resume');
    const r2 = await waitSong(page, h0.song + 4);
    check('background: resume after backgrounding continues cleanly', r2.state === 'playing' && r2.alive, `state=${r2.state}`);
    check('pause: energy unchanged by pause/resume', r2.energy === p0.energy, `${p0.energy} -> ${r2.energy}`);
    check('pause: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  },

  // ------------------------------------------------------------------ practice mode
  async practice() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    await loadLevel(page, 'archive', true);
    const e0 = (await snap(page)).energy;
    const buttons = await page.$$('.phrases button');
    check('practice: phrase checkpoints are offered', buttons.length >= 6, `${buttons.length} phrases`);
    await buttons[3].click();
    await sleep(200);
    await shot(page, 'archive-practice-ready-portrait');
    await page.click('#begin');
    await waitState(page, ['countdown', 'playing']);
    const s = await waitSong(page, 20);
    check('practice: starts from the chosen phrase', s.song > 20, `song=${s.song.toFixed(2)}`);
    check('practice: free of charge', s.energy === e0, `${e0} -> ${s.energy}`);
    // no input: fail, then automatic respawn at the checkpoint without a result screen
    await waitState(page, ['failed'], 15000);
    const back = await waitState(page, ['countdown', 'playing'], 6000);
    check('practice: respawns at the checkpoint after a fall', back.practice && back.energy === e0, `state=${back.state}`);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('resonant-atlas.save') ?? 'null'));
    check('practice: results are kept apart from normal records', !saved?.levels?.archive?.cleared && !(saved?.levels?.archive?.bestScore > 0), JSON.stringify(saved?.levels?.archive ?? null));
    check('practice: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  },

  // ------------------------------------------------------------------ levels that mislead the eye
  async deceptive() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall&auto=1');
    const leave = async () => {
      await page.keyboard.press('Escape');
      await waitState(page, ['paused']);
      await page.click('#pause-exit');
      await page.waitForSelector('[data-play]');
    };
    // an ordinary level marks the coming corners on the road (the default setting)
    await loadLevel(page, 'ode');
    check('deceptive: an ordinary level has no warning on its ready sheet', !(await page.$('#deceptive-note')), '');
    await page.click('#begin');
    await waitState(page, ['playing']);
    const plain = await waitSong(page, 5);
    check('deceptive: an ordinary level shows the route preview and has no decoys', plain.routePreview === 3 && plain.scenery.decoys === 0 && plain.scenery.covers === 0, `markers=${plain.routePreview} ${JSON.stringify(plain.scenery)}`);
    await leave();
    for (const [id, want, darkAt] of [['mountain', { decoys: 30, covers: 5 }, 50], ['bazaar', { decoys: 18, covers: 9 }, null]]) {
      const ready = await loadLevel(page, id);
      const sc = ready.scenery ?? {};
      check(`deceptive/${id}: decoy roads and roofs are built from the chart`, sc.decoys >= want.decoys && sc.covers === want.covers && sc.hiddenCorners >= want.covers, JSON.stringify(sc));
      check(`deceptive/${id}: the ready sheet says that the scenery misleads`, !!(await page.$('#deceptive-note')), '');
      await shot(page, `${id}-ready-portrait`);
      await page.click('#begin');
      await waitState(page, ['playing']);
      const s = await waitSong(page, 6);
      check(`deceptive/${id}: no route preview in normal play`, s.state === 'playing' && s.routePreview === 0, `state=${s.state} markers=${s.routePreview}`);
      if (darkAt) {
        const d = await waitSong(page, darkAt);
        await shot(page, `${id}-dark-portrait`);
        check(`deceptive/${id}: the run goes on through the dark stretch`, d.state === 'playing' && d.alive, `state=${d.state} song=${d.song.toFixed(1)}`);
      }
      await leave();
      await loadLevel(page, id, true);
      await page.click('#begin');
      await waitState(page, ['playing']);
      const p = await waitSong(page, 6);
      check(`deceptive/${id}: practice shows the coming corners`, p.practice && p.routePreview === 4, `markers=${p.routePreview}`);
      await leave();
    }
    check('deceptive: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  },

  // ------------------------------------------------------------------ the map and camera test field
  /** The map lab's third axis: the scene itself takes part (assembled road, drops and jumps, corner angles, a curving route). */
  async scenes() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    await page.click('#open-maplab');
    await page.waitForSelector('#maplab');
    const settled = async () => {
      await page.waitForFunction(() => {
        const x = window.__maplab?.snapshot();
        return x && !x.measuring && x.measure;
      });
      return page.evaluate(() => window.__maplab.snapshot());
    };
    const pick = async (kind, id) => {
      await page.click(`[data-pick="${kind}:${id}"]`);
      return settled();
    };
    const leave = async () => {
      await page.keyboard.press('Escape');
      await waitState(page, ['paused']);
      await page.click('#pause-exit');
      await page.waitForSelector('#maplab');
    };
    await pick('occl', 'none');
    await pick('cam', 'fixed');
    const flat = await pick('scene', 'flat');
    check('scenes: the baseline changes nothing', flat.scene.changes === 0 && flat.scene.jumps === 0 && flat.scene.tiles === false, JSON.stringify(flat.scene));
    const steps = await pick('scene', 'steps');
    const line = await page.textContent('#maplab-measure');
    const now = await page.textContent('#maplab-now');
    check('scenes: drops are planned on the chosen route and named under the choice', steps.scene.jumps === 4 && steps.scene.tiles && /跳跃 4/.test(line) && /F4/.test(now), `${line} | ${now}`);
    await page.click('#maplab-scene-strength [data-value="3"]');
    const more = await settled();
    check('scenes: a stronger setting plans more drops', more.scene.jumps > steps.scene.jumps, `${steps.scene.jumps} -> ${more.scene.jumps}`);
    await page.click('#maplab-scene-strength [data-value="2"]');
    await settled();
    await page.click('[data-vote="F4:1"]');
    check('scenes: votes on scene experiments join the summary', /👍 F4/.test(await page.inputValue('#maplab-feedback')), '');
    const chart = await chartOf(page, 'ode');
    const sec = (beat) => chart.beatZeroSec + (beat * 60) / chart.tempoMap[0].bpm;

    // every experiment once, each with a camera; watch it play itself
    const PAIRS = [['rise', 'fixed'], ['fall', 'sections'], ['sides', 'fixed'], ['steps', 'fixed'], ['hills', 'crane'], ['angles', 'fixed'], ['curve', 'fixed'], ['mix', 'crane']];
    for (const [scene, cam] of PAIRS) {
      await pick('scene', scene);
      await pick('cam', cam);
      await page.click('#maplab-demo');
      await page.waitForSelector('#begin', { timeout: 60000 });
      const r = await waitState(page, ['ready']);
      await page.click('#begin');
      await waitState(page, ['playing']);
      const t = r.trial ?? {};
      if (t.sceneBends !== r.bends) throw new Error(`the shader has ${r.bends} bends, the plan ${t.sceneBends}`);
      const jumpy = scene === 'steps' || scene === 'mix';
      let top = 0;
      let low = 0;
      let turned = 0;
      let s = null;
      const done = () => (jumpy ? top > 0.3 && low < -1.5 : scene === 'hills' ? low < -0.8 : scene === 'curve' ? turned > 6 : true);
      // the first change comes with the second phrase at the earliest; a drop needs a long straight after that
      const until = sec(jumpy ? 56 : scene === 'hills' || scene === 'curve' ? 40 : 12);
      const t0 = Date.now();
      // sample the run: the head leaves the road over a gap, the camera goes down after it, a curving route turns the camera
      while (Date.now() - t0 < 150000) {
        s = await snap(page);
        top = Math.max(top, s.trial?.lift ?? 0);
        low = Math.min(low, s.trial?.focusY ?? 0);
        turned = Math.max(turned, Math.abs(s.camera.yawDeg));
        if (s.state !== 'playing' || s.song >= until) break;
        if (s.song >= sec(12) && done()) break;
        await page.waitForTimeout(40);
      }
      const built =
        scene === 'rise' || scene === 'fall' || scene === 'sides'
          ? t.sceneTiles > 100 && t.sceneBends === 0
          : scene === 'steps'
            ? t.sceneTiles > 100 && t.sceneJumps === 4
            : scene === 'hills'
              ? t.sceneTiles > 100 && t.sceneBends >= 3 && t.sceneJumps === 0
              : scene === 'mix'
                ? t.sceneTiles > 100 && t.sceneJumps === 2 && t.sceneBends > 2
                : t.sceneTiles === 0 && t.sceneBends >= 3;
      const moved = done();
      check(
        `scenes/${scene}+${cam}: builds and plays itself${jumpy ? ', the head jumps the gap and the camera follows it down' : scene === 'curve' ? ', the camera turns with the route' : scene === 'hills' ? ', the camera follows the slope' : ''}`,
        built && moved && t.scene === scene && t.cam === cam && s.state === 'playing' && s.alive && r.practice,
        `${JSON.stringify({ tiles: t.sceneTiles, bends: t.sceneBends, jumps: t.sceneJumps })} lift=${top.toFixed(2)} focusY=${low.toFixed(2)} yaw=${turned.toFixed(1)} state=${s.state}`,
      );
      await shot(page, `scene-${scene}-${cam}-portrait`);
      await leave();
    }

    // after a bent level the picture is flat again
    const after = await snap(page);
    check('scenes: leaving the level unbends the world', after.bends === 0, `bends=${after.bends}`);
    check('scenes: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  },

  async maplab() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    const OCCL = ['none', 'bridge', 'arch', 'house', 'roof', 'cutaway', 'glass', 'pillars', 'walls', 'dark', 'reveal', 'decoy'];
    const CAMS = ['fixed', 'sections', 'swing', 'cut', 'turn', 'low', 'high', 'zoom', 'orbit', 'drift', 'ahead', 'pulse', 'crane'];
    const settled = async () => {
      await page.waitForFunction(() => {
        const x = window.__maplab?.snapshot();
        return x && !x.measuring && x.measure;
      });
      return page.evaluate(() => window.__maplab.snapshot());
    };
    const pick = async (kind, id) => {
      await page.click(`[data-pick="${kind}:${id}"]`);
      return settled();
    };
    const leave = async () => {
      await page.keyboard.press('Escape');
      await waitState(page, ['paused']);
      await page.click('#pause-exit');
      await page.waitForSelector('#maplab');
    };
    check('maplab: the title screen has a way in', !!(await page.$('#open-maplab')), '');
    await page.click('#open-maplab');
    await page.waitForSelector('#maplab');
    const counts = await page.evaluate(() => ({
      occl: document.querySelectorAll('[data-pick^="occl:"]').length,
      cam: document.querySelectorAll('[data-pick^="cam:"]').length,
      scene: document.querySelectorAll('[data-pick^="scene:"]').length,
      tiers: document.querySelectorAll('.lab-tier').length,
      texts: [...document.querySelectorAll('.lab-card')].every((c) => c.querySelectorAll('p').length === 3 && [...c.querySelectorAll('p')].every((x) => x.textContent.length > 8)),
      levels: document.querySelectorAll('#maplab-levels button').length,
    }));
    check('maplab: twelve ways to hide the road, thirteen cameras and nine scene experiments, each with method, technique and what to watch for', counts.occl === 12 && counts.cam === 13 && counts.scene === 9 && counts.tiers === 34 && counts.texts && counts.levels === 3, JSON.stringify(counts));
    await shot(page, 'maplab-portrait');

    // the numbers under the choice come from rays cast in the page
    const base = await (async () => {
      await pick('occl', 'none');
      return pick('cam', 'fixed');
    })();
    check('maplab: the baseline hides nothing', base.measure.headHidden === 0 && base.measure.blindTurns === 0 && base.measure.maxYawDeg === 0, JSON.stringify(base.measure).slice(0, 160));
    const house = await pick('occl', 'house');
    const measureText = await page.textContent('#maplab-measure');
    check('maplab: a building over the road hides the head and makes some turns blind', house.measure.headHidden > 0.05 && house.measure.blindTurns > 0 && house.devices > 0 && /%/.test(measureText), measureText.slice(0, 120));
    await page.click('#maplab-occl-strength [data-value="3"]');
    const strong = await settled();
    check('maplab: a stronger setting hides more', strong.state.occlStrength === 3 && strong.measure.headHidden > house.measure.headHidden, `${house.measure.headHidden.toFixed(3)} -> ${strong.measure.headHidden.toFixed(3)}`);
    await page.click('#maplab-occl-strength [data-value="2"]');
    await page.click('[data-vote="D3:1"]');
    await page.click('[data-vote="E4:-1"]');
    const notes = await page.inputValue('#maplab-feedback');
    check('maplab: votes are summed up as text to copy', /👍 D3/.test(notes) && /👎 E4/.test(notes), notes.replace(/\n/g, ' / ').slice(0, 140));

    // watch a demo: a tunnel on the straights under a swinging camera
    await pick('occl', 'bridge');
    await pick('cam', 'swing');
    await page.click('#maplab-demo');
    await page.waitForSelector('#begin', { timeout: 60000 });
    const ready = await waitState(page, ['ready']);
    check('maplab: the level is built with the chosen experiments, in practice mode', ready.practice && ready.trial?.occl === 'bridge' && ready.trial?.cam === 'swing' && ready.trial.boxes > 0 && ready.trial.demo === true, JSON.stringify(ready.trial));
    check('maplab: the ready sheet names the experiments and offers no ranked run', !!(await page.$('#trial-note')) && !(await page.$('.sheet .seg')), await page.textContent('#trial-note'));
    const chart = await chartOf(page, 'ode');
    const sec = (beat) => chart.beatZeroSec + (beat * 60) / chart.tempoMap[0].bpm;
    await page.click('#begin');
    await waitState(page, ['playing']);
    const early = await waitSong(page, sec(5));
    check('maplab: the first phrase keeps the plain view', Math.abs(early.camera.yawDeg) < 1 && early.state === 'playing', `yaw=${early.camera.yawDeg.toFixed(1)}`);
    const later = await waitSong(page, sec(15));
    await shot(page, 'maplab-bridge-swing-portrait');
    check('maplab: the demo plays itself through tunnels while the camera swings', later.state === 'playing' && later.alive && Math.abs(later.camera.yawDeg) > 15 && later.routePreview === 0, `state=${later.state} yaw=${later.camera.yawDeg.toFixed(1)} markers=${later.routePreview}`);
    await leave();
    check('maplab: leaving the level comes back to the test field', !!(await page.$('#maplab')) && !(await page.$('[data-play]')), '');

    // every pair once: each occlusion with one camera
    for (let i = 0; i < OCCL.length; i++) {
      await pick('occl', OCCL[i]);
      await pick('cam', CAMS[i]);
      await page.click('#maplab-demo');
      await page.waitForSelector('#begin', { timeout: 60000 });
      const r = await waitState(page, ['ready']);
      await page.click('#begin');
      await waitState(page, ['playing']);
      const s = await waitSong(page, sec(13));
      const t = r.trial ?? {};
      const built =
        OCCL[i] === 'none' ? t.boxes === 0 : OCCL[i] === 'decoy' ? r.scenery.decoys > 0 : OCCL[i] === 'dark' ? t.lamps > 0 : OCCL[i] === 'reveal' ? t.devices === 1 : t.boxes > 0;
      check(`maplab/${OCCL[i]}+${CAMS[i]}: builds and plays`, built && t.occl === OCCL[i] && t.cam === CAMS[i] && s.state === 'playing' && s.alive, `${JSON.stringify({ boxes: t.boxes, studs: t.studs, lamps: t.lamps, decoys: r.scenery.decoys })} state=${s.state}`);
      if (['arch', 'house', 'walls', 'dark', 'reveal', 'pillars'].includes(OCCL[i])) await shot(page, `maplab-${OCCL[i]}-${CAMS[i]}-portrait`);
      await leave();
    }

    // playing it oneself: markers on request, nothing recorded
    await pick('occl', 'arch');
    await pick('cam', 'fixed');
    await page.click('#maplab-guide');
    await page.click('#maplab-play');
    await page.waitForSelector('#begin', { timeout: 60000 });
    await page.click('#begin');
    await waitState(page, ['playing']);
    const own = await waitSong(page, 2.5);
    check('maplab: playing it oneself shows the markers when asked and is not a demo', own.trial?.demo === false && own.routePreview === 3 && own.practice, `markers=${own.routePreview} demo=${own.trial?.demo}`);
    const ended = await waitState(page, ['failed'], 30000);
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem('resonant-atlas.save') ?? '{}'));
    const rec = save.records?.ode ?? save.levels?.ode ?? {};
    check('maplab: a run in the test field leaves the records alone', ended.state === 'failed' && !(rec.attempts > 0) && !(rec.bestProgress > 0) && !rec.cleared, JSON.stringify(rec).slice(0, 160));
    await page.keyboard.press('Escape').catch(() => {});
    await page.evaluate(() => window.__atlas.exitToTitle());
    await page.waitForSelector('#maplab');
    const kept = await settled();
    check('maplab: the choice is remembered', kept.state.occl === 'arch' && kept.state.guide === true && kept.state.votes.D3 === 1, JSON.stringify(kept.state));
    await page.click('#maplab-music');
    await page.waitForSelector('#lab');
    check('maplab: the music lab is one tap away', !!(await page.$('#lab')), '');
    await page.click('#lab-back');
    await page.waitForSelector('[data-play]');
    check('maplab: back on the title screen the levels are their normal selves', (await page.evaluate(() => window.__atlas.trial)) === null, '');
    check('maplab: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();

    const wide = await open(VIEWPORTS.landscape, 'maplab&dev&q=low&overlay=0&nostall', null, '#maplab');
    await wide.page.waitForFunction(() => window.__maplab && !window.__maplab.snapshot().measuring);
    await shot(wide.page, 'maplab-landscape');
    const fits = await wide.page.evaluate(() => {
      const r = document.querySelector('#maplab-demo').getBoundingClientRect();
      return r.bottom <= window.innerHeight + 1 && r.right <= window.innerWidth + 1 && r.width > 40;
    });
    check('maplab: opens from its own address and fits a landscape phone', fits && wide.errors.length === 0, wide.errors.slice(0, 2).join(' | '));
    await wide.context.close();
  },

  // ------------------------------------------------------------------ candidate tunes to listen to
  async tunes() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    check('tunes: the title screen has a way in', !!(await page.$('#open-tunes')), '');
    await page.click('#open-tunes');
    await page.waitForSelector('[data-tune]');
    const cards = await page.evaluate(() => ({
      n: document.querySelectorAll('[data-tune]').length,
      texts: [...document.querySelectorAll('[data-tune]')].every((c) => c.querySelectorAll('p').length === 4 && c.querySelector('[data-play-tune]') && c.querySelector('[data-download]')),
    }));
    check('tunes: ten candidates, each with its source, how it was checked, play and download', cards.n === 10 && cards.texts, JSON.stringify(cards));
    await shot(page, 'tunes-portrait');
    await page.click('[data-play-tune="auld"]');
    await page.waitForSelector('#tunes[data-playing="auld"]', { timeout: 60000 });
    const lvl = await page.evaluate(async () => {
      const a = window.__atlas.engine;
      const an = a.ctx.createAnalyser();
      a.musicGain.connect(an);
      const buf = new Float32Array(2048);
      let peak = 0;
      for (let i = 0; i < 40; i++) {
        await new Promise((r) => setTimeout(r, 100));
        an.getFloatTimeDomainData(buf);
        for (const v of buf) peak = Math.max(peak, Math.abs(v));
      }
      a.musicGain.disconnect(an);
      return { peak, snap: window.__tunes.snapshot() };
    });
    check('tunes: a tune is rendered and sounds', lvl.peak > 0.02 && lvl.snap.playing === 'auld', `peak=${lvl.peak.toFixed(3)} ${JSON.stringify(lvl.snap)}`);
    await page.click('[data-play-tune="auld"]');
    const stopped = await page.evaluate(() => window.__tunes.snapshot().playing);
    check('tunes: the same button stops it', stopped === null, String(stopped));
    const [download] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click('[data-download="frere"]')]);
    const file = await download.path();
    const size = file ? statSync(file).size : 0;
    const head = file ? readFileSync(file).subarray(0, 12).toString('latin1') : '';
    check('tunes: download gives a WAV file of the whole tune', /^RIFF....WAVE/s.test(head) && size > 2_000_000 && download.suggestedFilename() === 'T01-frere.wav', `${download.suggestedFilename()} ${size} bytes`);
    await page.click('[data-vote="canon:1"]');
    await page.click('[data-vote="cancan:-1"]');
    const notes = await page.inputValue('#tunes-feedback');
    check('tunes: marks are summed up as text to copy', /👍 T6/.test(notes) && /👎 T10/.test(notes), notes.replace(/\n/g, ' / '));
    await page.click('#tunes-back');
    await page.waitForSelector('[data-play]');
    check('tunes: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
    const direct = await open(VIEWPORTS.landscape, 'tunes&dev&q=low&overlay=0&nostall', null, '[data-tune]');
    const kept = await direct.page.evaluate(() => document.querySelectorAll('[data-tune]').length);
    check('tunes: opens from its own address', kept === 10 && direct.errors.length === 0, String(kept));
    await direct.context.close();
  },

  // ------------------------------------------------------------------ latency calibration
  async calibration() {
    const { page, context, errors } = await open(VIEWPORTS.portrait);
    await page.click('[aria-label=设置]');
    await page.waitForSelector('#settings');
    await page.click('#settings >> text=开始校准');
    await page.waitForSelector('#calibration');
    await sleep(400);
    await page.click('#calibration >> .btn:has-text("开始校准")');
    await page.waitForFunction(() => document.querySelector('.caldots')?.dataset.t0);
    // tap a fixed 80 ms after every click, scheduled against the audio clock
    const LATE = 80;
    const ref = await page.evaluate(() => {
      const d = document.querySelector('.caldots').dataset;
      return { t0: Number(d.t0), interval: Number(d.interval), ctx: window.__atlas.engine.ctx.currentTime, epochMs: performance.timeOrigin + performance.now() };
    });
    for (let i = 0; i < 12; i++) {
      const due = ref.epochMs + (ref.t0 + i * ref.interval - ref.ctx) * 1000 + LATE;
      const wait = due - Date.now();
      if (wait > 0) await sleep(wait);
      await page.keyboard.down('Space');
      await page.keyboard.up('Space');
    }
    await page.waitForFunction(() => !document.querySelector('#calibration .btn.primary')?.disabled, null, { timeout: 5000 }).catch(() => {});
    const text = (await page.textContent('#calibration p')) ?? '';
    const median = Number(/(-?\d+(?:\.\d+)?) ms/.exec(text)?.[1]);
    const reported = (await snap(page)).reportedLatencyMs;
    report.measurements.calibration = { tapsSentLateByMs: LATE, measuredMedianMs: median, browserReportedOutputLatencyMs: +reported.toFixed(1), resultText: text };
    check('calibration: taps sent 80 ms late measure as about 80 ms', Math.abs(median - LATE) <= 25, text);
    await shot(page, 'calibration-portrait');
    await page.click('#calibration .btn.primary');
    await sleep(200);
    const stored = await page.evaluate(() => window.__atlas.save.settings.audioOffsetMs);
    check('calibration: applying stores the measured offset minus the reported output latency', Math.abs(stored - Math.round(median - reported)) <= 1, `stored ${stored} ms`);
    const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('resonant-atlas.save')).settings.audioOffsetMs);
    check('calibration: the offset is saved', persisted === stored, `saved ${persisted} ms`);
    check('calibration: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  },

  // ------------------------------------------------------------------ project sub-path (GitHub Pages layout)
  async subpath() {
    // A project site is served from /<repository>/, never from the root: serve dist/ that way.
    const http = await import('node:http');
    const fs = await import('node:fs');
    const PREFIX = '/create-1231-1/';
    const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
    const dist = join(ROOT, 'dist');
    const outside = [];
    const srv = http.createServer((req, res) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = join(dist, path.startsWith(PREFIX) ? path.slice(PREFIX.length) || 'index.html' : '\0');
      if (!path.startsWith(PREFIX) || !file.startsWith(dist) || !fs.existsSync(file)) {
        outside.push(path);
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] ?? 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    await new Promise((r) => srv.listen(4175, '127.0.0.1', r));
    try {
      const context = await browser.newContext({ viewport: VIEWPORTS.portrait, deviceScaleFactor: 1, hasTouch: true });
      const page = await context.newPage();
      const errors = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
      await page.goto(`http://127.0.0.1:4175${PREFIX}?dev&auto=1&q=low&overlay=0&nostall`);
      await page.waitForFunction(() => window.__atlas && document.querySelector('[data-play]'));
      await loadLevel(page, 'estuary');
      await page.click('#begin');
      const s = await waitSong(page, 8);
      check('subpath: the build loads and plays from /create-1231-1/', s.state === 'playing' && s.alive && s.turns >= 2, `state=${s.state} turns=${s.turns}`);
      check('subpath: no request left the project path and none failed', outside.length === 0 && errors.length === 0, [...outside, ...errors].slice(0, 3).join(' | '));
      await context.close();
    } finally {
      srv.close();
    }
  },

  // ------------------------------------------------------------------ saves
  async saves() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, '', '{"version":3,"energy":{"cha');
    const s = await snap(page);
    check('save: a corrupted save is recovered instead of crashing', s.state === 'title' && s.energy === 10, `state=${s.state} energy=${s.energy}`);
    check('save: recovery raises no errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
    // version 1 format: { v: 1, best: { level: { progress 0-100, score } }, lang }
    const old = JSON.stringify({ v: 1, best: { conservatory: { progress: 42, score: 3100 } }, lang: 'en' });
    const b = await open(VIEWPORTS.portrait, '', old);
    await sleep(300);
    const info = await b.page.evaluate(() => ({ lang: document.documentElement.lang, best: window.__atlas.save.levels.conservatory, version: window.__atlas.save.version }));
    check('save: a version 1 save migrates with its record and language', info.version === 3 && info.lang === 'en' && Math.abs((info.best?.bestProgress ?? 0) - 0.42) < 1e-6 && info.best?.bestScore === 3100, JSON.stringify(info));
    await shot(b.page, 'title-portrait-migrated-save');
    await b.context.close();
  },

  // ------------------------------------------------------------------ repeated retries and level switches
  async endurance() {
    const { page, context, errors } = await open(VIEWPORTS.portrait, 'dev&q=low&overlay=0&nostall');
    await page.evaluate(() => {
      const g = window.__atlas;
      g.save.settings.freePlay = true;
      g.persist();
    });
    await loadLevel(page, 'conservatory');
    await page.click('#begin');
    const samples = [];
    const retryTimes = [];
    for (let i = 0; i < 8; i++) {
      await waitState(page, ['failed'], 20000);
      await page.waitForSelector('#retry', { timeout: 5000 });
      const s = await snap(page);
      samples.push({ geometries: s.geometries, textures: s.textures, heapMB: s.memory ? +(s.memory / 1048576).toFixed(1) : null });
      const timer = armRetryTimer(page, '#retry');
      await page.click('#retry');
      retryTimes.push(Math.round(await timer));
    }
    const g0 = samples[0];
    const g1 = samples[samples.length - 1];
    report.measurements.retries = { samples, clickToFirstFrameMs: retryTimes };
    check('endurance: 8 retries do not leak GPU resources', g1.geometries <= g0.geometries + 2 && g1.textures <= g0.textures + 2, `geometries ${g0.geometries} -> ${g1.geometries}, textures ${g0.textures} -> ${g1.textures}`);
    check('endurance: every retry under one second', Math.max(...retryTimes) < 1000, `max ${Math.max(...retryTimes)} ms`);
    // level switches dispose the previous world
    const counts = [];
    const round = ['estuary', 'archive', 'starlight', 'jasmine', 'sleighbell', 'ode', 'farewell', 'elise', 'mountain', 'bazaar', 'conservatory'];
    for (const id of [...round, ...round, ...round]) {
      await page.evaluate(() => window.__atlas.exitToTitle());
      await page.waitForSelector(`[data-play=${id}]`);
      await loadLevel(page, id);
      // collect garbage first so the heap figure shows what is actually retained
      await page.evaluate(() => window.gc?.());
      await sleep(200);
      const s = await snap(page);
      counts.push({ id, geometries: s.geometries, textures: s.textures, heapMB: s.memory ? +(s.memory / 1048576).toFixed(1) : null, loadMs: Math.round(s.metrics.lastLoadMs) });
    }
    report.measurements.levelSwitches = counts;
    const first = (id) => counts.find((c) => c.id === id);
    const last = (id) => [...counts].reverse().find((c) => c.id === id);
    const stable = LEVELS.every((id) => last(id).geometries <= first(id).geometries + 2 && last(id).textures <= first(id).textures + 2);
    check('endurance: switching levels releases the previous world', stable, counts.map((c) => `${c.id}:${c.geometries}g/${c.textures}t`).join(' '));
    const cycle2 = counts.slice(round.length, round.length * 2);
    const cycle3 = counts.slice(round.length * 2);
    const heapGrowth = Math.max(...cycle3.map((c, i) => (c.heapMB ?? 0) - (cycle2[i].heapMB ?? 0)));
    check('endurance: retained JS heap is flat between the 2nd and 3rd visit of each level', heapGrowth < 5, `largest growth ${heapGrowth.toFixed(1)} MB (after forced GC)`);
    check('endurance: no console errors', errors.length === 0, errors.slice(0, 2).join(' | '));
    await context.close();
  },
};

const server = await ensureServer();
browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
report.environment = {
  browser: 'Chromium ' + browser.version() + ' (headless, Playwright)',
  gpu: 'SwiftShader software rasteriser — frame times are NOT representative of real devices',
  renderTier: 'low (forced with ?dev&q=low for the automated runs)',
  node: process.version,
};
try {
  for (const [name, fn] of Object.entries(tests)) {
    if (ONLY && !ONLY.includes(name)) continue;
    console.log(`\n# ${name}`);
    try {
      await fn();
    } catch (err) {
      check(`${name}: completed without an exception`, false, err.message);
    }
  }
} finally {
  await browser.close();
  server?.kill();
}
report.finishedAt = new Date().toISOString();
report.summary = { total: report.checks.length, failed: report.checks.filter((c) => !c.pass).length };
writeFileSync(join(OUT, ONLY ? `e2e-report.${ONLY.join('-')}.json` : 'e2e-report.json'), JSON.stringify(report, null, 1));
console.log(`\n${report.summary.total - report.summary.failed}/${report.summary.total} checks passed`);
process.exit(report.summary.failed ? 1 : 0);
