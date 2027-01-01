import { Transport } from '../audio/engine';
import { musicFromScore, NotePlayer, TAP_DESIGNS, trackMelodyGain, type LevelMusic, type TapDesign } from '../audio/music';
import { isGated, validateScore, type LightScore } from '../audio/synth';
import type { Chart } from '../core/types';
import type { Game } from '../game/game';
import { arrange, octaveShift, styleById, STYLES, withTapExtras } from './arrange';
import { CATALOG, entryOf, GROUPS, type Entry, type L } from './catalog';
import { LAB_TUNES, sheetFrom, type Sheet } from './sheet';

type Lang = 'zh' | 'en';
type Child = Node | string | null | undefined | false;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, unknown> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = String(v);
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v as EventListener);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c) e.append(c);
  return e;
}

const TEXT = {
  title: { zh: '音乐测试场', en: 'Music lab' },
  back: { zh: '返回', en: 'Back' },
  intro: {
    zh: '同一首曲子、同一条路线，换不同的做法来听。选一首曲子、一种编曲、一种点击方式，然后“自动演奏”听整体，或“我来点”亲手试，也可以直接进关卡。每一项都有编号，试完把喜欢和不喜欢的编号告诉我就行。',
    en: 'One tune, one route, many ways of making the music. Pick a tune, an arrangement and a tap design, then listen ("Auto"), tap it yourself ("I tap") or take it into the level. Everything has a code: tell me the codes you like and dislike.',
  },
  honest: {
    zh: '说明：这里所有声音都是按原理和仪表做出来的，制作时没有人听过。好不好听，以你的耳朵为准。',
    en: 'Note: every sound here was built from theory and meters; nobody listened to it while it was made. Your ears decide.',
  },
  tune: { zh: '曲子', en: 'Tune' },
  styles: { zh: 'B · 编曲方式', en: 'B · Arrangement' },
  taps: { zh: 'C · 点击方式', en: 'C · What a tap does' },
  tapsPlay: { zh: '点击负责弹旋律', en: 'Taps play the tune' },
  tapsAdd: {
    zh: '旋律自己播放，点击另加声音',
    en: 'The tune plays by itself, taps add to it',
  },
  instruments: {
    zh: 'A · 旋律音色（发声技术）',
    en: 'A · Tune instrument (how the sound is made)',
  },
  instrumentsNote: {
    zh: '每种编曲有自己的默认旋律音色。在这里可以换成任意一种；“试音”只播放一小句。',
    en: 'Each arrangement has its own tune instrument. Any other can be chosen here; "Hear" plays one short phrase.',
  },
  followStyle: { zh: '跟随编曲的默认音色', en: 'The arrangement’s own' },
  hear: { zh: '试音', en: 'Hear' },
  use: { zh: '用作旋律', en: 'Use for the tune' },
  using: { zh: '✓ 正在使用', en: '✓ In use' },
  method: { zh: '方法', en: 'Method' },
  tech: { zh: '技术实现', en: 'How it is made' },
  auto: { zh: '▶ 自动演奏', en: '▶ Auto' },
  manual: { zh: '👆 我来点', en: '👆 I tap' },
  stop: { zh: '■ 停止', en: '■ Stop' },
  level: { zh: '进关卡试玩', en: 'Play in the level' },
  levelNote: {
    zh: '（练习模式：失误会从检查点继续，不计成绩、不耗体力）',
    en: '(practice mode: a miss continues from a checkpoint; no record, no energy)',
  },
  rendering: { zh: '正在合成…', en: 'Rendering…' },
  ready: { zh: '就绪', en: 'Ready' },
  tapHere: {
    zh: '音符到白线时点这里（或按空格）',
    en: 'Tap here (or press Space) when a note reaches the line',
  },
  backing: { zh: '伴奏音量', en: 'Accompaniment level' },
  now: { zh: '当前组合', en: 'Now playing' },
  like: { zh: '喜欢', en: 'Like' },
  dislike: { zh: '不喜欢', en: 'Dislike' },
  feedback: { zh: '我的评价', en: 'My verdict' },
  feedbackNote: {
    zh: '在每一项上点 👍 / 👎，然后复制下面的文字发给我。',
    en: 'Mark items with 👍 / 👎, then copy the text below and send it to me.',
  },
  copy: { zh: '复制评价', en: 'Copy' },
  copied: { zh: '已复制', en: 'Copied' },
  none: { zh: '（还没有标记）', en: '(nothing marked yet)' },
  audioFail: {
    zh: '无法启动音频，请再点一次。',
    en: 'Audio could not start. Tap once more.',
  },
  loadFail: { zh: '加载失败：', en: 'Could not load: ' },
  statTaps: { zh: '已点', en: 'Tapped' },
  statMiss: { zh: '漏', en: 'missed' },
  statMean: { zh: '平均偏差', en: 'mean offset' },
  statSpread: { zh: '离散', en: 'spread' },
  early: { zh: '早', en: 'early' },
  late: { zh: '晚', en: 'late' },
  render: { zh: '合成用时', en: 'rendered in' },
  noLeadForOriginal: {
    zh: 'B0 原版使用关卡自己的音色，不能替换。',
    en: 'B0 keeps the level’s own instrument.',
  },
} satisfies Record<string, L>;

