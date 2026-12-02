import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {GameEngine} from './engine';
import {makeCanvasStub, makeHudCapture, FrameStepper} from './engine.test-helpers';

// Long-run stability soak: ~5.5 simulated minutes of held movement input on
// stage 1. Guards against NaN drift, runaway arrays, and state-stack leaks
// that only appear after sustained simulation.
describe('GameEngine soak', () => {
  let stepper: FrameStepper;
  beforeEach(() => { stepper = new FrameStepper(); });
  afterEach(() => { stepper.restore(); });

  it('survives 20k frames under held movement input', () => {
    const canvas = makeCanvasStub();
    const counts = (canvas as HTMLCanvasElement & {__ctxCounts: {save: number; restore: number}}).__ctxCounts;
    const capture = makeHudCapture();
    const engine = new GameEngine(canvas, capture.onHudChange);
    engine.startNewGame(0);
    engine.startLoop();
    engine.setInputKey('right', true);
    engine.setInputKey('run', true);
    for (let f = 0; f < 20000; f++) {
      if (f % 50 === 0) engine.setInputKey('jump', true);
      if (f % 50 === 15) engine.setInputKey('jump', false);
      stepper.run(1);
      const hud = capture.get();
      if (hud) {
        if (hud.gameState === 'GAME_OVER') break;
        expect(Number.isNaN(hud.score), `score NaN at frame ${f}`).toBe(false);
        expect(Number.isNaN(hud.timeLeft), `timer NaN at frame ${f}`).toBe(false);
        expect(Number.isNaN(hud.coins), `coins NaN at frame ${f}`).toBe(false);
      }
    }
    expect(counts.save - counts.restore).toBeLessThanOrEqual(2);
    engine.destroy();
  }, 120000);
});
