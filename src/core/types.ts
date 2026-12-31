/** Versioned chart format. Geometry is always derived from this data. */
export interface LocalText {
  zh: string;
  en: string;
}

export interface ChartTurn {
  beat: number;
  note?: string;
  voice?: string;
}

export interface ChartPhrase {
  beat: number;
  id: string;
  name: LocalText;
  checkpoint: boolean;
}

export interface ChartObstacle {
  /** Position on the ideal route at this beat ... */
  beat: number;
  /** ... shifted sideways (perpendicular to travel, + = toward +Z on X segments, +X on Z segments). */
  lateral: number;
  radius: number;
  kind: string;
  /** Timed gate: solid until this beat, then open for the rest of the run. */
  opensAtBeat?: number;
  /** Gates are boxes across the corridor: half extent along travel. */
  halfDepth?: number;
  halfSpan?: number;
}

export interface ChartCue {
  beat: number;
  type: string;
  value?: number;
  zone?: number;
}

export interface ChartV1 {
  format: 'resonant-atlas-chart';
  version: 1;
  id: string;
  name: LocalText;
  meta: {
    key?: string;
    composer?: string;
    instruments?: string[];
    difficulty?: number;
    headRadius?: number;
    finishPadBeats?: number;
    /** Resonance pull override, 0..1 (see sim.ts DEFAULT_PULL). */
    pull?: number;
    [k: string]: unknown;
  };
  audio: {
    files: string[];
    durationSec: number;
    sampleRate: number;
    /** Time of the first count-in tick in the source master (sync marker). */
    syncOnsetSec: number;
    lufs?: number;
    truePeakDb?: number;
  };
  meter: { beatsPerBar: number; beatUnit: number };
  tempoMap: { beat: number; bpm: number }[];
  /** Audio time (s) of beat 0, the first downbeat after the count-in. */
  beatZeroSec: number;
  countInBeats: number;
  startBeat: number;
  finishBeat: number;
  speedMap: { beat: number; unitsPerSec: number }[];
  initialAxis: 'x' | 'z';
  turns: ChartTurn[];
  /** Corridor timing tolerance (ms) from this beat on; half-width = speed x tolerance. */
  tolerance: { beat: number; ms: number }[];
  phrases: ChartPhrase[];
  pickups: { beat: number }[];
  obstacles: ChartObstacle[];
  cues: ChartCue[];
}

export type Chart = ChartV1;

export const AXIS_X = 0;
export const AXIS_Z = 1;
export type Axis = 0 | 1;
