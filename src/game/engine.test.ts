import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {GameEngine} from './engine';
import {LEVELS, TILE_SIZE, VIEW_WIDTH, ALL_POWERUP_RUNES} from './levels';
import {isMysteryRuneTile} from './renderer';
import {TileType, HeroId} from './types';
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

  it('uses Super Mario Bros. point values and spawns visible numeric popups', () => {
    const {engine, capture} = boot(0);
    stepper.run(20);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;

    // 1. Breaking a brick awards 50 and spawns visible "50" popup
    const brickCol = 20;
    const brickRow = 9;
    eng.tiles[brickRow][brickCol] = TileType.BRICK;
    eng.breakRockTile(brickCol, brickRow);
    expect(capture.get()?.score).toBe(50);
    expect(eng.floatingTexts.some((ft: {text: string}) => ft.text === '50')).toBe(true);

    // 2. Collecting a coin awards 200 and spawns visible "200" popup
    eng.addCoin(200, 300);
    expect(capture.get()?.score).toBe(250);
    expect(eng.floatingTexts.some((ft: {text: string}) => ft.text === '200')).toBe(true);

    // 3. Collecting a power-up awards 1000 and spawns visible "1000" popup
    eng.collectItem({
      id: 9501,
      kind: 'LEMBAS',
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
    expect(capture.get()?.score).toBe(1250);
    expect(eng.floatingTexts.some((ft: {text: string}) => ft.text === '1000')).toBe(true);

    // 4. MIRUVOR_1UP awards 0 points and visible "1-UP" popup
    const livesBefore = capture.get()?.lives ?? 3;
    eng.collectItem({
      id: 9502,
      kind: 'MIRUVOR_1UP',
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
    expect(capture.get()?.score).toBe(1250);
    expect(capture.get()?.lives).toBe(livesBefore + 1);
    expect(eng.floatingTexts.some((ft: {text: string}) => ft.text === '1-UP')).toBe(true);

    // 5. Defeating a GOBLIN by impact awards 100 ("100"), URUK awards 200 ("200"), TROLL awards 1000 ("1000")
    eng.floatingTexts = [];
    const baseEnemy = {
      vx: 0,
      vy: 0,
      width: 26,
      height: 28,
      facing: -1 as const,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: true,
      animTime: 0,
      homeX: 300,
      homeY: 300,
      actionTimer: 0,
      hp: 1,
      maxHp: 1,
    };
    eng.defeatEnemyByImpact({...baseEnemy, id: 9510, kind: 'GOBLIN', x: 300, y: 300}, 1, 'FIRE');
    expect(capture.get()?.score).toBe(1350);
    expect(eng.floatingTexts.some((ft: {text: string}) => ft.text === '100')).toBe(true);

    eng.defeatEnemyByImpact({...baseEnemy, id: 9511, kind: 'URUK', x: 320, y: 300}, 1, 'FIRE');
    expect(capture.get()?.score).toBe(1550);
    expect(eng.floatingTexts.some((ft: {text: string}) => ft.text === '200')).toBe(true);

    eng.defeatEnemyByImpact({...baseEnemy, id: 9512, kind: 'TROLL', x: 340, y: 300}, 1, 'FIRE');
    expect(capture.get()?.score).toBe(2550);
    expect(eng.floatingTexts.some((ft: {text: string}) => ft.text === '1000')).toBe(true);
  });

  it('allows forgiving enemy stomps on slight top/apex overlap and on SPIDER enemies', () => {
    const {engine} = boot(0);
    stepper.run(10);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    eng.enemies = [];

    // 1. Slight upper/left-edge overlap near jump apex (vy = -40) still stomps GOBLIN
    const goblin = {
      id: 9601,
      kind: 'GOBLIN',
      x: 240,
      y: 388,
      vx: 0,
      vy: 0,
      width: 26,
      height: 28,
      facing: -1 as const,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: true,
      animTime: 0,
      homeX: 240,
      homeY: 388,
      actionTimer: 0,
      hp: 1,
      maxHp: 1,
    };
    eng.enemies.push(goblin);
    // Player overlaps only ~4px horizontally and lands near e.y + e.height * 0.58 while still slightly rising
    eng.player.x = goblin.x - eng.player.width + 4;
    eng.player.y = goblin.y + Math.round(goblin.height * 0.58) - eng.player.height;
    eng.player.vx = 0;
    eng.player.vy = -40;
    eng.player.onGround = false;
    eng.player.dead = false;
    eng.player.invulnTimer = 0;

    eng.updateEnemies(1 / 60);
    expect(goblin.squished).toBe(true);
    expect(eng.player.dead).toBe(false);
    expect(eng.player.vy).toBeLessThan(-200);

    // 2. Stomping a SPIDER defeats it cleanly when emerged from pipe
    const spider = {
      id: 9602,
      kind: 'SPIDER',
      x: 320,
      y: 336,
      vx: 0,
      vy: 0,
      width: 26,
      height: 28,
      facing: -1 as const,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: false,
      animTime: 1.5,
      homeX: 320,
      homeY: 360,
      actionTimer: 0,
      hp: 1,
      maxHp: 1,
    };
    eng.enemies.push(spider);
    eng.player.x = spider.x + 2;
    eng.player.y = spider.homeY - 24 + 10 - eng.player.height;
    eng.player.vy = 80;
    eng.player.dead = false;
    eng.player.invulnTimer = 0;

    eng.updateEnemies(1 / 60);
    expect(spider.alive).toBe(false);
    expect(eng.player.dead).toBe(false);
  });

  it('requires full immersion in water or lava before killing the player', () => {
    // Water biome (Shire, stage 0)
    {
      const {engine} = boot(0);
      stepper.run(5);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;
      const grid: number[][] = eng.tiles;

      // Ground at col 14, Water (LAVA_TOP) at col 15..18, row 13
      grid[13][14] = TileType.GROUND;
      for (let c = 15; c <= 18; c++) {
        grid[13][c] = TileType.LAVA_TOP;
        grid[14][c] = TileType.LAVA_FILL;
      }

      // 1. Overlapping edge between GROUND (col 14) and LAVA_TOP (col 15) stays alive
      eng.player.x = 15 * TILE_SIZE - 6; // 6px still over solid col 14
      eng.player.y = 13 * TILE_SIZE + 18 - eng.player.height;
      eng.player.onGround = false;
      eng.player.dead = false;
      expect(eng.getImmersedLiquidRow()).toBeNull();

      // 2. Centered horizontally over LAVA_TOP, but only skimming top 10px (not submerged past surface)
      eng.player.x = 16 * TILE_SIZE + 2;
      eng.player.y = 13 * TILE_SIZE + 10 - eng.player.height;
      expect(eng.getImmersedLiquidRow()).toBeNull();

      // 3. Fully inside LAVA_TOP horizontally AND submerged >= 16px triggers drowning in water biome
      eng.player.x = 16 * TILE_SIZE + 2;
      eng.player.y = 13 * TILE_SIZE + 18 - eng.player.height;
      eng.player.vy = 120;
      stepper.run(1);
      expect(eng.player.dead).toBe(true);
      expect(eng.player.exploded).toBe(false);
    }

    // Lava biome (Moria, stage 3)
    {
      const {engine} = boot(3);
      stepper.run(5);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;
      const grid: number[][] = eng.tiles;

      grid[13][14] = TileType.GROUND;
      for (let c = 15; c <= 18; c++) {
        grid[13][c] = TileType.LAVA_TOP;
        grid[14][c] = TileType.LAVA_FILL;
      }

      // Edge overlap stays alive
      eng.player.x = 15 * TILE_SIZE - 5;
      eng.player.y = 13 * TILE_SIZE + 18 - eng.player.height;
      eng.player.onGround = false;
      eng.player.dead = false;
      expect(eng.getImmersedLiquidRow()).toBeNull();

      // Fully inside lava triggers KABOOM explosion
      eng.player.x = 16 * TILE_SIZE + 2;
      eng.player.y = 13 * TILE_SIZE + 18 - eng.player.height;
      eng.player.vy = 120;
      stepper.run(1);
      expect(eng.player.dead).toBe(true);
      expect(eng.player.exploded).toBe(true);
    }
  });

  it('allows Gimli to jump over 4-tile pillars from a standstill', () => {
    const canvas = makeCanvasStub();
    const capture = makeHudCapture();
    const engine = new GameEngine(canvas, capture.onHudChange);
    engine.startNewGame(0, 'GIMLI');
    engine.startLoop();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    const grid: number[][] = eng.tiles;

    // Build a 2-tile wide, 4-tile tall pillar (rows 9..12, cols 10..11) on flat ground (row 13)
    for (let r = 9; r <= 12; r++) {
      grid[r][10] = TileType.STONE_STEP;
      grid[r][11] = TileType.STONE_STEP;
    }

    stepper.run(10);
    // Position Gimli on ground just left of the 4-tile pillar
    eng.player.x = 9 * TILE_SIZE - 4;
    eng.player.y = 13 * TILE_SIZE - eng.player.height;
    eng.player.vx = 0;
    eng.player.vy = 0;
    eng.player.onGround = true;

    engine.setInputKey('jump', true);
    engine.setInputKey('right', true);
    stepper.run(38);
    engine.setInputKey('right', false);
    stepper.run(22);
    engine.setInputKey('jump', false);

    // Gimli should land right on top of the 4-tile pillar (row 9 top = 288px)
    expect(eng.player.x + eng.player.width).toBeGreaterThan(10 * TILE_SIZE + 4);
    expect(eng.player.y + eng.player.height).toBeLessThanOrEqual(9 * TILE_SIZE);
    engine.destroy();
  });

  it('supports all eleven Fellowship heroes with distinct perks and clean rendering', () => {
    const heroes = [
      'HOBBIT',
      'SAM',
      'MERRY',
      'PIPPIN',
      'LEGOLAS',
      'GIMLI',
      'ARAGORN',
      'BOROMIR',
      'EOWYN',
      'GALADRIEL',
      'GANDALF',
    ] as const;

    for (const hero of heroes) {
      const canvas = makeCanvasStub();
      const capture = makeHudCapture();
      const engine = new GameEngine(canvas, capture.onHudChange);
      engine.startNewGame(0, hero);
      engine.startLoop();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;
      stepper.run(10);
      eng.render();

      const hud = capture.get();
      expect(hud?.hero).toBe(hero);
      expect(hud?.score).not.toBeNaN();

      if (hero === 'HOBBIT') {
        eng.collectItem({
          id: 9701,
          kind: 'FLAME_OF_ANOR',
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
        engine.setInputKey('run', true);
        stepper.run(2);
        engine.setInputKey('run', false);
        expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_STING')).toBe(true);
        expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_FIRE')).toBe(false);
      }

      if (hero === 'SAM') {
        expect(hud?.lives).toBe(4);
        eng.collectItem({
          id: 9702,
          kind: 'FLAME_OF_ANOR',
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
        engine.setInputKey('run', true);
        stepper.run(2);
        engine.setInputKey('run', false);
        expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_PAN')).toBe(true);
        expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_FIRE')).toBe(false);
      } else {
        expect(hud?.lives).toBe(3);
      }

      if (hero === 'ARAGORN') {
        expect(hud?.athelasWard).toBe(1);
      }

      if (hero === 'BOROMIR') {
        expect(hud?.athelasWard).toBe(1);
      }

      if (hero === 'EOWYN') {
        eng.collectItem({
          id: 9703,
          kind: 'FLAME_OF_ANOR',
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
        engine.setInputKey('run', true);
        stepper.run(2);
        engine.setInputKey('run', false);
        expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_SPEAR')).toBe(true);
      }

      if (hero === 'GALADRIEL') {
        eng.collectItem({
          id: 9704,
          kind: 'FLAME_OF_ANOR',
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
        engine.setInputKey('run', true);
        stepper.run(2);
        engine.setInputKey('run', false);
        expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_LIGHT')).toBe(true);
      }

      if (hero === 'MERRY') {
        eng.collectItem({
          id: 9705,
          kind: 'FLAME_OF_ANOR',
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
        engine.setInputKey('run', true);
        stepper.run(2);
        engine.setInputKey('run', false);
        expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_STING')).toBe(true);
        expect(eng.player.airSpringAvailable).toBe(true);
      }

      if (hero === 'GANDALF' || hero === 'GALADRIEL') {
        eng.player.y = 120;
        eng.player.vy = 480;
        eng.player.onGround = false;
        engine.setInputKey('jump', true);
        stepper.run(5);
        expect(eng.player.vy).toBeLessThanOrEqual(200);
        engine.setInputKey('jump', false);
      }

      engine.destroy();
    }
  });

  it('keeps the player stationary when slashing in BLADE form without moving forward', () => {
    const {engine} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    stepper.run(12);

    eng.collectItem({
      id: 9801,
      kind: 'STING_BLADE',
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
    expect(eng.player.form).toBe('BLADE');

    eng.player.vx = 0;
    const startX = eng.player.x;
    engine.setInputKey('run', true);
    stepper.run(8);
    engine.setInputKey('run', false);

    expect(eng.player.slashTimer).toBeGreaterThan(0);
    expect(eng.player.vx).toBe(0);
    expect(eng.player.x).toBe(startX);
    engine.destroy();
  });

  it('slices enemies overlapping SAW_BLADE hazards in Isengard (1-5)', () => {
    const {engine} = boot(4);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    stepper.run(5);

    const saw = eng.hazards.find((h: {kind: string}) => h.kind === 'SAW_BLADE');
    expect(saw).toBeDefined();

    const doomedGoblin = {
      id: 9810,
      kind: 'GOBLIN',
      x: saw.x,
      y: saw.y - 2,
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
      homeX: saw.x,
      homeY: saw.y - 2,
      actionTimer: 0,
      hp: 1,
      maxHp: 1,
    };
    eng.enemies.push(doomedGoblin);

    eng.updateHazards(1 / 60);
    expect(doomedGoblin.alive).toBe(false);
    engine.destroy();
  });

  it('supports BOW_GALADHRIM, HAMMER_DURIN, SHADOWFAX_GRACE, and GOLD_MALLORN power-ups', () => {
    const {engine, capture} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    stepper.run(5);

    const itemStub = (id: number, kind: string) => ({
      id,
      kind,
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

    // Bow of the Galadhrim -> BOW form & PLAYER_ARROW projectile
    eng.collectItem(itemStub(9901, 'BOW_GALADHRIM'));
    expect(capture.get()?.form).toBe('BOW');
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_ARROW')).toBe(true);

    // Hammer of Durin -> HAMMER form & PLAYER_HAMMER projectile
    eng.collectItem(itemStub(9902, 'HAMMER_DURIN'));
    expect(capture.get()?.form).toBe('HAMMER');
    eng.player.fireCooldown = 0;
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_HAMMER')).toBe(true);

    // Grace of Shadowfax -> HUD timer + high-speed enemy trample
    eng.collectItem(itemStub(9903, 'SHADOWFAX_GRACE'));
    expect(capture.get()?.shadowfaxSeconds).toBeGreaterThan(0);
    const trampleTarget = {
      id: 99031,
      kind: 'GOBLIN',
      x: eng.player.x + 12,
      y: eng.player.y + eng.player.height - 26,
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
      homeX: eng.player.x + 12,
      homeY: eng.player.y + eng.player.height - 26,
      actionTimer: 0,
      hp: 1,
      maxHp: 1,
    };
    eng.enemies = [trampleTarget];
    eng.player.vx = 360;
    eng.player.invulnTimer = 0;
    eng.updateEnemies(1 / 60);
    expect(trampleTarget.alive).toBe(false);

    // Golden Mallorn Bough -> grants ward shield & transmutes nearby goblin
    eng.enemies = [
      {
        id: 9904,
        kind: 'GOBLIN',
        x: eng.player.x + 90,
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
        homeX: eng.player.x + 90,
        homeY: eng.player.y,
        actionTimer: 0,
        hp: 1,
        maxHp: 1,
      },
    ];
    const worldCoinsBefore = eng.coins.length;
    eng.collectItem(itemStub(9905, 'GOLD_MALLORN'));
    expect(eng.enemies[0].alive).toBe(false);
    expect(eng.coins.length).toBeGreaterThanOrEqual(worldCoinsBefore + 2);
    expect(capture.get()?.athelasWard).toBeGreaterThanOrEqual(1);

    engine.destroy();
  });

  it('supports ELVEN_CLOAK, AEGLOS_SPEAR, NARSIL_SHARD, PALANTIR_ORB, ROHAN_STANDARD, BOUNCE_PAD, and WITCH_KING', () => {
    const {engine, capture} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    stepper.run(5);

    const itemStub = (id: number, kind: string) => ({
      id,
      kind,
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

    // Spear of Aeglos -> SPEAR form & PLAYER_SPEAR projectile
    eng.collectItem(itemStub(9951, 'AEGLOS_SPEAR'));
    expect(capture.get()?.form).toBe('SPEAR');
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_SPEAR')).toBe(true);

    // Narsil Flame-Sword -> NARSIL form & stationary PLAYER_NARSIL wave
    eng.collectItem(itemStub(9952, 'NARSIL_SHARD'));
    expect(capture.get()?.form).toBe('NARSIL');
    eng.player.fireCooldown = 0;
    eng.player.vx = 0;
    const xBeforeNarsil = eng.player.x;
    engine.setInputKey('run', true);
    stepper.run(3);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(eng.player.x).toBe(xBeforeNarsil);
    expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_NARSIL')).toBe(true);

    // Elven Cloak -> HUD timer + mid-air dash (triggered by pressing Action/'run' in mid-air)
    eng.collectItem(itemStub(9953, 'ELVEN_CLOAK'));
    expect(capture.get()?.cloakSeconds).toBeGreaterThan(0);
    eng.player.onGround = false;
    eng.player.y = 240;
    eng.player.vy = 40;
    eng.player.cloakDashReady = true;
    eng.player.facing = 1;
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    expect(Math.abs(eng.player.vx)).toBeGreaterThanOrEqual(250);

    // Palantir Seeing-Stone -> HUD timer + zaps nearby foe
    eng.enemies = [
      {
        id: 9954,
        kind: 'CORSAIR',
        x: eng.player.x + 80,
        y: eng.player.y,
        vx: 0,
        vy: 0,
        width: 26,
        height: 30,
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
      },
    ];
    eng.collectItem(itemStub(9955, 'PALANTIR_ORB'));
    expect(capture.get()?.palantirSeconds).toBeGreaterThan(0);
    eng.player.palantirZapTimer = 0.01;
    stepper.run(3);
    expect(eng.enemies[0].alive).toBe(false);

    // Standard of Rohan -> HUD timer + knockback & ward
    eng.collectItem(itemStub(9956, 'ROHAN_STANDARD'));
    expect(capture.get()?.rohanSeconds).toBeGreaterThan(0);
    expect(capture.get()?.athelasWard).toBeGreaterThanOrEqual(1);

    // Bounce Pad launches the hero upward cleanly
    const bCol = 8;
    const bRow = 12;
    eng.tiles[bRow][bCol] = TileType.BOUNCE_PAD;
    eng.player.x = bCol * TILE_SIZE + 2;
    eng.player.y = bRow * TILE_SIZE + 10 - eng.player.height;
    eng.player.vy = 140;
    eng.player.onGround = false;
    stepper.run(5);
    expect(eng.player.vy).toBeLessThan(-500);

    engine.destroy();

    // Cirith Ungol (1-11, stage 10) spawns the Witch-king boss and exposes activeBoss HUD near the bridge
    const cu = boot(10);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cuEng = cu.engine as any;
    const wk = cuEng.enemies.find((e: {kind: string}) => e.kind === 'WITCH_KING');
    expect(wk).toBeDefined();
    cuEng.player.x = wk.x - 160;
    stepper.run(2);
    cuEng.render();
    expect(cu.capture.get()?.activeBoss?.name).toContain('Witch-king');
    cu.engine.destroy();
  });

  it('supports all five Silmarillion heroes, First Age relics, Ringil 2x boss cleave, and First Age bosses', () => {
    const firstAgeHeroes = ['FEANOR', 'FINGOLFIN', 'LUTHIEN', 'TURIN', 'EARENDIL'] as const;
    for (const hero of firstAgeHeroes) {
      const canvas = makeCanvasStub();
      const capture = makeHudCapture();
      const engine = new GameEngine(canvas, capture.onHudChange);
      engine.startNewGame(0, hero);
      engine.startLoop();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;
      stepper.run(6);
      eng.render();

      const hud = capture.get();
      expect(hud?.hero).toBe(hero);
      expect(hud?.score).not.toBeNaN();

      if (hero === 'FINGOLFIN' || hero === 'TURIN') {
        expect(hud?.athelasWard).toBeGreaterThanOrEqual(1);
      }

      if (hero === 'EARENDIL') {
        eng.player.y = 120;
        eng.player.vy = 480;
        eng.player.onGround = false;
        engine.setInputKey('jump', true);
        stepper.run(5);
        expect(eng.player.vy).toBeLessThanOrEqual(200);
        engine.setInputKey('jump', false);
      }

      eng.collectItem({
        id: 9960,
        kind: 'FLAME_OF_ANOR',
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
      engine.setInputKey('run', true);
      stepper.run(2);
      engine.setInputKey('run', false);
      expect(eng.projectiles.length).toBeGreaterThan(0);
      engine.destroy();
    }

    // Exercise the 5 Silmarillion power-up items
    {
      const {engine, capture} = boot(0);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;
      stepper.run(5);
      const itemStub = (id: number, kind: string) => ({
        id,
        kind,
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

      // Silmaril Jewel -> SILMARIL form & PLAYER_SILMARIL projectile
      eng.collectItem(itemStub(9971, 'SILMARIL_JEWEL'));
      expect(capture.get()?.form).toBe('SILMARIL');
      engine.setInputKey('run', true);
      stepper.run(2);
      engine.setInputKey('run', false);
      stepper.run(1);
      expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_SILMARIL')).toBe(true);

      // Ringil Blade -> RINGIL form, stationary slash, PLAYER_RINGIL wave, and 2x boss damage
      eng.collectItem(itemStub(9972, 'RINGIL_BLADE'));
      expect(capture.get()?.form).toBe('RINGIL');
      eng.player.fireCooldown = 0;
      eng.player.vx = 0;
      const xBeforeRingil = eng.player.x;
      engine.setInputKey('run', true);
      stepper.run(2);
      engine.setInputKey('run', false);
      stepper.run(1);
      expect(eng.player.x).toBe(xBeforeRingil);
      expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_RINGIL')).toBe(true);

      // Key of Erebor -> HUD timer & double gold coins
      eng.collectItem(itemStub(9973, 'KEY_OF_EREBOR'));
      expect(capture.get()?.ereborSeconds).toBeGreaterThan(0);

      // Nauglamir Necklace -> HUD timer & Mithril armor boost
      const armorBefore = eng.player.armorHits;
      eng.collectItem(itemStub(9974, 'NAUGLAMIR_NECKLACE'));
      expect(capture.get()?.nauglamirSeconds).toBeGreaterThan(0);
      expect(eng.player.armorHits).toBeGreaterThan(armorBefore);

      // Cloak of Luthien -> HUD timer
      eng.collectItem(itemStub(9975, 'LUTHIEN_CLOAK'));
      expect(capture.get()?.luthienSeconds).toBeGreaterThan(0);
      engine.destroy();
    }

    // Verify Gothmog (1-18, stage 17), Glaurung (1-19, stage 18), and Morgoth (1-20, stage 19) bosses
    const bossExpectations: Array<[number, string, string]> = [
      [17, 'GOTHMOG', 'Gothmog'],
      [18, 'GLAURUNG', 'Glaurung'],
      [19, 'MORGOTH', 'Morgoth'],
    ];
    for (const [stageIdx, bossKind, bossNamePart] of bossExpectations) {
      const run = boot(stageIdx);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const bEng = run.engine as any;
      const boss = bEng.enemies.find((e: {kind: string}) => e.kind === bossKind);
      expect(boss).toBeDefined();
      bEng.player.x = boss.x - 150;
      stepper.run(2);
      bEng.render();
      expect(run.capture.get()?.activeBoss?.name).toContain(bossNamePart);
      if (bossKind === 'MORGOTH') {
        const hpBefore = boss.hp;
        bEng.collectItem({
          id: 9980,
          kind: 'RINGIL_BLADE',
          x: bEng.player.x,
          y: bEng.player.y,
          vx: 0,
          vy: 0,
          width: 24,
          height: 24,
          emergeY: bEng.player.y,
          emerging: false,
          onGround: true,
          animTime: 0,
        });
        bEng.player.y = boss.y + boss.height * 0.4;
        bEng.player.x = boss.x - 18;
        bEng.player.facing = 1;
        bEng.player.fireCooldown = 0;
        bEng.performBladeSlashCheck();
        expect(boss.hp).toBe(hpBefore - 2);
      }
      run.engine.destroy();
    }
  });

  it('gives each of the 16 heroes distinctive balanced scene mechanics (plusses and negatives)', () => {
    const startHero = (hero: HeroId, stageIdx = 0) => {
      const canvas = makeCanvasStub();
      const capture = makeHudCapture();
      const engine = new GameEngine(canvas, capture.onHudChange);
      engine.startNewGame(stageIdx, hero);
      engine.startLoop();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;
      return {engine, capture, eng};
    };

    // 1. Hobbits (Frodo, Sam, Merry, Pippin) are ignored at 160px where Aragorn draws Archer fire
    {
      const frodo = startHero('HOBBIT');
      const aragorn = startHero('ARAGORN');
      frodo.eng.enemies = [
        {
          id: 9801,
          kind: 'ARCHER',
          x: frodo.eng.player.x + 170,
          y: frodo.eng.player.y,
          vx: -42,
          vy: 0,
          width: 24,
          height: 36,
          facing: -1,
          alive: true,
          squished: false,
          squishTimer: 0,
          shellMoving: false,
          onGround: true,
          animTime: 0,
          homeX: frodo.eng.player.x + 170,
          homeY: frodo.eng.player.y,
          actionTimer: 0.05,
          hp: 1,
          maxHp: 1,
          baseVx: -42,
        },
      ];
      aragorn.eng.enemies = [
        {
          ...frodo.eng.enemies[0],
          id: 9802,
          x: aragorn.eng.player.x + 170,
          y: aragorn.eng.player.y,
          homeX: aragorn.eng.player.x + 170,
          homeY: aragorn.eng.player.y,
        },
      ];
      stepper.run(8);
      expect(frodo.eng.projectiles.some((p: {kind: string}) => p.kind === 'ORC_AXE')).toBe(false);
      expect(aragorn.eng.projectiles.some((p: {kind: string}) => p.kind === 'ORC_AXE')).toBe(true);
      frodo.engine.destroy();
      aragorn.engine.destroy();
    }

    // 2. Legolas runs faster and jumps noticeably higher than Gandalf
    {
      const legolas = startHero('LEGOLAS');
      const gandalf = startHero('GANDALF');
      stepper.run(12);
      const startXLegolas = legolas.eng.player.x;
      const startXGandalf = gandalf.eng.player.x;
      legolas.engine.setInputKey('right', true);
      legolas.engine.setInputKey('run', true);
      gandalf.engine.setInputKey('right', true);
      gandalf.engine.setInputKey('run', true);
      stepper.run(20);
      expect(legolas.eng.player.x - startXLegolas).toBeGreaterThan(
        gandalf.eng.player.x - startXGandalf
      );
      legolas.engine.setInputKey('right', false);
      gandalf.engine.setInputKey('right', false);

      legolas.engine.setInputKey('jump', true);
      gandalf.engine.setInputKey('jump', true);
      stepper.run(1);
      // Initial jump impulse for Legolas is far stronger than Gandalf
      expect(legolas.eng.player.vy).toBeLessThan(gandalf.eng.player.vy - 40);
      // Gandalf's hangtime: stays aloft significantly longer when falling with Jump held
      let legolasAirFrames = 0;
      let gandalfAirFrames = 0;
      for (let f = 0; f < 90; f++) {
        stepper.run(1);
        if (!legolas.eng.player.onGround) legolasAirFrames++;
        if (!gandalf.eng.player.onGround) gandalfAirFrames++;
      }
      expect(gandalfAirFrames).toBeGreaterThan(legolasAirFrames + 10);
      legolas.engine.destroy();
      gandalf.engine.destroy();
    }

    // 3. Gimli's jump throws nearby enemies far away without killing them, UNLESS wearing Mithril Mail
    {
      const gimli = startHero('GIMLI');
      stepper.run(12);
      const foeX = gimli.eng.player.x + 65;
      gimli.eng.enemies = [
        {
          id: 9810,
          kind: 'GOBLIN',
          x: foeX,
          y: gimli.eng.player.y + gimli.eng.player.height - 28,
          vx: -58,
          vy: 0,
          width: 26,
          height: 28,
          facing: -1,
          alive: true,
          squished: false,
          squishTimer: 0,
          shellMoving: false,
          onGround: true,
          animTime: 0,
          homeX: foeX,
          homeY: gimli.eng.player.y,
          actionTimer: 1,
          hp: 1,
          maxHp: 1,
          baseVx: -58,
        },
      ];
      gimli.engine.setInputKey('jump', true);
      stepper.run(2);
      gimli.engine.setInputKey('jump', false);
      expect(gimli.eng.enemies[0].alive).toBe(true);
      expect(gimli.eng.enemies[0].vx).toBeGreaterThan(300);
      expect(gimli.eng.enemies[0].vy).toBeLessThan(-200);

      // Settle Gimli back onto ground and equip Mithril Mail: takeoff tremor defeats nearby foes
      stepper.run(50);
      gimli.eng.collectItem({
        id: 9811,
        kind: 'MITHRIL_MAIL',
        x: gimli.eng.player.x,
        y: gimli.eng.player.y,
        vx: 0,
        vy: 0,
        width: 24,
        height: 24,
        emergeY: gimli.eng.player.y,
        emerging: false,
        onGround: true,
        animTime: 0,
      });
      const nearFoeX = gimli.eng.player.x + 55;
      gimli.eng.enemies.push({
        id: 9812,
        kind: 'GOBLIN',
        x: nearFoeX,
        y: gimli.eng.player.y + gimli.eng.player.height - 28,
        vx: -58,
        vy: 0,
        width: 26,
        height: 28,
        facing: -1,
        alive: true,
        squished: false,
        squishTimer: 0,
        shellMoving: false,
        onGround: true,
        animTime: 0,
        homeX: nearFoeX,
        homeY: gimli.eng.player.y,
        actionTimer: 1,
        hp: 1,
        maxHp: 1,
        baseVx: -58,
      });
      gimli.engine.setInputKey('jump', true);
      stepper.run(2);
      gimli.engine.setInputKey('jump', false);
      expect(gimli.eng.enemies[1].alive).toBe(false);
      gimli.engine.destroy();
    }

    // 4. Boromir blocks thrown projectiles up to 5 times, then runs out
    {
      const boromir = startHero('BOROMIR');
      stepper.run(4);
      expect(boromir.capture.get()?.shieldCharges).toBe(5);
      for (let hit = 1; hit <= 5; hit++) {
        boromir.eng.player.invulnTimer = 0;
        boromir.eng.projectiles.push({
          id: 9820 + hit,
          kind: 'ORC_AXE',
          x: boromir.eng.player.x + boromir.eng.player.width / 2,
          y: boromir.eng.player.y + boromir.eng.player.height / 2,
          vx: -100,
          vy: 0,
          radius: 8,
          life: 2,
          bounces: 0,
        });
        stepper.run(1);
        expect(boromir.eng.player.shieldCharges).toBe(5 - hit);
        expect(boromir.eng.player.athelasWard).toBe(1);
      }
      // 6th projectile is no longer blocked by shield (hits Athelas ward)
      boromir.eng.player.invulnTimer = 0;
      boromir.eng.projectiles.push({
        id: 9829,
        kind: 'ORC_AXE',
        x: boromir.eng.player.x + boromir.eng.player.width / 2,
        y: boromir.eng.player.y + boromir.eng.player.height / 2,
        vx: -100,
        vy: 0,
        radius: 8,
        life: 2,
        bounces: 0,
      });
      stepper.run(1);
      expect(boromir.eng.player.athelasWard).toBe(0);
      boromir.engine.destroy();
    }

    // 5. Galadriel scares small enemies away safely, OR forces them to face her near spikes/lava/water
    {
      const galadriel = startHero('GALADRIEL');
      stepper.run(5);
      const grid: number[][] = galadriel.eng.tiles;
      const gCol = Math.floor(galadriel.eng.player.x / TILE_SIZE);
      // Clear flat safe ground for cols gCol..gCol+12
      for (let c = gCol; c <= gCol + 12; c++) {
        grid[13][c] = TileType.GROUND;
        grid[12][c] = TileType.EMPTY;
      }
      const foeCol = gCol + 3;
      galadriel.eng.enemies = [
        {
          id: 9830,
          kind: 'GOBLIN',
          x: foeCol * TILE_SIZE,
          y: 13 * TILE_SIZE - 28,
          vx: -58,
          vy: 0,
          width: 26,
          height: 28,
          facing: -1,
          alive: true,
          squished: false,
          squishTimer: 0,
          shellMoving: false,
          onGround: true,
          animTime: 0,
          homeX: foeCol * TILE_SIZE,
          homeY: 13 * TILE_SIZE - 28,
          actionTimer: 1,
          hp: 1,
          maxHp: 1,
          baseVx: -58,
        },
      ];
      stepper.run(3);
      // Safe ahead -> goblin turns right (away from Galadriel) and flees!
      expect(galadriel.eng.enemies[0].fleeing).toBe(true);
      expect(galadriel.eng.enemies[0].facing).toBe(1);

      // Place a spike trap directly ahead of fleeing path -> goblin turns back to face Galadriel!
      const spikeCol = Math.floor((galadriel.eng.enemies[0].x + galadriel.eng.enemies[0].width + 20) / TILE_SIZE);
      grid[12][spikeCol] = TileType.SPIKE_TRAP;
      stepper.run(3);
      expect(galadriel.eng.enemies[0].cornered).toBe(true);
      expect(galadriel.eng.enemies[0].fleeing).toBe(false);
      expect(galadriel.eng.enemies[0].facing).toBe(-1);
      galadriel.engine.destroy();
    }

    // 6. Feanor & Fingolfin have innate sword slash and meleeGuard blocks MELEE hits, NOT PROJECTILE missiles
    {
      const feanor = startHero('FEANOR');
      stepper.run(5);
      expect(feanor.eng.player.form).toBe('HALFLING');
      expect(feanor.eng.player.meleeGuard).toBe(2);

      // Innate sword slash in HALFLING form!
      feanor.engine.setInputKey('run', true);
      stepper.run(2);
      feanor.engine.setInputKey('run', false);
      expect(feanor.eng.player.slashTimer).toBeGreaterThan(0);

      // Melee contact consumes meleeGuard while leaving projectiles unguarded
      feanor.eng.player.invulnTimer = 0;
      feanor.eng.hurtPlayer('MELEE');
      expect(feanor.eng.player.meleeGuard).toBe(1);
      expect(feanor.eng.player.dead).toBe(false);

      feanor.eng.player.invulnTimer = 0;
      feanor.eng.hurtPlayer('PROJECTILE');
      // Still 1 meleeGuard untouched, projectile bypassed it and killed Halfling Feanor!
      expect(feanor.eng.player.meleeGuard).toBe(1);
      expect(feanor.eng.player.dead).toBe(true);
      feanor.engine.destroy();
    }

    // 7. Luthien puts smaller foes to sleep on approach and defeats them by walking through them
    {
      const luthien = startHero('LUTHIEN');
      stepper.run(5);
      const foeX = luthien.eng.player.x + 95;
      luthien.eng.enemies = [
        {
          id: 9840,
          kind: 'GOBLIN',
          x: foeX,
          y: luthien.eng.player.y + luthien.eng.player.height - 28,
          vx: -58,
          vy: 0,
          width: 26,
          height: 28,
          facing: -1,
          alive: true,
          squished: false,
          squishTimer: 0,
          shellMoving: false,
          onGround: true,
          animTime: 0,
          homeX: foeX,
          homeY: luthien.eng.player.y,
          actionTimer: 1,
          hp: 1,
          maxHp: 1,
          baseVx: -58,
        },
      ];
      stepper.run(3);
      expect(luthien.eng.enemies[0].asleep).toBe(true);
      expect(luthien.eng.enemies[0].vx).toBe(0);

      // Walk right into sleeping foe -> defeats it cleanly without hurting Luthien!
      luthien.eng.player.x = luthien.eng.enemies[0].x;
      luthien.eng.player.luthienTimer = 0;
      stepper.run(2);
      expect(luthien.eng.enemies[0].alive).toBe(false);
      expect(luthien.eng.player.dead).toBe(false);
      luthien.engine.destroy();
    }

    // 8. Turin starts with 6 lives, action shockwaves harm nearby foes, and Doom spawns unending hordes
    {
      const turin = startHero('TURIN');
      stepper.run(12);
      expect(turin.capture.get()?.lives).toBe(6);

      const foeX = turin.eng.player.x + 55;
      turin.eng.enemies = [
        {
          id: 9850,
          kind: 'GOBLIN',
          x: foeX,
          y: turin.eng.player.y + turin.eng.player.height - 28,
          vx: -58,
          vy: 0,
          width: 26,
          height: 28,
          facing: -1,
          alive: true,
          squished: false,
          squishTimer: 0,
          shellMoving: false,
          onGround: true,
          animTime: 0,
          homeX: foeX,
          homeY: turin.eng.player.y,
          actionTimer: 1,
          hp: 1,
          maxHp: 1,
          baseVx: -58,
        },
      ];
      turin.engine.setInputKey('jump', true);
      stepper.run(2);
      turin.engine.setInputKey('jump', false);
      expect(turin.eng.enemies[0].alive).toBe(false);

      // Doom of Morgoth spawns new foes automatically over time
      const countBefore = turin.eng.enemies.length;
      turin.eng.hordeSpawnTimer = 0.01;
      stepper.run(4);
      expect(turin.eng.enemies.length).toBeGreaterThan(countBefore);
      turin.engine.destroy();
    }

    // 9. Earendil dazzles close foes and air-hop blasts enemies underneath with Evenstar sparks
    {
      const earendil = startHero('EARENDIL');
      stepper.run(12);
      earendil.eng.player.phialTimer = 0;
      const belowX = earendil.eng.player.x + 12;
      earendil.eng.enemies = [
        {
          id: 9860,
          kind: 'GOBLIN',
          x: belowX,
          y: earendil.eng.player.y + earendil.eng.player.height - 28,
          vx: -58,
          vy: 0,
          width: 26,
          height: 28,
          facing: -1,
          alive: true,
          squished: false,
          squishTimer: 0,
          shellMoving: false,
          onGround: true,
          animTime: 0,
          homeX: belowX,
          homeY: earendil.eng.player.y,
          actionTimer: 1,
          hp: 1,
          maxHp: 1,
          baseVx: -58,
        },
      ];
      earendil.eng.player.onGround = false;
      earendil.eng.player.coyoteTimer = 0;
      earendil.eng.player.y -= 55;
      earendil.eng.player.airSpringsLeft = 1;
      earendil.engine.setInputKey('jump', true);
      stepper.run(2);
      earendil.engine.setInputKey('jump', false);
      expect(earendil.eng.enemies[0].alive).toBe(false);
      earendil.engine.destroy();
    }
  });

  it('prevents sudden off-screen enemy pop-in or charging across heroes and spawns Turin hordes strictly off-screen', () => {
    for (const hero of ['HOBBIT', 'ARAGORN', 'LEGOLAS', 'FEANOR', 'TURIN'] as HeroId[]) {
      const canvas = makeCanvasStub();
      const capture = makeHudCapture();
      const engine = new GameEngine(canvas, capture.onHudChange);
      engine.startNewGame(0, hero);
      engine.startLoop();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;

      const farEnemy = {
        id: 9701,
        kind: 'WARG_RIDER',
        x: eng.cameraX + VIEW_WIDTH + 220,
        y: eng.player.y,
        vx: -80,
        vy: 0,
        width: 30,
        height: 28,
        facing: -1,
        alive: true,
        squished: false,
        squishTimer: 0,
        shellMoving: false,
        onGround: true,
        animTime: 0,
        homeX: eng.cameraX + VIEW_WIDTH + 220,
        homeY: eng.player.y,
        actionTimer: 0.01,
        hp: 1,
        maxHp: 1,
        baseVx: -80,
      };
      eng.enemies = [farEnemy];
      const startX = farEnemy.x;
      stepper.run(10);
      // Must not wake up and blitz onto screen while completely outside the camera margin
      expect(farEnemy.x).toBe(startX);
      expect(eng.projectiles.length).toBe(0);

      if (hero === 'TURIN') {
        const beforeLen = eng.enemies.length;
        eng.hordeSpawnTimer = 0.01;
        stepper.run(4);
        const added = eng.enemies.slice(beforeLen);
        expect(added.length).toBeGreaterThan(0);
        for (const foe of added) {
          expect(foe.x).toBeGreaterThanOrEqual(eng.cameraX + VIEW_WIDTH + 32);
        }
      }
      engine.destroy();
    }
  });

  it('treats all power-up and coin rune blocks as mystery ? surprises and shuffles them while keeping balanced distribution', () => {
    expect(isMysteryRuneTile(TileType.RUNE_COIN)).toBe(true);
    expect(isMysteryRuneTile(TileType.BRICK)).toBe(false);
    expect(isMysteryRuneTile(TileType.GROUND)).toBe(false);
    for (const rune of ALL_POWERUP_RUNES) {
      expect(isMysteryRuneTile(rune)).toBe(true);
    }

    const {engine} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    const found = new Set<TileType>();
    for (const row of eng.tiles as number[][]) {
      for (const cell of row) {
        if (ALL_POWERUP_RUNES.includes(cell as TileType)) {
          found.add(cell as TileType);
        }
      }
    }
    for (const rune of ALL_POWERUP_RUNES) {
      expect(found.has(rune)).toBe(true);
    }
    engine.destroy();
  });

  it('supports all 10 new relics (boomerang hatchet, frost-orb ice bowling, Grond smash, buffs) and Fever Rush', () => {
    const {engine, capture} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    const itemStub = (id: number, kind: string) => ({
      id,
      kind,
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

    // Dwarven Hatchet -> BOOMERANG form & returning PLAYER_BOOMERANG
    eng.collectItem(itemStub(9901, 'DWARVEN_HATCHET'));
    expect(capture.get()?.form).toBe('BOOMERANG');
    eng.player.fireCooldown = 0;
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    expect(eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_BOOMERANG')).toBe(true);

    // Orb of Mithrim -> FROST_ORB form & freezes goblin into frozen state
    stepper.run(25);
    eng.collectItem(itemStub(9902, 'MITHRIN_FROST_ORB'));
    expect(capture.get()?.form).toBe('FROST_ORB');
    const targetGoblin = {
      id: 9910,
      kind: 'GOBLIN',
      x: eng.player.x + 36,
      y: eng.player.y + eng.player.height - 28,
      vx: 0,
      vy: 0,
      width: 26,
      height: 28,
      facing: -1,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: true,
      animTime: 0,
      homeX: eng.player.x + 36,
      homeY: eng.player.y,
      actionTimer: 1,
      hp: 1,
      maxHp: 1,
      frozenTimer: 0,
    };
    eng.enemies = [targetGoblin];
    eng.player.fireCooldown = 0;
    eng.player.facing = 1;
    engine.setInputKey('run', true);
    stepper.run(6);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(targetGoblin.frozenTimer).toBeGreaterThan(0);

    // Grond Siege Mace -> GROND form
    eng.collectItem(itemStub(9903, 'GROND_MACE'));
    expect(capture.get()?.form).toBe('GROND');
    expect(eng.player.form).toBe('GROND');

    // Passive relics -> HUD timers active
    eng.collectItem(itemStub(9904, 'MIRROR_GALADRIEL'));
    eng.collectItem(itemStub(9905, 'BEORNS_FURY'));
    eng.collectItem(itemStub(9906, 'RADAGAST_FLOCK'));
    eng.collectItem(itemStub(9907, 'ELENDIL_STARLIGHT'));
    eng.collectItem(itemStub(9908, 'BOMBADIL_SONG'));
    eng.collectItem(itemStub(9909, 'KEY_OF_EREBOR'));
    eng.collectItem(itemStub(9911, 'WIND_OF_MANWE'));
    stepper.run(1);
    const snap = capture.get();
    expect(snap?.mirrorSeconds).toBeGreaterThan(0);
    expect(snap?.beornSeconds).toBeGreaterThan(0);
    expect(snap?.radagastSeconds).toBeGreaterThan(0);
    expect(snap?.elendilSeconds).toBeGreaterThan(0);
    expect(snap?.bombadilSeconds).toBeGreaterThan(0);
    expect(snap?.ereborSeconds).toBeGreaterThan(0);
    expect(snap?.manweSeconds).toBeGreaterThan(0);

    // Fever Rush triggers at 4x enemy combo
    eng.comboCount = 0;
    eng.player.feverTimer = 0;
    eng.registerEnemyDefeatCombo();
    eng.registerEnemyDefeatCombo();
    eng.registerEnemyDefeatCombo();
    eng.registerEnemyDefeatCombo();
    expect(eng.player.feverTimer).toBeGreaterThan(0);
    eng.emitHud(true);
    expect(capture.get()?.feverSeconds).toBeGreaterThan(0);

    engine.destroy();
  });

  it('defaults power-up box preview to OFF, toggles via settings, and supports resetting stage records', () => {
    const {engine, capture} = boot(0);
    expect(engine.getSettings().showRunePreview).toBe(false);
    expect(capture.get()?.showRunePreview).toBe(false);

    engine.updateSettings({showRunePreview: true, screenShake: false});
    expect(engine.getSettings().showRunePreview).toBe(true);
    expect(capture.get()?.showRunePreview).toBe(true);

    // Resetting stage records clears saved stage records without crashing
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    eng.stageRecords = {0: {rank: 'S', score: 12000}};
    engine.resetStageRecords();
    expect(eng.stageRecords).toEqual({});
    engine.destroy();
  });

  it('empowers Mithril Mail gradually when collecting coins in Moria and nowhere else', () => {
    const itemMithril = {
      id: 9991,
      kind: 'MITHRIL_MAIL' as const,
      x: 100,
      y: 100,
      vx: 0,
      vy: 0,
      width: 24,
      height: 24,
      emergeY: 100,
      emerging: false,
      onGround: true,
      animTime: 0,
    };

    // Outside Moria (Shire = 0): collecting coins does NOT empower Mithril Mail
    const shireRun = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const shireEng = shireRun.engine as any;
    shireEng.collectItem(itemMithril);
    expect(shireRun.capture.get()?.form).toBe('MITHRIL');
    shireEng.addCoin(shireEng.player.x, shireEng.player.y);
    expect(shireEng.player.mithrilMastery).toBe(0);
    expect(shireRun.capture.get()?.mithrilMastery).toBe(0);
    shireRun.engine.destroy();

    // Inside Moria (stage 3): collecting coins gradually empowers Mithril Mail up to +25 and grants bonus armor every 6
    const moriaRun = boot(3);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const moriaEng = moriaRun.engine as any;
    moriaEng.collectItem({...itemMithril, x: moriaEng.player.x, y: moriaEng.player.y});
    const baseArmor = moriaEng.player.armorHits;
    for (let i = 0; i < 6; i++) {
      moriaEng.addCoin(moriaEng.player.x, moriaEng.player.y);
    }
    expect(moriaEng.player.mithrilMastery).toBe(6);
    expect(moriaEng.player.armorHits).toBe(baseArmor + 1);
    moriaEng.emitHud(true);
    expect(moriaRun.capture.get()?.mithrilMastery).toBe(6);

    for (let i = 0; i < 30; i++) {
      moriaEng.addCoin(moriaEng.player.x, moriaEng.player.y);
    }
    expect(moriaEng.player.mithrilMastery).toBe(25);
    moriaRun.engine.destroy();
  });

  it('populates Mirkwood with a Giant Spider swarm and the Necromancer boss', () => {
    const {engine, capture} = boot(1);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    const spiders = eng.enemies.filter((e: {kind: string}) => e.kind === 'GIANT_SPIDER');
    const necromancer = eng.enemies.find((e: {kind: string}) => e.kind === 'NECROMANCER');
    expect(spiders.length).toBeGreaterThanOrEqual(6);
    expect(necromancer).toBeDefined();

    eng.player.x = necromancer.x - 160;
    stepper.run(4);
    eng.render();
    expect(capture.get()?.activeBoss?.name).toContain('Necromancer');
    engine.destroy();
  });

  it('supports all six new heroes (Thorin, Elrond, Glorfindel, Faramir, Bard, Tom Bombadil)', () => {
    const startHero = (hero: HeroId, stageIdx = 0) => {
      const canvas = makeCanvasStub();
      const capture = makeHudCapture();
      const engine = new GameEngine(canvas, capture.onHudChange);
      engine.startNewGame(stageIdx, hero);
      engine.startLoop();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const eng = engine as any;
      return {engine, capture, eng};
    };

    const newHeroes: HeroId[] = ['THORIN', 'ELROND', 'GLORFINDEL', 'FARAMIR', 'BARD', 'BOMBADIL'];
    for (const hero of newHeroes) {
      const run = startHero(hero);
      stepper.run(5);
      run.eng.render();
      expect(run.capture.get()?.hero).toBe(hero);
      expect(run.eng.player.dead).toBe(false);
      run.engine.destroy();
    }

    // Thorin starts with meleeGuard = 2 and throws PLAYER_HAMMER
    const thorin = startHero('THORIN');
    expect(thorin.eng.player.meleeGuard).toBe(2);
    thorin.eng.collectItem({
      id: 9992,
      kind: 'FLAME_OF_ANOR',
      x: thorin.eng.player.x,
      y: thorin.eng.player.y,
      vx: 0,
      vy: 0,
      width: 24,
      height: 24,
      emergeY: thorin.eng.player.y,
      emerging: false,
      onGround: true,
      animTime: 0,
    });
    thorin.eng.player.fireCooldown = 0;
    thorin.engine.setInputKey('run', true);
    stepper.run(2);
    thorin.engine.setInputKey('run', false);
    expect(thorin.eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_HAMMER')).toBe(true);
    thorin.engine.destroy();

    // Elrond starts with an Athelas ward and Phial glow
    const elrond = startHero('ELROND');
    expect(elrond.eng.player.athelasWard).toBeGreaterThanOrEqual(1);
    expect(elrond.eng.player.phialTimer).toBeGreaterThan(0);
    elrond.engine.destroy();

    // Faramir & Bard shoot PLAYER_ARROW when wielding Flame of Anor
    for (const archerHero of ['FARAMIR', 'BARD'] as HeroId[]) {
      const run = startHero(archerHero);
      run.eng.collectItem({
        id: 9993,
        kind: 'FLAME_OF_ANOR',
        x: run.eng.player.x,
        y: run.eng.player.y,
        vx: 0,
        vy: 0,
        width: 24,
        height: 24,
        emergeY: run.eng.player.y,
        emerging: false,
        onGround: true,
        animTime: 0,
      });
      run.eng.player.fireCooldown = 0;
      run.engine.setInputKey('run', true);
      stepper.run(2);
      run.engine.setInputKey('run', false);
      expect(run.eng.projectiles.some((pr: {kind: string}) => pr.kind === 'PLAYER_ARROW')).toBe(true);
      run.engine.destroy();
    }
  });

  it('activates EAGLE, MITHRIL, ground ELVEN_CLOAK, active relic pulses, Level 3 volleys, idle Ash Storm stability, and Fever extension', () => {
    const {engine, capture} = boot(0);
    stepper.run(5);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;
    const itemStub = (id: number, kind: string) => ({
      id,
      kind,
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

    // 1. ASH_STORM does not push a stationary idle player horizontally
    eng.weather = 'ASH_STORM';
    eng.player.onGround = true;
    eng.player.vx = 0;
    const idleX = eng.player.x;
    stepper.run(12);
    expect(eng.player.x).toBe(idleX);
    expect(eng.player.vx).toBe(0);

    // 2. EAGLE form fires twin Wing-Gale feathers on Action/Run
    eng.collectItem(itemStub(10001, 'FEATHER_GWAIHIR'));
    expect(capture.get()?.form).toBe('EAGLE');
    eng.projectiles = [];
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(eng.projectiles.filter((pr: {kind: string}) => pr.kind === 'PLAYER_ARROW').length).toBeGreaterThanOrEqual(2);

    // 3. MITHRIL form activates Shield Bash on Action/Run
    eng.collectItem(itemStub(10002, 'MITHRIL_MAIL'));
    expect(capture.get()?.form).toBe('MITHRIL');
    eng.player.vx = 0;
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    expect(eng.player.slashTimer).toBeGreaterThan(0);
    expect(Math.abs(eng.player.vx)).toBeGreaterThanOrEqual(200);
    stepper.run(1);

    // 4. ELVEN_CLOAK dashes on the ground too
    eng.collectItem(itemStub(10003, 'ELVEN_CLOAK'));
    eng.player.onGround = true;
    eng.player.vx = 0;
    eng.player.cloakDashCooldown = 0;
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    expect(Math.abs(eng.player.vx)).toBeGreaterThanOrEqual(300);
    stepper.run(1);

    // 5. Level 3 BOW fires 5 homing arrows and Level 3 SPEAR fires 4 spears
    eng.collectItem(itemStub(10004, 'BOW_GALADHRIM'));
    eng.collectItem(itemStub(10005, 'BOW_GALADHRIM'));
    eng.collectItem(itemStub(10006, 'BOW_GALADHRIM'));
    eng.projectiles = [];
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(eng.projectiles.filter((pr: {kind: string}) => pr.kind === 'PLAYER_ARROW').length).toBe(5);

    eng.collectItem(itemStub(10007, 'AEGLOS_SPEAR'));
    eng.collectItem(itemStub(10008, 'AEGLOS_SPEAR'));
    eng.collectItem(itemStub(10009, 'AEGLOS_SPEAR'));
    eng.projectiles = [];
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    stepper.run(1);
    expect(eng.projectiles.filter((pr: {kind: string}) => pr.kind === 'PLAYER_SPEAR').length).toBe(4);

    // 6. Active relic pulse (HORN_GONDOR) defeats nearby foe on Action/Run press
    eng.collectItem(itemStub(10010, 'HORN_GONDOR'));
    eng.collectItem(itemStub(10011, 'LEMBAS'));
    eng.player.relicActionCooldown = 0;
    eng.enemies = [
      {
        id: 10012,
        kind: 'GOBLIN',
        x: eng.player.x + 90,
        y: eng.player.y,
        vx: 0,
        vy: 0,
        width: 26,
        height: 28,
        facing: -1,
        alive: true,
        squished: false,
        squishTimer: 0,
        shellMoving: false,
        onGround: true,
        animTime: 0,
        homeX: eng.player.x + 90,
        homeY: eng.player.y,
        actionTimer: 1,
        hp: 1,
        maxHp: 1,
      },
    ];
    engine.setInputKey('run', true);
    stepper.run(2);
    engine.setInputKey('run', false);
    expect(eng.enemies[0].alive).toBe(false);

    // 7. Fever Rush extends when coin streak milestone triggers while already active
    eng.coinStreak = 9;
    eng.player.feverTimer = 5.0;
    eng.addCoin(eng.player.x, eng.player.y);
    expect(eng.player.feverTimer).toBeGreaterThan(8.5);

    engine.destroy();
  });

  it('unmutes audio prefs cleanly, routes sub-area coin drops to subCoins, rebounds lobbed weapons, and protects heavy foes and immunities from SAW_BLADE', () => {
    const {engine, capture} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;

    // 1. toggleMute restores audio when both settings prefs were off
    engine.updateSettings({sfxEnabled: false, musicEnabled: false});
    expect(capture.get()?.muted).toBe(true);
    const mutedAfter = engine.toggleMute();
    expect(mutedAfter).toBe(false);
    expect(capture.get()?.muted).toBe(false);
    expect(engine.getSettings().sfxEnabled).toBe(true);
    expect(engine.getSettings().musicEnabled).toBe(true);

    // 2. Sub-area coin drops push into subCoins rather than main-world coins
    eng.inSubArea = true;
    const mainCoinsBefore = eng.coins.length;
    const subCoinsBefore = eng.subCoins.length;
    eng.killCombo = 4;
    eng.registerEnemyDefeatCombo(160, 220);
    expect(eng.coins.length).toBe(mainCoinsBefore);
    expect(eng.subCoins.length).toBe(subCoinsBefore + 3);
    eng.inSubArea = false;

    // 3. Lobbed PLAYER_AXE rebounds off solid stone wall instead of phasing through
    eng.tiles[10][12] = TileType.STONE_STEP;
    eng.tiles[11][12] = TileType.STONE_STEP;
    eng.tiles[12][12] = TileType.STONE_STEP;
    eng.projectiles = [
      {
        id: 11001,
        kind: 'PLAYER_AXE',
        x: 12 * TILE_SIZE - 2,
        y: 11 * TILE_SIZE + 8,
        vx: 260,
        vy: 0,
        radius: 9,
        life: 2.0,
        bounces: 0,
      },
    ];
    stepper.run(2);
    expect(eng.projectiles.length).toBe(1);
    expect(eng.projectiles[0].vx).toBeLessThan(0);

    // 4. SAW_BLADE decrements multi-HP OLOG_HAI by 1 instead of one-shotting, and spares BOMBADIL
    const startLives = eng.lives;
    engine.startNewGame(0, 'BOMBADIL');
    stepper.run(2);
    const olog = {
      id: 11002,
      kind: 'OLOG_HAI',
      x: 200,
      y: 200,
      vx: 0,
      vy: 0,
      width: 44,
      height: 56,
      facing: -1,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: true,
      animTime: 0,
      homeX: 200,
      homeY: 200,
      actionTimer: 99,
      hp: 4,
      maxHp: 4,
      hitFlashTimer: 0,
    };
    eng.player.x = 200;
    eng.player.y = 200;
    eng.enemies = [olog];
    eng.hazards = [
      {
        id: 11003,
        kind: 'SAW_BLADE',
        x: 204,
        y: 210,
        width: 30,
        height: 30,
        vx: 0,
        cycleOffset: 0,
        animTime: 0,
        activeFactor: 1,
        warning: false,
      },
    ];
    stepper.run(1);
    expect(eng.player.dead).toBe(false);
    expect(eng.lives).toBe(startLives);
    expect(olog.alive).toBe(true);
    expect(olog.hp).toBe(3);

    // 5. Doriath MELIAN_GIRDLE goal sequence places player on row 12 terrace
    engine.startNewGame(16, 'HOBBIT');
    eng.goalSequenceActive = true;
    eng.goalSequenceTimer = 0;
    stepper.run(1);
    expect(eng.player.y).toBeCloseTo(12 * TILE_SIZE - eng.player.height, 2);

    engine.destroy();
  });

  it('preserves Rocket Mk III velocity and mid-boost air charges, crumbles sub-area bridges, caps floatingTexts, differentiates early enemy scores, carries phialLevel across stages, and sizes checkpoint Halfling heals cleanly', () => {
    const {engine} = boot(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eng = engine as any;

    // 1. Rocket Mk III retains boosted surge speed (575 px/s) and does not reset rocketAirLeft mid-boost on ground
    eng.player.form = 'ROCKET';
    eng.player.rocketLevel = 3;
    eng.player.rocketAirLeft = 1;
    eng.player.rocketTimer = 0.25;
    eng.player.facing = 1;
    eng.player.onGround = true;
    stepper.run(1);
    expect(eng.player.vx).toBe(575);
    expect(eng.player.rocketAirLeft).toBe(1);

    // 2. Sub-area CRUMBLE_BRIDGE shakes, disappears, and respawns cleanly on subTiles
    eng.subTiles = Array.from({length: 15}, () => Array(30).fill(TileType.EMPTY));
    eng.subTiles[11][8] = TileType.CRUMBLE_BRIDGE;
    eng.inSubArea = true;
    eng.player.rocketTimer = 0;
    eng.player.vx = 0;
    eng.player.vy = 20;
    eng.player.x = 8 * TILE_SIZE + 2;
    eng.player.y = 11 * TILE_SIZE - eng.player.height + 1;
    eng.player.onGround = false;
    stepper.run(1);
    expect(eng.crumblingTiles.has('S:8,11')).toBe(true);
    stepper.run(30); // > 0.45s shake timer
    expect(eng.subTiles[11][8]).toBe(TileType.EMPTY);
    eng.updateCrumblingTiles(3.0);
    expect(eng.subTiles[11][8]).toBe(TileType.CRUMBLE_BRIDGE);
    eng.inSubArea = false;

    // 3. floatingTexts stays bounded at <= 80
    for (let i = 0; i < 120; i++) {
      eng.spawnFloatingLabel(100 + i, 100, `+${i}`);
    }
    expect(eng.floatingTexts.length).toBe(80);

    // 4. Distinct impact scores for early enemies
    expect(eng.enemyImpactScore('SPIDER')).toBe(150);
    expect(eng.enemyImpactScore('URUK')).toBe(200);
    expect(eng.enemyImpactScore('URUK_SHELL')).toBe(250);
    expect(eng.enemyImpactScore('NAZGUL_BAT')).toBe(300);
    expect(eng.enemyImpactScore('WARG_RIDER')).toBe(350);

    // 5. Checkpoint Halfling heal applies normal dimensions including sizeBonus
    eng.player.form = 'HALFLING';
    eng.player.sizeBonus = 1;
    eng.player.height = 28;
    eng.player.y = 13 * TILE_SIZE - 28;
    eng.checkpoint.activated = false;
    eng.player.x = eng.checkpoint.x + 2;
    stepper.run(1);
    expect(eng.player.form).toBe('LEMBAS');
    expect(eng.player.width).toBe(28);
    expect(eng.player.height).toBe(54);

    // 6. phialLevel persists across nextStage()
    eng.player.phialLevel = 3;
    engine.nextStage();
    expect(eng.player.phialLevel).toBe(3);

    engine.destroy();
  });
});
