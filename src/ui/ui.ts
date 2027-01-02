import { ClockSync, calibrationOffset } from '../core/clock';
import { ENERGY_MAX } from '../core/energy';
import { toUV } from '../core/profile';
import type { Route } from '../core/route';
import { defaultSave, emptyRecord } from '../core/save';
import type { GameState } from '../core/state';
import type { Game, HudState, ReadyInfo, RunSummary, UiHooks } from '../game/game';
import { LEVELS, type LevelDef } from '../levels';
import type { Lab } from '../lab/lab';
import type { MapLab } from '../lab/maplab';
import type { Tunes } from '../lab/tunes';
import { TRIAL } from '../trial/catalog';
import { tr, type Lang, type StrKey } from './i18n';
import { THUMBS } from './thumbs';

type Child = Node | string | null | undefined | false;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, unknown> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = String(v);
    else if (k === 'html') e.innerHTML = String(v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'style') e.setAttribute('style', String(v));
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c) e.append(c);
  return e;
}

const fmtTime = (ms: number): string => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** DOM layer: title, HUD, panels, settings and calibration. Implements the game's UiHooks. */
export class Ui implements UiHooks {
  private game!: Game;
  private root: HTMLElement;
  private screen: HTMLElement | null = null;
  private modal: HTMLElement | null = null;
  private hud: HTMLElement | null = null;
  private hudEls: { bar: HTMLElement; gems: HTMLElement; count: HTMLElement; hint: HTMLElement; phrase: HTMLElement; judge: HTMLElement } | null = null;
  private debugEl: HTMLElement | null = null;
  private loadEls: { bar: HTMLElement; note: HTMLElement; pct: HTMLElement } | null = null;
  private ready: ReadyInfo | null = null;
  private startPhrase = 0;
  private lastCount: number | null = null;
  private pauseReason: 'user' | 'hidden' | 'audio' | 'stall' = 'user';
  private energyTimer = 0;
  private calibrating: (() => void) | null = null;
  private lab: Lab | null = null;
  private mapLab: MapLab | null = null;
  private tunes: Tunes | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  attach(game: Game): void {
    this.game = game;
    document.documentElement.lang = this.lang === 'zh' ? 'zh-CN' : 'en';
    document.body.classList.toggle('reduced', game.save.settings.reducedMotion);
    const q = new URLSearchParams(location.search);
    if (q.has('maplab')) void this.showMapLab();
    else if (q.has('tunes')) void this.showTunes();
    else if (q.has('lab')) void this.showLab();
    else this.showTitle();
    if (game.saveRecovered) this.toast(this.t('saveRecovered'));
    if (game.dev.overlay) this.ensureDebug();
  }

  private get lang(): Lang {
    return this.game?.save.settings.lang ?? 'zh';
  }

  private t(key: StrKey, vars?: Record<string, string | number>): string {
    return tr(this.lang, key, vars);
  }

  private setScreen(node: HTMLElement | null): void {
    if (this.lab && node !== this.lab.node) {
      this.lab.dispose();
      this.lab = null;
    }
    if (this.mapLab && node !== this.mapLab.node) {
      this.mapLab.dispose();
      this.mapLab = null;
    }
    if (this.tunes && node !== this.tunes.node) {
      this.tunes.dispose();
      this.tunes = null;
    }
    this.screen?.remove();
    this.screen = node;
    if (node) this.root.append(node);
  }

  private setModal(node: HTMLElement | null): void {
    this.calibrating?.();
    this.calibrating = null;
    this.modal?.remove();
    this.modal = node;
    if (node) this.root.append(node);
  }

  private button(label: string, onClick: () => void, cls = 'btn', extra: Record<string, unknown> = {}): HTMLButtonElement {
    return el('button', { class: cls, 'data-ui': true, type: 'button', onclick: () => { this.game.sfx.ui(); onClick(); }, ...extra }, label);
  }

  /** On the ready sheet of a level started from the map lab: which experiments are on. */
  private trialNote(): HTMLElement | null {
    const tr = this.game.trial;
    if (!tr) return null;
    const d = TRIAL.occl.find((e) => e.id === tr.occl)!;
    const c = TRIAL.cams.find((e) => e.id === tr.cam)!;
    const f = tr.scene && tr.scene !== 'flat' ? TRIAL.scenes.find((e) => e.id === tr.scene) : null;
    const text = `${this.t('trialNote')} ${d.code} ${d.name[this.lang]} + ${c.code} ${c.name[this.lang]}${f ? ` + ${f.code} ${f.name[this.lang]}` : ''}${tr.demo ? this.t('trialDemo') : ''}`;
    return el('p', { class: 'warn', id: 'trial-note' }, text);
  }

  // ------------------------------------------------------------------ title
  /** The music test lab: loaded on first use. */
  async showLab(): Promise<void> {
    window.clearInterval(this.energyTimer);
    this.setModal(null);
    this.hud?.remove();
    this.hud = null;
    document.body.classList.remove('playing');
    const { Lab } = await import('../lab/lab');
    if (this.game.state !== 'title') return;
    const lab = new Lab(this.game, this.lang, () => {
      this.game.lab = null;
      this.showTitle();
    });
    this.setScreen(lab.node);
    this.lab = lab;
  }

