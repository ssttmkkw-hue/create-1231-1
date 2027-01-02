/**
 * The map and camera test field: pick one way of hiding the road and one way of moving the camera,
 * then watch or play them on a level whose route is already known.
 */
import type { Game, TrialSpec } from '../game/game';
import { buildProfile } from '../core/profile';
import { buildRoute } from '../core/route';
import type { Chart } from '../core/types';
import { LEVELS } from '../levels';
import { CAM_IDS, planCamera, type CamId } from '../trial/cameras';
import { TIER_TEXT, TRIAL, TRIAL_LEVELS, type L, type TrialEntry } from '../trial/catalog';
import { measure, type Visibility } from '../trial/measure';
import { OCCL_IDS, planOcclusion, type OcclId, type Strength } from '../trial/plan';
import { SCENE_IDS, planScene, type SceneId } from '../trial/scene';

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
  title: { zh: '地图试验场', en: 'Map lab' },
  back: { zh: '返回', en: 'Back' },
  music: { zh: '🎵 音乐测试场', en: '🎵 Music lab' },
  intro: {
    zh: '现在的地图路面一直整条可见，镜头也基本不动。这里把“遮挡”和“镜头”各拆成十来种做法，都套在同一条已经熟悉的路线上：选一种遮挡、一种镜头，先看演示，再自己玩，觉得好的点 👍。路线和判定完全不变，变的只是看到的东西。',
    en: 'Today the whole road is always in sight and the camera hardly moves. Here occlusion and camera work are each split into a dozen approaches, all applied to a route you already know: pick one of each, watch the demo, then play it, and mark what you like with 👍. The route and the judging never change; only what you see does.',
  },
  honest: {
    zh: '这些做法在制作时没有任何人玩过。卡片上的数字是用射线算出来的“挡了多少”，不代表好不好玩——好不好要靠你试。',
    en: 'Nobody has played any of these. The numbers on the cards come from casting rays (how much is hidden); whether it is fun is for you to find out.',
  },
  level: { zh: '用哪一关的路线', en: 'Route to use' },
  occl: { zh: '遮挡与隐藏（D）', en: 'Hiding the road (D)' },
  cams: { zh: '镜头（E）', en: 'Camera (E)' },
  scenes: { zh: '场景互动（F）', en: 'The scene takes part (F)' },
  scenesNote: {
    zh: '这一组不是为了变难，而是让场景自己“动起来”：路是临时拼出来的、地面有落差、转角不一定是直角、路线会拐弯。规则层（路线、判定、点击时间）完全不变。做“落差”“转角”“拐弯”时射线测算不适用，下面的数字只按遮挡和镜头计算。',
    en: 'This group is not about difficulty: the scene itself comes alive — a road put together on the spot, ground that drops, corners that are not right angles, a route that curves. The rules (route, collision, tap times) do not change. The ray counts below ignore these and cover occlusion and camera only.',
  },
  mScene: { zh: '场景变化点', en: 'scene changes' },
  mJumps: { zh: '跳跃', en: 'jumps' },
  strength: { zh: '强度', en: 'Strength' },
  s1: { zh: '轻', en: 'Light' },
  s2: { zh: '中', en: 'Medium' },
  s3: { zh: '重', en: 'Strong' },
  method: { zh: '方法', en: 'Method' },
  tech: { zh: '技术', en: 'Technique' },
  watch: { zh: '留意', en: 'Watch for' },
  like: { zh: '喜欢', en: 'Like' },
  dislike: { zh: '不喜欢', en: 'Dislike' },
  guide: { zh: '显示引导标记（前方转角上的小菱形）', en: 'Show route markers (diamonds on the corners ahead)' },
  guideNote: {
    zh: '关掉更接近真实难度；开着可以先熟悉路线。',
    en: 'Off is closer to the real difficulty; on helps to learn the route first.',
  },
  options: { zh: '选项', en: 'Options' },
  feedback: { zh: '我的评价', en: 'My notes' },
  feedbackNote: { zh: '点 👍 / 👎 之后这里会汇总成一段文字，可以直接复制给我。', en: 'Your 👍 / 👎 marks are summed up here as text you can copy and send back.' },
  copy: { zh: '复制', en: 'Copy' },
  copied: { zh: '已复制', en: 'Copied' },
  none: { zh: '（还没有）', en: '(none yet)' },
  demo: { zh: '▶ 看演示（自动走）', en: '▶ Watch (plays itself)' },
  play: { zh: '自己玩', en: 'Play it' },
  playNote: { zh: '都在练习模式里进行，不计成绩、不耗能量；从关卡里返回会回到这里。', en: 'Both run in practice mode: no records, no energy. Leaving the level brings you back here.' },
  now: { zh: '当前组合', en: 'Now' },
  measuring: { zh: '测算中…', en: 'Measuring…' },
  loading: { zh: '载入中…', en: 'Loading…' },
  fail: { zh: '载入失败：', en: 'Could not load: ' },
  mHead: { zh: '方块被挡', en: 'head hidden' },
  mDim: { zh: '方块变暗', en: 'head dimmed' },
  mBlind: { zh: '盲转', en: 'blind turns' },
  mLongest: { zh: '最长看不到下一个转角', en: 'longest without the next corner' },
  mAhead: { zh: '前方可见转角', en: 'corners in sight' },
  mYaw: { zh: '最大偏转', en: 'max rotation' },
  mCuts: { zh: '硬切', en: 'cuts' },
  beats: { zh: '拍', en: 'beats' },
  rays: { zh: '射线测算（竖屏），不是试玩结果', en: 'counted by rays (portrait), not a play-test' },
} satisfies Record<string, L>;

