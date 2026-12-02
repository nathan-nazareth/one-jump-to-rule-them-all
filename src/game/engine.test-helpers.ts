import {vi} from 'vitest';
import type {HudSnapshot} from './types';

export const DT_MS = 16.672; // ~60fps

export interface CtxSaveCounts {
  save: number;
  restore: number;
}

export function makeCanvasStub(): HTMLCanvasElement & {__ctxCounts: CtxSaveCounts} {
  const gradientStub = {addColorStop: () => {}};
  const counts: CtxSaveCounts = {save: 0, restore: 0};
  const ctxStub = new Proxy<Record<string | symbol, unknown>>(
    {},
    {
      get(_target, prop) {
        if (prop === 'measureText') {
          return () => ({width: 0, actualBoundingBoxAscent: 0, actualBoundingBoxDescent: 0});
        }
        if (prop === 'createLinearGradient' || prop === 'createRadialGradient' || prop === 'createPattern') {
          return () => gradientStub;
        }
        if (prop === 'getImageData') {
          return () => ({data: new Uint8ClampedArray(4)});
        }
        if (prop === 'save') {
          return () => {
            counts.save++;
          };
        }
        if (prop === 'restore') {
          return () => {
            counts.restore++;
          };
        }
        return (..._args: unknown[]) => undefined;
      },
      set() {
        return true;
      },
    }
  );
  const canvas = new Proxy(
    {getContext: () => ctxStub, __ctxCounts: counts},
    {
      get(target, prop) {
        if (prop in target) return target[prop as keyof typeof target];
        return () => ctxStub;
      },
      set() {
        return true;
      },
    }
  ) as unknown as HTMLCanvasElement & {__ctxCounts: CtxSaveCounts};
  return canvas;
}

export function makeHudCapture() {
  let snapshot: HudSnapshot | null = null;
  const onHudChange = (hud: HudSnapshot) => {
    snapshot = hud;
  };
  return {onHudChange, get: () => snapshot};
}

type Step = (timestampMs: number) => void;

/**
 * Deterministic requestAnimationFrame harness: replaces the global rAF pair
 * with a manual queue and drives the engine loop frame by frame with fixed
 * timestamps, including wall-clock-dependent throttling via performance.now.
 */
export class FrameStepper {
  private pending = new Map<number, Step>();
  private timestamp = 0;
  private nextId = 1;

  constructor() {
    vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => {
      const id = this.nextId++;
      this.pending.set(id, cb);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      this.pending.delete(id);
    });
    vi.spyOn(performance, 'now').mockImplementation(() => this.timestamp);
  }

  /** Run exactly `frames` simulation frames through the engine loop. */
  run(frames: number) {
    for (let i = 0; i < frames; i++) {
      const first = this.pending.keys().next();
      if (first.done) throw new Error('No pending animation frame; loop stopped early');
      const tick = this.pending.get(first.value);
      this.pending.delete(first.value);
      this.timestamp += DT_MS;
      tick?.(this.timestamp);
    }
  }

  hasPendingFrame(): boolean {
    return this.pending.size > 0;
  }

  restore() {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    this.pending.clear();
  }
}