  /** The map and camera test field: loaded on first use. */
  async showMapLab(): Promise<void> {
    window.clearInterval(this.energyTimer);
    this.setModal(null);
    this.hud?.remove();
    this.hud = null;
    document.body.classList.remove('playing');
    const { MapLab } = await import('../lab/maplab');
    if (this.game.state !== 'title') return;
    const lab = new MapLab(
      this.game,
      this.lang,
      () => {
        this.game.trial = null;
        this.showTitle();
      },
      () => {
        this.game.trial = null;
        void this.showLab();
      },
    );
    this.setScreen(lab.node);
    this.mapLab = lab;
  }

  /** Candidate tunes for future levels, to listen to and download: loaded on first use. */
  async showTunes(): Promise<void> {
    window.clearInterval(this.energyTimer);
    this.setModal(null);
    this.hud?.remove();
    this.hud = null;
    document.body.classList.remove('playing');
    const { Tunes } = await import('../lab/tunes');
    if (this.game.state !== 'title') return;
    const page = new Tunes(this.game, this.lang, () => this.showTitle());
    (window as unknown as { __tunes?: Tunes }).__tunes = page;
    this.setScreen(page.node);
    this.tunes = page;
  }

  showTitle(): void {
    // a level started from a lab returns to that lab
    if (this.game.trial) {
      void this.showMapLab();
      return;
    }
    if (this.game.lab) {
      void this.showLab();
      return;
    }
    window.clearInterval(this.energyTimer);
    this.setModal(null);
    this.hud?.remove();
    this.hud = null;
    document.body.classList.remove('playing');
    const g = this.game;
    const cleared = LEVELS.filter((l) => g.save.levels[l.id]?.cleared).length;
    const energy = el('span', { class: 'energy' });
    const paintEnergy = () => {
      const e = g.energy;
      energy.replaceChildren();
      if (g.save.settings.freePlay) {
        energy.append(`∞ ${this.t('energyFree')}`);
        return;
      }
      const pips = el('span', { class: 'pips' });
      for (let i = 0; i < ENERGY_MAX; i++) pips.append(el('i', { class: `pip${i < e.charges ? ' on' : ''}` }));
      energy.append(this.t('energy'), pips, e.charges < ENERGY_MAX ? `${this.t('energyNext')} ${fmtTime(e.nextMs)}` : `${e.charges}/${ENERGY_MAX}`);
    };
    paintEnergy();
    this.energyTimer = window.setInterval(paintEnergy, 1000);

    const cards = el('div', { class: 'cards', 'data-ui': true });
    for (const def of LEVELS) cards.append(this.card(def));
    const screen = el(
      'div',
      { class: 'title', 'data-ui': true },
      el(
        'div',
        { class: 'title-head' },
        el('div', { class: 'wordmark' }, el('h1', {}, this.t('title')), el('div', { class: 'en' }, this.lang === 'zh' ? 'Resonant Atlas' : '音律旅迹'), el('p', {}, this.t('subtitle'))),
        el(
          'div',
          { class: 'head-actions' },
          this.button(this.lang === 'zh' ? 'EN' : '中文', () => {
            g.save.settings.lang = this.lang === 'zh' ? 'en' : 'zh';
            g.persist();
            document.documentElement.lang = this.lang === 'zh' ? 'zh-CN' : 'en';
            this.showTitle();
          }, 'chip-btn', { 'aria-label': 'Language' }),
          this.button('⚙', () => this.showSettings(), 'chip-btn', { 'aria-label': this.t('settings') }),
        ),
      ),
      el(
        'div',
        { class: 'lab-entry' },
        this.button(`🎵 ${this.t('labOpen')}`, () => void this.showLab(), 'chip-btn', { id: 'open-lab' }),
        this.button(`🗺 ${this.t('mapLabOpen')}`, () => void this.showMapLab(), 'chip-btn', { id: 'open-maplab' }),
        this.button(`🎼 ${this.t('tunesOpen')}`, () => void this.showTunes(), 'chip-btn', { id: 'open-tunes' }),
        el('span', {}, this.t('labHint')),
      ),
      el('div', { class: 'meta-row' }, energy, el('span', {}, this.t('atlasProgress', { n: cleared, t: LEVELS.length })), el('span', {}, `🎧 ${this.t('headphones')}`)),
      cards,
      el('div', { class: 'foot' }, el('span', {}, 'Original & public-domain melodies · procedural 3D · no ads'), el('span', {}, 'v0.7')),
    );
    this.setScreen(screen);
  }

