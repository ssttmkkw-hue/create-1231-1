/**
 * Candidate tunes for future levels: listen, mark, download. The scores are in public/tunes (written
 * by tools/music/candidates.py); each is rendered here by the game's own synthesiser and played as
 * a perfect player would hear it, every tune note on time.
 */
import { musicFromScore, type LevelMusic } from '../audio/music';
import type { LightScore } from '../audio/synth';
import type { Game } from '../game/game';

type Lang = 'zh' | 'en';
type Child = Node | string | null | undefined | false;

interface Tune {
  id: string;
  zh: string;
  en: string;
  year: string;
  origin: string;
  checked: string;
  bpm: number;
  meter: string;
  key: string;
  timbre: string;
  mood: string;
  seconds: number;
  tuneNotes: number;
  notesPerSec: number;
  shortestGapMs: number;
}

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
  title: { zh: '候选曲试听', en: 'Candidate tunes' },
  back: { zh: '返回', en: 'Back' },
  intro: {
    zh: '给以后的关卡准备的十首候选旋律：都是大家熟悉、没有版权问题的曲子，按现在的八音盒风格编配（旋律 + 淡淡的分解和弦与低音）。点“播放”听的是“每个音都点准”时的效果；“下载”会保存一个 WAV 文件。',
    en: 'Ten candidate melodies for future levels, all familiar and in the public domain, arranged in the current music-box style. Play lets you hear every note on time; Download saves a WAV file.',
  },
  honest: {
    zh: '这些音频是程序合成的，制作时没有人听过；五首对着公开乐谱逐音核对过，其余是凭记忆写的（每张卡片上有标注）。好不好听、像不像，请你来判断。',
    en: 'These were synthesised by the program and nobody has listened to them. Five were checked note by note against a public score, the rest written from memory (each card says which).',
  },
  play: { zh: '▶ 播放', en: '▶ Play' },
  stop: { zh: '■ 停止', en: '■ Stop' },
  download: { zh: '⬇ 下载', en: '⬇ Download' },
  rendering: { zh: '合成中…', en: 'Rendering…' },
  audioFail: { zh: '声音没有启动，请再点一次。', en: 'Audio did not start; tap again.' },
  loadFail: { zh: '加载失败：', en: 'Failed: ' },
  source: { zh: '出处', en: 'Source' },
  checked: { zh: '核对', en: 'Checked' },
  feel: { zh: '感觉', en: 'Feel' },
  feedback: { zh: '我的选择', en: 'My picks' },
  feedbackNote: { zh: '给曲子点 👍 或 👎，下面会汇总成一段文字，复制后发给开发者。', en: 'Mark tunes with 👍 or 👎; the summary below can be copied and sent to the developer.' },
  copy: { zh: '复制', en: 'Copy' },
  copied: { zh: '已复制', en: 'Copied' },
  none: { zh: '（还没有标记）', en: '(nothing marked yet)' },
} as const;

const STORE = 'resonant-atlas.tunes';

/** 16-bit stereo WAV of an audio buffer plus a mono layer mixed onto both channels. */
function wavOf(track: AudioBuffer, stem: AudioBuffer): Blob {
  const n = track.length;
  const l = track.getChannelData(0);
  const r = track.getChannelData(1);
  const m = stem.getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + n * 4));
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + n * 4, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, track.sampleRate, true);
  view.setUint32(28, track.sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  text(36, 'data');
  view.setUint32(40, n * 4, true);
  const put = (at: number, v: number) => view.setInt16(at, Math.max(-32768, Math.min(32767, Math.round(v * 32767))), true);
  for (let i = 0; i < n; i++) {
    const s = i < m.length ? m[i] : 0;
    put(44 + i * 4, l[i] + s);
    put(46 + i * 4, r[i] + s);
  }
  return new Blob([view.buffer], { type: 'audio/wav' });
}

export class Tunes {
  readonly node: HTMLElement;
  private tunes: Tune[] = [];
  private votes: Record<string, number> = {};
  private music = new Map<string, Promise<LevelMusic>>();
  private sources: AudioBufferSourceNode[] = [];
  private playing: string | null = null;
  private token = 0;
  private listEl: HTMLElement;
  private feedbackEl: HTMLTextAreaElement;
  private statusEl: HTMLElement;

