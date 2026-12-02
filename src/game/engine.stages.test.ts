import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {GameEngine} from './engine';
import {LEVELS} from './levels';
import {makeCanvasStub, makeHudCapture, FrameStepper} from './engine.test-helpers';

/**
 * Integration smoke: every stage must boot, accept input, and simulate without
 * throwing or corrupting the HUD. Exercises enemy AI, hazards, moving
 * platforms, and boss code paths across all loaded level data.
 */
describe('GameEngine cross-stage simulation smoke', () => {
  let stepper: FrameStepper;

  beforeEach(() => {
    stepper = new FrameStepper();
  });

  afterEach(() => {
    stepper.restore();
  });

  const tapJump = (engine: GameEngine, frame: number) => {
    if (frame % 45 === 0) engine.setInputKey('jump', true);
    if (frame % 45 === 20) engine.setInputKey('jump', false);
  };

  for (const level of LEVELS) {
    it(`simulates ${level.code} (${level.name}) under held movement input`, () => {
      const canvas = makeCanvasStub();
      const capture = makeHudCapture();
      const engine = new GameEngine(canvas, capture.onHudChange);
      engine.startNewGame(LEVELS.indexOf(level));
      engine.startLoop();

      // Hold right + run, tap jump periodically — a plausible play-through
      // input pattern. The stage may be cleared or the player may die; the
      // contract is only that simulation and HUD stay healthy.
      engine.setInputKey('right', true);
      engine.setInputKey('run', true);

      const FRAMES = 900; // ~15 simulated seconds
      for (let frame = 0; frame < FRAMES; frame++) {
        tapJump(engine, frame);
        const snapshot = capture.get();
        if (snapshot?.gameState === 'STAGE_CLEAR') {
          engine.nextStage();
        } else if (snapshot?.gameState === 'GAME_OVER') {
          break;
        } else if (snapshot?.gameState === 'PLAYING' && snapshot.timeLeft === 0) {
          break;
        }
        stepper.run(1);
      }

      const hud = capture.get();
      expect(hud, `${level.code} produced a HUD snapshot`).not.toBeNull();
      expect(hud?.timeLeft, `${level.code} timer`).not.toBeNaN();
      expect(hud?.score, `${level.code} score`).not.toBeNaN();
      expect(hud?.coins, `${level.code} coins`).not.toBeNaN();
      expect(hud?.lives, `${level.code} lives`).toBeGreaterThanOrEqual(0);
      expect(['PLAYING', 'PAUSED', 'STAGE_CLEAR', 'GAME_OVER', 'VICTORY', 'TITLE_MENU']).toContain(
        engine.getState()
      );
      // Canvas state stack must not leak across a long session: saves and
      // restores stay balanced (within one open wrapper) per frame.
      const counts = (canvas as HTMLCanvasElement & {__ctxCounts: {save: number; restore: number}}).__ctxCounts;
      expect(counts.save, `${level.code} ctx saves`)
        .toBeGreaterThan(0);
      expect(counts.save - counts.restore, `${level.code} ctx state stack leak`).toBeLessThanOrEqual(2);
      engine.destroy();
    });
  }
});