  private card(def: LevelDef): HTMLElement {
    const g = this.game;
    const rec = g.save.levels[def.id] ?? emptyRecord();
    const dots = el('span', { class: 'dots' });
    for (let i = 1; i <= 3; i++) dots.append(el('i', { class: i <= def.difficulty ? 'on' : '' }));
    const listen = this.button(`▶ ${this.t('preview')}`, () => {
      void g.togglePreview(def.id).then((on) => {
        listen.textContent = on ? `■ ${this.t('stop')}` : `▶ ${this.t('preview')}`;
      });
    }, 'btn');
    const body = el(
      'div',
      { class: 'body' },
      el('div', {}, el('div', { class: 'sub' }, this.lang === 'zh' ? def.name.en : def.name.zh), el('h2', {}, def.name[this.lang])),
      el('p', { class: 'tag' }, def.tagline[this.lang]),
      el(
        'div',
        { class: 'facts' },
        el('span', { class: 'fact' }, `${def.bpm} ${this.t('bpm')}`),
        el('span', { class: 'fact' }, `${def.durationSec} ${this.t('seconds')}`),
        el('span', { class: 'fact' }, `${def.key}`),
        el('span', { class: 'fact' }, this.t('difficulty'), dots),
      ),
    );
    if (def.finished) {
      const parts: (HTMLElement | null)[] = [
        el(
          'div',
          { class: 'record' },
          el('div', {}, el('b', {}, `${Math.floor(rec.bestProgress * 100)}%`), this.t('best')),
          el('div', {}, el('b', {}, String(rec.bestScore)), this.t('score')),
          el('div', {}, el('b', {}, String(rec.bestPickups)), this.t('crystals')),
        ),
        el('div', { class: 'bar' }, el('i', { style: `width:${Math.round(rec.bestProgress * 100)}%` })),
        rec.practiceBestProgress > 0 ? el('div', { class: 'fact', style: 'align-self:flex-start' }, `${this.t('practiceBest')} ${Math.floor(rec.practiceBestProgress * 100)}%`) : null,
        el(
          'div',
          { class: 'actions' },
          this.button(this.t('play'), () => void g.selectLevel(def.id, false), 'btn primary', { 'data-play': def.id }),
          this.button(this.t('practice'), () => void g.selectLevel(def.id, true), 'btn', { 'data-practice': def.id }),
          listen,
        ),
      ];
      for (const part of parts) if (part) body.append(part);
    } else {
      body.append(el('div', { class: 'fact', style: 'align-self:flex-start' }, this.t('unfinished')));
    }
    return el(
      'div',
      { class: `card${def.finished ? '' : ' locked'}`, style: `--accent:${def.theme.a};--accent2:${def.theme.b}` },
      el('div', { class: 'art', html: THUMBS[def.id] ?? '' }, el('span', { class: 'order' }, String(def.order).padStart(2, '0')), rec.cleared ? el('span', { class: 'stamp' }, `✓ ${this.t('cleared')}`) : null),
      body,
    );
  }

  // ---------------------------------------------------------------- hooks
  onState(state: GameState, prev: GameState): void {
    document.body.classList.toggle('playing', state === 'playing' || state === 'countdown');
    if (state === 'title') this.showTitle();
    if (state === 'loading') this.showLoading();
    if (state === 'countdown' || state === 'playing') {
      if (prev !== 'countdown' && prev !== 'playing') {
        this.setScreen(null);
        this.setModal(null);
        this.showHud();
      }
    }
    if (state === 'paused') this.showPause();
  }

  private showLoading(): void {
    window.clearInterval(this.energyTimer);
    const bar = el('i');
    const note = el('span', {}, this.t('loading'));
    const pct = el('span', {}, '0%');
    this.loadEls = { bar, note, pct };
    this.setScreen(
      el('div', { class: 'veil solid', 'data-ui': true }, el('div', { class: 'sheet', style: 'background:none;border:0;box-shadow:none' },
        el('div', { class: 'kicker' }, this.t('loading')), el('h3', { id: 'load-title' }, '…'), el('div', { class: 'loadbar' }, bar), el('div', { class: 'loadnote' }, note, pct),
        el('div', { class: 'stack' }, this.button(this.t('back'), () => this.game.exitToTitle())))),
    );
  }

  onLoading(level: LevelDef, fraction: number, stage: 'chart' | 'audio' | 'world' | 'warmup'): void {
    if (!this.loadEls) return;
    const title = document.getElementById('load-title');
    if (title) title.textContent = level.name[this.lang];
    this.loadEls.bar.style.width = `${Math.round(fraction * 100)}%`;
    this.loadEls.pct.textContent = `${Math.round(fraction * 100)}%`;
    const keys = { chart: 'loadChart', audio: 'loadAudio', world: 'loadWorld', warmup: 'loadWarmup' } as const;
    this.loadEls.note.textContent = this.t(keys[stage]);
  }

  onReady(info: ReadyInfo): void {
    this.ready = info;
    this.startPhrase = 0;
    this.showReady();
  }