  constructor(
    private game: Game,
    private lang: Lang,
    private exit: () => void,
  ) {
    try {
      this.votes = JSON.parse(localStorage.getItem(STORE) ?? '{}') as Record<string, number>;
    } catch {
      this.votes = {};
    }
    this.listEl = el('div', { class: 'lab-list', id: 'tunes-list' });
    this.feedbackEl = el('textarea', { class: 'lab-feedback', id: 'tunes-feedback', readonly: true, rows: 5 });
    this.statusEl = el('p', { class: 'lab-intro', id: 'tunes-status' });
    const copy = el('button', { class: 'chip-btn', id: 'tunes-copy' }, this.t(TEXT.copy));
    copy.addEventListener('click', () => {
      void navigator.clipboard
        ?.writeText(this.feedbackEl.value)
        .then(() => (copy.textContent = this.t(TEXT.copied)))
        .catch(() => this.feedbackEl.select());
    });
    this.node = el(
      'div',
      { class: 'lab tunes', 'data-ui': true, id: 'tunes' },
      el('div', { class: 'lab-head' }, el('button', { class: 'chip-btn', id: 'tunes-back', onclick: () => this.leave() }, `‹ ${this.t(TEXT.back)}`), el('h1', {}, this.t(TEXT.title))),
      el(
        'div',
        { class: 'lab-body' },
        el(
          'div',
          { class: 'lab-scroll' },
          el('p', { class: 'lab-intro' }, this.t(TEXT.intro)),
          el('p', { class: 'lab-intro warn' }, this.t(TEXT.honest)),
          this.statusEl,
          this.listEl,
          el('h2', {}, this.t(TEXT.feedback)),
          el('p', { class: 'lab-intro' }, this.t(TEXT.feedbackNote)),
          this.feedbackEl,
          el('div', { class: 'lab-buttons' }, copy),
          el('div', { class: 'lab-spacer' }),
        ),
      ),
    );
    void this.load();
  }

  private t(x: { zh: string; en: string }): string {
    return x[this.lang];
  }

  private async load(): Promise<void> {
    try {
      const res = await fetch('./tunes/index.json');
      if (!res.ok) throw new Error(String(res.status));
      this.tunes = (await res.json()) as Tune[];
      this.paint();
    } catch (err) {
      this.statusEl.textContent = this.t(TEXT.loadFail) + String((err as Error).message ?? err);
    }
  }

  private musicOf(id: string): Promise<LevelMusic> {
    let p = this.music.get(id);
    if (!p) {
      p = (async () => {
        const res = await fetch(`./tunes/${id}/score.json`);
        if (!res.ok) throw new Error(String(res.status));
        return musicFromScore(this.game.engine, (await res.json()) as LightScore);
      })();
      p.catch(() => this.music.delete(id));
      this.music.set(id, p);
    }
    return p;
  }