interface MapLabState {
  level: string;
  occl: OcclId;
  occlStrength: Strength;
  cam: CamId;
  camStrength: Strength;
  scene: SceneId;
  sceneStrength: Strength;
  guide: boolean;
  votes: Record<string, 1 | -1>;
}

const STORE = 'resonant-atlas.maplab';

function loadState(): MapLabState {
  const d: MapLabState = { level: 'ode', occl: 'bridge', occlStrength: 2, cam: 'sections', camStrength: 2, scene: 'flat', sceneStrength: 2, guide: false, votes: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Partial<MapLabState> | null;
    if (!raw) return d;
    if ((TRIAL_LEVELS as readonly string[]).includes(raw.level ?? '')) d.level = raw.level!;
    if ((OCCL_IDS as readonly string[]).includes(raw.occl ?? '')) d.occl = raw.occl!;
    if ((CAM_IDS as readonly string[]).includes(raw.cam ?? '')) d.cam = raw.cam!;
    if ([1, 2, 3].includes(raw.occlStrength as number)) d.occlStrength = raw.occlStrength!;
    if ([1, 2, 3].includes(raw.camStrength as number)) d.camStrength = raw.camStrength!;
    if ((SCENE_IDS as readonly string[]).includes(raw.scene ?? '')) d.scene = raw.scene!;
    if ([1, 2, 3].includes(raw.sceneStrength as number)) d.sceneStrength = raw.sceneStrength!;
    if (typeof raw.guide === 'boolean') d.guide = raw.guide;
    if (raw.votes && typeof raw.votes === 'object') for (const [k, v] of Object.entries(raw.votes)) if (v === 1 || v === -1) d.votes[k] = v;
  } catch {
    /* a broken entry is ignored */
  }
  return d;
}

export class MapLab {
  readonly node: HTMLElement;
  private state = loadState();
  private charts = new Map<string, Promise<Chart>>();
  private repaint: (() => void)[] = [];
  private nowEl!: HTMLElement;
  private measureEl!: HTMLElement;
  private statusEl!: HTMLElement;
  private feedbackEl!: HTMLTextAreaElement;
  private buttons!: { demo: HTMLButtonElement; play: HTMLButtonElement };
  private token = 0;
  private timer = 0;
  private lastMeasure: Visibility | null = null;
  private lastCount = 0;
  private lastScene = { changes: 0, jumps: 0, tiles: false };

  constructor(
    private game: Game,
    private lang: Lang,
    private exit: () => void,
    private openMusic: () => void,
  ) {
    this.node = this.build();
    this.refresh();
    (window as unknown as { __maplab?: MapLab }).__maplab = this;
  }

  /** State for the browser tests (`window.__maplab`). */
  snapshot() {
    return { state: { ...this.state }, measure: this.lastMeasure, devices: this.lastCount, scene: this.lastScene, measuring: this.timer !== 0 };
  }