  private showReady(): void {
    const info = this.ready;
    if (!info) return;
    const g = this.game;
    const practice = g.isPractice;
    const seg = el(
      'div',
      { class: 'seg' },
      el('button', { class: practice ? '' : 'on', 'data-ui': true, onclick: () => { g.setPractice(false); this.showReady(); } }, this.t('normalMode')),
      el('button', { class: practice ? 'on' : '', 'data-ui': true, onclick: () => { g.setPractice(true); this.showReady(); } }, this.t('practiceMode')),
    );
    const phrases = el('div', { class: 'phrases' });
    if (practice) {
      info.chart.phrases.forEach((p, i) => {
        if (!p.checkpoint) return;
        phrases.append(el('button', { class: i === this.startPhrase ? 'on' : '', 'data-ui': true, onclick: () => { this.startPhrase = i; this.showReady(); } }, p.name[this.lang]));
      });
    }
    const note = practice ? this.t('practiceNote') : g.save.settings.freePlay ? this.t('freeNote') : this.t('normalNote');
    const sheet = el(
      'div',
      { class: 'sheet', 'data-ui': true },
      el('div', { class: 'kicker' }, `${String(info.level.order).padStart(2, '0')} · ${info.level.bpm} ${this.t('bpm')} · ${info.level.key}`),
      el('h3', {}, info.level.name[this.lang]),
      el('div', { class: 'minimap' }, el('div', { class: 'cap' }, this.t('routePreviewTitle')), el('div', { html: minimapSvg(info.route, practice ? info.route.tempo.beatToSec(info.chart.phrases[this.startPhrase].beat) : null) })),
      this.game.trial ? null : seg,
      practice ? el('div', {}, el('div', { class: 'set-title' }, this.t('startFrom')), phrases) : null,
      el('p', {}, note),
      info.chart.meta.noPreview ? el('p', { class: 'warn', id: 'deceptive-note' }, this.t(practice ? 'deceptivePractice' : 'deceptiveNote')) : null,
      this.trialNote(),
      el('p', { class: 'fine' }, this.t('pullNote')),
      el('div', { class: 'stack' },
        this.button(this.t('tapToBegin'), () => this.game.begin(this.startPhrase), 'btn primary', { id: 'begin' }),
        el('div', { class: 'row' }, this.button(this.t('settings'), () => this.showSettings()), this.button(this.t('back'), () => this.game.exitToTitle()))),
    );
    this.setScreen(el('div', { class: 'veil' }, sheet));
  }

  private showHud(): void {
    this.hud?.remove();
    const bar = el('i');
    const gems = el('span', {}, '0');
    const count = el('div', { class: 'count hidden' });
    const hint = el('div', { class: 'hint hidden' }, el('span', {}, this.t('hintTap')));
    const phrase = el('div', { class: 'hud-phrase hidden' });
    const judge = el('div', { class: 'judge', 'aria-hidden': 'true' });
    this.hud = el(
      'div',
      { class: 'hud' },
      el('div', { class: 'hud-top' }, el('div', { class: 'hud-progress' }, bar), el('div', { class: 'hud-gems' }, el('i'), gems),
        el('button', { class: 'hud-pause', 'data-ui': true, 'aria-label': 'Pause', onclick: () => this.game.pause('user') }, el('i'))),
      phrase,
      judge,
      count,
      hint,
    );
    this.hudEls = { bar, gems, count, hint, phrase, judge };
    this.lastCount = null;
    this.root.append(this.hud);
  }

  onHud(h: HudState): void {
    const e = this.hudEls;
    if (!e) return;
    e.bar.style.width = `${(h.progress * 100).toFixed(1)}%`;
    e.gems.textContent = `${h.pickups}/${h.pickupsTotal}`;
    if (h.countdown !== this.lastCount) {
      this.lastCount = h.countdown;
      e.count.classList.toggle('hidden', h.countdown === null);
      if (h.countdown !== null) {
        e.count.textContent = String(h.countdown);
        e.count.classList.remove('tick');
        void e.count.offsetWidth;
        e.count.classList.add('tick');
      }
    }
    e.hint.classList.toggle('hidden', h.hint === null);
    e.phrase.classList.toggle('hidden', !h.practice);
    if (h.practice) {
      const p = this.game.phrases[h.phraseIndex];
      e.phrase.replaceChildren(el('b', {}, this.t('practiceMode')), p ? p.name[this.lang] : '');
    }
  }

  onJudge(grade: 'perfect' | 'good' | 'ok' | 'none', deltaMs: number, streak: number): void {
    const j = this.hudEls?.judge;
    if (!j) return;
    const label = grade === 'perfect' ? this.t('judgePerfect') : grade === 'good' ? this.t('judgeGood') : this.t('judgeOk');
    // Early/late is only worth reading when the tap was not clean.
    const side = grade === 'perfect' ? '' : deltaMs < 0 ? this.t('judgeEarly') : this.t('judgeLate');
    const parts: Node[] = [el('b', {}, label)];
    if (side) parts.push(el('span', {}, side));
    if (streak >= 5) parts.push(el('i', {}, `${streak} ${this.t('streak')}`));
    j.replaceChildren(...parts);
    j.className = `judge ${grade} ${side ? (deltaMs < 0 ? 'early' : 'late') : ''}`;
    void j.offsetWidth;
    j.classList.add('show');
  }

  onPauseReason(reason: 'user' | 'hidden' | 'audio' | 'stall'): void {
    this.pauseReason = reason;
    if (this.game.sm.state === 'paused') this.showPause();
  }

  private showPause(): void {
    const g = this.game;
    const reasons = { user: null, hidden: 'pausedHidden', audio: 'pausedAudio', stall: 'pausedStall' } as const;
    const key = reasons[this.pauseReason];
    this.setModal(
      el('div', { class: 'veil center' }, el('div', { class: 'sheet', 'data-ui': true },
        el('div', { class: 'kicker' }, this.ready?.level.name[this.lang] ?? ''), el('h3', {}, this.t('paused')), key ? el('p', {}, this.t(key)) : null,
        el('div', { class: 'stack' },
          this.button(this.t('resume'), () => { this.setModal(null); g.resume(); }, 'btn primary', { id: 'resume' }),
          this.button(this.t('restart'), () => { this.setModal(null); if (!g.begin(0) && g.sm.state === 'paused') this.showPause(); }),
          el('div', { class: 'row' }, this.button(this.t('settings'), () => this.showSettings(() => this.showPause())), this.button(this.t('exit'), () => g.exitToTitle(), 'btn', { id: 'pause-exit' }))))),
    );
  }