  private paint(): void {
    this.listEl.replaceChildren(
      ...this.tunes.map((t, i) => {
        const on = this.playing === t.id;
        const vote = (v: number, icon: string) =>
          el('button', { class: `lab-vote${this.votes[t.id] === v ? ' on' : ''}`, 'data-vote': `${t.id}:${v}`, onclick: () => this.vote(t.id, v) }, icon);
        return el(
          'div',
          { class: `lab-card${on ? ' on' : ''}`, 'data-tune': t.id },
          el('div', { class: 'lab-card-head' }, el('span', { class: 'lab-code' }, `T${i + 1}`), el('b', { class: 'lab-name' }, this.lang === 'zh' ? t.zh : t.en), el('span', { class: 'lab-gap' }), vote(1, '👍'), vote(-1, '👎')),
          el('p', {}, `${this.lang === 'zh' ? t.en : t.zh} · ${t.year} · ${t.key} · ${t.meter} · ${t.bpm} BPM · ${Math.round(t.seconds)} s`),
          el('p', {}, el('b', {}, `${this.t(TEXT.feel)} `), t.mood),
          el('p', { class: 'tech' }, el('b', {}, `${this.t(TEXT.source)} `), t.origin),
          el('p', { class: 'tech' }, el('b', {}, `${this.t(TEXT.checked)} `), `${t.checked}；${t.tuneNotes} 个旋律音，平均每秒 ${t.notesPerSec} 个，最密处相隔 ${t.shortestGapMs} ms`),
          el(
            'div',
            { class: 'lab-buttons' },
            el('button', { class: 'chip-btn', 'data-play-tune': t.id, onclick: () => void (on ? this.stop(true) : this.play(t.id)) }, this.t(on ? TEXT.stop : TEXT.play)),
            el('button', { class: 'chip-btn', 'data-download': t.id, onclick: () => void this.download(t, i) }, this.t(TEXT.download)),
          ),
        );
      }),
    );
    const line = (v: number, icon: string) => {
      const names = this.tunes.filter((t) => this.votes[t.id] === v).map((t, _i) => `T${this.tunes.indexOf(t) + 1} ${t.zh}`);
      return names.length ? `${icon} ${names.join('、')}` : '';
    };
    this.feedbackEl.value = [line(1, '👍'), line(-1, '👎')].filter(Boolean).join('\n') || this.t(TEXT.none);
  }

  private vote(id: string, v: number): void {
    if (this.votes[id] === v) delete this.votes[id];
    else this.votes[id] = v;
    try {
      localStorage.setItem(STORE, JSON.stringify(this.votes));
    } catch {
      /* private mode: the marks last for this visit only */
    }
    this.paint();
  }

  private stop(repaint: boolean): void {
    this.token++;
    for (const s of this.sources) {
      s.onended = null;
      try {
        s.stop();
      } catch {
        /* not started */
      }
      s.disconnect();
    }
    this.sources = [];
    this.playing = null;
    if (repaint) {
      this.statusEl.textContent = '';
      this.paint();
    }
  }

  private async play(id: string): Promise<void> {
    this.stop(false);
    const token = ++this.token;
    if (!(await this.game.engine.unlock())) {
      this.statusEl.textContent = this.t(TEXT.audioFail);
      return;
    }
    this.playing = id;
    this.statusEl.textContent = this.t(TEXT.rendering);
    this.paint();
    try {
      const music = await this.musicOf(id);
      if (token !== this.token) return;
      const ctx = this.game.engine.ensure();
      const at = ctx.currentTime + 0.08;
      for (const buf of [music.track, music.melody()]) {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.game.engine.musicGain);
        src.start(at);
        this.sources.push(src);
      }
      this.statusEl.textContent = '';
      this.node.setAttribute('data-playing', id);
      this.sources[0].onended = () => {
        if (token === this.token) {
          this.node.removeAttribute('data-playing');
          this.stop(true);
        }
      };
    } catch (err) {
      if (token === this.token) {
        this.playing = null;
        this.statusEl.textContent = this.t(TEXT.loadFail) + String((err as Error).message ?? err);
        this.paint();
      }
    }
  }

  /** The file is named by number and id in plain letters: some browsers drop other characters from a download name. */
  private async download(t: Tune, i: number): Promise<void> {
    this.statusEl.textContent = this.t(TEXT.rendering);
    try {
      const music = await this.musicOf(t.id);
      const url = URL.createObjectURL(wavOf(music.track, music.melody()));
      const a = el('a', { href: url, download: `T${String(i + 1).padStart(2, '0')}-${t.id}.wav` });
      document.body.append(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      this.statusEl.textContent = '';
      this.node.setAttribute('data-downloaded', t.id);
    } catch (err) {
      this.statusEl.textContent = this.t(TEXT.loadFail) + String((err as Error).message ?? err);
    }
  }

  private leave(): void {
    this.stop(false);
    this.exit();
  }

  dispose(): void {
    this.stop(false);
  }

  snapshot() {
    return { tunes: this.tunes.length, playing: this.playing, votes: { ...this.votes }, rendered: this.music.size };
  }
}
