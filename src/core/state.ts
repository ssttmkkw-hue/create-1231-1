/** Game flow state machine. Pure and table-driven so races resolve the same way every time. */
export type GameState =
  | 'title'
  | 'loading'
  | 'ready'
  | 'countdown'
  | 'playing'
  | 'paused'
  | 'failed'
  | 'cleared'
  | 'error';

export type GameEvent =
  | 'SELECT' // pick a level on the title screen
  | 'LOADED'
  | 'LOAD_FAILED'
  | 'START' // begin an attempt (lead-in running, head not yet moving)
  | 'GO' // lead-in finished, head moves
  | 'PAUSE'
  | 'RESUME' // resume lead-in starts
  | 'FAIL'
  | 'CLEAR'
  | 'RETRY'
  | 'EXIT';

const TABLE: Record<GameState, Partial<Record<GameEvent, GameState>>> = {
  title: { SELECT: 'loading' },
  loading: { LOADED: 'ready', LOAD_FAILED: 'error', EXIT: 'title' },
  ready: { START: 'countdown', EXIT: 'title' },
  countdown: { GO: 'playing', PAUSE: 'paused', EXIT: 'title' },
  playing: { PAUSE: 'paused', FAIL: 'failed', CLEAR: 'cleared', EXIT: 'title' },
  paused: { RESUME: 'countdown', RETRY: 'countdown', EXIT: 'title' },
  failed: { RETRY: 'countdown', EXIT: 'title' },
  cleared: { RETRY: 'countdown', EXIT: 'title' },
  error: { EXIT: 'title', SELECT: 'loading' },
};

export function transition(state: GameState, event: GameEvent): GameState | null {
  return TABLE[state][event] ?? null;
}

export class StateMachine {
  state: GameState = 'title';
  private listeners: ((next: GameState, prev: GameState, event: GameEvent) => void)[] = [];

  /** Returns true if the event was legal in the current state. Illegal events are ignored. */
  send(event: GameEvent): boolean {
    const next = transition(this.state, event);
    if (next === null) return false;
    const prev = this.state;
    this.state = next;
    for (const l of this.listeners) l(next, prev, event);
    return true;
  }

  onChange(fn: (next: GameState, prev: GameState, event: GameEvent) => void): void {
    this.listeners.push(fn);
  }
}