  onResult(r: RunSummary): void {
    this.hud?.remove();
    this.hud = null;
    this.hudEls = null;
    if (r.cleared) this.showClear(r);
    else this.showFail(r);
  }

  /** A consistent early/late habit usually means device latency: offer a one-tap correction. */
  private tendencyRow(r: RunSummary): HTMLElement | null {
    const m = r.tendencyMs;
    if (m === null || Math.abs(m) < 30) return null;
    const ms = Math.round(Math.abs(m));
    const row = el('div', { class: 'tend' }, el('span', {}, this.t(m > 0 ? 'tendLate' : 'tendEarly', { ms })));
    const btn = this.button(this.t('tendFix'), () => {
      const s = this.game.save.settings;
      s.inputOffsetMs = Math.max(-200, Math.min(200, Math.round(s.inputOffsetMs + m)));
      this.game.persist();
      row.replaceChildren(el('span', {}, this.t('tendFixed', { ms })));
    }, 'btn small', { id: 'tend-fix' });
    row.append(btn);
    return row;
  }

  private showFail(r: RunSummary): void {
    const g = this.game;
    let detail = r.cause === 'obstacle' ? this.t('failObstacle') : this.t('failEdge');
    const a = r.analysis;
    if (a && r.cause === 'edge') {
      const n = a.turnIndex + 1;
      const ms = Math.round(Math.abs(a.deltaMs));
      if (a.kind === 'missed') detail += ` · ${this.t('failMissed', { n, ms })}`;
      if (a.kind === 'early') detail += ` · ${this.t('failEarly', { n, ms })}`;
      if (a.kind === 'late') detail += ` · ${this.t('failLate', { n, ms })}`;
      if (a.kind === 'extra') detail += ` · ${this.t('failExtra')}`;
    }
    const best = g.save.levels[r.level.id];
    this.setModal(
      el('div', { class: 'veil' }, el('div', { class: 'sheet', 'data-ui': true, id: 'fail-panel' },
        el('div', { class: 'kicker' }, r.practice ? this.t('practiceMode') : r.level.name[this.lang]),
        el('h3', {}, this.t('failTitle')),
        el('div', { class: 'bigpct' }, `${r.score.progressPct.toFixed(1)}%`, el('small', {}, this.t('progress'))),
        el('p', {}, detail),
        r.records.newBestProgress ? el('div', { class: 'badges' }, el('span', { class: 'badge' }, this.t('newRecord'))) : null,
        this.tendencyRow(r),
        !r.practice && best ? el('p', {}, `${this.t('best')} ${Math.floor(best.bestProgress * 100)}% · ${this.t('score')} ${r.score.total} · ${this.t('crystals')} ${r.pickups}/${r.pickupsTotal}`) : null,
        el('div', { class: 'stack' },
          this.button(this.t('retry'), () => { if (g.begin(0)) this.setModal(null); }, 'btn primary', { id: 'retry' }),
          el('div', { class: 'row' },
            this.button(this.t('practiceThis'), () => { g.setPractice(true); if (g.begin(r.phraseIndex)) this.setModal(null); }),
            this.button(this.t('exit'), () => g.exitToTitle()))))),
    );
  }

  private showClear(r: RunSummary): void {
    const g = this.game;
    const next = LEVELS.find((l) => l.order === r.level.order + 1 && l.finished);
    const c = r.score.counts;
    const kicker = r.assisted ? this.t('clearAssisted') : r.practice ? this.t('clearPractice') : r.level.name[this.lang];
    const badges = el('div', { class: 'badges' });
    if (r.records.firstClear) badges.append(el('span', { class: 'badge' }, this.t('firstClear')));
    if (r.records.newBestScore) badges.append(el('span', { class: 'badge' }, this.t('newRecord')));
    this.setModal(
      el('div', { class: 'veil' }, el('div', { class: 'sheet', 'data-ui': true, id: 'clear-panel' },
        el('div', { class: 'kicker' }, kicker),
        el('h3', {}, this.t('clearTitle')),
        badges,
        el('div', { class: 'scorelist' },
          el('span', {}, this.t('scoreProgress'), el('small', {}, `${r.score.progressPct.toFixed(0)}%`)), el('b', {}, String(r.score.progress)),
          el('span', {}, this.t('scoreCrystals'), el('small', {}, `${r.pickups}/${r.pickupsTotal}`)), el('b', {}, String(r.score.pickups)),
          el('span', {}, this.t('scoreTiming'), el('small', {}, `${this.t('timingDetail', { p: c.perfect, g: c.good, o: c.ok })}${r.bestStreak >= 5 ? ' · ' + this.t('bestStreak', { n: r.bestStreak }) : ''}`)), el('b', {}, String(r.score.timing)),
          el('span', { class: 'total' }, this.t('scoreTotal')), el('b', { class: 'total' }, String(r.score.total))),
        this.tendencyRow(r),
        el('div', { class: 'stack' },
          next ? this.button(`${this.t('nextWorld')} · ${next.name[this.lang]}`, () => { g.exitToTitle(); void g.selectLevel(next.id, false); }, 'btn primary') : null,
          el('div', { class: 'row' },
            this.button(this.t('replay'), () => { if (g.begin(0)) this.setModal(null); }, next ? 'btn' : 'btn primary', { id: 'replay' }),
            this.button(this.t('exit'), () => g.exitToTitle()))))),
    );
  }