interface LabState {
  tune: string;
  style: string;
  tap: TapDesign;
  /** Instrument for the tune, or '' for the arrangement's own. */
  lead: string;
  /** Accompaniment level in percent of the calibrated one. */
  backing: number;
  votes: Record<string, 1 | -1>;
}

const STORE = 'resonant-atlas.lab';

function loadState(): LabState {
  const d: LabState = {
    tune: 'ode',
    style: 'box',
    tap: 'tap',
    lead: '',
    backing: 100,
    votes: {},
  };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Partial<LabState> | null;
    if (!raw) return d;
    if (LAB_TUNES.some((t) => t.id === raw.tune)) d.tune = raw.tune!;
    if (raw.style === 'original' || STYLES.some((s) => s.id === raw.style)) d.style = raw.style!;
    if (TAP_DESIGNS.includes(raw.tap as TapDesign)) d.tap = raw.tap as TapDesign;
    if (raw.lead === '' || CATALOG.instruments.some((i) => i.id === raw.lead)) d.lead = raw.lead ?? '';
    if (typeof raw.backing === 'number' && raw.backing >= 0 && raw.backing <= 160) d.backing = Math.round(raw.backing / 10) * 10;
    if (raw.votes && typeof raw.votes === 'object') for (const [k, v] of Object.entries(raw.votes)) if (v === 1 || v === -1) d.votes[k] = v;
  } catch {
    /* a broken entry is ignored */
  }
  return d;
}

interface Loaded {
  sheet: Sheet;
  original: LightScore;
}

/** How far from a turn (s) a tap may be and still answer it. */
const TAP_WINDOW = 0.25;

/**
 * The music test lab: one tune and route, many ways of making its music, each labelled with its
 * method and its implementation. Plays through the same transport, note player and tap designs as
 * the game, so what is heard here is what a level would sound like.
 */
