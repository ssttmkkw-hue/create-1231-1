import { planOcclusion, type OcclId, type Strength } from '../trial/plan';
import { planCamera, type CamId } from '../trial/cameras';
import { buildTrial, type TrialScene } from '../trial/build';
import { planScene, type SceneId } from '../trial/scene';
import { buildSceneView, type SceneView } from '../trial/sceneBuild';
import { bendEvents, jumpLift } from '../render/bend';
import * as THREE from 'three';
import { AudioEngine, Transport } from '../audio/engine';
import { loadMusic, musicFromScore, NotePlayer, trackMelodyGain, type LevelMusic, type TapDesign } from '../audio/music';
import type { LightScore } from '../audio/synth';
import { Sfx } from '../audio/sfx';
import { buildProfile, toUV, type RouteProfile } from '../core/profile';
import { buildRoute, isSupported, type Route } from '../core/route';
import { Sim, type FailAnalysis, type FailCause, type SimEvent } from '../core/sim';
import { StateMachine, type GameState } from '../core/state';
import { computeScore, gradeTiming, tapTendencyMs, type ScoreBreakdown, type TimingGrade } from '../core/scoring';
import { applyResult, loadSave, storeSave, type SaveData } from '../core/save';
import { msToNextCharge, settleEnergy, spendEnergy } from '../core/energy';
import { validateChart } from '../core/validate';
import type { Chart } from '../core/types';
import { bindGameInput, type InputBinding } from '../core/input';
import { LEVELS, levelById, type LevelDef } from '../levels';
import { CameraRig, type CameraMode } from '../render/camera';
import { disposeObject, sharedUniforms, type SharedUniforms } from '../render/geo';
import { atmosphere, tagMaterials } from '../render/atmosphere';
import { Ribbon } from '../render/ribbon';
import { Stage, WebGLUnavailableError } from '../render/stage';
import type { World } from '../worlds/types';
import { Head, Markers, Pickups, Ripples, Sparks } from './actors';

export interface ReadyInfo {
  level: LevelDef;
  chart: Chart;
  route: Route;
  practice: boolean;
}

export interface RunSummary {
  level: LevelDef;
  practice: boolean;
  assisted: boolean;
  cleared: boolean;
  cause: FailCause | null;
  analysis: FailAnalysis | null;
  progress: number;
  score: ScoreBreakdown;
  pickups: number;
  pickupsTotal: number;
  phraseIndex: number;
  /** Longest run of consecutive perfect/good turns. */
  bestStreak: number;
  /** Median signed tap error of the run (ms, + = late); null with too few taps to say. */
  tendencyMs: number | null;
  records: { newBestProgress: boolean; newBestScore: boolean; firstClear: boolean };
}

export interface HudState {
  progress: number;
  pickups: number;
  pickupsTotal: number;
  practice: boolean;
  phraseIndex: number;
  countdown: number | null;
  hint: 'tap' | null;
}

/** Everything the DOM layer needs to know; the game never touches the DOM itself. */
export interface UiHooks {
  onState(state: GameState, prev: GameState): void;
  onLoading(level: LevelDef, fraction: number, stage: 'chart' | 'audio' | 'world' | 'warmup'): void;
  onReady(info: ReadyInfo): void;
  onHud(h: HudState): void;
  /** One judged turn: its grade, signed error (ms, + = late) and the current clean streak. */
  onJudge(grade: TimingGrade, deltaMs: number, streak: number): void;
  onResult(r: RunSummary): void;
  onPauseReason(reason: 'user' | 'hidden' | 'audio' | 'stall'): void;
  onEnergyEmpty(): void;
  onError(kind: 'webgl' | 'audio' | 'load', detail: string): void;
  onToast(key: string): void;
  onDebug(text: string): void;
  onSaveChanged(): void;
}

interface Loaded {
  def: LevelDef;
  chart: Chart;
  route: Route;
  profile: RouteProfile;
  transport: Transport;
  music: LevelMusic;
  world: World;
  sim: Sim;
  ribbon: Ribbon;
  head: Head;
  pickups: Pickups;
  markers: Markers;
  sparks: Sparks;
  ripples: Ripples;
  uniforms: SharedUniforms;
  trial: TrialScene | null;
  trialSpec: TrialSpec | null;
  scene: SceneView | null;
}

/** The map and camera test field: while set, the level with that id is built with these experiments on top. */
export interface TrialSpec {
  levelId: string;
  occl: OcclId;
  occlStrength: Strength;
  cam: CamId;
  camStrength: Strength;
  /** How the scene itself takes part (assembled road, drops, angles, curves); 'flat' when unset. */
  scene?: SceneId;
  sceneStrength?: Strength;
  /** Show the route markers. */
  guide: boolean;
  /** Play by itself, to watch. */
  demo: boolean;
}

export interface DevOptions {
  enabled: boolean;
  autoplay: boolean;
  /** Random timing error (ms, uniform +/-) applied to autoplay taps. */
  autoplayErrorMs: number;
  clickTrack: boolean;
  overlay: boolean;
  /** Forces a render quality tier (automated tests on software GPUs). */
  quality: 'low' | 'medium' | 'high' | null;
  /** Disables the long-frame auto pause (screenshot runs on software GPUs only). */
  noStall: boolean;
  /** Constant camera offsets for framing experiments: pitch (deg), distance (x), yaw (deg). */
  cam: { pitch: number; dist: number; yaw: number } | null;
}

const STALL_MS = 250;