  onEnergyEmpty(): void {
    const g = this.game;
    const back = this.modal;
    this.modal = null;
    const restore = () => {
      this.setModal(null);
      if (back && g.sm.state !== 'ready') { this.modal = back; this.root.append(back); }
    };
    back?.remove();
    this.setModal(
      el('div', { class: 'veil center' }, el('div', { class: 'sheet', 'data-ui': true },
        el('h3', {}, this.t('energyEmptyTitle')), el('p', {}, `${this.t('energyEmptyBody')} (${fmtTime(g.energy.nextMs)})`),
        el('div', { class: 'stack' },
          this.button(this.t('goPractice'), () => { g.setPractice(true); this.setModal(null); if (g.sm.state === 'ready') this.showReady(); else g.begin(0); }, 'btn primary'),
          this.button(this.t('enableFree'), () => { g.save.settings.freePlay = true; g.persist(); restore(); if (g.sm.state === 'ready') this.showReady(); }),
          this.button(this.t('close'), restore)))),
    );
  }

  onError(kind: 'webgl' | 'audio' | 'load', detail: string): void {
    const key = kind === 'webgl' ? 'errWebgl' : kind === 'audio' ? 'errAudio' : 'errLoad';
    this.hud?.remove();
    this.setModal(null);
    this.setScreen(
      el('div', { class: 'veil solid', 'data-ui': true }, el('div', { class: 'sheet' },
        el('h3', {}, '⚠'), el('p', {}, this.t(key)), el('p', { style: 'opacity:.5;font-size:11px;word-break:break-all' }, detail.slice(0, 200)),
        el('div', { class: 'stack' }, this.button(this.t('reload'), () => { if (kind === 'webgl') location.reload(); else this.game.exitToTitle(); }, 'btn primary')))),
    );
  }

  onToast(key: string): void {
    const text = this.t(key as StrKey);
    if (text) this.toast(text);
  }

  private toast(text: string): void {
    const t = el('div', { class: 'toast' }, text);
    this.root.append(t);
    window.setTimeout(() => t.remove(), 1900);
  }

  private ensureDebug(): void {
    if (this.debugEl) return;
    this.debugEl = el('pre', { class: 'debug' });
    this.root.append(this.debugEl);
  }

  onDebug(text: string): void {
    if (!this.game.dev.overlay) {
      this.debugEl?.remove();
      this.debugEl = null;
      return;
    }
    this.ensureDebug();
    if (this.debugEl) this.debugEl.textContent = text;
  }

  onSaveChanged(): void {
    /* title repaints on demand */
  }

