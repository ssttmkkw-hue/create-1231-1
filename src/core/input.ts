/** Input de-duplication: one physical tap must never produce two turns. */
export type InputSource = 'pointer' | 'touch' | 'mouse' | 'key';

export interface RawInput {
  source: InputSource;
  /** Event timestamp in milliseconds (performance.now() domain). */
  timeMs: number;
  repeat?: boolean;
  key?: string;
}

export class InputDeduper {
  /** Any two accepted inputs closer than this are one physical action. */
  minGapMs = 30;
  /** Browsers synthesise mouse events after touch; ignore mouse for this long after a touch. */
  compatMouseMs = 900;
  private lastAccepted = -Infinity;
  private lastTouch = -Infinity;
  private heldKeys = new Set<string>();

  accept(ev: RawInput): boolean {
    if (ev.source === 'key') {
      const k = ev.key ?? 'key';
      if (ev.repeat || this.heldKeys.has(k)) return false;
      this.heldKeys.add(k);
    }
    if (ev.source === 'touch') this.lastTouch = ev.timeMs;
    if (ev.source === 'mouse' && ev.timeMs - this.lastTouch < this.compatMouseMs) return false;
    if (ev.timeMs - this.lastAccepted < this.minGapMs) return false;
    this.lastAccepted = ev.timeMs;
    return true;
  }

  keyUp(key: string): void {
    this.heldKeys.delete(key);
  }

  reset(): void {
    this.lastAccepted = -Infinity;
    this.lastTouch = -Infinity;
    this.heldKeys.clear();
  }
}

export interface InputBinding {
  dispose(): void;
}

/**
 * Bind gameplay input. Pointer and Space are equivalent. Elements marked [data-ui]
 * (buttons, panels) never produce a turn.
 */
export function bindGameInput(
  target: HTMLElement,
  onTap: (timeMs: number, source: InputSource) => void,
  isActive: () => boolean,
): InputBinding {
  const dedupe = new InputDeduper();
  const fromUi = (e: Event) => e.target instanceof Element && e.target.closest('[data-ui]') !== null;
  const stamp = (e: Event) => {
    // Some browsers report 0 or an epoch-based timestamp; fall back to now.
    const now = performance.now();
    const ts = e.timeStamp;
    return ts > 0 && ts <= now + 1 && now - ts < 500 ? ts : now;
  };
  const hasPointer = 'PointerEvent' in window;

  const onPointer = (e: PointerEvent) => {
    if (!isActive() || fromUi(e)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (dedupe.accept({ source: 'pointer', timeMs: stamp(e) })) onTap(stamp(e), 'pointer');
  };
  const onTouch = (e: TouchEvent) => {
    if (!isActive() || fromUi(e)) return;
    e.preventDefault();
    if (dedupe.accept({ source: 'touch', timeMs: stamp(e) })) onTap(stamp(e), 'touch');
  };
  const onMouse = (e: MouseEvent) => {
    if (!isActive() || fromUi(e) || e.button !== 0) return;
    if (dedupe.accept({ source: 'mouse', timeMs: stamp(e) })) onTap(stamp(e), 'mouse');
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code !== 'Space') return;
    if (!isActive()) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    if (dedupe.accept({ source: 'key', timeMs: stamp(e), repeat: e.repeat, key: e.code })) onTap(stamp(e), 'key');
  };
  const onKeyUp = (e: KeyboardEvent) => dedupe.keyUp(e.code);
  const onBlur = () => dedupe.reset();

  if (hasPointer) {
    target.addEventListener('pointerdown', onPointer, { passive: false });
  } else {
    target.addEventListener('touchstart', onTouch, { passive: false });
    target.addEventListener('mousedown', onMouse);
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  return {
    dispose() {
      target.removeEventListener('pointerdown', onPointer);
      target.removeEventListener('touchstart', onTouch);
      target.removeEventListener('mousedown', onMouse);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    },
  };
}
