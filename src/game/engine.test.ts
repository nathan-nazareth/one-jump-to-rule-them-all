import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {GameEngine} from './engine';
import {LEVELS} from './levels';
import {makeCanvasStub, makeHudCapture, FrameStepper} from './engine.test-helpers';

describe('GameEngine simulation (canvas stubbed)', () => {
  let stepper: FrameStepper;

  beforeEach(() => {
    stepper = new FrameStepper();
  });

  afterEach(() => {
    stepper.restore();
  });

  function boot(stageIndex = 0) {
    const canvas = makeCanvasStub();
    const capture = makeHudCapture();
    const engine = new GameEngine(canvas, capture.onHudChange);
    engine.startNewGame(stageIndex);
    engine.startLoop();
    return {engine, capture};
  }

  it('starts in TITLE_MENU before a game begins', () => {
    const canvas = makeCanvasStub();
    const capture = makeHudCapture();
    const engine = new GameEngine(canvas, capture.onHudChange);
    expect(engine.getState()).toBe('TITLE_MENU');
  });

  it('throws without a usable 2D context', () => {
    expect(() => new GameEngine({} as HTMLCanvasElement, () => {})).toThrow();
  });

  it('startNewGame enters PLAYING with clean first-stage HUD', () => {
    const {engine, capture} = boot(0);
    stepper.run(2);
    const hud = capture.get();
    expect(engine.getState()).toBe('PLAYING');
    expect(hud).not.toBeNull();
    expect(hud?.lives).toBe(3);
    expect(hud?.score).toBe(0);
    expect(hud?.coins).toBe(0);
    expect(hud?.stageIndex).toBe(0);
    expect(hud?.worldCode).toBe(LEVELS[0].code);
    expect(hud?.worldName).toBe(LEVELS[0].name);
    expect(hud?.form).toBe('HALFLING');
    expect(hud?.timeLeft).toBeGreaterThan(0);
    expect(hud?.timeLeft).toBeLessThanOrEqual(LEVELS[0].timeLimit);
  });

  it('advances the level timer while playing', () => {
    const {capture} = boot(0);
    stepper.run(600); // ~10 seconds: HUD reports Math.ceil(timeLeft), so the
    // drain must cross at least one integer boundary to be observable.
    expect(capture.get()?.timeLeft).toBeLessThan(LEVELS[0].timeLimit);
  });

  it('pausing freezes the level timer and state round-trips', () => {
    const {engine, capture} = boot(0);
    stepper.run(90); // ~1.5s: enough to drop below the ceil boundary
    engine.togglePause();
    expect(engine.getState()).toBe('PAUSED');
    const pausedTime = capture.get()?.timeLeft ?? 0;
    expect(pausedTime).toBeGreaterThan(0);
    expect(pausedTime).toBeLessThan(LEVELS[0].timeLimit);
    stepper.run(30);
    expect(engine.getState()).toBe('PAUSED');
    expect(capture.get()?.timeLeft).toBe(pausedTime);
    engine.togglePause();
    expect(engine.getState()).toBe('PLAYING');
    stepper.run(600);
    expect(capture.get()?.timeLeft).toBeLessThan(pausedTime);
  });

  it('togglePause is a no-op outside PLAYING/PAUSED', () => {
    const canvas = makeCanvasStub();
    const capture = makeHudCapture();
    const engine = new GameEngine(canvas, capture.onHudChange);
    engine.togglePause();
    expect(engine.getState()).toBe('TITLE_MENU');
  });

  it('returnToTitle resets stage and state', () => {
    const {engine, capture} = boot(0);
    stepper.run(10);
    engine.returnToTitle();
    expect(engine.getState()).toBe('TITLE_MENU');
    expect(capture.get()?.stageIndex).toBe(0);
    expect(capture.get()?.score).toBe(0);
  });

  it('nextStage advances to the following level and resets its timer', () => {
    const {engine, capture} = boot(0);
    stepper.run(600);
    const drained = capture.get()?.timeLeft ?? 0;
    expect(drained).toBeLessThan(LEVELS[0].timeLimit);
    engine.nextStage();
    expect(engine.getState()).toBe('PLAYING');
    expect(capture.get()?.stageIndex).toBe(1);
    expect(capture.get()?.worldCode).toBe(LEVELS[1].code);
    expect(capture.get()?.timeLeft).toBe(LEVELS[1].timeLimit);
  });

  it('nextStage on the final level reports VICTORY', () => {
    const {engine, capture} = boot(LEVELS.length - 1);
    stepper.run(2);
    expect(capture.get()?.stageIndex).toBe(LEVELS.length - 1);
    engine.nextStage();
    expect(engine.getState()).toBe('VICTORY');
  });

  it('restartCurrentStage reloads the same stage with a fresh timer', () => {
    const {engine, capture} = boot(0);
    stepper.run(600);
    expect(capture.get()?.timeLeft).toBeLessThan(LEVELS[0].timeLimit);
    engine.restartCurrentStage();
    expect(engine.getState()).toBe('PLAYING');
    expect(capture.get()?.stageIndex).toBe(0);
    expect(capture.get()?.timeLeft).toBe(LEVELS[0].timeLimit);
  });

  it('keeps the loop alive and stops scheduling after destroy()', () => {
    const {engine} = boot(0);
    stepper.run(5);
    expect(stepper.hasPendingFrame()).toBe(true);
    engine.destroy();
    expect(stepper.hasPendingFrame()).toBe(false);
    // Destroying twice must not throw.
    expect(() => engine.destroy()).not.toThrow();
  });

  it('startLoop is idempotent', () => {
    const {engine, capture} = boot(0);
    // A second startLoop call must not double-step the simulation: after ~10
    // simulated seconds exactly one loop should have drained ~10s of timer.
    engine.startLoop();
    stepper.run(600);
    const drained = capture.get()?.timeLeft ?? 0;
    expect(drained).toBeGreaterThanOrEqual(LEVELS[0].timeLimit - 12);
    expect(drained).toBeLessThanOrEqual(LEVELS[0].timeLimit - 8);
  });

  it('survives many simulated frames without NaN corrupting the HUD', () => {
    const {capture} = boot(0);
    stepper.run(600); // ~10 seconds
    const hud = capture.get();
    expect(hud?.timeLeft).not.toBeNaN();
    expect(hud?.score).not.toBeNaN();
    expect(hud?.coins).not.toBeNaN();
    expect(hud?.lives).toBeGreaterThan(0);
  });
});