  private onKey(e: KeyboardEvent): void {
    const g = this.game;
    if (!g) return;
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      if (g.sm.state === 'playing' || g.sm.state === 'countdown') g.pause('user');
      else if (g.sm.state === 'paused' && e.key === 'Escape') { this.setModal(null); g.resume(); }
    }
    if ((e.key === 'Enter' || e.code === 'Space') && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLInputElement)) {
      const primary = (this.modal ?? this.screen)?.querySelector<HTMLButtonElement>('#begin, #retry, #replay, #resume');
      if (primary && g.sm.state !== 'playing' && g.sm.state !== 'countdown') {
        e.preventDefault();
        primary.click();
      }
    }
  }

  // --------------------------------------------------------------- settings
  private showSettings(onClose?: () => void): void {
    const g = this.game;
    const s = g.save.settings;
    const close = () => {
      g.persist();
      this.setModal(null);
      if (onClose) onClose();
      else if (g.sm.state === 'title') this.showTitle();
      else if (g.sm.state === 'ready') this.showReady();
    };
    const apply = () => {
      g.applySettings();
      document.body.classList.toggle('reduced', s.reducedMotion);
      g.persist();
    };
    const slider = (label: StrKey, get: () => number, set: (v: number) => void) =>
      el('div', { class: 'set-row' }, el('label', {}, this.t(label)),
        el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: get(), 'data-ui': true, 'aria-label': this.t(label), oninput: (e: Event) => { set(Number((e.target as HTMLInputElement).value)); apply(); } }));
    const toggle = (label: StrKey, get: () => boolean, set: (v: boolean) => void, extra = '') => {
      const sw = el('button', { class: `switch${get() ? ' on' : ''}`, 'data-ui': true, role: 'switch', 'aria-checked': get(), 'aria-label': this.t(label) });
      sw.addEventListener('click', () => { set(!get()); sw.classList.toggle('on', get()); sw.setAttribute('aria-checked', String(get())); apply(); });
      return el('div', { class: `set-row ${extra}` }, el('label', {}, this.t(label)), sw);
    };
    const choice = <T extends string>(label: StrKey, options: [T, StrKey | string][], get: () => T, set: (v: T) => void) => {
      const seg = el('div', { class: 'seg' });
      const paint = () => {
        seg.replaceChildren(...options.map(([v, k]) => el('button', { class: get() === v ? 'on' : '', 'data-ui': true, onclick: () => { set(v); apply(); paint(); } }, k in ({} as object) ? k : this.maybeT(k))));
      };
      paint();
      return el('div', { class: 'set-row' }, el('label', {}, this.t(label)), seg);
    };
    const stepper = (label: StrKey, get: () => number, set: (v: number) => void, step = 5) => {
      const val = el('b', {}, `${get()} ms`);
      const bump = (d: number) => { set(get() + d); val.textContent = `${get()} ms`; apply(); };
      return el('div', { class: 'set-row' }, el('label', {}, this.t(label)),
        el('span', { class: 'stepper' }, el('button', { 'data-ui': true, 'aria-label': '-', onclick: () => bump(-step) }, '−'), val, el('button', { 'data-ui': true, 'aria-label': '+', onclick: () => bump(step) }, '+')));
    };
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    let confirmReset = false;
    const resetBtn = this.button(this.t('resetSave'), () => {
      if (!confirmReset) { confirmReset = true; resetBtn.textContent = this.t('resetConfirm'); return; }
      const fresh = defaultSave(Date.now());
      fresh.settings.lang = s.lang;
      g.save.levels = fresh.levels;
      g.save.energy = fresh.energy;
      Object.assign(g.save.settings, fresh.settings, { lang: s.lang });
      apply();
      this.showSettings(onClose);
    }, 'btn danger');
    const sheet = el(
      'div',
      { class: 'sheet', 'data-ui': true, id: 'settings' },
      el('h3', {}, this.t('settings')),
      choice('language', [['zh', '中文'], ['en', 'English']], () => s.lang, (v) => { s.lang = v; document.documentElement.lang = v === 'zh' ? 'zh-CN' : 'en'; g.persist(); this.showSettings(onClose); }),
      slider('music', () => s.musicVolume, (v) => (s.musicVolume = v)),
      slider('sfx', () => s.sfxVolume, (v) => (s.sfxVolume = v)),
      toggle('mute', () => s.muted, (v) => (s.muted = v)),
      choice('bloom', [['off', 'off'], ['low', 'low'], ['high', 'high']], () => s.bloom, (v) => (s.bloom = v)),
      choice('quality', [['auto', 'auto'], ['low', 'low'], ['medium', 'medium'], ['high', 'high']], () => s.quality, (v) => (s.quality = v)),
      toggle('reducedMotion', () => s.reducedMotion, (v) => (s.reducedMotion = v)),
      toggle('routePreview', () => s.routePreview, (v) => (s.routePreview = v)),
      toggle('showJudge', () => s.showJudge, (v) => (s.showJudge = v)),
      choice('melody', [['tap', 'melodyTap'], ['track', 'melodyTrack']], () => s.melody, (v) => (s.melody = v)),
      el('p', { class: 'fine' }, this.t('melodyNote')),
      toggle('freePlay', () => s.freePlay, (v) => (s.freePlay = v)),
      el('div', { class: 'set-title' }, this.t('calibration')),
      el('div', { class: 'stack', style: 'margin-top:8px' }, this.button(this.t('calibrate'), () => this.showCalibration(() => this.showSettings(onClose)))),
      stepper('audioOffset', () => s.audioOffsetMs, (v) => (s.audioOffsetMs = clamp(v, -300, 500))),
      stepper('inputOffset', () => s.inputOffsetMs, (v) => (s.inputOffsetMs = clamp(v, -200, 200))),
      stepper('visualOffset', () => s.visualOffsetMs, (v) => (s.visualOffsetMs = clamp(v, -100, 100))),
      el('div', { class: 'stack', style: 'margin-top:8px' }, this.button(this.t('resetOffsets'), () => { s.audioOffsetMs = 0; s.inputOffsetMs = 0; s.visualOffsetMs = 0; apply(); this.showSettings(onClose); })),
      g.dev.enabled ? el('div', { class: 'set-title' }, this.t('devTools')) : null,
      g.dev.enabled ? toggle('devAuto', () => g.dev.autoplay, (v) => (g.dev.autoplay = v)) : null,
      g.dev.enabled ? toggle('devClick', () => g.dev.clickTrack, (v) => (g.dev.clickTrack = v)) : null,
      g.dev.enabled ? toggle('devOverlay', () => g.dev.overlay, (v) => (g.dev.overlay = v)) : null,
      el('div', { class: 'stack' }, this.button(this.t('close'), close, 'btn primary'), resetBtn),
    );
    this.setModal(el('div', { class: 'veil center' }, sheet));
  }

  private maybeT(k: string): string {
    return ['off', 'low', 'high', 'medium', 'auto', 'melodyTap', 'melodyTrack'].includes(k) ? this.t(k as StrKey) : k;
  }

  // ------------------------------------------------------------ calibration
  private showCalibration(onClose: () => void): void {
    const g = this.game;
    const CLICKS = 12;
    const INTERVAL = 0.6;
    const dots = el('div', { class: 'caldots' });
    for (let i = 0; i < CLICKS; i++) dots.append(el('i'));
    const result = el('p', {}, this.t('calIntro'));
    const pad = el('button', { class: 'calpad', 'data-ui': true }, this.t('calTap'));
    const applyBtn = this.button(this.t('apply'), () => {}, 'btn primary', { disabled: true });
    const startBtn = this.button(this.t('calibrate'), () => void start(), 'btn');
    let clickTimes: number[] = [];
    let deltas: number[] = [];
    let raf = 0;
    let measured: number | null = null;
    const sync = new ClockSync();
    const stop = () => cancelAnimationFrame(raf);
    const start = async () => {
      g.stopPreview();
      if (!(await g.engine.unlock())) return;
      const ctx = g.engine.ensure();
      stop();
      sync.reset();
      deltas = [];
      measured = null;
      applyBtn.disabled = true;
      const t0 = ctx.currentTime + 0.8;
      clickTimes = Array.from({ length: CLICKS }, (_, i) => t0 + i * INTERVAL);
      clickTimes.forEach((t, i) => g.sfx.click(t, i % 4 === 0));
      dots.dataset.t0 = t0.toFixed(4); // audio-clock time of the first click (read by the browser tests)
      dots.dataset.interval = String(INTERVAL);
      result.textContent = this.t('calIntro');
      const frame = () => {
        sync.update(performance.now() / 1000, ctx.currentTime);
        const heard = ctx.currentTime - g.engine.reportedLatency;
        dots.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', heard >= clickTimes[i]));
        if (ctx.currentTime < clickTimes[CLICKS - 1] + 0.8) {
          raf = requestAnimationFrame(frame);
        } else {
          const r = calibrationOffset(deltas);
          if (!r) {
            result.textContent = this.t('calTooFew');
          } else {
            // The game already subtracts the browser-reported output latency, so store only the remainder.
            measured = Math.round(r.offsetMs - g.engine.reportedLatency * 1000);
            result.textContent = `${this.t('calResult', { ms: r.offsetMs, sp: r.spreadMs, n: r.used })} → ${this.t('audioOffset')} ${measured} ms`;
            applyBtn.disabled = false;
          }
        }
      };
      raf = requestAnimationFrame(frame);
    };
    const tap = (e: Event) => {
      e.preventDefault();
      if (!clickTimes.length) return;
      const ts = e.timeStamp > 0 && e.timeStamp <= performance.now() + 1 ? e.timeStamp : performance.now();
      const audioT = sync.toAudio(ts / 1000);
      let best = Infinity;
      for (const c of clickTimes.slice(2)) if (Math.abs(audioT - c) < Math.abs(best)) best = audioT - c; // first two clicks are a lead-in
      if (Math.abs(best) < 0.3) deltas.push(best * 1000);
      pad.classList.remove('hit');
      void pad.offsetWidth;
      pad.classList.add('hit');
    };
    pad.addEventListener('pointerdown', tap);
    const key = (e: KeyboardEvent) => { if (e.code === 'Space' && !e.repeat) tap(e); };
    window.addEventListener('keydown', key);
    applyBtn.addEventListener('click', () => {
      if (measured === null) return;
      g.save.settings.audioOffsetMs = Math.max(-300, Math.min(500, measured));
      g.applySettings();
      g.persist();
      this.setModal(null);
      onClose();
    });
    this.setModal(
      el('div', { class: 'veil center' }, el('div', { class: 'sheet', 'data-ui': true, id: 'calibration' },
        el('h3', {}, this.t('calibration')), result, dots, pad,
        el('div', { class: 'stack' }, startBtn, applyBtn, this.button(this.t('back'), () => { this.setModal(null); onClose(); })))),
    );
    this.calibrating = () => {
      stop();
      window.removeEventListener('keydown', key);
    };
  }
}