export class Lab {
  readonly node: HTMLElement;
  private state = loadState();
  private sheets = new Map<string, Promise<Loaded>>();
  private music = new Map<string, LevelMusic>();
  private transport: Transport | null = null;
  private playing: {
    music: LevelMusic;
    mode: 'auto' | 'manual';
    turns: number[];
    cursor: number;
    hits: (number | null)[];
    flash: number;
  } | null = null;
  private notes: NotePlayer;
  private raf = 0;
  private token = 0;
  private audition: AudioBufferSourceNode | null = null;
  private canvas!: HTMLCanvasElement;
  private statusEl!: HTMLElement;
  private statsEl!: HTMLElement;
  private nowEl!: HTMLElement;
  private feedbackEl!: HTMLTextAreaElement;
  private lists: { rebuild: () => void }[] = [];
  private buttons!: {
    auto: HTMLButtonElement;
    manual: HTMLButtonElement;
    stop: HTMLButtonElement;
    level: HTMLButtonElement;
  };
  private lastRender = '';
  private onKey = (e: KeyboardEvent) => {
    if (e.code === 'Space' && this.playing?.mode === 'manual') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) this.tap(e.timeStamp);
    }
  };
  private onHide = () => {
    if (document.hidden) this.stop();
  };
  private onResize = () => {
    if (!this.playing) this.drawIdle();
  };

  constructor(
    private game: Game,
    private lang: Lang,
    private exit: () => void,
  ) {
    this.notes = new NotePlayer(game.engine);
    this.node = this.build();
    window.addEventListener('keydown', this.onKey, true);
    document.addEventListener('visibilitychange', this.onHide);
    window.addEventListener('resize', this.onResize);
    this.refresh();
    // the lane has no size until the screen is in the page
    requestAnimationFrame(() => this.drawIdle());
    (window as unknown as { __lab?: Lab }).__lab = this;
  }

  /** State for the browser tests and the debug console (`window.__lab`). */
  snapshot() {
    const p = this.playing;
    const tr = this.transport;
    return {
      mode: p?.mode ?? 'idle',
      songNow: tr ? tr.songTimeAtPerf(performance.now()) : 0,
      epochMs: performance.timeOrigin + performance.now(),
      state: { ...this.state },
      turns: p?.turns ?? [],
      cursor: p?.cursor ?? 0,
      tapped: p ? p.hits.filter((h) => h !== null).length : 0,
      played: this.notes.turnsStarted,
      design: this.notes.design,
      melodyShare: tr?.melody ? tr.melodyGain : 0,
      voices: p ? p.music.score.voices.map((v) => v.timbre) : [],
      lead: p ? p.music.score.voices[p.music.score.lead].timbre : '',
      level: p ? p.music.level : null,
      renderMs: p ? p.music.timing.renderMs : 0,
      inWorker: p ? p.music.timing.inWorker : null,
      cached: this.music.size,
      outputPeak: this.game.engine.outputPeak(),
    };
  }

  dispose(): void {
    if ((window as unknown as { __lab?: Lab }).__lab === this) delete (window as unknown as { __lab?: Lab }).__lab;
    this.stop();
    window.removeEventListener('keydown', this.onKey, true);
    document.removeEventListener('visibilitychange', this.onHide);
    window.removeEventListener('resize', this.onResize);
    this.node.remove();
  }

  private t(x: L): string {
    return x[this.lang];
  }

  private persist(): void {
    try {
      localStorage.setItem(STORE, JSON.stringify(this.state));
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
  }

  // ------------------------------------------------------------------ view
  private build(): HTMLElement {
    const s = this.state;
    const tuneSeg = el('div', { class: 'seg', id: 'lab-tunes' });
    const paintTunes = () => {
      tuneSeg.replaceChildren(
        ...LAB_TUNES.map((t) =>
          el(
            'button',
            {
              type: 'button',
              class: s.tune === t.id ? 'on' : '',
              'data-tune': t.id,
              onclick: () => this.choose(() => (s.tune = t.id)),
            },
            t.name[this.lang],
          ),
        ),
      );
    };
    paintTunes();
    this.lists.push({ rebuild: paintTunes });

    this.canvas = el('canvas', {
      class: 'lab-lane',
      id: 'lab-lane',
      'aria-label': this.t(TEXT.tapHere),
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.playing?.mode !== 'manual') return;
      e.preventDefault();
      this.tap(e.timeStamp);
    });
    this.statusEl = el('span', { class: 'lab-status', id: 'lab-status' }, this.t(TEXT.ready));
    this.statsEl = el('span', { class: 'lab-stats', id: 'lab-stats' });
    this.nowEl = el('div', { class: 'lab-now', id: 'lab-now' });
    const btn = (id: string, label: string, fn: () => void, cls = 'btn') => el('button', { type: 'button', class: cls, id, onclick: fn }, label);
    this.buttons = {
      auto: btn('lab-auto', this.t(TEXT.auto), () => void this.start('auto'), 'btn primary'),
      manual: btn('lab-manual', this.t(TEXT.manual), () => void this.start('manual'), 'btn primary'),
      stop: btn('lab-stop', this.t(TEXT.stop), () => this.stop()),
      level: btn('lab-level', this.t(TEXT.level), () => void this.playInLevel()),
    };
    const player = el(
      'div',
      { class: 'lab-player', 'data-ui': true },
      this.nowEl,
      this.canvas,
      el('div', { class: 'lab-line' }, this.statusEl, this.statsEl),
      el('div', { class: 'lab-buttons' }, this.buttons.auto, this.buttons.manual, this.buttons.stop),
      el('div', { class: 'lab-buttons' }, this.buttons.level),
      el('div', { class: 'lab-small' }, this.t(TEXT.levelNote)),
    );

    const backing = el('input', {
      type: 'range',
      min: 0,
      max: 160,
      step: 10,
      value: s.backing,
      id: 'lab-backing',
    });
    const backingVal = el('span', { class: 'lab-val' }, `${s.backing}%`);
    backing.addEventListener('input', () => {
      backingVal.textContent = `${backing.value}%`;
    });
    backing.addEventListener('change', () => this.choose(() => (s.backing = Number(backing.value))));

    const tapsPlay = CATALOG.taps.filter((e) => trackMelodyGain(e.id as TapDesign) < 1);
    const tapsAdd = CATALOG.taps.filter((e) => trackMelodyGain(e.id as TapDesign) === 1);
    const instrumentGroups = Object.keys(GROUPS).map((g) =>
      el(
        'div',
        {},
        el('div', { class: 'lab-group' }, this.t(GROUPS[g])),
        this.list(
          CATALOG.instruments.filter((i) => i.group === g),
          'lead',
        ),
      ),
    );
    this.feedbackEl = el('textarea', {
      class: 'lab-feedback',
      id: 'lab-feedback',
      readonly: true,
      rows: 5,
    });
    const copyBtn = btn('lab-copy', this.t(TEXT.copy), () => {
      const done = () => {
        copyBtn.textContent = this.t(TEXT.copied);
        window.setTimeout(() => (copyBtn.textContent = this.t(TEXT.copy)), 1500);
      };
      const text = this.feedbackEl.value;
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, () => this.feedbackEl.select());
      else this.feedbackEl.select();
    });

    return el(
      'div',
      { class: 'lab', 'data-ui': true, id: 'lab' },
      el(
        'div',
        { class: 'lab-head' },
        btn('lab-back', `‹ ${this.t(TEXT.back)}`, () => this.exit(), 'chip-btn'),
        el('h1', {}, this.t(TEXT.title)),
      ),
      el(
        'div',
        { class: 'lab-body' },
        el(
          'div',
          { class: 'lab-scroll' },
          el('p', { class: 'lab-intro' }, this.t(TEXT.intro)),
          el('p', { class: 'lab-intro warn' }, this.t(TEXT.honest)),
          el('h2', {}, this.t(TEXT.tune)),
          tuneSeg,
          el('h2', {}, this.t(TEXT.styles)),
          this.list(CATALOG.styles, 'style'),
          el('div', { class: 'set-row' }, el('label', { for: 'lab-backing' }, this.t(TEXT.backing)), backing, backingVal),
          el('h2', {}, this.t(TEXT.taps)),
          el('div', { class: 'lab-group' }, this.t(TEXT.tapsPlay)),
          this.list(tapsPlay, 'tap'),
          el('div', { class: 'lab-group' }, this.t(TEXT.tapsAdd)),
          this.list(tapsAdd, 'tap'),
          el('h2', {}, this.t(TEXT.instruments)),
          el('p', { class: 'lab-intro' }, this.t(TEXT.instrumentsNote)),
          this.followRow(),
          ...instrumentGroups,
          el('h2', {}, this.t(TEXT.feedback)),
          el('p', { class: 'lab-intro' }, this.t(TEXT.feedbackNote)),
          this.feedbackEl,
          el('div', { class: 'lab-buttons' }, copyBtn),
          el('div', { class: 'lab-spacer' }),
        ),
        player,
      ),
    );
  }

  private followRow(): HTMLElement {
    const row = el('button', {
      type: 'button',
      class: 'lab-follow',
      id: 'lab-follow',
      onclick: () => this.choose(() => (this.state.lead = '')),
    });
    const paint = () => {
      row.classList.toggle('on', this.state.lead === '');
      row.textContent = `${this.state.lead === '' ? '✓ ' : ''}${this.t(TEXT.followStyle)}`;
    };
    paint();
    this.lists.push({ rebuild: paint });
    return row;
  }

  /** A list of labelled cards. `kind` says which part of the state a card selects. */
  private list(entries: Entry[], kind: 'style' | 'tap' | 'lead'): HTMLElement {
    const box = el('div', { class: 'lab-list' });
    const rebuild = () => {
      const s = this.state;
      box.replaceChildren(
        ...entries.map((e) => {
          const selected = kind === 'style' ? s.style === e.id : kind === 'tap' ? s.tap === e.id : s.lead === e.id;
          const vote = s.votes[e.code] ?? 0;
          const voteBtn = (v: 1 | -1, glyph: string, label: string) =>
            el(
              'button',
              {
                type: 'button',
                class: `lab-vote${vote === v ? ' on' : ''}`,
                'aria-label': `${label} ${e.code}`,
                'aria-pressed': vote === v ? 'true' : 'false',
                'data-vote': `${e.code}:${v}`,
                onclick: (ev: Event) => {
                  ev.stopPropagation();
                  if (s.votes[e.code] === v) delete s.votes[e.code];
                  else s.votes[e.code] = v;
                  this.persist();
                  rebuild();
                  this.paintFeedback();
                },
              },
              glyph,
            );
          const select = () => {
            if (kind === 'style') this.choose(() => (s.style = e.id));
            else if (kind === 'tap') this.choose(() => (s.tap = e.id as TapDesign));
            else this.choose(() => (s.lead = e.id));
          };
          const actions = el('div', { class: 'lab-actions' });
          if (kind === 'lead') {
            actions.append(
              el(
                'button',
                {
                  type: 'button',
                  class: 'lab-mini',
                  'data-hear': e.id,
                  onclick: (ev: Event) => {
                    ev.stopPropagation();
                    void this.hear(e.id);
                  },
                },
                this.t(TEXT.hear),
              ),
              el(
                'button',
                {
                  type: 'button',
                  class: `lab-mini${selected ? ' on' : ''}`,
                  'data-use': e.id,
                  onclick: (ev: Event) => {
                    ev.stopPropagation();
                    select();
                  },
                },
                selected ? this.t(TEXT.using) : this.t(TEXT.use),
              ),
            );
          }
          actions.append(voteBtn(1, '👍', this.t(TEXT.like)), voteBtn(-1, '👎', this.t(TEXT.dislike)));
          const card = el(
            'div',
            {
              class: `lab-card${selected ? ' on' : ''}`,
              role: 'button',
              tabindex: 0,
              'data-pick': `${kind}:${e.id}`,
              'aria-pressed': selected ? 'true' : 'false',
            },
            el('div', { class: 'lab-card-head' }, el('span', { class: 'lab-code' }, e.code), el('span', { class: 'lab-name' }, e.name[this.lang]), actions),
            el('p', {}, el('b', {}, `${this.t(TEXT.method)}　`), e.method[this.lang]),
            el('p', { class: 'tech' }, el('b', {}, `${this.t(TEXT.tech)}　`), e.tech[this.lang]),
          );
          if (kind !== 'lead') {
            card.addEventListener('click', select);
            card.addEventListener('keydown', (ev) => {
              if ((ev as KeyboardEvent).key === 'Enter') select();
            });
          }
          return card;
        }),
      );
    };
    rebuild();
    this.lists.push({ rebuild });
    return box;
  }

  /** Applies a change of the selection, stops what is playing and repaints. */
  private choose(change: () => void): void {
    change();
    this.persist();
    this.stop();
    for (const l of this.lists) l.rebuild();
    this.refresh();
  }

  private codes(): { style: Entry; tap: Entry; lead: Entry | null } {
    const s = this.state;
    const style = entryOf(CATALOG.styles, s.style);
    const leadId = s.style === 'original' ? '' : s.lead || styleById(s.style)?.lead || '';
    return {
      style,
      tap: entryOf(CATALOG.taps, s.tap),
      lead: CATALOG.instruments.find((i) => i.id === leadId) ?? null,
    };
  }

  private refresh(): void {
    const s = this.state;
    const c = this.codes();
    const tune = LAB_TUNES.find((t) => t.id === s.tune)!;
    this.nowEl.textContent = `${this.t(TEXT.now)}：${tune.name[this.lang]} · ${c.style.code} ${c.style.name[this.lang]}${c.lead ? ` · ${c.lead.code} ${c.lead.name[this.lang]}` : ''} · ${c.tap.code} ${c.tap.name[this.lang]}`;
    this.nowEl.setAttribute('data-combo', `${s.tune}|${c.style.code}|${c.lead?.code ?? '-'}|${c.tap.code}`);
    this.paintFeedback();
    this.drawIdle();
  }

  private paintFeedback(): void {
    const s = this.state;
    const all = [...CATALOG.styles, ...CATALOG.taps, ...CATALOG.instruments];
    const pick = (v: 1 | -1) => all.filter((e) => s.votes[e.code] === v).map((e) => `${e.code} ${e.name[this.lang]}`);
    const liked = pick(1);
    const disliked = pick(-1);
    const c = this.codes();
    const lines = [
      `${this.t(TEXT.title)}`,
      `👍 ${liked.length ? liked.join('、') : this.t(TEXT.none)}`,
      `👎 ${disliked.length ? disliked.join('、') : this.t(TEXT.none)}`,
      `${this.t(TEXT.now)}: ${s.tune} / ${c.style.code} / ${c.lead?.code ?? '-'} / ${c.tap.code} / ${this.t(TEXT.backing)} ${s.backing}%`,
    ];
    this.feedbackEl.value = lines.join('\n');
  }

  private status(text: string): void {
    this.statusEl.textContent = text;
  }

  // ----------------------------------------------------------------- music
  private loaded(tune: string): Promise<Loaded> {
    let p = this.sheets.get(tune);
    if (!p) {
      p = (async () => {
        const get = async (name: string) => {
          const res = await fetch(`levels/${tune}/${name}`);
          if (!res.ok) throw new Error(`${name} HTTP ${res.status}`);
          return res.json() as Promise<unknown>;
        };
        const [chart, original] = (await Promise.all([get('chart.json'), get('score.json')])) as [Chart, LightScore];
        return { sheet: sheetFrom(chart, original), original };
      })();
      this.sheets.set(tune, p);
      p.catch(() => this.sheets.delete(tune));
    }
    return p;
  }

  private comboKey(): string {
    const s = this.state;
    return s.style === 'original' ? `${s.tune}|original` : `${s.tune}|${s.style}|${s.lead}|${s.backing}`;
  }

  /** The score of the current selection. */
  private async currentScore(): Promise<LightScore> {
    const s = this.state;
    const { sheet, original } = await this.loaded(s.tune);
    const score =
      s.style === 'original'
        ? withTapExtras(sheet, original)
        : arrange(sheet, styleById(s.style)!, {
            lead: s.lead || undefined,
            backing: s.backing / 100,
          });
    const problems = validateScore(score, original.turns.length);
    if (problems.length) throw new Error(problems[0]);
    return score;
  }

  private async ensureMusic(): Promise<LevelMusic> {
    const key = this.comboKey();
    const have = this.music.get(key);
    if (have) {
      this.music.delete(key);
      this.music.set(key, have);
      return have;
    }
    const score = await this.currentScore();
    const music = await musicFromScore(this.game.engine, score);
    this.lastRender = `${this.t(TEXT.render)} ${(music.timing.renderMs / 1000).toFixed(1)} s`;
    this.music.set(key, music);
    // rendered music is tens of megabytes: keep the three most recent
    while (this.music.size > 3) this.music.delete(this.music.keys().next().value as string);
    return music;
  }

  private setBusy(busy: boolean): void {
    for (const b of [this.buttons.auto, this.buttons.manual, this.buttons.level]) b.disabled = busy;
    this.node.classList.toggle('busy', busy);
  }

  private async start(mode: 'auto' | 'manual'): Promise<void> {
    this.stop();
    const token = ++this.token;
    if (!(await this.game.engine.unlock())) {
      this.status(this.t(TEXT.audioFail));
      return;
    }
    this.setBusy(true);
    this.status(this.t(TEXT.rendering));
    let music: LevelMusic;
    try {
      music = await this.ensureMusic();
    } catch (err) {
      this.setBusy(false);
      if (token === this.token) this.status(this.t(TEXT.loadFail) + String((err as Error).message ?? err));
      return;
    }
    this.setBusy(false);
    if (token !== this.token) return;
    const design = this.state.tap;
    const transport = new Transport(this.game.engine, music.track);
    transport.latencyComp = this.game.latencyComp();
    const share = trackMelodyGain(design);
    transport.melody = share > 0 ? music.melody() : null;
    transport.melodyGain = share;
    this.notes.use(music);
    this.notes.design = design;
    this.notes.turnsStarted = 0;
    this.transport = transport;
    const turns = music.score.turns.map((t) => t[0]);
    this.playing = {
      music,
      mode,
      turns,
      cursor: 0,
      hits: turns.map(() => null),
      flash: 0,
    };
    transport.start(0, 0.12);
    this.node.classList.add('playing');
    this.node.setAttribute('data-mode', mode);
    this.status(`${mode === 'auto' ? this.t(TEXT.auto) : this.t(TEXT.tapHere)} · ${this.lastRender}`);
    this.statsEl.textContent = '';
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.frame);
  }

  stop(): void {
    this.token++;
    cancelAnimationFrame(this.raf);
    this.transport?.stop(0.06);
    this.transport?.dispose();
    this.transport = null;
    this.playing = null;
    try {
      this.audition?.stop();
    } catch {
      /* already over */
    }
    this.audition = null;
    this.node.classList.remove('playing');
    this.node.removeAttribute('data-mode');
    this.setBusy(false);
    if (this.statusEl) this.status(this.t(TEXT.ready));
    this.drawIdle();
  }

  private frame = (now: number): void => {
    const p = this.playing;
    const tr = this.transport;
    if (!p || !tr) return;
    tr.tick(now);
    const song = tr.songTimeAtPerf(now);
    if (p.mode === 'auto') {
      // known ahead: placed on the audio clock, sample-accurately
      const ahead = tr.scheduledSongTime() + 0.3;
      while (p.cursor < p.turns.length && p.turns[p.cursor] <= ahead) {
        this.notes.tap(p.cursor, tr.audioTimeForSong(p.turns[p.cursor]), 0, true);
        p.hits[p.cursor] = 0;
        p.cursor++;
      }
    } else {
      while (p.cursor < p.turns.length && p.turns[p.cursor] < song - TAP_WINDOW) p.cursor++;
    }
    this.draw(song);
    if (tr.ended) {
      this.paintStats(true);
      const keep = this.statsEl.textContent;
      this.stop();
      this.statsEl.textContent = keep;
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  /** A tap of the player at performance time `ms`. */
  private tap(ms: number): void {
    const p = this.playing;
    const tr = this.transport;
    if (!p || !tr) return;
    const song = tr.songTimeAtPerf(ms) - this.game.save.settings.inputOffsetMs / 1000;
    while (p.cursor < p.turns.length && p.turns[p.cursor] < song - TAP_WINDOW) p.cursor++;
    p.flash = performance.now();
    if (p.cursor >= p.turns.length || p.turns[p.cursor] - song > TAP_WINDOW) return; // no note near: a stray tap
    const index = p.cursor++;
    const error = song - p.turns[index];
    p.hits[index] = error;
    this.notes.tap(index, tr.audioTimeForSong(p.turns[index]), error);
    this.paintStats(false);
  }

  private paintStats(final: boolean): void {
    const p = this.playing;
    if (!p) return;
    const upTo = final ? p.turns.length : p.cursor;
    const errs = p.hits.slice(0, upTo).filter((h): h is number => h !== null);
    const missed = upTo - errs.length;
    if (p.mode === 'auto') {
      this.statsEl.textContent = '';
      this.node.setAttribute('data-played', String(this.notes.turnsStarted));
      return;
    }
    const mean = errs.reduce((a, b) => a + b, 0) / Math.max(1, errs.length);
    const spread = Math.sqrt(errs.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, errs.length));
    const ms = Math.round(mean * 1000);
    this.statsEl.textContent = `${this.t(TEXT.statTaps)} ${errs.length}/${p.turns.length} · ${this.t(TEXT.statMiss)} ${missed} · ${this.t(TEXT.statMean)} ${Math.abs(ms)} ms ${this.t(ms < 0 ? TEXT.early : TEXT.late)} · ${this.t(TEXT.statSpread)} ${Math.round(spread * 1000)} ms`;
    this.node.setAttribute('data-played', String(this.notes.turnsStarted));
    this.node.setAttribute('data-tapped', String(errs.length));
  }

  // ------------------------------------------------------------------ lane
  private fit(): CanvasRenderingContext2D | null {
    const c = this.canvas;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (!w || !h) return null;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    return c.getContext('2d');
  }

  private drawIdle(): void {
    if (!this.canvas) return;
    const g = this.fit();
    if (!g) return;
    const { width: w, height: h } = this.canvas;
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.05)';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillRect(Math.round(w * 0.22), 0, Math.max(2, Math.round(h * 0.02)), h);
  }

  private draw(song: number): void {
    const p = this.playing;
    const g = this.fit();
    if (!p || !g) return;
    const { width: w, height: h } = this.canvas;
    const score = p.music.score;
    const x0 = w * 0.22;
    const pps = w * 0.3;
    const xOf = (t: number) => x0 + (t - song) * pps;
    g.clearRect(0, 0, w, h);
    const since = (performance.now() - p.flash) / 1000;
    g.fillStyle = since < 0.12 ? 'rgba(159,227,196,0.16)' : 'rgba(255,255,255,0.05)';
    g.fillRect(0, 0, w, h);
    const pitches = score.turns.map((t) => t[2]);
    const lo = Math.min(...pitches) - 2;
    const hi = Math.max(...pitches) + 2;
    const yOf = (midi: number) => h * (0.86 - (0.72 * (midi - lo)) / Math.max(1, hi - lo));
    const from = song - 1;
    const to = song + (w - x0) / pps + 0.2;
    // the tune notes the track plays by itself: small and hollow
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = Math.max(1, h * 0.012);
    for (const n of score.notes) {
      if (n[0] !== score.lead || n[1] < from || n[1] > to) continue;
      g.beginPath();
      g.arc(xOf(n[1]), yOf(n[3]), h * 0.035, 0, Math.PI * 2);
      g.stroke();
    }
    // the turn notes: yours
    const r = h * 0.075;
    score.turns.forEach((t, i) => {
      if (t[0] < from || t[0] > to) return;
      const hit = p.hits[i];
      const past = t[0] < song - TAP_WINDOW;
      g.fillStyle = hit !== null ? '#9fe3c4' : past ? 'rgba(255,255,255,0.22)' : '#ffd9a0';
      g.beginPath();
      g.arc(xOf(t[0]), yOf(t[2]), hit !== null ? r * 1.15 : r, 0, Math.PI * 2);
      g.fill();
      if (hit !== null && p.mode === 'manual') {
        // where the tap actually fell
        g.fillStyle = 'rgba(255,255,255,0.9)';
        g.fillRect(xOf(t[0] + hit) - 1, yOf(t[2]) - r * 1.6, 2, r * 3.2);
      }
    });
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.fillRect(Math.round(x0), 0, Math.max(2, Math.round(h * 0.02)), h);
  }

  // ------------------------------------------------------------- audition
  /** Plays the opening phrase of the tune on one instrument. */
  private async hear(instrument: string): Promise<void> {
    this.stop();
    const token = ++this.token;
    if (!(await this.game.engine.unlock())) {
      this.status(this.t(TEXT.audioFail));
      return;
    }
    this.status(this.t(TEXT.rendering));
    try {
      const { sheet } = await this.loaded(this.state.tune);
      const shift = octaveShift(sheet, 76);
      const phrase = sheet.melody.filter((n) => n.beat >= sheet.intro && n.beat < sheet.intro + 8);
      const spb = 60 / sheet.bpm;
      const gated = isGated(instrument);
      const score: LightScore = {
        format: 'resonant-atlas-score',
        version: 1,
        id: `hear:${instrument}`,
        durationSec: 8 * spb + (gated ? 1.2 : 2.6),
        voices: [{ name: 'lead', timbre: instrument, gain: 1, pan: 0, send: 0.26 }],
        lead: 0,
        reverb: { wet: 0.2, room: 0.8, damp: 0.35 },
        notes: phrase.map((n) => [0, +(0.05 + (n.beat - sheet.intro) * spb).toFixed(4), +(n.dur * spb).toFixed(4), n.midi + shift, n.vel]),
        turns: [],
      };
      const music = await musicFromScore(this.game.engine, score);
      if (token !== this.token) return;
      const ctx = this.game.engine.ensure();
      const src = ctx.createBufferSource();
      src.buffer = music.track;
      src.connect(this.game.engine.musicGain);
      src.start();
      this.audition = src;
      const e = entryOf(CATALOG.instruments, instrument);
      this.status(`${this.t(TEXT.hear)}：${e.code} ${e.name[this.lang]}`);
      this.node.setAttribute('data-heard', instrument);
      src.onended = () => {
        src.disconnect();
        if (this.audition === src) {
          this.audition = null;
          this.status(this.t(TEXT.ready));
        }
      };
    } catch (err) {
      if (token === this.token) this.status(this.t(TEXT.loadFail) + String((err as Error).message ?? err));
    }
  }

  // ---------------------------------------------------------------- level
  /** Takes the current music into the real level, in practice mode. */
  private async playInLevel(): Promise<void> {
    this.stop();
    const token = ++this.token;
    this.setBusy(true);
    this.status(this.t(TEXT.rendering));
    try {
      const score = await this.currentScore();
      if (token !== this.token) return;
      this.game.lab = {
        levelId: this.state.tune,
        key: `${this.comboKey()}`,
        score,
        design: this.state.tap,
      };
      this.setBusy(false);
      await this.game.selectLevel(this.state.tune, true);
    } catch (err) {
      this.setBusy(false);
      if (token === this.token) this.status(this.t(TEXT.loadFail) + String((err as Error).message ?? err));
    }
  }
}
