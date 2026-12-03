import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {GameEngine} from './engine';
import {LEVELS, TILE_SIZE} from './levels';
import {TileType} from './types';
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

  it('breaks a BRICK tile into EMPTY immediately when hit from below by jumping', () => {
    const fillRectCalls: Array<[number, number, number, number]> = [];
    const baseCanvas = makeCanvasStub();
    const baseCtx = baseCanvas.getContext('2d')!;
    const spyCtx = new Proxy(baseCtx, {
      get(target, prop) {
        if (prop === 'fillRect') {
          return (x: number, y: number, w: number, h: number) => {
            fillRectCalls.push([x, y, w, h]);
          };
        }
        return Reflect.get(target, prop);
      },
    });
    const spyCanvas = new Proxy(baseCanvas, {
      get(target, prop) {
        if (prop === 'getContext') return () => spyCtx;
        return Reflect.get(target, prop);
      },
    }) as unknown as HTMLCanvasElement;

    const capture = makeHudCapture();
    const engine = new GameEngine(spyCanvas, capture.onHudChange);
    engine.startNewGame(0);
    engine.startLoop();

    // Let player settle firmly onto the starting ground
    stepper.run(20);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    const grid: number[][] = eng.tiles;
    // Stage 1-1 has a real BRICK at row 9, col 20 in LEVELS[0].tiles
    const targetCol = 20;
    const targetRow = 9;
    expect(LEVELS[0].tiles[targetRow][targetCol]).toBe(TileType.BRICK);
    expect(grid[targetRow][targetCol]).toBe(TileType.BRICK);

    // Position player directly beneath (col 20, row 9)
    eng.player.x = targetCol * TILE_SIZE + 2;
    eng.player.y = 13 * TILE_SIZE - eng.player.height;
    eng.player.onGround = true;
    eng.updateCamera();

    const captureDraws = () => {
      fillRectCalls.length = 0;
      eng.render();
      const brickWorldX = targetCol * TILE_SIZE;
      const brickWorldY = targetRow * TILE_SIZE;
      return fillRectCalls.some(
        ([x, y, w, h]) =>
          x === brickWorldX && y === brickWorldY && w === TILE_SIZE && h === TILE_SIZE
      );
    };

    expect(captureDraws()).toBe(true);

    expect(eng.player.form).toBe('HALFLING');
    engine.setInputKey('jump', true);
    stepper.run(30);
    engine.setInputKey('jump', false);

    expect(grid[targetRow][targetCol]).toBe(TileType.EMPTY);
    expect(capture.get()?.score).toBeGreaterThanOrEqual(50);
    expect(captureDraws()).toBe(false);
    engine.destroy();
  });

  it('applies STAFF_WHITE, HORN_GONDOR, and ATHELAS_HERB powerups and updates HUD', () => {
    const {engine, capture} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;

    // Collect STAFF_WHITE -> WIZARD_WHITE + fires PLAYER_LIGHT projectile
    eng.collectItem({
      id: 9001,
      kind: 'STAFF_WHITE',
      x: eng.player.x,
      y: eng.player.y,
      vx: 0,
      vy: 0,
      width: 24,
      height: 24,
      emergeY: eng.player.y,
      emerging: false,
      onGround: true,
      animTime: 0,
    });
    expect(capture.get()?.form).toBe('WIZARD_WHITE');
    expect(capture.get()?.formTier).toBe(1);

    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    expect(eng.projectiles.some((p: {kind: string}) => p.kind === 'PLAYER_LIGHT')).toBe(true);

    // Collect HORN_GONDOR -> sets hornTimer / hornSeconds and clears nearby enemies
    eng.enemies.push({
      id: 9002,
      kind: 'GOBLIN',
      x: eng.player.x + 80,
      y: eng.player.y,
      vx: 0,
      vy: 0,
      width: 26,
      height: 26,
      facing: -1,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: true,
      animTime: 0,
      homeX: eng.player.x + 80,
      homeY: eng.player.y,
      actionTimer: 0,
      hp: 1,
      maxHp: 1,
    });
    eng.collectItem({
      id: 9003,
      kind: 'HORN_GONDOR',
      x: eng.player.x,
      y: eng.player.y,
      vx: 0,
      vy: 0,
      width: 24,
      height: 24,
      emergeY: eng.player.y,
      emerging: false,
      onGround: true,
      animTime: 0,
    });
    expect(capture.get()?.hornSeconds).toBeGreaterThan(0);
    expect(eng.enemies.find((e: {id: number}) => e.id === 9002)?.alive).toBe(false);

    // Collect ATHELAS_HERB -> grants stackable ward that absorbs hurtPlayer without losing WIZARD_WHITE
    eng.collectItem({
      id: 9004,
      kind: 'ATHELAS_HERB',
      x: eng.player.x,
      y: eng.player.y,
      vx: 0,
      vy: 0,
      width: 24,
      height: 24,
      emergeY: eng.player.y,
      emerging: false,
      onGround: true,
      animTime: 0,
    });
    expect(capture.get()?.athelasWard).toBe(1);
    eng.player.invulnTimer = 0;
    eng.hurtPlayer();
    expect(eng.player.athelasWard).toBe(0);
    expect(eng.player.form).toBe('WIZARD_WHITE');
  });

  it('simulates TROLL multi-HP combat and BOMBER_ORC rock-shattering explosion', () => {
    const {engine} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    const grid: number[][] = eng.tiles;

    // Bomber Orc detonates on defeat and shatters adjacent breakable brick
    const bx = 240;
    const by = 320;
    const brickCol = Math.floor((bx + 16) / TILE_SIZE);
    const brickRow = Math.floor(by / TILE_SIZE);
    grid[brickRow][brickCol] = TileType.BRICK;

    const bomber = {
      id: 9101,
      kind: 'BOMBER_ORC',
      x: bx,
      y: by,
      vx: 0,
      vy: 0,
      width: 28,
      height: 28,
      facing: -1,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: true,
      animTime: 0,
      homeX: bx,
      homeY: by,
      actionTimer: 0,
      hp: 1,
      maxHp: 1,
    };
    eng.enemies.push(bomber);
    eng.defeatEnemyByImpact(bomber, 1, 'FIRE');
    expect(bomber.alive).toBe(false);
    expect(grid[brickRow][brickCol]).toBe(TileType.EMPTY);

    // Cave Troll takes multiple hits via damageHeavyEnemy
    const troll = {
      id: 9102,
      kind: 'TROLL',
      x: 400,
      y: 320,
      vx: 0,
      vy: 0,
      width: 42,
      height: 46,
      facing: -1,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: true,
      animTime: 0,
      homeX: 400,
      homeY: 320,
      actionTimer: 0,
      hp: 3,
      maxHp: 3,
    };
    eng.enemies.push(troll);
    eng.damageHeavyEnemy(troll, 1, 1, 'FIRE');
    expect(troll.hp).toBe(2);
    expect(troll.alive).toBe(true);
    eng.damageHeavyEnemy(troll, 2, 1, 'FIRE');
    expect(troll.hp).toBe(0);
    expect(troll.alive).toBe(false);
  });
});