export class Game {
  readonly sm = new StateMachine();
  readonly engine = new AudioEngine();
  readonly sfx = new Sfx(this.engine);
  readonly save: SaveData;
  readonly saveRecovered: boolean;
  readonly dev: DevOptions;
  stage: Stage | null = null;
  private rig: CameraRig | null = null;
  private level: Loaded | null = null;
  /** Tune notes: what a tap plays. */
  readonly notes = new NotePlayer(this.engine);
  /** Rendered music of the most recent levels (rendering again takes about a second). */
  private music = new Map<string, LevelMusic>();
  /**
   * Music of the test lab: while set, the level with that id loads this score in place of its own
   * and taps follow this design. The chart, and so the route and the judging, stay the level's.
   */
  lab: { levelId: string; key: string; score: LightScore; design: TapDesign } | null = null;
  /** Experiments of the map test field; results made with them never count (practice mode). */
  trial: TrialSpec | null = null;
  /** Cache key of the music the loaded level plays (`lab:…` while it is the lab's). */
  /** How many coming corners are marked on the road right now. */
  private markerCount = 0;
  /** Height of the head above the road (a jump in the map test field). */
  private lastLift = 0;
  private musicKey = '';
  /** Next turn whose tune note has not been played yet. */
  private noteCursor = 0;
  private input: InputBinding | null = null;
  private loadToken = 0;
  private abort: AbortController | null = null;
  private practice = false;
  private assisted = false;
  private phraseIndex = 0;
  /** Song time at which the lead-in ends and the head moves (or resumes moving). */
  private goTime = 0;
  private viewSong = 0;
  private lastPerf = 0;
  private clockTime = 0;
  private resultRecorded = false;
  private endTimer = 0;
  private endShown = false;
  private respawnTimer = -1;
  private lastTapDeltaMs: number | null = null;
  private clickCursor = 0;
  private autoplayCursor = 0;
  private autoplayTimes: number[] = [];
  private judgedTurns = 0;
  private streak = 0;
  private bestStreak = 0;
  /** Visual-only offset that eases the head through the sideways slide of a pulled turn. */
  private slideX = 0;
  private slideZ = 0;
  private preview: { src: AudioBufferSourceNode; gain: GainNode; id: string; srcs: AudioBufferSourceNode[] } | null = null;
  private rafId = 0;
  private lastHud = '';
  private tutorialActive = false;
  private frameCount = 0;
  /** Exposed for automated browser tests and the debug overlay. */
  readonly metrics = { frames: 0, stalls: 0, maxFrameMs: 0, lateInputMs: 0, lastLoadMs: 0, lastRetryMs: 0, runs: 0, lastLoad: null as Record<string, number | boolean> | null };