  dispose(): void {
    if ((window as unknown as { __maplab?: MapLab }).__maplab === this) delete (window as unknown as { __maplab?: MapLab }).__maplab;
    window.clearTimeout(this.timer);
    this.token++;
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

  private choose(change: () => void): void {
    change();
    this.persist();
    this.refresh();
  }

  private chart(id: string): Promise<Chart> {
    let p = this.charts.get(id);
    if (!p) {
      p = fetch(`levels/${id}/chart.json`).then((r) => {
        if (!r.ok) throw new Error(`chart HTTP ${r.status}`);
        return r.json() as Promise<Chart>;
      });
      p.catch(() => this.charts.delete(id));
      this.charts.set(id, p);
    }
    return p;
  }

  // ------------------------------------------------------------------ view
  private seg(id: string, options: { value: string | number; label: string }[], current: () => string | number, pick: (v: string | number) => void): HTMLElement {
    const box = el('div', { class: 'seg', id });
    const paint = () =>
      box.replaceChildren(
        ...options.map((o) => el('button', { type: 'button', class: current() === o.value ? 'on' : '', 'data-value': String(o.value), onclick: () => this.choose(() => pick(o.value)) }, o.label)),
      );
    paint();
    this.repaint.push(paint);
    return box;
  }

  private list(entries: TrialEntry[], kind: 'occl' | 'cam' | 'scene'): HTMLElement {
    const box = el('div', { class: 'lab-list' });
    const paint = () => {
      const s = this.state;
      box.replaceChildren(
        ...entries.map((e) => {
          const selected = (kind === 'occl' ? s.occl : kind === 'cam' ? s.cam : s.scene) === e.id;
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
                  paint();
                  this.paintFeedback();
                },
              },
              glyph,
            );
          const select = () =>
            this.choose(() => {
              if (kind === 'occl') s.occl = e.id as OcclId;
              else if (kind === 'cam') s.cam = e.id as CamId;
              else s.scene = e.id as SceneId;
            });
          const card = el(
            'div',
            { class: `lab-card${selected ? ' on' : ''}`, role: 'button', tabindex: 0, 'data-pick': `${kind}:${e.id}`, 'aria-pressed': selected ? 'true' : 'false' },
            el(
              'div',
              { class: 'lab-card-head' },
              el('span', { class: 'lab-code' }, e.code),
              el('span', { class: 'lab-name' }, e.name[this.lang]),
              el('div', { class: 'lab-actions' }, voteBtn(1, '👍', this.t(TEXT.like)), voteBtn(-1, '👎', this.t(TEXT.dislike))),
            ),
            el('span', { class: `lab-tier tier-${e.tier}` }, this.t(TIER_TEXT[e.tier])),
            el('p', {}, el('b', {}, `${this.t(TEXT.method)}　`), e.method[this.lang]),
            el('p', { class: 'tech' }, el('b', {}, `${this.t(TEXT.tech)}　`), e.tech[this.lang]),
            el('p', { class: 'tech' }, el('b', {}, `${this.t(TEXT.watch)}　`), e.watch[this.lang]),
          );
          card.addEventListener('click', select);
          card.addEventListener('keydown', (ev) => {
            if ((ev as KeyboardEvent).key === 'Enter') select();
          });
          return card;
        }),
      );
    };
    paint();
    this.repaint.push(paint);
    return box;
  }

  private build(): HTMLElement {
    const s = this.state;
    const btn = (id: string, label: string, fn: () => void, cls = 'btn') => el('button', { type: 'button', class: cls, id, onclick: fn }, label);
    const strengths = [
      { value: 1, label: this.t(TEXT.s1) },
      { value: 2, label: this.t(TEXT.s2) },
      { value: 3, label: this.t(TEXT.s3) },
    ];
    const levelSeg = this.seg(
      'maplab-levels',
      TRIAL_LEVELS.map((id) => ({ value: id, label: LEVELS.find((l) => l.id === id)?.name[this.lang] ?? id })),
      () => s.level,
      (v) => (s.level = String(v)),
    );
    const guide = el('button', { type: 'button', class: 'lab-follow', id: 'maplab-guide', onclick: () => this.choose(() => (s.guide = !s.guide)) });
    this.repaint.push(() => {
      guide.textContent = `${s.guide ? '☑' : '☐'} ${this.t(TEXT.guide)}`;
      guide.classList.toggle('on', s.guide);
    });
    this.nowEl = el('div', { class: 'lab-now', id: 'maplab-now' });
    this.measureEl = el('div', { class: 'lab-line', id: 'maplab-measure' });
    this.statusEl = el('span', { class: 'lab-status', id: 'maplab-status' });
    this.buttons = {
      demo: btn('maplab-demo', this.t(TEXT.demo), () => void this.start(true), 'btn primary'),
      play: btn('maplab-play', this.t(TEXT.play), () => void this.start(false), 'btn primary'),
    };
    const player = el(
      'div',
      { class: 'lab-player', 'data-ui': true },
      this.nowEl,
      this.measureEl,
      el('div', { class: 'lab-buttons' }, this.buttons.demo, this.buttons.play),
      el('div', { class: 'lab-small' }, this.t(TEXT.playNote), ' ', this.statusEl),
    );
    this.feedbackEl = el('textarea', { class: 'lab-feedback', id: 'maplab-feedback', readonly: true, rows: 5 });
    const copyBtn = btn('maplab-copy', this.t(TEXT.copy), () => {
      const done = () => {
        copyBtn.textContent = this.t(TEXT.copied);
        window.setTimeout(() => (copyBtn.textContent = this.t(TEXT.copy)), 1500);
      };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(this.feedbackEl.value).then(done, () => this.feedbackEl.select());
      else this.feedbackEl.select();
    });
    const strengthRow = (id: string, cur: () => Strength, set: (v: Strength) => void) =>
      el('div', { class: 'set-row' }, el('label', {}, this.t(TEXT.strength)), this.seg(id, strengths, cur, (v) => set(v as Strength)));

    return el(
      'div',
      { class: 'lab maplab', 'data-ui': true, id: 'maplab' },
      el('div', { class: 'lab-head' }, btn('maplab-back', `‹ ${this.t(TEXT.back)}`, () => this.exit(), 'chip-btn'), el('h1', {}, this.t(TEXT.title)), btn('maplab-music', this.t(TEXT.music), () => this.openMusic(), 'chip-btn')),
      el(
        'div',
        { class: 'lab-body' },
        el(
          'div',
          { class: 'lab-scroll' },
          el('p', { class: 'lab-intro' }, this.t(TEXT.intro)),
          el('p', { class: 'lab-intro warn' }, this.t(TEXT.honest)),
          el('h2', {}, this.t(TEXT.level)),
          levelSeg,
          el('h2', {}, this.t(TEXT.occl)),
          strengthRow(
            'maplab-occl-strength',
            () => s.occlStrength,
            (v) => (s.occlStrength = v),
          ),
          this.list(TRIAL.occl, 'occl'),
          el('h2', {}, this.t(TEXT.cams)),
          strengthRow(
            'maplab-cam-strength',
            () => s.camStrength,
            (v) => (s.camStrength = v),
          ),
          this.list(TRIAL.cams, 'cam'),
          el('h2', {}, this.t(TEXT.scenes)),
          el('p', { class: 'lab-intro' }, this.t(TEXT.scenesNote)),
          strengthRow(
            'maplab-scene-strength',
            () => s.sceneStrength,
            (v) => (s.sceneStrength = v),
          ),
          this.list(TRIAL.scenes, 'scene'),
          el('h2', {}, this.t(TEXT.options)),
          guide,
          el('p', { class: 'lab-intro' }, this.t(TEXT.guideNote)),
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

  private entries(): { occl: TrialEntry; cam: TrialEntry; scene: TrialEntry } {
    return { occl: TRIAL.occl.find((e) => e.id === this.state.occl)!, cam: TRIAL.cams.find((e) => e.id === this.state.cam)!, scene: TRIAL.scenes.find((e) => e.id === this.state.scene)! };
  }

  private strengthName(v: Strength): string {
    return this.t(v === 1 ? TEXT.s1 : v === 2 ? TEXT.s2 : TEXT.s3);
  }

  private comboText(): string {
    const s = this.state;
    const c = this.entries();
    const level = LEVELS.find((l) => l.id === s.level)?.name[this.lang] ?? s.level;
    return `${c.occl.code} ${c.occl.name[this.lang]}·${this.strengthName(s.occlStrength)} + ${c.cam.code} ${c.cam.name[this.lang]}·${this.strengthName(s.camStrength)}${s.scene === 'flat' ? '' : ` + ${c.scene.code} ${c.scene.name[this.lang]}·${this.strengthName(s.sceneStrength)}`} @ ${level}`;
  }

  private refresh(): void {
    for (const p of this.repaint) p();
    this.nowEl.textContent = `${this.t(TEXT.now)}: ${this.comboText()}`;
    this.paintFeedback();
    this.scheduleMeasure();
  }

  private paintFeedback(): void {
    const s = this.state;
    const all = [...TRIAL.occl, ...TRIAL.cams, ...TRIAL.scenes];
    const pick = (v: 1 | -1) => all.filter((e) => s.votes[e.code] === v).map((e) => `${e.code} ${e.name[this.lang]}`);
    const liked = pick(1);
    const disliked = pick(-1);
    this.feedbackEl.value = [
      this.t(TEXT.title),
      `👍 ${liked.length ? liked.join('、') : this.t(TEXT.none)}`,
      `👎 ${disliked.length ? disliked.join('、') : this.t(TEXT.none)}`,
      `${this.t(TEXT.now)}: ${this.comboText()}`,
    ].join('\n');
  }

  /** What the chosen pair hides, counted by rays a moment after the choice settles. */
  private scheduleMeasure(): void {
    window.clearTimeout(this.timer);
    const token = ++this.token;
    this.measureEl.textContent = this.t(TEXT.measuring);
    this.timer = window.setTimeout(() => {
      void this.chart(this.state.level).then(
        (chart) => {
          if (token !== this.token) return;
          const s = this.state;
          const route = buildRoute(chart);
          const profile = buildProfile(route);
          const occl = planOcclusion(s.occl, s.occlStrength, chart, route, profile);
          const m = measure(route, profile, occl, planCamera(s.cam, s.camStrength, chart, route));
          const scene = planScene(s.scene, s.sceneStrength, chart, route, profile);
          this.lastMeasure = m;
          this.lastCount = occl.count;
          this.lastScene = { changes: scene.count, jumps: scene.jumps, tiles: scene.tileRoad };
          this.timer = 0;
          const pct = (x: number) => `${Math.round(x * 100)}%`;
          const parts = [
            `${this.t(TEXT.mHead)} ${pct(m.headHidden)}`,
            m.headDimmed > 0.005 ? `${this.t(TEXT.mDim)} ${pct(m.headDimmed)}` : '',
            `${this.t(TEXT.mBlind)} ${m.blindTurns}/${m.turns}`,
            m.longestBlindBeats > 0.05 ? `${this.t(TEXT.mLongest)} ${m.longestBlindBeats.toFixed(1)} ${this.t(TEXT.beats)}` : '',
            `${this.t(TEXT.mAhead)} ${m.cornersAhead.toFixed(1)}`,
            m.maxYawDeg > 0.5 ? `${this.t(TEXT.mYaw)} ${Math.round(m.maxYawDeg)}°` : '',
            m.cuts ? `${this.t(TEXT.mCuts)} ${m.cuts}` : '',
            scene.count ? `${this.t(TEXT.mScene)} ${scene.count}` : '',
            scene.jumps ? `${this.t(TEXT.mJumps)} ${scene.jumps}` : '',
          ].filter(Boolean);
          this.measureEl.replaceChildren(el('span', { class: 'lab-stats' }, parts.join(' · ')), el('span', {}, `（${this.t(TEXT.rays)}）`));
        },
        (err) => {
          if (token !== this.token) return;
          this.timer = 0;
          this.measureEl.textContent = this.t(TEXT.fail) + String((err as Error).message ?? err);
        },
      );
    }, 120);
  }

  private async start(demo: boolean): Promise<void> {
    const s = this.state;
    const spec: TrialSpec = { levelId: s.level, occl: s.occl, occlStrength: s.occlStrength, cam: s.cam, camStrength: s.camStrength, scene: s.scene, sceneStrength: s.sceneStrength, guide: s.guide, demo };
    this.buttons.demo.disabled = this.buttons.play.disabled = true;
    this.statusEl.textContent = this.t(TEXT.loading);
    this.game.trial = spec;
    try {
      await this.game.selectLevel(s.level, true);
    } finally {
      this.buttons.demo.disabled = this.buttons.play.disabled = false;
      this.statusEl.textContent = '';
    }
  }
}
