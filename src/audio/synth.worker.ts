/// <reference lib="webworker" />
import { renderScore, type LightScore } from './synth';

// Renders a score off the main thread so the world can be built at the same time.
self.onmessage = (e: MessageEvent<{ score: LightScore; sampleRate: number }>) => {
  try {
    const r = renderScore(e.data.score, e.data.sampleRate);
    const transfer: Transferable[] = [r.left.buffer, r.right.buffer, ...r.notes.map((n) => n.data.buffer), ...r.chords.map((c) => c.buffer), ...(r.perc ? [r.perc.buffer] : [])];
    (self as unknown as DedicatedWorkerGlobalScope).postMessage({ ok: true, result: r }, transfer);
  } catch (err) {
    (self as unknown as DedicatedWorkerGlobalScope).postMessage({ ok: false, error: String((err as Error).message ?? err) });
  }
};