  constructor(
    private canvas: HTMLCanvasElement,
    private ui: UiHooks,
  ) {
    const store = safeStorage();
    const { data, recovered } = loadSave(store, Date.now());
    this.save = data;
    this.saveRecovered = recovered;
    const q = new URLSearchParams(location.search);
    // Every test switch needs the explicit ?dev flag: normal play can never autoplay.
    const dev = q.has('dev');
    this.dev = {
      enabled: dev,
      autoplay: dev && q.get('auto') === '1',
      autoplayErrorMs: dev ? Number(q.get('err') ?? 0) || 0 : 0,
      clickTrack: dev && q.get('click') === '1',
      overlay: dev && q.get('overlay') !== '0',
      quality: (dev && ['low', 'medium', 'high'].includes(q.get('q') ?? '') ? q.get('q') : null) as 'low' | 'medium' | 'high' | null,
      noStall: dev && q.has('nostall'),
      cam: dev && q.has('cam')
        ? (() => {
            const [pitch, dist, yaw] = (q.get('cam') ?? '').split(',').map(Number);
            return { pitch: pitch || 0, dist: dist || 1, yaw: yaw || 0 };
          })()
        : null,
    };
    this.sm.onChange((next, prev) => this.ui.onState(next, prev));
    this.engine.onInterrupted = () => this.pause('audio');
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.pause('hidden');
    });
    window.addEventListener('pagehide', () => this.pause('hidden'));
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
    this.applySettings();
    this.rafId = requestAnimationFrame(this.loop);
  }

  // ------------------------------------------------------------------ setup
  private ensureStage(): Stage | null {
    if (this.stage) return this.stage;
    try {
      this.stage = new Stage(this.canvas);
    } catch (err) {
      this.ui.onError('webgl', err instanceof WebGLUnavailableError ? err.message : String(err));
      return null;
    }
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.pause('stall');
      this.ui.onError('webgl', 'context lost');
    });
    this.stage.configure(this.dev.quality ?? this.save.settings.quality, this.save.settings.bloom);
    this.resize();
    this.input = bindGameInput(
      document.body,
      (ms) => this.tap(ms),
      () => this.sm.state === 'playing' || this.sm.state === 'countdown',
    );
    return this.stage;
  }

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.stage?.resize(w, h);
    this.rig?.setAspect(w, h);
  }

  persist(): void {
    storeSave(safeStorage(), this.save);
    this.ui.onSaveChanged();
  }

  applySettings(): void {
    const s = this.save.settings;
    this.engine.setVolumes(s.musicVolume, s.sfxVolume, s.muted);
    this.stage?.configure(this.dev.quality ?? s.quality, s.bloom);
    if (this.level) {
      this.level.transport.latencyComp = this.latencyComp();
      this.level.uniforms.uSway.value = s.reducedMotion ? 0 : 1;
    }
  }

  get state(): GameState {
    return this.sm.state;
  }

  /** Output latency the transport compensates for (s): what the browser reports plus the calibrated offset. */
  latencyComp(): number {
    return this.engine.reportedLatency + this.save.settings.audioOffsetMs / 1000;
  }

  get energy() {
    this.save.energy = settleEnergy(this.save.energy, Date.now());
    return { charges: this.save.energy.charges, nextMs: msToNextCharge(this.save.energy, Date.now()) };
  }

  // ---------------------------------------------------------------- loading
  /** Called from a user gesture: unlocks audio, then loads chart, audio and world. */
  async selectLevel(id: string, practice: boolean): Promise<void> {
    const def = levelById(id);
    if (!def || !def.finished) return;
    if (this.sm.state !== 'title' && this.sm.state !== 'error') return;
    this.stopPreview();
    const t0 = performance.now();
    const token = ++this.loadToken;
    this.practice = practice;
    this.sm.send('SELECT');
    this.ui.onLoading(def, 0, 'chart');
    try {
      const unlocked = await this.engine.unlock();
      if (!unlocked) throw new AudioError('audio context could not start');
    } catch (err) {
      this.sm.send('LOAD_FAILED');
      this.ui.onError('audio', String(err));
      return;
    }
    const stage = this.ensureStage();
    if (!stage) {
      this.sm.send('LOAD_FAILED');
      return;
    }
    this.abort = new AbortController();
    const signal = this.abort.signal;
    try {
      // Chart, score and world code are fetched together; the score is rendered in a worker while
      // the world is built here.
      const lab = this.lab?.levelId === def.id ? this.lab : null;
      const musicKey = lab ? `lab:${lab.key}` : def.id;
      const timing = { chartMs: 0, worldCodeMs: 0, musicMs: 0, buildMs: 0, warmupMs: 0, musicCached: this.music.has(musicKey) };
      const chartP = fetch(`levels/${def.id}/chart.json`, { signal }).then(async (res) => {
        if (!res.ok) throw new Error(`chart HTTP ${res.status}`);
        const chart = (await res.json()) as Chart;
        const report = validateChart(chart);
        if (report.errors.length) throw new Error(`chart invalid: ${report.errors[0]}`);
        timing.chartMs = performance.now() - t0;
        return chart;
      });
      const musicP: Promise<LevelMusic> = this.music.has(musicKey)
        ? Promise.resolve(this.music.get(musicKey)!)
        : (lab ? musicFromScore(this.engine, lab.score, signal) : loadMusic(this.engine, `levels/${def.id}/score.json`, null, signal)).then((m) => {
            timing.musicMs = performance.now() - t0;
            return m;
          });
      const worldP = def.loadWorld().then((f) => {
        timing.worldCodeMs = performance.now() - t0;
        return f;
      });
      musicP.catch(() => {}); // reported below, once the chart is in
      worldP.catch(() => {});
      const chart = await chartP;
      if (token !== this.loadToken) return;
      this.ui.onLoading(def, 0.2, 'world');
      const factory = await worldP;
      await nextFrame();
      if (token !== this.loadToken) return;
      this.disposeLevel();
      const route = buildRoute(chart);
      const profile = buildProfile(route);
      const trialSpec = this.trial?.levelId === def.id ? { ...this.trial } : null;
      const occl = trialSpec ? planOcclusion(trialSpec.occl, trialSpec.occlStrength, chart, route, profile) : null;
      const camPlan = trialSpec ? planCamera(trialSpec.cam, trialSpec.camStrength, chart, route) : null;
      // decoy roads are scenery the world builds from cues; the chart object is this load's own copy
      if (occl) chart.cues.push(...occl.cues);
      const uniforms = sharedUniforms();
      uniforms.uSway.value = this.save.settings.reducedMotion ? 0 : 1;
      stage.resetLook();
      const tBuild = performance.now();
      const world = factory({ stage, chart, route, profile, quality: stage.quality, uniforms, clear: occl?.clear });
      const trial = occl ? buildTrial(occl, { fog: stage.scene.fog as THREE.Fog | null, road: world.road ?? null, groundY: world.groundY ?? -1 }) : null;
      const scenePlan = trialSpec?.scene && trialSpec.scene !== 'flat' ? planScene(trialSpec.scene, trialSpec.sceneStrength ?? 2, chart, route, profile) : null;
      const scene = scenePlan ? buildSceneView(scenePlan, route, { road: world.road ?? null }) : null;
      timing.buildMs = performance.now() - tBuild;
      this.ui.onLoading(def, 0.6, 'audio');
      const music = await musicP;
      if (token !== this.loadToken) {
        world.dispose();
        disposeObject(world.group);
        trial?.dispose();
        scene?.dispose();
        return;
      }
      if (music.score.turns.length !== chart.turns.length) throw new Error('score and chart disagree on the number of turns');
      this.remember(musicKey, music);
      this.musicKey = musicKey;
      this.ui.onLoading(def, 0.9, 'warmup');
      const transport = new Transport(this.engine, music.track);
      transport.latencyComp = this.latencyComp();
      const ribbon = new Ribbon({ colorA: world.ribbonColors[0], colorB: world.ribbonColors[1], halfWidth: route.headRadius * 0.8, light: stage.sunDir });
      const head = new Head(route.headRadius, world.headColor, world.ribbonColors[0], stage.sunDir);
      const pickups = new Pickups(route, world.pickupColor);
      const markers = new Markers(route, world.markerColor);
      const sparks = new Sparks();
      const ripples = new Ripples();
      const sim = new Sim(route);
      stage.scene.add(world.group, ribbon.group, head.group, pickups.mesh, markers.group, sparks.points, ripples.group);
      if (trial) stage.scene.add(trial.group);
      if (scene) {
        stage.scene.add(scene.group);
        scene.tagTrail(materialsOf(ribbon.group));
      }
      tagMaterials(stage.scene);
      // a bent picture is not where three expects it: nothing may be culled by its flat position
      if (scenePlan?.bends.length) stage.scene.traverse((o) => (o.frustumCulled = false));
      this.rig = new CameraRig(profile);
      this.rig.worldScale = world.cameraScale;
      this.rig.hero = world.hero ?? null;
      this.rig.setShots(camPlan?.keys ?? world.camera ?? [], (b) => route.tempo.beatToSec(b));
      if (camPlan) this.rig.style = { ...camPlan.style, follow: scenePlan?.follow || undefined };
      if (this.dev.cam) this.rig.bias = this.dev.cam;
      this.rig.setAspect(window.innerWidth, window.innerHeight);
      stage.setCamera(this.rig.camera);
      this.sfx.chord = def.sfxChord;
      this.notes.use(music);
      this.level = { def, chart, route, profile, transport, music, world, sim, ribbon, head, pickups, markers, sparks, ripples, uniforms, trial, trialSpec, scene };
      this.viewSong = route.startTime;
      this.phraseIndex = 0;
      this.placeAtStart();
      await nextFrame();
      if (token !== this.loadToken) return;
      // Warm-up: compile shaders and upload geometry before the first run.
      const tWarm = performance.now();
      this.renderFrame(0, performance.now());
      stage.renderer.compile(stage.scene, this.rig.camera);
      await nextFrame();
      timing.warmupMs = performance.now() - tWarm;
      this.metrics.lastLoadMs = performance.now() - t0;
      this.metrics.lastLoad = { ...timing, synthMs: music.timing.renderMs, synthInWorker: music.timing.inWorker, scoreBytes: music.timing.bytes };
      this.ui.onLoading(def, 1, 'warmup');
      this.sm.send('LOADED');
      this.ui.onReady({ level: def, chart, route, practice });
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return;
      if (token !== this.loadToken) return;
      this.sm.send('LOAD_FAILED');
      this.ui.onError('load', String((err as Error).message ?? err));
    }
  }

  private placeAtStart(fromTime?: number): void {
    const lv = this.level;
    if (!lv) return;
    lv.sim.reset(fromTime);
    lv.ribbon.reset();
    lv.pickups.reset(lv.sim.moveStart);
    lv.head.place(lv.sim.x, lv.sim.z);
    this.rig?.snap();
    this.viewSong = lv.sim.moveStart;
  }

  /** Keeps the rendered music of the two most recent levels (each is tens of megabytes of samples). */
  private remember(id: string, music: LevelMusic): void {
    this.music.delete(id);
    this.music.set(id, music);
    while (this.music.size > 2) this.music.delete(this.music.keys().next().value as string);
  }

  private disposeLevel(): void {
    const lv = this.level;
    if (!lv || !this.stage) return;
    lv.transport.dispose();
    this.stage.scene.remove(lv.world.group, lv.ribbon.group, lv.head.group, lv.pickups.mesh, lv.markers.group, lv.sparks.points, lv.ripples.group);
    lv.world.dispose();
    disposeObject(lv.world.group);
    if (lv.scene) {
      this.stage.scene.remove(lv.scene.group);
      lv.scene.dispose();
    }
    if (lv.trial) {
      this.stage.scene.remove(lv.trial.group);
      lv.trial.dispose();
    }
    lv.ribbon.dispose();
    lv.head.dispose();
    lv.pickups.dispose();
    lv.markers.dispose();
    lv.sparks.dispose();
    lv.ripples.dispose();
    this.level = null;
  }

  // -------------------------------------------------------------- run flow
  get phrases() {
    return this.level?.chart.phrases ?? [];
  }

  setPractice(on: boolean): void {
    // a level built with the test field's experiments is practice only: nothing made there counts
    this.practice = on || !!this.level?.trialSpec;
  }

  get isPractice(): boolean {
    return this.practice;
  }

  /** Begin an attempt from the ready screen, or retry after a fail/clear/pause. */
  begin(fromPhrase = 0): boolean {
    const lv = this.level;
    if (!lv) return false;
    const state = this.sm.state;
    if (state !== 'ready' && state !== 'failed' && state !== 'cleared' && state !== 'paused') return false;
    if (!this.engine.running) {
      void this.engine.unlock();
    }
    const assisted = this.dev.autoplay || !!lv.trialSpec?.demo;
    if (!this.practice && !assisted && !this.save.settings.freePlay) {
      const spent = spendEnergy(this.save.energy, Date.now());
      if (!spent) {
        this.ui.onEnergyEmpty();
        return false;
      }
      this.save.energy = spent;
      this.persist();
    }
    const t0 = performance.now();
    this.assisted = assisted;
    const phrase = this.practice ? Math.max(0, Math.min(fromPhrase, lv.chart.phrases.length - 1)) : 0;
    this.phraseIndex = phrase;
    const tempo = lv.route.tempo;
    const fromTime = phrase > 0 ? tempo.beatToSec(lv.chart.phrases[phrase].beat) : undefined;
    lv.transport.stop();
    this.placeAtStart(fromTime);
    const spb = 60 / tempo.bpmAtBeat(lv.chart.phrases[phrase].beat);
    const audioFrom = fromTime === undefined ? 0 : Math.max(0, fromTime - 4 * spb);
    lv.sim.setClock(audioFrom - 1);
    lv.transport.latencyComp = this.latencyComp();
    this.notes.use(lv.music);
    this.applyTapDesign(lv);
    this.noteCursor = lv.route.turnTimes.findIndex((t) => t > lv.sim.moveStart + 1e-6);
    if (this.noteCursor < 0) this.noteCursor = lv.route.turnTimes.length;
    lv.transport.start(audioFrom, 0.1);
    this.goTime = lv.sim.moveStart;
    this.viewSong = audioFrom;
    this.resultRecorded = false;
    this.endTimer = 0;
    this.endShown = false;
    this.respawnTimer = -1;
    this.lastTapDeltaMs = null;
    this.judgedTurns = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.slideX = 0;
    this.slideZ = 0;
    lv.ripples.clear();
    this.clickCursor = lv.route.turnTimes.findIndex((t) => t > audioFrom);
    if (this.clickCursor < 0) this.clickCursor = lv.route.turnTimes.length;
    this.autoplayTimes = lv.route.turnTimes
      .filter((t) => t > lv.sim.moveStart + 1e-6)
      .map((t) => t + (Math.random() * 2 - 1) * (this.dev.autoplayErrorMs / 1000));
    this.autoplayCursor = 0;
    this.tutorialActive = lv.def.order === 1 && !this.practice && !this.save.settings.tutorialSeen;
    this.lastPerf = 0;
    this.metrics.runs++;
    this.sm.send(state === 'ready' ? 'START' : 'RETRY');
    this.metrics.lastRetryMs = performance.now() - t0;
    return true;
  }

  pause(reason: 'user' | 'hidden' | 'audio' | 'stall' = 'user'): void {
    const lv = this.level;
    if (!lv) return;
    if (this.sm.state !== 'playing' && this.sm.state !== 'countdown') return;
    lv.transport.stop(0.04);
    this.sm.send('PAUSE');
    this.ui.onPauseReason(reason);
  }

  /** Resume with a three-beat count-in; the simulation continues from exactly where it stopped. */
  resume(): void {
    const lv = this.level;
    if (!lv || this.sm.state !== 'paused') return;
    void this.engine.unlock().then((ok) => {
      if (!ok || this.sm.state !== 'paused' || !this.level) return;
      const ctx = this.engine.ensure();
      const resumeAt = Math.max(lv.sim.time, lv.sim.moveStart - 4);
      const beat = lv.route.tempo.secToBeat(Math.max(resumeAt, lv.route.startTime));
      const spb = 60 / lv.route.tempo.bpmAtBeat(beat);
      const moving = lv.sim.time >= lv.sim.moveStart;
      const lead = moving ? spb * 3 : 0.1;
      if (moving) for (let i = 0; i < 3; i++) this.sfx.tick(ctx.currentTime + 0.02 + i * spb, i === 2);
      lv.transport.latencyComp = this.latencyComp();
      this.applyTapDesign(lv);
      lv.transport.start(resumeAt, lead + 0.02);
      this.goTime = moving ? resumeAt : lv.sim.moveStart;
      this.lastPerf = 0;
      this.sm.send('RESUME');
    });
  }

  exitToTitle(): void {
    this.loadToken++;
    this.abort?.abort();
    if (this.level) this.level.transport.stop(0.08);
    this.sm.send('EXIT');
    // Free GPU memory when leaving a level; audio buffers stay cached for instant return.
    this.disposeLevel();
  }

  private tap(perfMs: number): void {
    const lv = this.level;
    if (!lv || this.sm.state !== 'playing' || this.assisted) return;
    const t = lv.transport.songTimeAtPerf(perfMs) - this.save.settings.inputOffsetMs / 1000;
    lv.sim.queueInput(t);
    lv.head.flash(0.7);
    this.playTapNote(lv, t);
  }

  /** What a tap does in this run: the lab's choice while its music is loaded, else the player's setting. */
  private tapDesign(lv: Loaded): TapDesign {
    if (this.lab && this.musicKey === `lab:${this.lab.key}` && lv.def.id === this.lab.levelId) return this.lab.design;
    return this.save.settings.melody === 'track' ? 'track' : 'tap';
  }

  private applyTapDesign(lv: Loaded): void {
    const d = this.tapDesign(lv);
    this.notes.design = d;
    const share = trackMelodyGain(d);
    lv.transport.melody = share > 0 ? lv.music.melody() : null;
    lv.transport.melodyGain = share;
  }

  /**
   * The tap plays the tune: the note of the turn it answers sounds at once, in the colour of the
   * track's own tune. Notes are taken in order, so a stray tap can only ever play the next one.
   */
  private playTapNote(lv: Loaded, songTime: number): void {
    if (this.notes.design === 'track') return;
    const times = lv.route.turnTimes;
    // a turn that is long past was never answered (practice respawn, checkpoint): skip it
    while (this.noteCursor < times.length - 1 && times[this.noteCursor] < songTime - 0.3 && times[this.noteCursor + 1] - songTime < songTime - times[this.noteCursor]) {
      this.noteCursor++;
    }
    if (this.noteCursor >= times.length) return;
    const index = this.noteCursor++;
    this.notes.tap(index, lv.transport.audioTimeForSong(times[index]), songTime - times[index]);
  }

  /** Developer autoplay: its taps are known ahead, so their notes are scheduled sample-accurately. */
  private scheduleAutoNotes(lv: Loaded): void {
    if (this.notes.design === 'track') return;
    const ahead = lv.transport.scheduledSongTime() + 0.3;
    const first = lv.route.turnTimes.length - this.autoplayTimes.length;
    while (this.noteCursor < lv.route.turnTimes.length) {
      const t = this.autoplayTimes[this.noteCursor - first];
      if (t === undefined || t > ahead) break;
      this.notes.tap(this.noteCursor++, lv.transport.audioTimeForSong(t), 0, true);
    }
  }

  // ------------------------------------------------------------- main loop
  private loop = (perfMs: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    const lv = this.level;
    if (!lv || !this.stage || !this.rig) return;
    const state = this.sm.state;
    const dtMs = this.lastPerf ? perfMs - this.lastPerf : 16.7;
    this.lastPerf = perfMs;
    const dt = Math.min(0.1, dtMs / 1000);
    this.clockTime += dt;
    this.metrics.frames++;

    if (state === 'playing' || state === 'countdown') {
      if (dtMs > STALL_MS && !this.dev.noStall) {
        // A long stall: never advance through it, pause safely where the sim stopped.
        this.metrics.stalls++;
        this.stage.relieve();
        this.pause('stall');
      } else if (!this.engine.running) {
        this.pause('audio');
      } else {
        this.metrics.maxFrameMs = Math.max(this.metrics.maxFrameMs, dtMs);
        lv.transport.tick(perfMs);
        const songNow = lv.transport.songTimeAtPerf(perfMs);
        this.viewSong = songNow;
        if (state === 'countdown' && songNow >= this.goTime) this.sm.send('GO');
        if (this.sm.state === 'playing') this.advance(lv, songNow);
        if (this.dev.clickTrack) this.scheduleClicks(lv);
      }
    } else if (state === 'cleared') {
      // The music rings out; scenery keeps following the transport.
      lv.transport.tick(perfMs);
      if (lv.transport.playing && this.engine.running) this.viewSong = lv.transport.songTimeAtPerf(perfMs);
      this.endTimer += dt;
      if (!this.endShown && this.endTimer > 2.6) {
        this.endShown = true;
        this.emitResult(lv, true);
      }
    } else if (state === 'failed') {
      this.endTimer += dt;
      if (this.practice && this.respawnTimer >= 0) {
        this.respawnTimer -= dt;
        if (this.respawnTimer < 0) this.begin(this.checkpointFor(lv, lv.sim.time));
      } else if (!this.endShown && this.endTimer > 0.55) {
        this.endShown = true;
        this.emitResult(lv, false);
      }
    }
    this.renderFrame(dt, perfMs);
    this.stage.adapt(dtMs, state === 'playing' || state === 'ready' || state === 'countdown');
  };

  private advance(lv: Loaded, songNow: number): void {
    const inputLag = Math.max(0, this.save.settings.inputOffsetMs / 1000);
    const target = songNow - inputLag;
    if (this.assisted) {
      this.scheduleAutoNotes(lv);
      while (this.autoplayCursor < this.autoplayTimes.length && this.autoplayTimes[this.autoplayCursor] <= target + 0.05) {
        lv.sim.queueInput(this.autoplayTimes[this.autoplayCursor++]);
      }
    }
    const events = lv.sim.advanceTo(target);
    this.metrics.lateInputMs = Math.max(this.metrics.lateInputMs, lv.sim.lateInputClampSec * 1000);
    for (const ev of events) this.handle(lv, ev);
  }

  private handle(lv: Loaded, ev: SimEvent): void {
    switch (ev.type) {
      case 'turn':
        if (ev.deltaSec !== null) {
          this.lastTapDeltaMs = ev.deltaSec * 1000;
          this.judgedTurns++;
          if (this.tutorialActive && this.judgedTurns >= 4) {
            this.tutorialActive = false;
            this.save.settings.tutorialSeen = true;
            this.persist();
          }
        }
        {
          const grade = gradeTiming(ev.deltaSec);
          const strength = grade === 'perfect' ? 1 : grade === 'good' ? 0.6 : grade === 'ok' ? 0.3 : 0.15;
          if (ev.deltaSec !== null) {
            this.streak = grade === 'perfect' || grade === 'good' ? this.streak + 1 : 0;
            this.bestStreak = Math.max(this.bestStreak, this.streak);
            if (this.save.settings.showJudge) this.ui.onJudge(grade, ev.deltaSec * 1000, this.streak);
          }
          // The resonance pull moves the head sideways at the turn; ease into it on screen.
          this.slideX -= ev.pullX;
          this.slideZ -= ev.pullZ;
          const tint = grade === 'perfect' ? 0xfff2c4 : lv.world.markerColor;
          lv.ripples.spawn(ev.x, ev.z, tint, strength);
          lv.sparks.burst(ev.x, 0.2, ev.z, tint, Math.round(3 + strength * 9), 1.3 + strength * 0.9);
          lv.head.flash(0.4 + strength * 0.6);
          lv.head.turn();
        }
        break;
      case 'pickup': {
        const p = lv.route.pickups[ev.id];
        lv.pickups.take(ev.id);
        lv.sparks.burst(p.x, 0.6, p.z, lv.world.pickupColor, 16, 2.8);
        // not on top of a tune note; it adds a tone of the chord sounding there
        if (!lv.route.turnTimes.some((t) => Math.abs(t - ev.t) < 0.09)) this.notes.sparkle(ev.t);
        break;
      }
      case 'fail': {
        if (!this.sm.send('FAIL')) break;
        lv.transport.stop(0.16);
        this.sfx.fail();
        lv.head.place(ev.x, ev.z);
        lv.head.startFall(lv.sim.axis, lv.route.speed.speedAt(ev.t), ev.cause === 'obstacle');
        this.viewSong = ev.t;
        this.endTimer = 0;
        this.endShown = false;
        this.record(lv, false);
        this.respawnTimer = this.practice ? 0.9 : -1;
        if (this.practice) this.ui.onToast('practiceRespawn');
        break;
      }
      case 'clear': {
        if (!this.sm.send('CLEAR')) break;
        this.endTimer = 0;
        this.endShown = false;
        this.record(lv, true);
        this.notes.flourish();
        break;
      }
      case 'ignored':
        break;
    }
  }

  private checkpointFor(lv: Loaded, songTime: number): number {
    const beat = lv.route.tempo.secToBeat(songTime);
    let idx = 0;
    lv.chart.phrases.forEach((p, i) => {
      if (p.checkpoint && p.beat <= beat + 1e-6) idx = i;
    });
    return Math.max(idx, this.phraseIndex);
  }

  private progressOf(lv: Loaded): number {
    const r = lv.route;
    return Math.min(1, Math.max(0, (lv.sim.time - r.startTime) / (r.finishTime - r.startTime)));
  }

  private lastSummary: RunSummary | null = null;

  /** Record the result exactly once per run (guards against finish/fail/retry races). */
  private record(lv: Loaded, cleared: boolean): void {
    if (this.resultRecorded) return;
    this.resultRecorded = true;
    const progress = cleared ? 1 : this.progressOf(lv);
    const score = computeScore({
      progress,
      cleared,
      pickupsCollected: lv.sim.collected.size,
      pickupsTotal: lv.route.pickups.length,
      judgements: lv.sim.judgements,
    });
    let records = { newBestProgress: false, newBestScore: false, firstClear: false };
    if (!this.assisted) {
      records = applyResult(this.save, {
        levelId: lv.def.id,
        practice: this.practice,
        progress,
        score: score.total,
        pickups: lv.sim.collected.size,
        cleared,
      });
      this.persist();
    }
    this.lastSummary = {
      level: lv.def,
      practice: this.practice,
      assisted: this.assisted,
      cleared,
      cause: lv.sim.fail?.cause ?? null,
      analysis: lv.sim.fail?.analysis ?? null,
      progress,
      score,
      pickups: lv.sim.collected.size,
      pickupsTotal: lv.route.pickups.length,
      phraseIndex: this.checkpointFor(lv, lv.sim.time),
      bestStreak: this.bestStreak,
      tendencyMs: this.assisted ? null : tapTendencyMs(lv.sim.judgements),
      records,
    };
  }

  private emitResult(_lv: Loaded, _cleared: boolean): void {
    if (this.lastSummary) this.ui.onResult(this.lastSummary);
  }

  get summary(): RunSummary | null {
    return this.lastSummary;
  }

  private scheduleClicks(lv: Loaded): void {
    const ctx = this.engine.ctx;
    if (!ctx) return;
    const times = lv.route.turnTimes;
    const horizon = lv.transport.scheduledSongTime() + 0.25;
    while (this.clickCursor < times.length && times[this.clickCursor] <= horizon) {
      const when = lv.transport.audioTimeForSong(times[this.clickCursor]);
      if (when > ctx.currentTime) this.sfx.click(when, this.clickCursor % 4 === 0);
      this.clickCursor++;
    }
  }

  // --------------------------------------------------------------- render
  private renderFrame(dt: number, perfMs: number): void {
    const lv = this.level;
    const stage = this.stage;
    const rig = this.rig;
    if (!lv || !stage || !rig) return;
    const state = this.sm.state;
    const s = this.save.settings;
    const song = this.viewSong;
    const tempo = lv.route.tempo;
    const beat = tempo.secToBeat(song);
    const beatPhase = beat - Math.floor(beat);
    const pulse = s.reducedMotion ? 0 : Math.exp(-beatPhase * 5);

    // Head: interpolated sim state while alive (plus an optional purely visual lead).
    let hx = lv.sim.x;
    let hz = lv.sim.z;
    if (state === 'playing') {
      const p = lv.sim.renderPosition(song - Math.max(0, s.inputOffsetMs / 1000));
      hx = p.x;
      hz = p.z;
      const lead = (s.visualOffsetMs / 1000) * lv.route.speed.speedAt(song);
      if (lead > 0) {
        if (lv.sim.axis === 0) hx += lead;
        else hz += lead;
      }
      const ease = Math.exp(-dt * 26);
      this.slideX *= ease;
      this.slideZ *= ease;
      hx += this.slideX;
      hz += this.slideZ;
      lv.head.group.position.set(hx, 0, hz);
    } else if (state === 'cleared') {
      // Glide on to the end of the finish pad, slowing to rest (cosmetic).
      const last = lv.route.segments[lv.route.segments.length - 1];
      const speed = lv.route.speed.speedAt(lv.route.finishTime);
      const tSince = Math.max(0, song - lv.route.finishTime);
      const padLen = Math.max(0.1, (last.axis === 0 ? last.x1 - lv.sim.x : last.z1 - lv.sim.z) - 0.4);
      const glide = padLen * (1 - Math.exp((-speed * tSince) / padLen));
      hx = lv.sim.x + (last.axis === 0 ? glide : 0);
      hz = lv.sim.z + (last.axis === 1 ? glide : 0);
      lv.head.group.position.set(hx, 0, hz);
    } else if (state === 'failed') {
      hx = lv.sim.x;
      hz = lv.sim.z;
    }
    lv.head.update(dt, pulse);
    if (state !== 'failed') lv.ribbon.update(lv.sim.trail, { x: hx, z: hz }, lv.sim.axis);

    const [headU, headV] = toUV(hx, hz);
    const lift = lv.scene ? jumpLift(headU) : 0;
    if (lv.scene) lv.head.raise(lift);
    this.lastLift = lift;
    const mode: CameraMode = state === 'cleared' ? 'outro' : state === 'failed' ? 'fail' : state === 'ready' ? 'preview' : 'play';
    // The camera follows the journey distance, which is a function of song time only.
    const camU = state === 'failed' || state === 'cleared' ? headU : lv.profile.uAtTime(Math.max(song, lv.sim.moveStart));
    rig.update(dt, camU, mode, s.reducedMotion, song);
    stage.aimSun(rig.flat, 36 * lv.world.cameraScale);

    // tall scenery on the near side of the head dissolves; the closing vista shows everything
    atmosphere.cutU = state === 'cleared' ? -1e6 : headU;
    atmosphere.cutV = headV;
    stage.skyUniforms.uTime.value = this.clockTime;
    lv.uniforms.uSong.value = song;
    lv.uniforms.uTime.value = this.clockTime;
    lv.uniforms.uPulse.value = pulse;
    lv.world.update({
      songTime: song,
      beat,
      time: this.clockTime,
      dt,
      headX: hx,
      headZ: hz,
      headU,
      cameraPos: rig.camera.position,
      reducedMotion: s.reducedMotion,
      cleared: state === 'cleared',
    });
    lv.trial?.update({ headX: hx, headZ: hz, headU, cameraPos: rig.camera.position, cleared: state === 'cleared' });
    lv.scene?.update(headU, state === 'cleared');
    // the head is a lamp: brighter on the beat, out when it falls
    atmosphere.lamp.set(hx, 0.75, hz);
    atmosphere.lampColor.set(lv.world.headColor);
    atmosphere.lampPower = state === 'failed' ? 0 : 1.5 + pulse * 0.7;
    // light surges through the air as a new phrase begins, then settles over a couple of seconds
    if (!s.reducedMotion) {
      let since = Infinity;
      for (const ph of lv.chart.phrases) {
        const t = tempo.beatToSec(ph.beat);
        if (t <= song) since = song - t;
      }
      const surge = Math.min(1, since * 6) * Math.exp(-since * 1.1);
      atmosphere.glowAmount *= 1 + 0.45 * surge;
      atmosphere.rimAmount *= 1 + 0.35 * surge;
    }
    lv.pickups.update(this.clockTime, hx, hz);
    const showMarkers = state === 'playing' || state === 'countdown' || state === 'ready' || state === 'paused';
    const guide = this.practice || this.tutorialActive;
    // levels that mislead the eye show no route preview outside practice
    const count = !showMarkers ? 0 : lv.trialSpec ? (lv.trialSpec.guide ? 3 : 0) : this.practice || this.tutorialActive ? 4 : s.routePreview && !lv.chart.meta.noPreview ? 3 : 0;
    this.markerCount = count;
    lv.markers.update(lv.sim.firstUnjudged, count, song, pulse, guide);
    lv.sparks.update(dt);
    lv.ripples.update(dt);
    stage.render();
    this.pushHud(lv, song, state);
    if (this.dev.overlay && (this.frameCount++ & 3) === 0) this.pushDebug(lv, song, perfMs);
  }

  private pushHud(lv: Loaded, song: number, state: GameState): void {
    const r = lv.route;
    let countdown: number | null = null;
    if (state === 'countdown') {
      const spb = 60 / r.tempo.bpmAtBeat(r.tempo.secToBeat(Math.max(this.goTime, r.startTime)));
      const n = Math.ceil((this.goTime - song) / spb - 1e-3);
      countdown = n >= 1 && n <= 4 ? n : null;
    }
    const progress = Math.min(1, Math.max(0, (Math.min(song, lv.sim.alive ? song : lv.sim.time) - r.startTime) / (r.finishTime - r.startTime)));
    const h: HudState = {
      progress: state === 'cleared' ? 1 : progress,
      pickups: lv.sim.collected.size,
      pickupsTotal: this.practice ? lv.sim.availablePickups : r.pickups.length,
      practice: this.practice,
      phraseIndex: this.checkpointFor(lv, Math.max(song, lv.sim.moveStart)),
      countdown,
      hint: this.tutorialActive && (state === 'countdown' || state === 'playing') ? 'tap' : null,
    };
    const key = `${Math.round(h.progress * 500)}|${h.pickups}|${h.pickupsTotal}|${h.practice}|${h.phraseIndex}|${h.countdown}|${h.hint}`;
    if (key !== this.lastHud) {
      this.lastHud = key;
      this.ui.onHud(h);
    }
  }

  private pushDebug(lv: Loaded, song: number, _perfMs: number): void {
    const r = lv.route;
    const beat = r.tempo.secToBeat(song);
    const bar = Math.floor(beat / lv.chart.meter.beatsPerBar) + 1;
    const inBar = (((beat % lv.chart.meter.beatsPerBar) + lv.chart.meter.beatsPerBar) % lv.chart.meter.beatsPerBar) + 1;
    const next = r.corners[lv.sim.firstUnjudged];
    const st = this.stage!.stats;
    const lines = [
      `state ${this.sm.state}${this.practice ? ' (practice)' : ''}${this.assisted ? ' (autoplay)' : ''}`,
      `song ${song.toFixed(3)} s   bar ${bar} beat ${inBar.toFixed(2)}`,
      `next turn ${next ? ((next.t - song) * 1000).toFixed(0) + ' ms' : '-'}   tol ±${next ? (next.toleranceSec * 1000).toFixed(0) : '-'} ms`,
      `last input offset ${this.lastTapDeltaMs === null ? '-' : this.lastTapDeltaMs.toFixed(1) + ' ms'}`,
      `speed ${r.speed.speedAt(song).toFixed(2)} u/s   pos ${lv.sim.x.toFixed(2)}, ${lv.sim.z.toFixed(2)}  axis ${lv.sim.axis ? 'Z' : 'X'}`,
      `supported ${isSupported(r.rects, lv.sim.x, lv.sim.z)}   alive ${lv.sim.alive}   pickups ${lv.sim.collected.size}/${r.pickups.length}`,
      `audio drift ${lv.transport.driftMs.toFixed(2)} ms  snaps ${lv.transport.clockSnaps}  music ${lv.music.level.rmsDb.toFixed(1)} dB rms, peak ${lv.music.level.peakDb.toFixed(1)} dB`,
      `latency: reported ${(this.engine.reportedLatency * 1000).toFixed(1)} ms + calibrated ${this.save.settings.audioOffsetMs} ms`,
      `frame ${st.frameMs.toFixed(1)} ms  dpr ${st.dpr.toFixed(2)}  calls ${st.calls}  tris ${(st.triangles / 1000).toFixed(0)}k  q ${this.stage!.quality}`,
      `late input clamp ${this.metrics.lateInputMs.toFixed(1)} ms   stalls ${this.metrics.stalls}`,
    ];
    this.ui.onDebug(lines.join('\n'));
  }

  // ---------------------------------------------------------- track preview
  /** Short excerpt for the title screen (requires a user gesture; fetched on demand). */
  async togglePreview(id: string): Promise<boolean> {
    if (this.preview?.id === id) {
      this.stopPreview();
      return false;
    }
    this.stopPreview();
    const def = levelById(id);
    if (!def || !def.finished) return false;
    if (!(await this.engine.unlock())) return false;
    let music = this.music.get(id);
    if (!music) {
      try {
        music = await loadMusic(this.engine, `levels/${id}/score.json`, null);
        this.remember(id, music);
      } catch {
        return false;
      }
    }
    if (this.sm.state !== 'title') return false;
    const ctx = this.engine.ensure();
    const gain = ctx.createGain();
    const t = ctx.currentTime + 0.03;
    const from = Math.max(0, Math.min(music.track.duration * 0.42, music.track.duration - 16));
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + 0.6);
    gain.gain.setValueAtTime(1, t + 12);
    gain.gain.linearRampToValueAtTime(0, t + 14);
    gain.connect(this.engine.musicGain);
    // the preview plays the whole tune: backing and tune notes started in the same instant
    const srcs = [music.track, music.melody()].map((buffer) => {
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(gain);
      node.start(t, from, 14.2);
      return node;
    });
    const src = srcs[0];
    const mine = { src, gain, id, srcs };
    src.onended = () => {
      if (this.preview === mine) {
        this.preview = null;
        this.ui.onToast('previewEnded');
      }
    };
    this.preview = mine;
    return true;
  }

  stopPreview(): void {
    const p = this.preview;
    if (!p) return;
    this.preview = null;
    p.src.onended = null;
    for (const node of p.srcs) {
      try {
        node.stop();
      } catch {
        /* already stopped */
      }
      node.disconnect();
    }
    p.gain.disconnect();
  }

  get previewingId(): string | null {
    return this.preview?.id ?? null;
  }

  /** Snapshot for automated tests. */
  snapshot() {
    const lv = this.level;
    return {
      state: this.sm.state,
      level: lv?.def.id ?? null,
      practice: this.practice,
      song: this.viewSong,
      /** Song time right now from the audio clock (viewSong is the last rendered frame's). */
      songNow: lv && lv.transport.playing ? lv.transport.songTimeAtPerf(performance.now()) : this.viewSong,
      epochMs: performance.timeOrigin + performance.now(),
      alive: lv?.sim.alive ?? null,
      cleared: lv?.sim.cleared ?? null,
      pickups: lv?.sim.collected.size ?? 0,
      pickupsTotal: lv?.route.pickups.length ?? 0,
      turns: lv ? lv.sim.trail.length - 1 : 0,
      energy: this.energy.charges,
      music: lv ? { ...lv.music.level, notes: lv.music.notes.size, noteCursor: this.noteCursor, turnsStarted: this.notes.turnsStarted, pickupMidi: this.notes.lastPickupMidi, melodyInTrack: !!lv.transport.melody, mode: this.save.settings.melody, design: this.tapDesign(lv), lab: this.lab && this.musicKey === `lab:${this.lab.key}` ? this.lab.key : null, outputPeak: this.dev.enabled ? this.engine.outputPeak() : null } : null,
      scenery: lv?.world.debug ?? null,
      bends: bendEvents().length,
      trial: lv?.trialSpec && lv.trial ? { ...lv.trialSpec, ...lv.trial.debug, ...(lv.scene?.debug ?? {}), lift: this.lastLift, focusY: this.rig?.focus.y ?? 0 } : null,
      camera: this.rig ? { ...this.rig.last } : null,
      routePreview: this.markerCount,
      driftMs: lv?.transport.driftMs ?? null,
      reportedLatencyMs: this.engine.reportedLatency * 1000,
      audioState: this.engine.ctx?.state ?? 'none',
      stats: this.stage ? { ...this.stage.stats } : null,
      metrics: { ...this.metrics },
      summary: this.lastSummary
        ? { cleared: this.lastSummary.cleared, total: this.lastSummary.score.total, progress: this.lastSummary.progress, cause: this.lastSummary.cause, tendencyMs: this.lastSummary.tendencyMs, bestStreak: this.lastSummary.bestStreak }
        : null,
      memory: (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? null,
      geometries: this.stage?.renderer.info.memory.geometries ?? 0,
      textures: this.stage?.renderer.info.memory.textures ?? 0,
    };
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.input?.dispose();
    this.disposeLevel();
    this.stage?.dispose();
  }
}

class AudioError extends Error {}

function materialsOf(root: THREE.Object3D): THREE.Material[] {
  const out = new Set<THREE.Material>();
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (m) for (const x of Array.isArray(m) ? m : [m]) out.add(x);
  });
  return [...out];
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

function safeStorage(): Storage | null {
  try {
    const s = window.localStorage;
    s.getItem('resonant-atlas.probe');
    return s;
  } catch {
    return null;
  }
}

export { LEVELS };
export const _three = THREE.REVISION;