/** Top-down SVG of the whole route in the diagonal frame (journey runs left to right). */
function minimapSvg(route: Route, markTime: number | null): string {
  const poly = route.outlineBetween(-Infinity, Infinity).map(([x, z]) => toUV(x, z));
  const us = poly.map((p) => p[0]);
  const vs = poly.map((p) => p[1]);
  const minU = Math.min(...us) - 3;
  const maxU = Math.max(...us) + 3;
  const minV = Math.min(...vs) - 3;
  const maxV = Math.max(...vs) + 3;
  const pts = poly.map(([u, v]) => `${(u - minU).toFixed(1)},${(v - minV).toFixed(1)}`).join(' ');
  let extra = '';
  for (const p of route.pickups) {
    const [u, v] = toUV(p.x, p.z);
    extra += `<circle cx="${(u - minU).toFixed(1)}" cy="${(v - minV).toFixed(1)}" r="1.1" fill="#9fe3c4"/>`;
  }
  for (const ph of route.chart.phrases) {
    const p = route.pointAtTime(route.tempo.beatToSec(ph.beat));
    const [u] = toUV(p.x, p.z);
    extra += `<line x1="${(u - minU).toFixed(1)}" x2="${(u - minU).toFixed(1)}" y1="0" y2="${(maxV - minV).toFixed(1)}" stroke="rgba(255,255,255,.18)" stroke-width=".5" stroke-dasharray="2 2"/>`;
  }
  if (markTime !== null) {
    const p = route.pointAtTime(markTime);
    const [u, v] = toUV(p.x, p.z);
    extra += `<circle cx="${(u - minU).toFixed(1)}" cy="${(v - minV).toFixed(1)}" r="3" fill="#ffd9a0"/>`;
  }
  return `<svg viewBox="0 0 ${(maxU - minU).toFixed(1)} ${(maxV - minV).toFixed(1)}" preserveAspectRatio="xMidYMid meet"><polygon points="${pts}" fill="#f4f1e8" opacity=".92"/>${extra}</svg>`;
}
