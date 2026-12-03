import { SoundEngine } from './audio';
import { GRID_ROWS, LEVELS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from './levels';
import { loadStageRecords, saveStageRecords, type StageRecord } from './storage';
import { computeStageRank, mergeStageRecord } from './rank';
import { formTierFor } from './hud';
import {
  createAmbientParticle,
  createCoinCollectParticles,
  createEnemyDefeatParticles,
  createFireExplosionParticles,
  createFireworkBurst,
  createItemCollectParticles,
  createRockBreakParticles,
  createWaterSplashParticles,
  DefeatMethod,
} from './particles';
import { renderGame } from './renderer';
import {
  ActiveBossHud,
  BumpingTile,
  Checkpoint,
  CoinEntity,
  EnemyEntity,
  FloatingText,
  GameState,
  HazardEntity,
  HeroId,
  HudSnapshot,
  InputState,
  ItemEntity,
  ItemKind,
  LevelDefinition,
  MovingPlatform,
  Particle,
  PlayerState,
  PowerUpForm,
  ProjectileEntity,
  StageRank,
  TileType,
} from './types';

const GRAVITY = 1950;
const GRAVITY_HOLD = 960;
const MAX_FALL_SPEED = 760;
const ACCEL_GROUND = 1650;
const ACCEL_AIR = 1150;
const FRICTION_GROUND = 1550;
const MAX_WALK_SPEED = 225;
const MAX_RUN_SPEED = 325;
const JUMP_VELOCITY = -515;
const RUN_JUMP_VELOCITY = -550;

const SMB_STOMP_CHAIN = [100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000] as const;
const SMB_SHELL_CHAIN = [500, 800, 1000, 2000, 4000, 5000, 8000] as const;
const SMB_STAR_CHAIN = [200, 400, 800, 1000, 2000, 4000, 5000, 8000] as const;
const SMB_GOAL_HEIGHT_SCORES = [100, 400, 800, 2000, 5000] as const;

const HIGH_SCORE_KEY = 'fellowship_bros_high_score';

export function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

export function isSolidTile(t: TileType): boolean {
  return (
    t === TileType.GROUND ||
    t === TileType.BRICK ||
    t === TileType.RUNE_COIN ||
    t === TileType.RUNE_POWER ||
    t === TileType.RUNE_RING ||
    t === TileType.RUNE_1UP ||
    t === TileType.USED_BLOCK ||
    t === TileType.STONE_STEP ||
    t === TileType.PIPE_TOP_L ||
    t === TileType.PIPE_TOP_R ||
    t === TileType.PIPE_BODY_L ||
    t === TileType.PIPE_BODY_R ||
    t === TileType.MULTI_COIN_BRICK ||
    t === TileType.BOSS_BRIDGE ||
    t === TileType.CASTLE_STONE ||
    t === TileType.RUNE_SPRING ||
    t === TileType.RUNE_ROCKET ||
    t === TileType.RUNE_MITHRIL ||
    t === TileType.RUNE_MAGNET ||
    t === TileType.RUNE_STAR ||
    t === TileType.RUNE_EAGLE ||
    t === TileType.RUNE_BLADE ||
    t === TileType.RUNE_ENT ||
    t === TileType.RUNE_PHIAL ||
    t === TileType.RUNE_LEMBAS ||
    t === TileType.RUNE_STAFF ||
    t === TileType.RUNE_HORN ||
    t === TileType.RUNE_ATHELAS ||
    t === TileType.ICE_PLANK ||
    t === TileType.VENT_BASE
  );
}

export function isOneWayBridge(t: TileType): boolean {
  return t === TileType.BRIDGE || t === TileType.CRUMBLE_BRIDGE;
}

export class GameEngine {
  private ctx: CanvasRenderingContext2D;
  private sound = new SoundEngine();
  private onHudChange: (hud: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;

  private gameState: GameState = 'TITLE_MENU';
  private selectedHero: HeroId = 'HOBBIT';
  private stageIndex = 0;
  private level!: LevelDefinition;
  private tiles!: number[][];
  private subTiles: number[][] | null = null;
  private inSubArea = false;

  private multiCoinCounts = new Map<string, number>();
  private crumblingTiles = new Map<
    string,
    { col: number; row: number; state: 'SHAKING' | 'GONE'; timer: number }
  >();
  private score = 0;
  private highScore = 0;
  private coinsCount = 0;
  private lives = 3;
  private timeLeft = 320;
  private defeatedEnemies = 0;
  private stageBonus = 0;

  private player!: PlayerState;
  private enemies: EnemyEntity[] = [];
  private items: ItemEntity[] = [];
  private coins: CoinEntity[] = [];
  private subCoins: CoinEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private platforms: MovingPlatform[] = [];
  private hazards: HazardEntity[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private bumpingTiles: BumpingTile[] = [];

  private checkpoint!: Checkpoint;
  private cameraX = 0;
  private nextEntityId = 1;
  private shakeTimer = 0;
  private shakeDuration = 0;
  private shakeIntensity = 0;
  private damageFlashTimer = 0;
  private pendingWarpStage?: number;

  // Interactive setpieces
  private floodWaveActive = false;
  private floodWaveX: number | null = null;
  private floodHitBoss = false;
  private dragonShadowTimer = 4.5;
  private dragonShadowX: number | null = null;

  // Goal / Boss collapse sequences
  private goalSequenceActive = false;
  private goalSequenceTimer = 0;
  private goalBannerY = 4 * TILE_SIZE;
  private beaconLit = false;
  private goalPhaseFlag = false;
  private blackArrowPos: { x: number; y: number; angle: number } | null = null;
  private smaugStruck = false;
  private sauronWarnTimer = 0;

  private bossCollapseActive = false;
  private bossCollapseCol = 0;
  private bossBridgeRow = 11;
  private leverTiles: Array<{col: number; row: number}> = [];
  private bossCollapseTimer = 0;
  private bossVictoryWalk = false;
  private stageBannerTimer = 0;

  private input: InputState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    run: false,
  };
  private prevJump = false;
  private prevRun = false;

  private lastHudEmit = 0;
  private lastEmittedBossSignature = '';
  private hitStopTimer = 0;
  private killCombo = 0;
  private killComboTimer = 0;
  private coinStreak = 0;
  private coinStreakTimer = 0;
  private touchingWallDir: -1 | 0 | 1 = 0;
  private tookDamageThisStage = false;
  private stageStartScore = 0;
  private stageScore = 0;
  private stageRank: StageRank = 'B';
  private bossSlainOnClear = false;
  private isNewStageRecord = false;
  private stageRecords: Record<number, StageRecord> = {};
  private ambientTimer = 0;
  private fireworkTimer = 0;

  constructor(canvas: HTMLCanvasElement, onHudChange: (hud: HudSnapshot) => void) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.onHudChange = onHudChange;

    try {
      const saved = localStorage.getItem(HIGH_SCORE_KEY);
      if (saved) this.highScore = Math.max(0, parseInt(saved, 10) || 0);
      this.stageRecords = loadStageRecords();
    } catch {
      // ignore storage failure
    }

    this.loadStage(0, 'HALFLING', true);
    this.emitHud(true);
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.sound.stopMusic();
  }

  public setInputKey(key: keyof InputState, pressed: boolean): void {
    this.input[key] = pressed;
  }

  public toggleMute(): boolean {
    const muted = this.sound.toggleMute(this.gameState === 'PLAYING');
    this.emitHud(true);
    return muted;
  }

  public getState(): GameState {
    return this.gameState;
  }

  public startNewGame(startStageIndex = 0, hero?: HeroId): void {
    if (hero) {
      this.selectedHero = hero;
    }
    this.score = 0;
    this.coinsCount = 0;
    this.lives = this.selectedHero === 'SAM' ? 4 : 3;
    this.defeatedEnemies = 0;
    this.stageBonus = 0;
    this.loadStage(startStageIndex, 'HALFLING', true);
    this.gameState = 'PLAYING';
    this.sound.startMusic(this.level.biome);
    this.emitHud(true);
  }

  public togglePause(): void {
    if (this.gameState === 'PLAYING') {
      this.gameState = 'PAUSED';
      this.sound.stopMusic();
      this.emitHud(true);
    } else if (this.gameState === 'PAUSED') {
      this.gameState = 'PLAYING';
      this.sound.startMusic(this.player.ringTimer > 0 ? 'RING' : this.level.biome);
      this.emitHud(true);
    }
  }

  public returnToTitle(): void {
    this.gameState = 'TITLE_MENU';
    this.sound.stopMusic();
    this.loadStage(0, 'HALFLING', true);
    this.emitHud(true);
  }

  public nextStage(): void {
    if (this.stageIndex + 1 < LEVELS.length) {
      const carryForm = this.player.form;
      const carryStacks = {
        sizeBonus: this.player.sizeBonus,
        istariLevel: this.player.istariLevel,
        maxAirSprings: this.player.maxAirSprings,
        rocketLevel: this.player.rocketLevel,
        maxEagleFlaps: this.player.maxEagleFlaps,
        bladeLevel: this.player.bladeLevel,
        armorHits: this.player.armorHits,
        wizardLevel: this.player.wizardLevel,
        athelasWard: this.player.athelasWard,
      };
      this.loadStage(this.stageIndex + 1, carryForm, true, carryStacks);
      this.gameState = 'PLAYING';
      this.sound.startMusic(this.level.biome);
      this.emitHud(true);
    } else {
      this.gameState = 'VICTORY';
      this.sound.victory();
      this.emitHud(true);
    }
  }

  public restartCurrentStage(): void {
    this.loadStage(this.stageIndex, 'HALFLING', true);
    this.gameState = 'PLAYING';
    this.sound.startMusic(this.level.biome);
    this.emitHud(true);
  }

  private loadStage(
    index: number,
    form: PowerUpForm,
    resetCheckpoint: boolean,
    carryStacks?: {
      sizeBonus: number;
      istariLevel: number;
      maxAirSprings: number;
      rocketLevel: number;
      maxEagleFlaps: number;
      bladeLevel: number;
      armorHits: number;
      wizardLevel?: number;
      athelasWard?: number;
    }
  ): void {
    this.stageIndex = index;
    this.level = LEVELS[index];
    this.tiles = cloneGrid(this.level.tiles);
    this.subTiles = this.level.subAreaTiles ? cloneGrid(this.level.subAreaTiles) : null;
    this.inSubArea = false;
    this.multiCoinCounts.clear();
    this.crumblingTiles.clear();
    this.pendingWarpStage = undefined;
    this.floodWaveActive = false;
    this.floodWaveX = null;
    this.floodHitBoss = false;
    this.dragonShadowTimer = 4.5;
    this.dragonShadowX = null;
    this.timeLeft = this.level.timeLimit;
    this.goalSequenceActive = false;
    this.goalSequenceTimer = 0;
    this.goalBannerY = 4 * TILE_SIZE;
    this.beaconLit = false;
    this.goalPhaseFlag = false;
    this.blackArrowPos = null;
    this.smaugStruck = false;
    this.sauronWarnTimer = 0;
    this.bossCollapseActive = false;
    this.bossVictoryWalk = false;
    this.stageBannerTimer = 2.8;
    this.bumpingTiles = [];
    this.items = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.shakeTimer = 0;
    this.shakeDuration = 0;
    this.shakeIntensity = 0;
    this.damageFlashTimer = 0;
    this.hitStopTimer = 0;
    this.killCombo = 0;
    this.killComboTimer = 0;
    this.coinStreak = 0;
    this.coinStreakTimer = 0;
    this.touchingWallDir = 0;
    this.ambientTimer = 0;
    this.fireworkTimer = 0;
    this.leverTiles = [];
    this.bossBridgeRow = 11;
    for (const [rowIndex, row] of this.tiles.entries()) {
      for (const [colIndex, tile] of row.entries()) {
        if (tile === TileType.AXE_LEVER) this.leverTiles.push({col: colIndex, row: rowIndex});
        if (tile === TileType.BOSS_BRIDGE) this.bossBridgeRow = rowIndex;
      }
    }

    if (resetCheckpoint) {
      this.tookDamageThisStage = false;
      this.stageStartScore = this.score;
      this.stageScore = 0;
      this.stageRank = 'B';
      this.bossSlainOnClear = false;
      this.isNewStageRecord = false;
      this.checkpoint = {
        x: this.level.checkpointX,
        y: this.level.checkpointY,
        activated: false,
      };
    }

    const spawnX = this.checkpoint.activated ? this.checkpoint.x : this.level.spawnX;
    const spawnY = this.checkpoint.activated ? this.checkpoint.y : this.level.spawnY;

    const sizeBonus = form === 'HALFLING' ? 0 : carryStacks?.sizeBonus ?? 0;
    const maxAirSprings = carryStacks?.maxAirSprings ?? 1;
    const rocketLevel = carryStacks?.rocketLevel ?? 1;
    const istariLevel = carryStacks?.istariLevel ?? 1;
    const maxEagleFlaps = carryStacks?.maxEagleFlaps ?? 3;
    const bladeLevel = carryStacks?.bladeLevel ?? 1;
    const wizardLevel = carryStacks?.wizardLevel ?? 1;
    const athelasWard = carryStacks?.athelasWard ?? (this.selectedHero === 'ARAGORN' ? 1 : 0);
    const initDims = this.getNormalDimensions(form, sizeBonus);
    this.player = {
      x: spawnX,
      y: spawnY - (initDims.height - (form === 'HALFLING' ? 28 : 46)),
      vx: 0,
      vy: 0,
      width: initDims.width,
      height: initDims.height,
      facing: 1,
      onGround: false,
      crouching: false,
      form,
      sizeBonus,
      ringTimer: 0,
      magnetTimer: 0,
      magnetLevel: 1,
      armorHits:
        form === 'MITHRIL'
          ? Math.max(this.selectedHero === 'GIMLI' ? 2 : 1, carryStacks?.armorHits ?? 0)
          : 0,
      airSpringAvailable: form === 'SPRING',
      airSpringsLeft: form === 'SPRING' ? maxAirSprings : 0,
      maxAirSprings,
      rocketTimer: 0,
      rocketCooldown: 0,
      rocketAirAvailable: form === 'ROCKET',
      rocketAirLeft: form === 'ROCKET' ? rocketLevel : 0,
      rocketLevel,
      istariLevel,
      eagleFlaps: form === 'EAGLE' ? maxEagleFlaps : 0,
      maxEagleFlaps,
      slashTimer: 0,
      slashCooldown: 0,
      bladeLevel,
      giantTimer: 0,
      giantStacks: 0,
      phialTimer: 0,
      phialLevel: 1,
      phialWispCooldown: 0,
      wizardLevel,
      hornTimer: 0,
      athelasWard,
      slamming: false,
      invulnTimer: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      animTime: 0,
      fireCooldown: 0,
      throwAnimTimer: 0,
      stompCombo: 0,
      starCombo: 0,
      dead: false,
      exploded: false,
      deathTimer: 0,
      skidding: false,
      wallSlideDir: 0,
      wallCoyoteTimer: 0,
      lastWallDir: 0,
      enteringPipe: false,
      pipeAnimTimer: 0,
      pipeStartY: undefined,
    };

    this.coins = this.level.coins.map((c) => ({
      id: this.nextEntityId++,
      x: c.col * TILE_SIZE,
      y: c.row * TILE_SIZE,
      collected: false,
      bobOffset: c.col * 0.5,
    }));

    this.subCoins = (this.level.subAreaCoins || []).map((c) => ({
      id: this.nextEntityId++,
      x: c.col * TILE_SIZE,
      y: c.row * TILE_SIZE,
      collected: false,
      bobOffset: c.col * 0.5,
    }));

    this.platforms = (this.level.platforms || []).map((p) => ({
      id: this.nextEntityId++,
      x: p.col * TILE_SIZE,
      y: p.row * TILE_SIZE,
      width: p.widthCols * TILE_SIZE,
      height: 14,
      startX: p.col * TILE_SIZE,
      startY: p.row * TILE_SIZE,
      endX: p.endCol * TILE_SIZE,
      endY: p.endRow * TILE_SIZE,
      speed: p.speed,
      progress: 0,
      dir: 1,
      dx: 0,
      dy: 0,
    }));

    this.hazards = (this.level.hazards || []).map((h) => ({
      id: this.nextEntityId++,
      kind: h.kind,
      x: h.kind === 'FIRE_JET' ? h.col * TILE_SIZE + 2 : h.kind === 'SAW_BLADE' ? h.col * TILE_SIZE + 1 : h.col * TILE_SIZE,
      y: h.kind === 'SAW_BLADE' ? h.row * TILE_SIZE + 2 : h.row * TILE_SIZE,
      width: h.kind === 'FIRE_JET' ? 28 : h.kind === 'SAW_BLADE' ? 30 : 32,
      height: h.kind === 'FIRE_JET' ? 72 : h.kind === 'SAW_BLADE' ? 30 : 32,
      vx: h.kind === 'SAW_BLADE' ? h.speed ?? 115 : 0,
      patrolMin: h.patrolCols ? h.patrolCols[0] * TILE_SIZE : undefined,
      patrolMax: h.patrolCols ? h.patrolCols[1] * TILE_SIZE : undefined,
      cycleOffset: h.cycleOffset ?? 0,
      animTime: 0,
      activeFactor: 0,
      warning: false,
    }));

    this.spawnEnemies();
    this.cameraX = Math.max(0, Math.min(this.player.x - VIEW_WIDTH * 0.35, this.level.widthCols * TILE_SIZE - VIEW_WIDTH));
  }

  private spawnEnemies(): void {
    this.enemies = this.level.enemies.map((spec) => {
      let width = 26;
      let height = 28;
      let vx = -58;
      let hp = 1;
      if (spec.kind === 'URUK') {
        width = 26;
        height = 40;
        vx = -52;
      } else if (spec.kind === 'SPIDER') {
        width = 26;
        height = 28;
        vx = 0;
      } else if (spec.kind === 'ARCHER') {
        width = 24;
        height = 36;
        vx = -42;
      } else if (spec.kind === 'NAZGUL_BAT') {
        width = 36;
        height = 24;
        vx = -75;
      } else if (spec.kind === 'LAVA_SPARK') {
        width = 22;
        height = 22;
        vx = 0;
      } else if (spec.kind === 'ALFRID') {
        width = 26;
        height = 36;
        vx = -86;
      } else if (spec.kind === 'WARG_RIDER') {
        width = 38;
        height = 34;
        vx = -96;
      } else if (spec.kind === 'BOMBER_ORC') {
        width = 28;
        height = 38;
        vx = -62;
      } else if (spec.kind === 'TROLL') {
        width = 38;
        height = 50;
        vx = -42;
        hp = 3;
      } else if (spec.kind === 'RINGWRAITH') {
        width = 30;
        height = 44;
        vx = -68;
      } else if (spec.kind === 'LOBELIA') {
        width = 30;
        height = 38;
        vx = -64;
        hp = 3;
      } else if (spec.kind === 'GIANT_SPIDER') {
        width = 52;
        height = 40;
        vx = -74;
        hp = 4;
      } else if (spec.kind === 'MASTER') {
        width = 46;
        height = 58;
        vx = -62;
        hp = 5;
      } else if (spec.kind === 'SARUMAN') {
        width = 32;
        height = 52;
        vx = -54;
        hp = 5;
      } else if (spec.kind === 'BALROG') {
        width = 52;
        height = 78;
        vx = -58;
        hp = 6;
      } else if (spec.kind === 'SAURON') {
        width = 50;
        height = 78;
        vx = -64;
        hp = 8;
      }

      const x = spec.col * TILE_SIZE + (spec.kind === 'SPIDER' ? 19 : 3);
      const y = spec.row * TILE_SIZE - (height - TILE_SIZE);

      return {
        id: this.nextEntityId++,
        kind: spec.kind,
        x,
        y,
        vx,
        vy: 0,
        width,
        height,
        facing: -1,
        alive: true,
        squished: false,
        squishTimer: 0,
        shellMoving: false,
        onGround: false,
        animTime: Math.random() * 4,
        homeX: x,
        homeY: y,
        actionTimer: 1 + Math.random() * 1.5,
        hp,
        maxHp: hp,
        phaseTwo: false,
        patrolMin: spec.patrolCols ? spec.patrolCols[0] * TILE_SIZE : undefined,
        patrolMax: spec.patrolCols ? spec.patrolCols[1] * TILE_SIZE : undefined,
        pipePauseTimer: 0,
      };
    });
  }

  private activeGrid(): number[][] {
    return this.inSubArea && this.subTiles ? this.subTiles : this.tiles;
  }

  private spawnFloatingLabel(
    x: number,
    y: number,
    text: string,
    color = '#fef08a',
    life = 0.9,
    vy = -46
  ): void {
    this.floatingTexts.push({
      x,
      y,
      vy,
      text,
      color,
      life,
      maxLife: life,
    });
  }

  private addScore(points: number, x?: number, y?: number, color = '#fef08a', label?: string): void {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(this.highScore));
      } catch {
        // ignore
      }
    }
    if (x !== undefined && y !== undefined) {
      this.floatingTexts.push({
        x,
        y,
        vy: -52,
        text: label ?? String(points),
        color,
        life: 0.95,
        maxLife: 0.95,
      });
    }
    if (points > 0) {
      this.emitHud(true);
    }
  }

  private addCoin(x: number, y: number): void {
    this.coinsCount++;
    this.coinStreak++;
    this.coinStreakTimer = 1.35;
    this.sound.coin(this.coinStreak);

    // Super Mario Bros.: every coin awards 200 points visibly
    this.addScore(200, x, y, '#fbbf24', '200');
    if (this.coinStreak >= 10 && this.coinStreak % 10 === 0) {
      this.sound.comboMilestone();
      this.spawnFloatingLabel(x, y - 16, `x${this.coinStreak} STREAK!`, '#fde047', 0.85);
    }

    if (this.coinsCount >= 100) {
      this.coinsCount -= 100;
      this.lives++;
      this.sound.oneUp();
      this.spawnFloatingLabel(x, y - 18, '1-UP', '#4ade80', 1.1, -56);
      this.emitHud(true);
    }
  }

  private spawnParticles(x: number, y: number, color: string, count: number, speed = 130, gravity = true): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random() * 0.8) * speed;
      const life = 0.35 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - (gravity ? 80 : 0),
        size: 3 + Math.floor(Math.random() * 4),
        color,
        life,
        maxLife: life,
        gravity: gravity ? 900 : 0,
      });
    }
    if (this.particles.length > 360) {
      this.particles.splice(0, this.particles.length - 360);
    }
  }

  private pushParticles(newParticles: Particle[]): void {
    for (const pt of newParticles) {
      this.particles.push(pt);
    }
    if (this.particles.length > 360) {
      this.particles.splice(0, this.particles.length - 360);
    }
  }

  private triggerShake(intensity: number, duration: number): void {
    const remaining =
      this.shakeDuration > 0 ? this.shakeIntensity * (this.shakeTimer / this.shakeDuration) : 0;
    this.shakeIntensity = Math.max(remaining, intensity);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeDuration = Math.max(this.shakeDuration, this.shakeTimer);
  }

  private update(dt: number): void {
    if (this.gameState !== 'PLAYING') {
      // Keep the world frozen on the title screen and while paused; elapsed
      // time drives renderer animation (bobbing, water), so it must not
      // advance outside active play.
      return;
    }
    this.elapsedTime += dt;

    if (this.stageBannerTimer > 0 && !this.inSubArea) {
      this.stageBannerTimer = Math.max(0, this.stageBannerTimer - dt);
    }

    // Screen shake & damage flash decay
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) {
        this.shakeIntensity = 0;
        this.shakeDuration = 0;
      }
    }
    if (this.damageFlashTimer > 0) {
      this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      this.updateEffects(dt * 0.35);
      return;
    }

    if (this.killComboTimer > 0) {
      this.killComboTimer = Math.max(0, this.killComboTimer - dt);
      if (this.killComboTimer === 0) {
        this.killCombo = 0;
      }
    }
    if (this.coinStreakTimer > 0) {
      this.coinStreakTimer = Math.max(0, this.coinStreakTimer - dt);
      if (this.coinStreakTimer === 0) {
        this.coinStreak = 0;
      }
    }

    if (!this.inSubArea) {
      this.ambientTimer -= dt;
      if (this.ambientTimer <= 0) {
        this.ambientTimer = 0.16;
        if (this.particles.length < 280) {
          this.particles.push(
            createAmbientParticle(this.level.biome, this.cameraX, VIEW_WIDTH, VIEW_HEIGHT)
          );
        }
      }
    }

    // Update particles & floating texts & bumping blocks
    this.updateEffects(dt);

    // Handle Player Death animation
    if (this.player.dead) {
      const prevTimer = this.player.deathTimer;
      this.player.deathTimer -= dt;
      if (this.player.exploded) {
        if (
          this.player.deathTimer > 1.05 &&
          Math.floor(prevTimer * 9) !== Math.floor(this.player.deathTimer * 9)
        ) {
          const cx = this.player.x + this.player.width / 2 + (Math.random() - 0.5) * 20;
          const cy = this.player.y + this.player.height / 2 + (Math.random() - 0.5) * 20;
          this.pushParticles(createFireExplosionParticles(cx, cy, 0.65));
        }
      } else {
        this.player.vy += GRAVITY * dt;
        this.player.y += this.player.vy * dt;
      }
      if (this.player.deathTimer <= 0) {
        this.lives--;
        if (this.lives <= 0) {
          this.gameState = 'GAME_OVER';
          this.emitHud(true);
        } else {
          this.loadStage(this.stageIndex, 'HALFLING', false);
          this.sound.startMusic(this.level.biome);
          this.emitHud(true);
        }
      }
      return;
    }

    // Handle Pipe Transition
    if (this.player.enteringPipe && this.player.pipeTarget) {
      this.player.pipeAnimTimer -= dt;
      this.player.y += 72 * dt;
      if (this.player.pipeAnimTimer <= 0) {
        if (this.pendingWarpStage !== undefined) {
          const warpStage = this.pendingWarpStage;
          this.pendingWarpStage = undefined;
          if (warpStage < 0 || warpStage >= LEVELS.length) return;
          const carryForm = this.player.form;
          const carryStacks = {
            sizeBonus: this.player.sizeBonus,
            istariLevel: this.player.istariLevel,
            maxAirSprings: this.player.maxAirSprings,
            rocketLevel: this.player.rocketLevel,
            maxEagleFlaps: this.player.maxEagleFlaps,
            bladeLevel: this.player.bladeLevel,
            armorHits: this.player.armorHits,
            wizardLevel: this.player.wizardLevel,
            athelasWard: this.player.athelasWard,
          };
          this.loadStage(warpStage, carryForm, true, carryStacks);
          this.sound.startMusic(this.level.biome);
          this.emitHud(true);
          return;
        }
        const target = this.player.pipeTarget;
        this.inSubArea = target.inSubArea;
        this.player.x = target.x;
        this.player.y = target.y - Math.max(0, this.player.height - 46);
        this.player.vx = 0;
        this.player.vy = 0;
        this.player.enteringPipe = false;
        this.player.pipeTarget = undefined;
        this.player.pipeStartY = undefined;
        this.cameraX = Math.max(
          0,
          Math.min(this.player.x - VIEW_WIDTH * 0.35, this.activeGrid()[0].length * TILE_SIZE - VIEW_WIDTH)
        );
        this.emitHud(true);
      }
      return;
    }

    // Handle Boss Bridge Collapse Sequence (Moria Bridge of Khazad-dum & Mount Doom)
    if (this.bossCollapseActive) {
      this.bossCollapseTimer -= dt;
      if (this.bossCollapseTimer <= 0) {
        this.bossCollapseTimer = 0.08;
        if (this.bossCollapseCol >= 136) {
          this.tiles[this.bossBridgeRow][this.bossCollapseCol] = TileType.EMPTY;
          this.spawnParticles(
            this.bossCollapseCol * TILE_SIZE + 16,
            this.bossBridgeRow * TILE_SIZE,
            '#f97316',
            6,
            140
          );
          this.bossCollapseCol--;
        } else {
          this.bossCollapseActive = false;
          if (this.level.isFinalStage) {
            this.bossVictoryWalk = true;
          }
        }
      }
      // Update falling Balrog / Sauron
      this.updateEnemies(dt);
      return;
    }

    if (this.sauronWarnTimer > 0) {
      this.sauronWarnTimer = Math.max(0, this.sauronWarnTimer - dt);
    }

    if (this.bossVictoryWalk) {
      this.player.vx = 148;
      this.player.facing = 1;
      this.player.animTime += dt;
      this.movePlayerHorizontal(dt);
      this.applyPlayerVertical(dt);
      if (this.player.x >= this.level.goalX - 8) {
        this.bossVictoryWalk = false;
        this.startGoalSequence();
      }
      this.updateCamera();
      return;
    }

    // Handle Bespoke Middle-earth Level Victory Sequence (Unique per realm!)
    if (this.goalSequenceActive) {
      this.updateGoalSequence(dt);
      this.updateCamera();
      return;
    }

    // Countdown Stage Timer
    if (!this.inSubArea) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this.killPlayer();
        return;
      }
    }

    // Update Moving Platforms, Crumbling Bridges & Biome Setpieces
    this.updatePlatforms(dt);
    this.updateCrumblingTiles(dt);
    this.updateSetpieces(dt);

    // Update Player
    this.updatePlayer(dt);

    // Update Items, Projectiles, Coins, Enemies & Realm Hazards
    this.updateItems(dt);
    this.updateProjectiles(dt);
    this.updateCoins(dt);
    this.updateEnemies(dt);
    this.updateHazards(dt);

    // Check Checkpoint activation (also restores a Halfling back to Lembas stature!)
    if (!this.inSubArea && !this.checkpoint.activated && this.player.x >= this.checkpoint.x) {
      this.checkpoint.activated = true;
      this.sound.checkpoint();
      if (this.player.form === 'HALFLING') {
        this.player.form = 'LEMBAS';
        if (this.player.giantTimer <= 0) {
          this.player.y -= 18;
          this.player.height = 46;
        }
        this.addScore(350, this.checkpoint.x + 16, this.checkpoint.y - 22, '#4ade80', 'WAYSTONE HEAL!');
        this.spawnParticles(this.player.x + this.player.width / 2, this.player.y + 18, '#4ade80', 12, 130, false);
      } else {
        this.addScore(250, this.checkpoint.x + 16, this.checkpoint.y - 20, '#38bdf8', 'WAYSTONE!');
      }
      this.spawnParticles(this.checkpoint.x + 16, this.checkpoint.y, '#38bdf8', 14, 150, false);
    }

    // Check Realm-Specific Exit Monument (all non-final stages)
    if (!this.inSubArea && !this.level.isFinalStage) {
      const gx = this.level.goalX;
      if (this.player.x + this.player.width >= gx - 4 && this.player.x <= gx + 48) {
        this.startGoalSequence();
        return;
      }
    }

    // Check Isengard Ent-Dam Floodgate Lever
    if (!this.inSubArea && this.level.biome === 'ISENGARD') {
      const col = Math.floor((this.player.x + this.player.width / 2) / TILE_SIZE);
      const row = Math.floor((this.player.y + this.player.height / 2) / TILE_SIZE);
      if (
        row >= 6 &&
        row <= 9 &&
        col >= 137 &&
        col <= 141 &&
        this.leverTiles.some((l) => l.col === 139 && l.row === 8)
      ) {
        this.tiles[8][139] = TileType.USED_BLOCK;
        this.leverTiles = this.leverTiles.filter((l) => !(l.col === 139 && l.row === 8));
        this.floodWaveActive = true;
        this.floodWaveX = 117 * TILE_SIZE;
        this.floodHitBoss = false;
        this.sound.floodWave();
        this.triggerShake(9.5, 0.52);
        this.addScore(1000, 139 * TILE_SIZE, 7 * TILE_SIZE, '#38bdf8', 'ENT FLOOD!');
        this.spawnParticles(139 * TILE_SIZE + 16, 8 * TILE_SIZE + 16, '#38bdf8', 14, 175, false);
      }
    }

    // Check Boss Axe Lever in Moria (1-4) & Mount Doom (1-6), or Crack of Doom Ring Unmaking in 1-6
    if (!this.inSubArea && this.level.isBossStage) {
      const col = Math.floor((this.player.x + this.player.width / 2) / TILE_SIZE);
      const row = Math.floor((this.player.y + this.player.height / 2) / TILE_SIZE);
      const lever = this.leverTiles.find(
        (l) => Math.abs(col - l.col) <= 1 && row >= l.row - 2 && row <= l.row + 1
      );
      if (lever) {
        this.tiles[lever.row][lever.col] = TileType.EMPTY;
        this.leverTiles = this.leverTiles.filter((l) => l !== lever);
        this.bossCollapseActive = true;
        this.bossCollapseCol = lever.col - 2;
        this.bossCollapseTimer = 0.05;
        this.sound.bridgeCollapse();
        this.sound.bossRoar();
        this.triggerShake(8, 0.9);
        this.addScore(5000, lever.col * TILE_SIZE, (lever.row - 1) * TILE_SIZE, '#fbbf24', '+5000');
      } else if (this.level.isFinalStage && this.player.x + this.player.width >= this.level.goalX - 6) {
        const sauronAlive = this.enemies.some((e) => e.kind === 'SAURON' && e.alive);
        if (!sauronAlive) {
          this.startGoalSequence();
          return;
        } else if (this.sauronWarnTimer <= 0) {
          this.sauronWarnTimer = 1.6;
          this.floatingTexts.push({
            x: this.player.x + this.player.width / 2,
            y: this.player.y - 16,
            vy: -42,
            text: 'BEST SAURON FIRST!',
            color: '#fb923c',
            life: 1.1,
            maxLife: 1.1,
          });
        }
      }
    }

    this.updateCamera();
    this.emitHud(false);
  }

  private startGoalSequence(): void {
    const gx = this.level.goalX;
    const gKind = this.level.goalKind;
    this.goalSequenceActive = true;
    this.goalSequenceTimer = 0;
    this.goalPhaseFlag = false;
    this.blackArrowPos = null;
    this.smaugStruck = false;
    this.fireworkTimer = 0.25;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.crouching = false;
    this.player.slamming = false;
    this.player.rocketTimer = 0;
    this.player.onGround = true;
    this.sound.realmGoal(this.level.biome);

    const label =
      gKind === 'SHIRE_FERRY'
        ? 'ALL ABOARD!'
        : gKind === 'MIRKWOOD_BARREL'
          ? 'BARRELS AWAY!'
          : gKind === 'LAKETOWN_LANCE'
            ? 'BLACK ARROW!'
            : gKind === 'MORIA_GATE'
              ? 'DIMRILL DALE!'
              : gKind === 'ISENGARD_PALANTIR'
                ? 'PALANTÍR CLAIMED!'
                : 'THE RING UNMADE!';

    const pCenterY = this.player.y + this.player.height / 2;
    const heightTier =
      pCenterY <= 5.5 * TILE_SIZE
        ? 4
        : pCenterY <= 7.5 * TILE_SIZE
          ? 3
          : pCenterY <= 9.5 * TILE_SIZE
            ? 2
            : pCenterY <= 11.2 * TILE_SIZE
              ? 1
              : 0;
    const goalPoints = SMB_GOAL_HEIGHT_SCORES[heightTier];

    this.addScore(goalPoints, gx + 16, this.player.y - 6, '#fde047', String(goalPoints));
    this.spawnFloatingLabel(gx + 16, this.player.y - 24, label, '#fef08a', 1.1);

    if (gKind === 'LAKETOWN_LANCE') {
      if (this.dragonShadowX === null || this.dragonShadowX < 280 || this.dragonShadowX > VIEW_WIDTH - 60) {
        this.dragonShadowX = VIEW_WIDTH - 150;
      }
    }
  }

  private updateGoalSequence(dt: number): void {
    this.goalSequenceTimer += dt;
    const t = this.goalSequenceTimer;
    const gx = this.level.goalX;
    const p = this.player;
    const gKind = this.level.goalKind;

    if (gKind === 'SHIRE_FERRY') {
      const boatOffset = Math.max(0, t - 0.3) * 145;
      const boatY = 13 * TILE_SIZE - 6 + Math.sin(this.elapsedTime * 4.5) * 2.5;
      p.facing = 1;
      p.onGround = true;
      p.x = gx + 28 + boatOffset;
      p.y = boatY - p.height + 2;
      if (t >= 0.3 && Math.random() < 0.55) {
        this.spawnParticles(gx + 10 + boatOffset, 13 * TILE_SIZE + 4, '#bae6fd', 1, 75, true);
      }
      if (t >= 0.6) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.45 + Math.random() * 0.3;
          this.sound.firework();
          this.pushParticles(createFireworkBurst(gx + 40 + Math.random() * 140, 68 + Math.random() * 110));
        }
      }
      if (t >= 3.0) {
        this.finishStageClear();
      }
    } else if (gKind === 'MIRKWOOD_BARREL') {
      p.facing = 1;
      p.onGround = true;
      if (t < 0.35) {
        const arc = t / 0.35;
        p.x = gx - 10 + arc * 26;
        p.y = 13 * TILE_SIZE - p.height - Math.sin(arc * Math.PI) * 32;
      } else {
        const barrelOffset = (t - 0.35) * 155;
        const barrelY = 13 * TILE_SIZE - 12 + Math.sin(this.elapsedTime * 14) * 2.5;
        p.x = gx + 15 + barrelOffset;
        p.y = barrelY - p.height + 10;
        if (Math.random() < 0.7) {
          this.spawnParticles(gx + 10 + barrelOffset, 13 * TILE_SIZE + 2, '#5eead4', 2, 95, true);
        }
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.45 + Math.random() * 0.3;
          this.sound.firework();
          this.pushParticles(createFireworkBurst(gx + 45 + Math.random() * 140, 68 + Math.random() * 105));
        }
      }
      if (t >= 3.0) {
        this.finishStageClear();
      }
    } else if (gKind === 'LAKETOWN_LANCE') {
      p.facing = 1;
      p.x = gx - 18;
      p.y = 12 * TILE_SIZE - p.height;
      const sx = this.cameraX + (this.dragonShadowX ?? VIEW_WIDTH - 150) - 8;
      const sy = 80;
      if (t >= 0.25 && t < 0.85) {
        const prog = (t - 0.25) / 0.6;
        const startX = gx + 28;
        const startY = 12 * TILE_SIZE - 22;
        const ax = startX + (sx - startX) * prog;
        const ay = startY + (sy - startY) * prog;
        this.blackArrowPos = { x: ax, y: ay, angle: Math.atan2(sy - startY, sx - startX) };
        if (Math.random() < 0.65) {
          this.spawnParticles(ax, ay, '#fbbf24', 1, 60, false);
        }
      } else if (t >= 0.85 && !this.goalPhaseFlag) {
        this.goalPhaseFlag = true;
        this.blackArrowPos = null;
        this.smaugStruck = true;
        this.sound.blackArrowStrike();
        this.triggerShake(11, 0.45);
        this.pushParticles(createFireworkBurst(sx, sy));
        this.spawnParticles(sx, sy, '#fb923c', 18, 220, true);
        this.floatingTexts.push({
          x: sx,
          y: sy - 20,
          vy: -40,
          text: 'SMAUG FELLED!',
          color: '#fde047',
          life: 1.2,
          maxLife: 1.2,
        });
      }
      if (t >= 1.1) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.44 + Math.random() * 0.3;
          this.sound.firework();
          this.pushParticles(createFireworkBurst(gx + Math.random() * 160, 72 + Math.random() * 100));
        }
      }
      if (t >= 3.1) {
        this.finishStageClear();
      }
    } else if (gKind === 'MORIA_GATE') {
      p.facing = 1;
      if (t < 0.85) {
        p.x = gx - 10;
        p.y = 11 * TILE_SIZE - p.height;
        if (t >= 0.15 && !this.goalPhaseFlag) {
          this.goalPhaseFlag = true;
          this.triggerShake(5.5, 0.25);
          this.pushParticles([
            {
              x: gx + 16,
              y: 11 * TILE_SIZE - 26,
              vx: 0,
              vy: 0,
              size: 12,
              endSize: 82,
              color: '#fde047',
              life: 0.55,
              maxLife: 0.55,
              gravity: 0,
              shape: 'RING',
              glow: true,
            },
          ]);
          this.spawnParticles(gx + 16, 11 * TILE_SIZE - 26, '#7dd3fc', 16, 180, false);
        }
      } else {
        p.vx = 135;
        p.animTime += dt;
        this.movePlayerHorizontal(dt);
        this.applyPlayerVertical(dt);
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.44 + Math.random() * 0.3;
          this.sound.firework();
          this.pushParticles(
            createFireworkBurst(this.level.castleX - 20 + Math.random() * 110, 64 + Math.random() * 100)
          );
        }
      }
      if (p.x >= this.level.castleX + 24 || t >= 2.95) {
        this.finishStageClear();
      }
    } else if (gKind === 'ISENGARD_PALANTIR') {
      p.facing = 1;
      p.x = gx - 16;
      p.y = 10 * TILE_SIZE - p.height;
      if (t >= 0.45 && !this.goalPhaseFlag) {
        this.goalPhaseFlag = true;
        this.triggerShake(7.5, 0.3);
        this.pushParticles([
          {
            x: gx + 16,
            y: 10 * TILE_SIZE - 36,
            vx: 0,
            vy: 0,
            size: 10,
            endSize: 78,
            color: '#7dd3fc',
            life: 0.55,
            maxLife: 0.55,
            gravity: 0,
            shape: 'RING',
            glow: true,
          },
        ]);
        this.spawnParticles(gx + 16, 10 * TILE_SIZE - 36, '#38bdf8', 18, 190, false);
        for (let i = 0; i < 14; i++) {
          this.pushParticles([
            {
              x: gx - 28 + Math.random() * 88,
              y: 10 * TILE_SIZE - 8,
              vx: (Math.random() - 0.5) * 90,
              vy: -90 - Math.random() * 90,
              size: 5,
              color: Math.random() < 0.5 ? '#4ade80' : '#bef264',
              life: 0.9,
              maxLife: 0.9,
              gravity: 160,
              shape: 'LEAF',
              rotation: Math.random() * Math.PI,
              spin: (Math.random() - 0.5) * 6,
            },
          ]);
        }
      }
      if (t >= 0.7) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.45 + Math.random() * 0.3;
          this.sound.firework();
          this.pushParticles(createFireworkBurst(gx - 20 + Math.random() * 140, 62 + Math.random() * 100));
        }
      }
      if (t >= 2.95) {
        this.finishStageClear();
      }
    } else {
      // MORDOR_RING: Cast The One Ring into Sammath Naur's Crack of Doom
      p.facing = 1;
      p.x = gx - 6;
      p.y = 11 * TILE_SIZE - p.height;
      if (t < 1.35 && Math.random() < 0.5) {
        const prog = t / 1.35;
        const rx = gx + 16 + prog * 110;
        const ry =
          prog < 0.45
            ? 11 * TILE_SIZE - 38 - Math.sin((prog / 0.45) * Math.PI * 0.5) * 46
            : 11 * TILE_SIZE - 84 + Math.pow((prog - 0.45) / 0.55, 2) * 165;
        this.spawnParticles(rx, ry, '#fde047', 1, 55, false);
      } else if (t >= 1.35 && !this.goalPhaseFlag) {
        this.goalPhaseFlag = true;
        this.sound.ringUnmade();
        this.triggerShake(13, 0.55);
        this.pushParticles(createFireworkBurst(gx + 124, 11 * TILE_SIZE));
        this.spawnParticles(gx + 124, 12 * TILE_SIZE, '#fbbf24', 22, 240, true);
        this.floatingTexts.push({
          x: gx + 124,
          y: 9 * TILE_SIZE,
          vy: -45,
          text: 'THE ONE RING DESTROYED!',
          color: '#fef08a',
          life: 1.4,
          maxLife: 1.4,
        });
      }
      if (t >= 1.55) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.4 + Math.random() * 0.28;
          this.sound.firework();
          this.pushParticles(createFireworkBurst(gx + 20 + Math.random() * 160, 64 + Math.random() * 110));
        }
      }
      if (t >= 3.2) {
        this.finalizeStageMastery(true);
        this.gameState = 'VICTORY';
        this.sound.victory();
        this.emitHud(true);
      }
    }
  }

  private finalizeStageMastery(isFinalVictory = false): void {
    const timeBonus = Math.ceil(this.timeLeft) * 50;
    const bossDead = !this.enemies.some((e) => this.isBossKind(e.kind) && e.alive);
    this.bossSlainOnClear = bossDead;

    const bossClearedBonus = !isFinalVictory && bossDead ? 1000 : 0;
    const noDamageBonus = !this.tookDamageThisStage ? 1500 : 0;
    this.stageBonus = timeBonus + bossClearedBonus + noDamageBonus;
    this.addScore(this.stageBonus);

    this.stageScore = Math.max(0, this.score - this.stageStartScore);

    this.stageRank = computeStageRank({
      bossDead,
      tookDamage: this.tookDamageThisStage,
      timeLeft: this.timeLeft,
      timeLimit: this.level.timeLimit,
      stageScore: this.stageScore,
    });

    const prevRecord = this.stageRecords[this.stageIndex];
    const {record, improved} = mergeStageRecord(prevRecord, this.stageRank, this.stageScore);
    this.isNewStageRecord = improved;

    if (improved) {
      this.stageRecords[this.stageIndex] = record;
      saveStageRecords(this.stageRecords);
    }
  }

  private finishStageClear(): void {
    this.finalizeStageMastery(false);
    this.gameState = 'STAGE_CLEAR';
    this.sound.stageClear(this.stageRank);
    this.emitHud(true);
  }

  private updateCrumblingTiles(dt: number): void {
    for (const [key, entry] of this.crumblingTiles.entries()) {
      entry.timer -= dt;
      if (entry.state === 'SHAKING' && entry.timer <= 0) {
        this.tiles[entry.row][entry.col] = TileType.EMPTY;
        this.sound.brickBreak();
        this.spawnParticles(
          entry.col * TILE_SIZE + 16,
          entry.row * TILE_SIZE + 8,
          this.level.biome === 'MORIA' ? '#64748b' : '#b45309',
          7,
          120,
          true
        );
        entry.state = 'GONE';
        entry.timer = 2.8;
      } else if (entry.state === 'GONE' && entry.timer <= 0) {
        this.tiles[entry.row][entry.col] = TileType.CRUMBLE_BRIDGE;
        this.spawnParticles(
          entry.col * TILE_SIZE + 16,
          entry.row * TILE_SIZE + 8,
          '#e2e8f0',
          4,
          60,
          false
        );
        this.crumblingTiles.delete(key);
      }
    }
  }

  private updateSetpieces(dt: number): void {
    if (!this.inSubArea && this.level.biome === 'LAKETOWN') {
      if (this.dragonShadowX === null) {
        this.dragonShadowTimer -= dt;
        if (this.dragonShadowTimer <= 0) {
          this.dragonShadowX = VIEW_WIDTH + 90;
        }
      } else {
        this.dragonShadowX -= 210 * dt;
        if (this.dragonShadowX < -120) {
          this.dragonShadowX = null;
          this.dragonShadowTimer = 9 + Math.random() * 5;
        }
      }
    }

    if (this.floodWaveActive && this.floodWaveX !== null) {
      this.floodWaveX += 430 * dt;
      if (Math.random() < 0.7) {
        this.spawnParticles(
          this.floodWaveX - 10,
          (7 + Math.random() * 5.5) * TILE_SIZE,
          '#bae6fd',
          2,
          140,
          true
        );
      }

      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
        const ecx = e.x + e.width / 2;
        if (ecx >= this.floodWaveX - 115 && ecx <= this.floodWaveX + 12 && e.y + e.height >= 6 * TILE_SIZE) {
          if (e.kind === 'SARUMAN') {
            if (!this.floodHitBoss) {
              this.floodHitBoss = true;
              this.damageBoss(e, 2, 1, 'FLOOD HIT!');
            }
          } else {
            this.defeatEnemyByImpact(e, 1, 'SLAM');
          }
        }
      }

      if (this.floodWaveX > 164 * TILE_SIZE) {
        this.floodWaveActive = false;
        this.floodWaveX = null;
      }
    }
  }

  private updateEffects(dt: number): void {
    for (let i = this.bumpingTiles.length - 1; i >= 0; i--) {
      const b = this.bumpingTiles[i];
      b.offsetY += b.vy * dt;
      b.vy += 650 * dt;
      if (b.offsetY >= 0) {
        this.bumpingTiles.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (pt.drag && pt.drag > 0) {
        const damp = Math.max(0, 1 - pt.drag * dt);
        pt.vx *= damp;
        pt.vy *= damp;
      }
      if (pt.gravity !== 0) pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.spin) pt.rotation = (pt.rotation ?? 0) + pt.spin * dt;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
    }
  }

  private updatePlatforms(dt: number): void {
    if (this.inSubArea) return;
    for (const plat of this.platforms) {
      const prevX = plat.x;
      const prevY = plat.y;
      const totalDist = Math.hypot(plat.endX - plat.startX, plat.endY - plat.startY);
      if (totalDist > 0) {
        plat.progress += (plat.speed / totalDist) * plat.dir * dt;
        if (plat.progress >= 1) {
          plat.progress = 1;
          plat.dir = -1;
        } else if (plat.progress <= 0) {
          plat.progress = 0;
          plat.dir = 1;
        }
        plat.x = plat.startX + (plat.endX - plat.startX) * plat.progress;
        plat.y = plat.startY + (plat.endY - plat.startY) * plat.progress;
      }
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.fireCooldown > 0) p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    if (p.throwAnimTimer > 0) p.throwAnimTimer = Math.max(0, p.throwAnimTimer - dt);
    if (p.rocketCooldown > 0) {
      p.rocketCooldown = Math.max(0, p.rocketCooldown - dt);
      if (p.rocketCooldown === 0 && p.form === 'ROCKET') {
        this.sound.rocketReady();
        this.emitHud(true);
      }
    }
    if (p.slashCooldown > 0) p.slashCooldown = Math.max(0, p.slashCooldown - dt);
    if (p.slashTimer > 0) {
      p.slashTimer = Math.max(0, p.slashTimer - dt);
      this.performBladeSlashCheck();
    }
    if (p.phialWispCooldown > 0) p.phialWispCooldown = Math.max(0, p.phialWispCooldown - dt);
    if (p.hornTimer > 0) p.hornTimer = Math.max(0, p.hornTimer - dt);
    if (p.magnetTimer > 0) {
      p.magnetTimer = Math.max(0, p.magnetTimer - dt);
      if (p.magnetTimer === 0) {
        p.magnetLevel = 1;
      }
    }
    if (p.phialTimer > 0) {
      p.phialTimer = Math.max(0, p.phialTimer - dt);
      if (p.phialTimer === 0) {
        p.phialLevel = 1;
      } else if (Math.random() < 0.3) {
        this.spawnParticles(
          p.x + p.width / 2 + (Math.random() - 0.5) * 30,
          p.y + Math.random() * p.height,
          '#e0f2fe',
          1,
          35,
          false
        );
      }
    }
    if (p.giantTimer > 0) {
      p.giantTimer = Math.max(0, p.giantTimer - dt);
      if (p.giantTimer === 0) {
        p.giantStacks = 0;
        const dims = this.getNormalDimensions(p.form, p.sizeBonus);
        this.applyPlayerDimensions(dims.width, dims.height);
        p.invulnTimer = Math.max(p.invulnTimer, 0.65);
      }
    }

    if (p.ringTimer > 0) {
      p.ringTimer = Math.max(0, p.ringTimer - dt);
      if (Math.random() < 0.45) {
        const colors = ['#fbbf24', '#34d399', '#38bdf8', '#fef08a'];
        const col = colors[Math.floor(Math.random() * colors.length)];
        this.spawnParticles(p.x + Math.random() * p.width, p.y + Math.random() * p.height, col, 1, 55, false);
      }
      if (p.ringTimer === 0) {
        p.starCombo = 0;
        this.sound.startMusic(this.level.biome);
      }
    }

    const jumpJustPressed = this.input.jump && !this.prevJump;
    const runJustPressed = this.input.run && !this.prevRun;
    this.prevJump = this.input.jump;
    this.prevRun = this.input.run;

    p.crouching = this.input.down && p.onGround;

    // Pipe Warp check (generous bounding-box alignment on top of enterable pipes!)
    if (this.input.down && p.onGround && this.level.pipeWarps) {
      const warp = this.level.pipeWarps.find((w) => {
        if (w.toSubArea === this.inSubArea) return false;
        const pipeLeft = w.col * TILE_SIZE;
        const pipeRight = (w.col + 2) * TILE_SIZE;
        const pipeTop = w.row * TILE_SIZE;
        const overlapX = p.x + p.width > pipeLeft + 2 && p.x < pipeRight - 2;
        const onTopY = Math.abs(p.y + p.height - pipeTop) <= 6;
        return overlapX && onTopY;
      });
      if (warp) {
        p.enteringPipe = true;
        p.pipeAnimTimer = 0.52;
        p.pipeStartY = warp.row * TILE_SIZE;
        p.x = warp.col * TILE_SIZE + TILE_SIZE - p.width / 2;
        p.vx = 0;
        p.vy = 0;
        p.crouching = false;
        p.pipeTarget = { x: warp.targetX, y: warp.targetY, inSubArea: warp.toSubArea };
        this.pendingWarpStage = warp.targetStageIndex;
        this.sound.pipe();
        return;
      }
    }

    // Hero Weapon Attack in Powered (ISTARI) Form — scales with istariLevel!
    if (runJustPressed && p.form === 'ISTARI' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.istariLevel);
      if (this.selectedHero === 'HOBBIT') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_STING').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.16, 0.24 - (lvl - 1) * 0.04);
          p.throwAnimTimer = 0.2;
          p.slashTimer = 0.16;
          this.sound.swordSlash();
          this.spawnParticles(
            p.x + p.width / 2 + p.facing * 16,
            p.y + p.height * 0.45,
            '#7dd3fc',
            6 + lvl * 2,
            130,
            false
          );
          const stingVys = lvl === 1 ? [0] : lvl === 2 ? [-28, 28] : [-54, 0, 54];
          for (const vy of stingVys) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_STING',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.44,
              vx: p.facing * 525,
              vy,
              radius: 9,
              life: 1.25,
              bounces: 0,
            });
          }
          this.performBladeSlashCheck();
        }
      } else if (this.selectedHero === 'SAM') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_PAN').length < 2 * lvl) {
          p.fireCooldown = Math.max(0.22, 0.32 - (lvl - 1) * 0.04);
          p.throwAnimTimer = 0.2;
          this.sound.axeThrow();
          const panVys = lvl === 1 ? [-240] : lvl === 2 ? [-205, -305] : [-180, -255, -335];
          panVys.forEach((vy, idx) => {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_PAN',
              x: p.x + p.width / 2 + p.facing * 12,
              y: p.y + p.height * 0.4,
              vx: p.facing * (330 + idx * 24) + p.vx * 0.25,
              vy,
              radius: 8,
              life: 2.0,
              bounces: 0,
            });
          });
        }
      } else if (this.selectedHero === 'LEGOLAS') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_ARROW').length < 4 * lvl) {
          p.fireCooldown = Math.max(0.13, 0.2 - (lvl - 1) * 0.03);
          p.throwAnimTimer = 0.14;
          this.sound.arrowShot();
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-28, 28] : [-56, 0, 56];
          for (const vy of spreadVy) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_ARROW',
              x: p.x + p.width / 2 + p.facing * 14,
              y: p.y + p.height * 0.42,
              vx: p.facing * 540,
              vy,
              radius: 7,
              life: 1.8,
              bounces: 0,
            });
          }
        }
      } else if (this.selectedHero === 'GIMLI') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_AXE').length < 2 * lvl) {
          p.fireCooldown = Math.max(0.24, 0.34 - (lvl - 1) * 0.04);
          p.throwAnimTimer = 0.2;
          this.sound.axeThrow();
          const arcVys = lvl === 1 ? [-270] : lvl === 2 ? [-230, -335] : [-200, -280, -360];
          arcVys.forEach((vy, idx) => {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_AXE',
              x: p.x + p.width / 2 + p.facing * 12,
              y: p.y + p.height * 0.38,
              vx: p.facing * (320 + idx * 24) + p.vx * 0.25,
              vy,
              radius: 9,
              life: 2.0,
              bounces: 0,
            });
          });
        }
      } else if (this.selectedHero === 'ARAGORN') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_STING').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.16, 0.24 - (lvl - 1) * 0.03);
          p.throwAnimTimer = 0.18;
          this.sound.swordSlash();
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-26, 26] : [-52, 0, 52];
          for (const vy of spreadVy) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_STING',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.42,
              vx: p.facing * 535,
              vy,
              radius: 10,
              life: 1.2,
              bounces: 0,
            });
          }
        }
      } else if (this.selectedHero === 'GANDALF') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_LIGHT').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.18, 0.27 - (lvl - 1) * 0.04);
          p.throwAnimTimer = 0.18;
          this.sound.lightningCast();
          const boltVys = lvl === 1 ? [0] : lvl === 2 ? [-38, 38] : [-68, 0, 68];
          for (const vy of boltVys) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_LIGHT',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.4,
              vx: p.facing * 545,
              vy,
              radius: 8,
              life: 1.5,
              bounces: 0,
            });
          }
        }
      } else if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_FIRE').length < 3 * lvl) {
        p.fireCooldown = Math.max(0.16, 0.25 - (lvl - 1) * 0.04);
        p.throwAnimTimer = 0.16;
        this.sound.fireball();
        const fireVys = lvl === 1 ? [90] : lvl === 2 ? [30, 150] : [-65, 65, 170];
        for (const vy of fireVys) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_FIRE',
            x: p.x + p.width / 2 + p.facing * 12,
            y: p.y + p.height * 0.42,
            vx: p.facing * 390 + p.vx * 0.25,
            vy,
            radius: 6,
            life: 2.2,
            bounces: 0,
          });
        }
      }
    }

    // Staff of the White Wizard: piercing lightning beams!
    if (runJustPressed && p.form === 'WIZARD_WHITE' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.wizardLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_LIGHT').length < 3 * lvl) {
        p.fireCooldown = Math.max(0.17, 0.26 - (lvl - 1) * 0.04);
        p.throwAnimTimer = 0.18;
        this.sound.lightningCast();
        const lightVys = lvl === 1 ? [0] : lvl === 2 ? [-44, 44] : [-72, 0, 72];
        for (const vy of lightVys) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_LIGHT',
            x: p.x + p.width / 2 + p.facing * 16,
            y: p.y + p.height * 0.4,
            vx: p.facing * 590,
            vy,
            radius: 9,
            life: 1.6,
            bounces: 0,
          });
        }
      }
    }

    // Gandalf's Firework Rocket Boost (stacks air dashes & trims cooldown per rocketLevel!)
    if (
      runJustPressed &&
      p.form === 'ROCKET' &&
      p.rocketCooldown <= 0 &&
      p.rocketTimer <= 0 &&
      (p.onGround || p.rocketAirLeft > 0)
    ) {
      p.rocketTimer = 0.27;
      p.rocketCooldown = p.rocketLevel >= 3 ? 0.42 : p.rocketLevel === 2 ? 0.7 : 1.1;
      if (!p.onGround) {
        p.rocketAirLeft = Math.max(0, p.rocketAirLeft - 1);
        p.rocketAirAvailable = p.rocketAirLeft > 0;
      }
      p.onGround = false;
      p.vx = p.facing * (485 + (p.rocketLevel - 1) * 45);
      p.vy = -125;
      this.sound.rocketBoost();
      this.triggerShake(3, 0.12);
      this.spawnParticles(p.x + p.width / 2 - p.facing * 10, p.y + p.height * 0.5, '#f97316', 10, 160, false);
    }

    // Sting / Anduril Elven Blade Dash-Slash (scales reach & adds blade waves at Lv 2/3!)
    if (runJustPressed && p.form === 'BLADE' && p.slashCooldown <= 0) {
      p.slashTimer = 0.22;
      p.slashCooldown = Math.max(0.2, 0.34 - (p.bladeLevel - 1) * 0.06);
      p.throwAnimTimer = 0.22;
      p.vx = p.facing * Math.max(Math.abs(p.vx), 285);
      this.sound.swordSlash();
      this.spawnParticles(
        p.x + p.width / 2 + p.facing * 20,
        p.y + p.height * 0.45,
        '#7dd3fc',
        7 + p.bladeLevel * 3,
        140,
        false
      );
      if (p.bladeLevel >= 2) {
        const waveOffsets = p.bladeLevel >= 3 ? [-24, 24] : [0];
        for (const vy of waveOffsets) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_STING',
            x: p.x + p.width / 2 + p.facing * 18,
            y: p.y + p.height * 0.45,
            vx: p.facing * 485,
            vy,
            radius: 9,
            life: 0.78,
            bounces: 0,
          });
        }
      }
      this.performBladeSlashCheck();
    }

    // Ground-Slam (Mithril form OR Gimli in any grown form)
    const canSlam = p.form === 'MITHRIL' || (this.selectedHero === 'GIMLI' && p.form !== 'HALFLING');
    if (!p.onGround && canSlam && !p.slamming && this.input.down && p.vy > -180) {
      p.slamming = true;
      p.vx *= 0.25;
      p.vy = 700;
      this.spawnParticles(p.x + p.width / 2, p.y + p.height / 2, '#38bdf8', 6, 90, false);
    }

    const hornSpeedMult = p.hornTimer > 0 ? 1.18 : 1;
    const hornJumpBoost = p.hornTimer > 0 ? -32 : 0;
    const walkSpeed =
      (this.selectedHero === 'LEGOLAS'
        ? 250
        : this.selectedHero === 'ARAGORN'
          ? 238
          : this.selectedHero === 'GANDALF'
            ? 220
            : this.selectedHero === 'SAM'
              ? 218
              : this.selectedHero === 'GIMLI'
                ? 212
                : MAX_WALK_SPEED) * hornSpeedMult;
    const runSpeed =
      (this.selectedHero === 'LEGOLAS'
        ? 365
        : this.selectedHero === 'ARAGORN'
          ? 342
          : this.selectedHero === 'GANDALF'
            ? 318
            : this.selectedHero === 'SAM'
              ? 315
              : this.selectedHero === 'GIMLI'
                ? 308
                : MAX_RUN_SPEED) * hornSpeedMult;
    const jumpVel =
      (this.selectedHero === 'LEGOLAS'
        ? -555
        : this.selectedHero === 'ARAGORN'
          ? -535
          : this.selectedHero === 'GIMLI'
            ? -530
            : this.selectedHero === 'GANDALF'
              ? -525
              : this.selectedHero === 'SAM'
                ? -520
                : JUMP_VELOCITY) + hornJumpBoost;
    const runJumpVel =
      (this.selectedHero === 'LEGOLAS'
        ? -590
        : this.selectedHero === 'ARAGORN'
          ? -570
          : this.selectedHero === 'GIMLI'
            ? -560
            : this.selectedHero === 'GANDALF'
              ? -558
              : this.selectedHero === 'SAM'
                ? -555
                : RUN_JUMP_VELOCITY) + hornJumpBoost;

    const grid = this.activeGrid();
    let inWebSnare = false;
    let onIce = false;
    if (!this.inSubArea) {
      const cMin = Math.max(0, Math.floor((p.x + 4) / TILE_SIZE));
      const cMax = Math.min(grid[0].length - 1, Math.floor((p.x + p.width - 4) / TILE_SIZE));
      const rMin = Math.max(0, Math.floor((p.y + 4) / TILE_SIZE));
      const rMax = Math.min(GRID_ROWS - 1, Math.floor((p.y + p.height - 2) / TILE_SIZE));
      for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
          if (grid[r]?.[c] === TileType.WEB_SNARE) {
            if (
              p.ringTimer > 0 ||
              p.giantTimer > 0 ||
              p.rocketTimer > 0 ||
              p.form === 'BLADE' ||
              p.form === 'WIZARD_WHITE'
            ) {
              grid[r][c] = TileType.EMPTY;
              this.spawnParticles(c * TILE_SIZE + 16, r * TILE_SIZE + 16, '#c084fc', 6, 95, false);
            } else {
              inWebSnare = true;
            }
          }
        }
      }
      if (p.onGround) {
        const footCol = Math.max(0, Math.min(grid[0].length - 1, Math.floor((p.x + p.width / 2) / TILE_SIZE)));
        const footRow = Math.floor((p.y + p.height + 2) / TILE_SIZE);
        if (grid[footRow]?.[footCol] === TileType.ICE_PLANK) {
          onIce = true;
        }
      }
    }

    // Rocket active surge physics vs normal movement
    if (p.rocketTimer > 0) {
      p.rocketTimer = Math.max(0, p.rocketTimer - dt);
      p.vx = p.facing * 485;
      p.vy = Math.min(p.vy, 15);
      p.animTime += dt * 2;
      if (Math.random() < 0.85) {
        this.spawnParticles(
          p.x + p.width / 2 - p.facing * 12,
          p.y + p.height * 0.55,
          Math.random() < 0.5 ? '#f97316' : '#fde047',
          2,
          120,
          false
        );
      }
    } else if (!p.slamming) {
      // Horizontal Movement (with Mirkwood Web Snare slow & Lake-town Black-Ice slide!)
      const baseMax = p.ringTimer > 0 ? Math.max(360, runSpeed) : this.input.run ? runSpeed : walkSpeed;
      const maxSpeed = inWebSnare ? baseMax * 0.52 : baseMax;
      const accel = p.onGround ? (onIce ? ACCEL_GROUND * 0.42 : ACCEL_GROUND) : ACCEL_AIR;
      const friction = onIce ? FRICTION_GROUND * 0.16 : FRICTION_GROUND;
      const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);

      if (moveDir !== 0 && !p.crouching) {
        p.skidding = p.onGround && Math.sign(p.vx) !== 0 && Math.sign(p.vx) !== moveDir && Math.abs(p.vx) > 90;
        if (p.skidding && Math.random() < 0.4) {
          this.spawnParticles(
            p.x + p.width / 2,
            p.y + p.height,
            onIce ? '#bae6fd' : '#d6d3d1',
            1,
            50,
            false
          );
        } else if (p.onGround && Math.abs(p.vx) > walkSpeed * 1.05 && Math.random() < 0.16) {
          this.spawnParticles(p.x + p.width / 2 - p.facing * 8, p.y + p.height - 1, '#d6d3d1', 1, 32, false);
        }
        p.vx += moveDir * accel * dt;
        if (Math.abs(p.vx) > maxSpeed) {
          p.vx = Math.sign(p.vx) * maxSpeed;
        }
        p.facing = moveDir as 1 | -1;
        p.animTime += dt * (Math.abs(p.vx) / walkSpeed);
      } else {
        p.skidding = false;
        if (p.onGround) {
          const drop = friction * dt;
          if (Math.abs(p.vx) <= drop) p.vx = 0;
          else p.vx -= Math.sign(p.vx) * drop;
        }
      }
    }

    // Jump Buffering, Coyote Time & Wall-Coyote Time
    if (jumpJustPressed) {
      p.jumpBufferTimer = 0.11;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.onGround) {
      p.coyoteTimer = 0.09;
      p.stompCombo = 0;
      p.wallSlideDir = 0;
      p.wallCoyoteTimer = 0;
      p.airSpringsLeft = p.form === 'SPRING' ? p.maxAirSprings : 0;
      p.airSpringAvailable = p.airSpringsLeft > 0;
      p.rocketAirLeft = p.form === 'ROCKET' ? p.rocketLevel : 0;
      p.rocketAirAvailable = p.rocketAirLeft > 0;
      p.eagleFlaps = p.form === 'EAGLE' ? p.maxEagleFlaps : 0;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      p.wallCoyoteTimer = Math.max(0, p.wallCoyoteTimer - dt);
    }

    const activeWallDir = p.wallSlideDir !== 0 ? p.wallSlideDir : p.wallCoyoteTimer > 0 ? p.lastWallDir : 0;

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0 && !p.slamming) {
      const fast = Math.abs(p.vx) > walkSpeed * 0.9;
      const springBoost = p.form === 'SPRING' ? -52 - (p.maxAirSprings - 1) * 18 : 0;
      const webMult = inWebSnare ? 0.86 : 1;
      p.vy = ((fast ? runJumpVel : jumpVel) + springBoost) * webMult;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      if (p.form === 'SPRING') {
        this.sound.springJump();
        this.spawnParticles(p.x + p.width / 2, p.y + p.height, '#34d399', 6, 90, false);
      } else {
        this.sound.jump(p.form !== 'HALFLING');
        this.spawnParticles(p.x + p.width / 2, p.y + p.height, '#e7e5e4', 4, 70, false);
      }
    } else if (
      p.jumpBufferTimer > 0 &&
      !p.onGround &&
      p.coyoteTimer <= 0 &&
      !p.slamming &&
      activeWallDir !== 0
    ) {
      // Tactile Wall-Jump kick-off!
      const kickDir = (-activeWallDir) as 1 | -1;
      p.vx = kickDir * 305;
      p.vy = -495;
      p.facing = kickDir;
      p.wallSlideDir = 0;
      p.wallCoyoteTimer = 0;
      p.jumpBufferTimer = 0;
      this.sound.wallJump();
      this.spawnParticles(
        activeWallDir > 0 ? p.x + p.width : p.x,
        p.y + p.height * 0.65,
        '#e7e5e4',
        6,
        95,
        false
      );
    } else if (
      jumpJustPressed &&
      !p.onGround &&
      p.coyoteTimer <= 0 &&
      p.form === 'SPRING' &&
      p.airSpringsLeft > 0
    ) {
      // Stackable mid-air Elven Spring Double/Triple/Quad Jump!
      p.airSpringsLeft--;
      p.airSpringAvailable = p.airSpringsLeft > 0;
      p.jumpBufferTimer = 0;
      p.vy = -485;
      this.sound.springJump();
      this.spawnParticles(p.x + p.width / 2, p.y + p.height, '#6ee7b7', 9, 110, false);
    } else if (
      jumpJustPressed &&
      !p.onGround &&
      p.coyoteTimer <= 0 &&
      p.form === 'EAGLE' &&
      p.eagleFlaps > 0
    ) {
      // Feather of Gwaihir: 3+ mid-air wing flaps!
      p.eagleFlaps--;
      p.jumpBufferTimer = 0;
      p.vy = -425;
      this.sound.eagleFlap();
      this.spawnParticles(p.x + p.width / 2, p.y + p.height * 0.7, '#fef3c7', 8, 120, false);
      this.emitHud(true);
    }

    // Move & Collide
    this.movePlayerHorizontal(dt);
    this.applyPlayerVertical(dt);

    // Wall-Slide state check (pressing into a solid wall while falling)
    const pressingTowardWall =
      (this.touchingWallDir === 1 && this.input.right) ||
      (this.touchingWallDir === -1 && this.input.left);
    if (
      !p.onGround &&
      !p.slamming &&
      p.rocketTimer <= 0 &&
      !this.inSubArea &&
      p.vy > 35 &&
      pressingTowardWall
    ) {
      p.wallSlideDir = this.touchingWallDir;
      p.lastWallDir = this.touchingWallDir;
      p.wallCoyoteTimer = 0.1;
      p.vy = Math.min(p.vy, 145);
      if (Math.random() < 0.32) {
        this.spawnParticles(
          this.touchingWallDir > 0 ? p.x + p.width : p.x,
          p.y + p.height * 0.5,
          '#d6d3d1',
          1,
          40,
          false
        );
      }
    } else {
      p.wallSlideDir = 0;
    }

    // Static Biome Spike / Thorn Trap collision (forgiving inner spike hitbox)
    if (
      !this.inSubArea &&
      !p.dead &&
      p.ringTimer <= 0 &&
      p.giantTimer <= 0 &&
      p.slashTimer <= 0 &&
      p.invulnTimer <= 0
    ) {
      const sCMin = Math.max(0, Math.floor((p.x + 5) / TILE_SIZE));
      const sCMax = Math.min(grid[0].length - 1, Math.floor((p.x + p.width - 5) / TILE_SIZE));
      const sRMin = Math.max(0, Math.floor((p.y + 4) / TILE_SIZE));
      const sRMax = Math.min(GRID_ROWS - 1, Math.floor((p.y + p.height - 2) / TILE_SIZE));
      let hitSpike = false;
      for (let r = sRMin; r <= sRMax && !hitSpike; r++) {
        for (let c = sCMin; c <= sCMax; c++) {
          if (grid[r]?.[c] === TileType.SPIKE_TRAP) {
            const sx1 = c * TILE_SIZE + 5;
            const sx2 = (c + 1) * TILE_SIZE - 5;
            const sy1 = r * TILE_SIZE + 16;
            const sy2 = (r + 1) * TILE_SIZE;
            if (p.x + p.width > sx1 && p.x < sx2 && p.y + p.height > sy1 && p.y < sy2) {
              hitSpike = true;
              break;
            }
          }
        }
      }
      if (hitSpike) {
        this.hurtPlayer();
        if (!p.dead) p.vy = -310;
      }
    }

    // Check Water / Lava full immersion (must be genuinely inside liquid, not grazing an edge)
    if (!p.dead && !p.onGround) {
      const immersedRow = this.getImmersedLiquidRow();
      if (immersedRow !== null) {
        if (this.isWaterBiome()) {
          this.drownPlayerInWater(p.x + p.width / 2, immersedRow * TILE_SIZE + 8);
        } else {
          this.destroyPlayerByFire(p.x + p.width / 2, immersedRow * TILE_SIZE + 8);
        }
        return;
      }
    }

    // Check Pit / Lava death
    if (p.y > VIEW_HEIGHT + 24) {
      this.killPlayer();
    }
  }

  private movePlayerHorizontal(dt: number): void {
    const p = this.player;
    const grid = this.activeGrid();
    p.x += p.vx * dt;
    this.touchingWallDir = 0;

    // Prevent going behind camera left edge
    if (p.x < this.cameraX) {
      p.x = this.cameraX;
      if (p.vx < 0) p.vx = 0;
    }
    const maxWorldX = grid[0].length * TILE_SIZE - p.width;
    if (p.x > maxWorldX) {
      p.x = maxWorldX;
      if (p.vx > 0) p.vx = 0;
    }

    const topRow = Math.max(0, Math.floor((p.y + 3) / TILE_SIZE));
    const botRow = Math.min(GRID_ROWS - 1, Math.floor((p.y + p.height - 3) / TILE_SIZE));

    if (p.vx > 0) {
      const rightCol = Math.floor((p.x + p.width) / TILE_SIZE);
      for (let r = topRow; r <= botRow; r++) {
        const tile = grid[r]?.[rightCol] as TileType;
        if (isSolidTile(tile)) {
          if (
            this.isBreakableRockTile(rightCol, r, tile) &&
            (p.rocketTimer > 0 ||
              p.slashTimer > 0 ||
              p.giantTimer > 0 ||
              (p.sizeBonus >= 1 && tile === TileType.BRICK && Math.abs(p.vx) > 175) ||
              (p.sizeBonus >= 2 && Math.abs(p.vx) > 175))
          ) {
            this.breakRockTile(rightCol, r);
            continue;
          }
          if (p.slashTimer > 0 && tile === TileType.USED_BLOCK && !this.inSubArea && r >= 2 && r <= 12 && rightCol * TILE_SIZE < this.level.goalX - TILE_SIZE * 3) {
            this.breakRockTile(rightCol, r);
            continue;
          }
          p.x = rightCol * TILE_SIZE - p.width - 0.01;
          p.vx = 0;
          this.touchingWallDir = 1;
          break;
        }
      }
    } else if (p.vx < 0) {
      const leftCol = Math.floor(p.x / TILE_SIZE);
      for (let r = topRow; r <= botRow; r++) {
        const tile = grid[r]?.[leftCol] as TileType;
        if (isSolidTile(tile)) {
          if (
            this.isBreakableRockTile(leftCol, r, tile) &&
            (p.rocketTimer > 0 ||
              p.slashTimer > 0 ||
              p.giantTimer > 0 ||
              (p.sizeBonus >= 1 && tile === TileType.BRICK && Math.abs(p.vx) > 175) ||
              (p.sizeBonus >= 2 && Math.abs(p.vx) > 175))
          ) {
            this.breakRockTile(leftCol, r);
            continue;
          }
          if (p.slashTimer > 0 && tile === TileType.USED_BLOCK && !this.inSubArea && r >= 2 && r <= 12 && leftCol * TILE_SIZE < this.level.goalX - TILE_SIZE * 3) {
            this.breakRockTile(leftCol, r);
            continue;
          }
          p.x = (leftCol + 1) * TILE_SIZE + 0.01;
          p.vx = 0;
          this.touchingWallDir = -1;
          break;
        }
      }
    }

    // Also detect adjacent wall within 2px when hugging a ledge while airborne
    if (this.touchingWallDir === 0 && !p.onGround) {
      const probeRight = Math.floor((p.x + p.width + 2) / TILE_SIZE);
      const probeLeft = Math.floor((p.x - 2) / TILE_SIZE);
      for (let r = topRow; r <= botRow; r++) {
        if (this.input.right && isSolidTile(grid[r]?.[probeRight])) {
          this.touchingWallDir = 1;
          break;
        }
        if (this.input.left && isSolidTile(grid[r]?.[probeLeft])) {
          this.touchingWallDir = -1;
          break;
        }
      }
    }
  }

  private applyPlayerVertical(dt: number): void {
    const p = this.player;
    const grid = this.activeGrid();
    const prevBottom = p.y + p.height;

    const effectiveG =
      p.rocketTimer > 0
        ? GRAVITY * 0.14
        : this.input.jump && p.vy < 0
          ? GRAVITY_HOLD
          : GRAVITY;
    p.vy = Math.min(MAX_FALL_SPEED, p.vy + effectiveG * dt);
    if (p.form === 'EAGLE' && this.input.jump && p.vy > 115 && !p.slamming) {
      // Feather of Gwaihir smooth wing glide!
      p.vy = 115;
    } else if (p.form === 'WIZARD_WHITE' && this.input.jump && p.vy > 180 && !p.slamming) {
      // Istari light slow-fall hover
      p.vy = 180;
    } else if (this.selectedHero === 'GANDALF' && this.input.jump && p.vy > 195 && !p.slamming) {
      // Gandalf's natural wizard cloak slow-fall hover
      p.vy = 195;
    }
    const impactVy = p.vy;
    p.y += p.vy * dt;
    p.onGround = false;

    const leftCol = Math.max(0, Math.floor((p.x + 3) / TILE_SIZE));
    const rightCol = Math.min(grid[0].length - 1, Math.floor((p.x + p.width - 3) / TILE_SIZE));

    if (p.vy >= 0) {
      const botRow = Math.floor((p.y + p.height) / TILE_SIZE);
      if (botRow >= 0 && botRow < GRID_ROWS) {
        // Check solid or one-way bridge landing BEFORE liquid hazards so ledge toes stay safe
        for (let c = leftCol; c <= rightCol; c++) {
          const t = grid[botRow][c] as TileType;
          const tileTop = botRow * TILE_SIZE;
          if (isSolidTile(t) || (isOneWayBridge(t) && prevBottom <= tileTop + 6)) {
            if (
              p.slamming ||
              ((p.giantTimer > 0 || p.sizeBonus >= 2) &&
                this.isBreakableRockTile(c, botRow, t) &&
                impactVy > 190)
            ) {
              if (p.slamming) {
                this.executeGroundSlamImpact(botRow, leftCol, rightCol);
              } else {
                this.breakRockTile(c, botRow);
              }
              if (grid[botRow][c] === TileType.EMPTY) {
                continue;
              }
            }
            if (p.giantTimer > 0 && impactVy > 220) {
              this.triggerShake(4.5, 0.14);
            } else if (impactVy > 340) {
              this.spawnParticles(p.x + p.width / 2, tileTop, '#e7e5e4', 5, 85, false);
            }
            p.y = tileTop - p.height;
            p.vy = 0;
            p.onGround = true;
            p.slamming = false;
            if (!this.inSubArea && t === TileType.CRUMBLE_BRIDGE) {
              const key = `${c},${botRow}`;
              if (!this.crumblingTiles.has(key)) {
                this.crumblingTiles.set(key, {
                  col: c,
                  row: botRow,
                  state: 'SHAKING',
                  timer: 0.45,
                });
              }
            }
            break;
          }
        }
      }

      // Check Moving Platforms
      if (!this.inSubArea && !p.onGround) {
        for (const plat of this.platforms) {
          const withinX = p.x + p.width > plat.x + 2 && p.x < plat.x + plat.width - 2;
          if (withinX && prevBottom <= plat.y + 8 && p.y + p.height >= plat.y) {
            p.y = plat.y - p.height;
            p.vy = 0;
            p.onGround = true;
            p.slamming = false;
            p.x += plat.dx;
            break;
          }
        }
      }

      // Check genuine Water / Lava immersion only if not supported on ground or a platform
      if (!p.onGround) {
        const immersedRow = this.getImmersedLiquidRow();
        if (immersedRow !== null) {
          if (this.isWaterBiome()) {
            this.drownPlayerInWater(p.x + p.width / 2, immersedRow * TILE_SIZE + 8);
          } else {
            this.destroyPlayerByFire(p.x + p.width / 2, immersedRow * TILE_SIZE + 8);
          }
          return;
        }
      }
    } else if (p.vy < 0) {
      const topRow = Math.floor(p.y / TILE_SIZE);
      if (topRow >= 0 && topRow < GRID_ROWS) {
        // Prefer hitting block closest to player center
        const centerCol = Math.floor((p.x + p.width / 2) / TILE_SIZE);
        const colsToCheck = [centerCol, leftCol, rightCol].filter(
          (v, idx, arr) => v >= 0 && v < grid[0].length && arr.indexOf(v) === idx
        );
        for (const c of colsToCheck) {
          const t = grid[topRow][c] as TileType;
          if (isSolidTile(t)) {
            p.y = (topRow + 1) * TILE_SIZE + 0.01;
            p.vy = 60;
            this.handleBlockHitFromBelow(c, topRow, t);
            break;
          }
        }
      }
    }
  }

  private handleBlockHitFromBelow(col: number, row: number, tile: TileType): void {
    const grid = this.activeGrid();
    const bx = col * TILE_SIZE;
    const by = row * TILE_SIZE;

    // Knock/kill any enemy standing directly on top of the bumped block!
    for (const enemy of this.enemies) {
      if (!enemy.alive || enemy.squished) continue;
      if (
        enemy.x + enemy.width > bx &&
        enemy.x < bx + TILE_SIZE &&
        Math.abs(enemy.y + enemy.height - by) < 10
      ) {
        this.defeatEnemyByImpact(enemy, enemy.x + enemy.width / 2 < bx + 16 ? -1 : 1);
      }
    }

    if (
      this.isBreakableRockTile(col, row, tile) ||
      (tile === TileType.USED_BLOCK &&
        (this.player.form !== 'HALFLING' || this.player.sizeBonus > 0 || this.player.giantTimer > 0) &&
        !this.inSubArea &&
        row >= 2 &&
        row <= 12 &&
        col * TILE_SIZE < this.level.goalX - TILE_SIZE * 3)
    ) {
      this.breakRockTile(col, row);
      return;
    }

    if (tile === TileType.MULTI_COIN_BRICK) {
      const key = `${this.inSubArea ? 'S' : 'M'}:${col},${row}`;
      const count = (this.multiCoinCounts.get(key) ?? 0) + 1;
      this.multiCoinCounts.set(key, count);
      this.addCoin(bx + 16, by - 12);
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnParticles(bx + 16, by - 4, '#fbbf24', 5, 100, true);
      if (count >= 7) {
        grid[row][col] = TileType.USED_BLOCK;
        this.sound.jackpot();
        this.triggerShake(3.8, 0.16);
        this.addScore(300, bx + 16, by - 24, '#fde047', 'JACKPOT!');
        const targetCoins = this.inSubArea ? this.subCoins : this.coins;
        for (const vx of [-135, 0, 135]) {
          targetCoins.push({
            id: this.nextEntityId++,
            x: bx + 2,
            y: by - 26,
            collected: false,
            bobOffset: vx * 0.01,
            vx,
            vy: -315 - Math.random() * 55,
            bouncing: true,
          });
        }
      }
      return;
    }

    if (tile === TileType.RUNE_COIN) {
      grid[row][col] = TileType.USED_BLOCK;
      this.addCoin(bx + 16, by - 12);
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnParticles(bx + 16, by - 4, '#fbbf24', 6, 110, true);
      return;
    }

    if (tile === TileType.RUNE_LEMBAS) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'LEMBAS');
      return;
    }

    if (tile === TileType.RUNE_POWER) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      const kind: ItemKind =
        this.player.form === 'HALFLING'
          ? 'LEMBAS'
          : this.player.form === 'ISTARI' && this.player.istariLevel >= 3
            ? 'LEMBAS'
            : 'FLAME_OF_ANOR';
      this.spawnItemFromBlock(bx + 2, by, kind);
      return;
    }

    if (tile === TileType.RUNE_RING) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'ONE_RING');
      return;
    }

    if (tile === TileType.RUNE_1UP) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'MIRUVOR_1UP');
      return;
    }

    if (tile === TileType.RUNE_SPRING) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'SPRING_BOOTS');
      return;
    }

    if (tile === TileType.RUNE_ROCKET) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'FIREWORK_ROCKET');
      return;
    }

    if (tile === TileType.RUNE_MITHRIL) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'MITHRIL_MAIL');
      return;
    }

    if (tile === TileType.RUNE_MAGNET) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'STARLIGHT_MAGNET');
      return;
    }

    if (tile === TileType.RUNE_STAR) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'STAR_EARENDIL');
      return;
    }

    if (tile === TileType.RUNE_EAGLE) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'FEATHER_GWAIHIR');
      return;
    }

    if (tile === TileType.RUNE_BLADE) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'STING_BLADE');
      return;
    }

    if (tile === TileType.RUNE_ENT) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'ENT_DRAUGHT');
      return;
    }

    if (tile === TileType.RUNE_PHIAL) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'PHIAL_GALADRIEL');
      return;
    }

    if (tile === TileType.RUNE_STAFF) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'STAFF_WHITE');
      return;
    }

    if (tile === TileType.RUNE_HORN) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'HORN_GONDOR');
      return;
    }

    if (tile === TileType.RUNE_ATHELAS) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'ATHELAS_HERB');
      return;
    }

    this.sound.bump();
  }

  private isBossKind(kind: EnemyEntity['kind']): boolean {
    return (
      kind === 'LOBELIA' ||
      kind === 'GIANT_SPIDER' ||
      kind === 'MASTER' ||
      kind === 'SARUMAN' ||
      kind === 'BALROG' ||
      kind === 'SAURON'
    );
  }

  private performBladeSlashCheck(): void {
    const p = this.player;
    const grid = this.activeGrid();
    const aragornReach = this.selectedHero === 'ARAGORN' ? 14 : 0;
    const sw = 46 + aragornReach + Math.max(0, p.bladeLevel - 1) * 18;
    const sx = p.facing > 0 ? p.x + p.width - 4 : p.x - (sw - 4);
    const sy = p.y - 2 - Math.max(0, p.bladeLevel - 1) * 4;
    const sh = p.height + 4 + Math.max(0, p.bladeLevel - 1) * 8;

    // Cut through rocks, webs, spikes, and spent blocks cleanly!
    const cMin = Math.max(0, Math.floor(sx / TILE_SIZE));
    const cMax = Math.min(grid[0].length - 1, Math.floor((sx + sw) / TILE_SIZE));
    const rMin = Math.max(0, Math.floor(sy / TILE_SIZE));
    const rMax = Math.min(GRID_ROWS - 1, Math.floor((sy + sh) / TILE_SIZE));
    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        const t = grid[r]?.[c] as TileType;
        if (
          this.isBreakableRockTile(c, r, t) ||
          (t === TileType.USED_BLOCK &&
            !this.inSubArea &&
            r >= 2 &&
            r <= 12 &&
            c * TILE_SIZE < this.level.goalX - TILE_SIZE * 3)
        ) {
          this.breakRockTile(c, r);
        } else if (t === TileType.WEB_SNARE) {
          grid[r][c] = TileType.EMPTY;
          this.sound.swordSlash();
          this.addScore(50, c * TILE_SIZE + 16, r * TILE_SIZE + 12, '#e9d5ff', 'CUT!');
          this.spawnParticles(c * TILE_SIZE + 16, r * TILE_SIZE + 16, '#e9d5ff', 7, 120, false);
        } else if (t === TileType.SPIKE_TRAP) {
          grid[r][c] = TileType.EMPTY;
          this.sound.deflect();
          this.addScore(75, c * TILE_SIZE + 16, r * TILE_SIZE + 12, '#7dd3fc', 'SLICED!');
          this.spawnParticles(c * TILE_SIZE + 16, r * TILE_SIZE + 20, '#bae6fd', 9, 145, true);
        }
      }
    }

    // Cut through Spike Traps & Spinning Saw Blades!
    for (let hi = this.hazards.length - 1; hi >= 0; hi--) {
      const h = this.hazards[hi];
      if (h.kind !== 'TRAP_SPIKE' && h.kind !== 'SAW_BLADE') continue;
      if (sx < h.x + h.width && sx + sw > h.x && sy < h.y + h.height && sy + sh > h.y) {
        this.hazards.splice(hi, 1);
        this.sound.deflect();
        this.triggerShake(3.6, 0.14);
        this.addScore(150, h.x + h.width / 2, h.y, '#7dd3fc', 'SLICED!');
        this.spawnParticles(h.x + h.width / 2, h.y + h.height / 2, '#e2e8f0', 12, 190, true);
      }
    }

    // Reflect enemy projectiles back as glowing friendly bolts!
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      if (
        pr.kind === 'PLAYER_FIRE' ||
        pr.kind === 'PLAYER_ARROW' ||
        pr.kind === 'PLAYER_AXE' ||
        pr.kind === 'PLAYER_LIGHT' ||
        pr.kind === 'PLAYER_STING' ||
        pr.kind === 'PLAYER_PAN'
      ) {
        continue;
      }
      if (
        pr.x + pr.radius > sx &&
        pr.x - pr.radius < sx + sw &&
        pr.y + pr.radius > sy &&
        pr.y - pr.radius < sy + sh
      ) {
        this.sound.deflect();
        this.triggerShake(3.2, 0.12);
        this.hitStopTimer = Math.max(this.hitStopTimer, 0.04);
        this.addScore(100, pr.x, pr.y, '#7dd3fc', 'PARRY!');
        this.spawnParticles(pr.x, pr.y, '#7dd3fc', 9, 150, false);
        pr.kind = 'PLAYER_STING';
        pr.vx = p.facing * 470;
        pr.vy = -20;
        pr.radius = 9;
        pr.life = 1.6;
        pr.bounces = 0;
      }
    }

    // Slice enemies & bosses
    for (const e of this.enemies) {
      if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
      if (sx < e.x + e.width && sx + sw > e.x && sy < e.y + e.height && sy + sh > e.y) {
        if (this.isBossKind(e.kind)) {
          if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            this.damageBoss(e, this.selectedHero === 'GIMLI' ? 2 : 1, p.facing, 'SLASH!');
          }
        } else if (e.kind === 'TROLL' && e.hp > 1) {
          if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            this.damageHeavyEnemy(e, this.selectedHero === 'GIMLI' ? 2 : 1, p.facing, 'SLASH');
          }
        } else {
          this.defeatEnemyByImpact(e, p.facing, 'SLASH');
        }
      }
    }
  }

  private executeGroundSlamImpact(botRow: number, leftCol: number, rightCol: number): void {
    const p = this.player;
    const grid = this.activeGrid();
    p.slamming = false;
    this.sound.groundSlam();
    this.triggerShake(this.selectedHero === 'GIMLI' ? 8 : 6, 0.24);
    this.hitStopTimer = Math.max(this.hitStopTimer, 0.04);
    this.spawnParticles(p.x + p.width / 2, botRow * TILE_SIZE, '#38bdf8', 12, 160, false);

    // Smash bricks & rocks directly underneath feet
    for (let c = leftCol; c <= rightCol; c++) {
      const bt = grid[botRow]?.[c] as TileType;
      if (this.isBreakableRockTile(c, botRow, bt)) {
        this.breakRockTile(c, botRow);
      }
    }

    // Shockwave knocks out nearby stomp-able enemies (Gimli hits wider & damages bosses!)
    const radius = this.selectedHero === 'GIMLI' ? 115 : 84;
    const cx = p.x + p.width / 2;
    const cy = p.y + p.height;
    for (const e of this.enemies) {
      if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
      const ex = e.x + e.width / 2;
      const ey = e.y + e.height;
      if (Math.abs(ex - cx) <= radius && Math.abs(ey - cy) <= 48) {
        if (this.isBossKind(e.kind)) {
          if (this.selectedHero === 'GIMLI' && !(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            this.damageBoss(e, 1, ex < cx ? -1 : 1, 'SLAM HIT!');
          }
        } else {
          this.defeatEnemyByImpact(e, ex < cx ? -1 : 1, 'SLAM');
        }
      }
    }
  }

  private spawnItemFromBlock(x: number, y: number, kind: ItemKind): void {
    this.sound.powerupAppear();
    const stationary =
      kind === 'FLAME_OF_ANOR' ||
      kind === 'FIREWORK_ROCKET' ||
      kind === 'STARLIGHT_MAGNET' ||
      kind === 'STING_BLADE' ||
      kind === 'PHIAL_GALADRIEL' ||
      kind === 'STAFF_WHITE';
    this.items.push({
      id: this.nextEntityId++,
      kind,
      x,
      y,
      vx: stationary
        ? 0
        : kind === 'ONE_RING' || kind === 'STAR_EARENDIL'
          ? 125
          : kind === 'SPRING_BOOTS' || kind === 'HORN_GONDOR'
            ? 72
            : 85,
      vy: 0,
      width: 28,
      height: 28,
      emergeY: y - 28,
      emerging: true,
      onGround: false,
      animTime: 0,
    });
  }

  private updateItems(dt: number): void {
    const grid = this.activeGrid();
    const p = this.player;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.animTime += dt;

      if (item.emerging) {
        item.y -= 54 * dt;
        if (item.y <= item.emergeY) {
          item.y = item.emergeY;
          item.emerging = false;
          if (item.kind === 'ONE_RING' || item.kind === 'STAR_EARENDIL') item.vy = -260;
          if (item.kind === 'SPRING_BOOTS' || item.kind === 'HORN_GONDOR') item.vy = -170;
        }
      } else if (
        item.kind !== 'FLAME_OF_ANOR' &&
        item.kind !== 'FIREWORK_ROCKET' &&
        item.kind !== 'STARLIGHT_MAGNET' &&
        item.kind !== 'STING_BLADE' &&
        item.kind !== 'PHIAL_GALADRIEL' &&
        item.kind !== 'STAFF_WHITE'
      ) {
        item.vy = Math.min(MAX_FALL_SPEED, item.vy + GRAVITY * 0.75 * dt);
        item.x += item.vx * dt;

        // Horizontal wall bounce
        const topR = Math.max(0, Math.floor((item.y + 4) / TILE_SIZE));
        const botR = Math.min(GRID_ROWS - 1, Math.floor((item.y + item.height - 4) / TILE_SIZE));
        if (item.vx > 0) {
          const rc = Math.floor((item.x + item.width) / TILE_SIZE);
          for (let r = topR; r <= botR; r++) {
            if (isSolidTile(grid[r]?.[rc])) {
              item.x = rc * TILE_SIZE - item.width - 0.01;
              item.vx = -Math.abs(item.vx);
              break;
            }
          }
        } else if (item.vx < 0) {
          const lc = Math.floor(item.x / TILE_SIZE);
          for (let r = topR; r <= botR; r++) {
            if (isSolidTile(grid[r]?.[lc])) {
              item.x = (lc + 1) * TILE_SIZE + 0.01;
              item.vx = Math.abs(item.vx);
              break;
            }
          }
        }

        // Vertical floor collision
        const prevB = item.y + item.height;
        item.y += item.vy * dt;
        const lc = Math.max(0, Math.floor((item.x + 2) / TILE_SIZE));
        const rc = Math.min(grid[0].length - 1, Math.floor((item.x + item.width - 2) / TILE_SIZE));
        const br = Math.floor((item.y + item.height) / TILE_SIZE);
        if (br >= 0 && br < GRID_ROWS) {
          for (let c = lc; c <= rc; c++) {
            const t = grid[br][c] as TileType;
            if (isSolidTile(t) || (isOneWayBridge(t) && prevB <= br * TILE_SIZE + 8)) {
              item.y = br * TILE_SIZE - item.height;
              item.vy =
                item.kind === 'ONE_RING' || item.kind === 'STAR_EARENDIL'
                  ? -330
                  : item.kind === 'SPRING_BOOTS' || item.kind === 'HORN_GONDOR'
                    ? -210
                    : 0;
              item.onGround = true;
              break;
            }
          }
        }

        if (item.y > VIEW_HEIGHT + 40) {
          this.items.splice(i, 1);
          continue;
        }
      }

      // Check player pickup
      if (
        p.x < item.x + item.width &&
        p.x + p.width > item.x &&
        p.y < item.y + item.height &&
        p.y + p.height > item.y
      ) {
        this.collectItem(item);
        this.items.splice(i, 1);
      }
    }
  }

  private getNormalDimensions(form: PowerUpForm, sizeBonus: number): { width: number; height: number } {
    if (form === 'HALFLING') {
      return { width: 24, height: 28 };
    }
    const bonus = Math.max(0, Math.min(3, sizeBonus));
    const widths = [24, 28, 32, 36];
    const heights = [46, 54, 60, 66];
    return { width: widths[bonus], height: heights[bonus] };
  }

  private getGiantDimensions(stacks: number): { width: number; height: number } {
    const s = Math.max(1, Math.min(4, stacks));
    const widths = [36, 44, 52, 60];
    const heights = [68, 82, 96, 110];
    return { width: widths[s - 1], height: heights[s - 1] };
  }

  private applyPlayerDimensions(w: number, h: number): void {
    const p = this.player;
    const maxWorldX = this.activeGrid()[0].length * TILE_SIZE - w;
    p.y -= h - p.height;
    p.x = Math.max(this.cameraX, Math.min(maxWorldX, p.x - (w - p.width) / 2));
    p.width = w;
    p.height = h;
  }

  private collectItem(item: ItemEntity): void {
    const p = this.player;
    const growForForm = (newForm: PowerUpForm) => {
      if (p.giantTimer > 0) return;
      const dims = this.getNormalDimensions(newForm, p.sizeBonus);
      if (p.width !== dims.width || p.height !== dims.height) {
        this.applyPlayerDimensions(dims.width, dims.height);
      }
    };

    if (item.kind === 'LEMBAS') {
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
        this.sound.powerupCollect();
        this.addScore(1000, item.x + 14, item.y, '#4ade80', '1000');
        this.spawnFloatingLabel(item.x + 14, item.y - 16, 'LEMBAS!', '#4ade80');
      } else {
        const nextBonus = Math.min(3, p.sizeBonus + 1);
        const grew = nextBonus > p.sizeBonus;
        p.sizeBonus = nextBonus;
        if (p.giantTimer <= 0) {
          const dims = this.getNormalDimensions(p.form, p.sizeBonus);
          this.applyPlayerDimensions(dims.width, dims.height);
        }
        if (grew) {
          this.sound.giantGrow();
          this.triggerShake(3.8, 0.14);
        } else {
          this.sound.powerupCollect();
        }
        const label =
          p.sizeBonus >= 3
            ? 'LEMBAS MAX! TITAN SIZE!'
            : `LEMBAS x${p.sizeBonus + 1}! BIGGER!`;
        this.addScore(1000, item.x + 14, item.y, '#4ade80', '1000');
        this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#4ade80');
      }
    } else if (item.kind === 'FLAME_OF_ANOR') {
      this.sound.powerupCollect();
      if (p.form === 'ISTARI') {
        p.istariLevel = Math.min(3, p.istariLevel + 1);
      } else {
        p.form = 'ISTARI';
        p.istariLevel = 1;
        p.armorHits = 0;
        growForForm('ISTARI');
      }
      const heroPowerTitle =
        this.selectedHero === 'HOBBIT'
          ? 'STING'
          : this.selectedHero === 'SAM'
            ? 'SHIRE PAN'
            : this.selectedHero === 'LEGOLAS'
              ? 'ELVEN BOW'
              : this.selectedHero === 'GIMLI'
                ? 'AXE FURY'
                : this.selectedHero === 'ARAGORN'
                  ? 'ANDÚRIL'
                  : 'ISTARI';
      const label =
        p.istariLevel === 1
          ? `${heroPowerTitle}!`
          : p.istariLevel === 2
            ? `${heroPowerTitle} II! TWIN WAVE!`
            : `${heroPowerTitle} III! TRI-VOLLEY!`;
      const popColor =
        this.selectedHero === 'HOBBIT' || this.selectedHero === 'ARAGORN'
          ? '#7dd3fc'
          : this.selectedHero === 'LEGOLAS'
            ? '#6ee7b7'
            : '#fbbf24';
      this.addScore(1000, item.x + 14, item.y, popColor, '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, popColor);
    } else if (item.kind === 'SPRING_BOOTS') {
      this.sound.powerupCollect();
      if (p.form === 'SPRING') {
        p.maxAirSprings = Math.min(3, p.maxAirSprings + 1);
      } else {
        p.form = 'SPRING';
        p.maxAirSprings = 1;
        p.armorHits = 0;
        growForForm('SPRING');
      }
      p.airSpringsLeft = p.maxAirSprings;
      p.airSpringAvailable = true;
      const label =
        p.maxAirSprings === 1 ? 'SPRING BOOTS!' : `SPRING x${p.maxAirSprings}! AIR JUMPS!`;
      this.addScore(1000, item.x + 14, item.y, '#34d399', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#34d399');
    } else if (item.kind === 'FIREWORK_ROCKET') {
      this.sound.powerupCollect();
      if (p.form === 'ROCKET') {
        p.rocketLevel = Math.min(3, p.rocketLevel + 1);
      } else {
        p.form = 'ROCKET';
        p.rocketLevel = 1;
        p.armorHits = 0;
        growForForm('ROCKET');
      }
      p.rocketAirLeft = p.rocketLevel;
      p.rocketAirAvailable = true;
      p.rocketCooldown = 0;
      const label =
        p.rocketLevel === 1
          ? 'ROCKET PACK!'
          : p.rocketLevel === 2
            ? 'ROCKET Mk II!'
            : 'ROCKET Mk III!';
      this.addScore(1000, item.x + 14, item.y, '#f97316', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#f97316');
    } else if (item.kind === 'MITHRIL_MAIL') {
      this.sound.powerupCollect();
      const addHits = this.selectedHero === 'GIMLI' ? 2 : 1;
      if (p.form === 'MITHRIL') {
        p.armorHits = Math.min(6, p.armorHits + addHits);
      } else {
        p.form = 'MITHRIL';
        p.armorHits = addHits;
        growForForm('MITHRIL');
      }
      const label =
        p.armorHits > addHits ? `MITHRIL WARD +${p.armorHits}!` : 'MITHRIL MAIL!';
      this.addScore(1000, item.x + 14, item.y, '#7dd3fc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#7dd3fc');
    } else if (item.kind === 'FEATHER_GWAIHIR') {
      this.sound.eagleFlap();
      if (p.form === 'EAGLE') {
        p.maxEagleFlaps = Math.min(7, p.maxEagleFlaps + 2);
      } else {
        p.form = 'EAGLE';
        p.maxEagleFlaps = 3;
        p.armorHits = 0;
        growForForm('EAGLE');
      }
      p.eagleFlaps = p.maxEagleFlaps;
      const label =
        p.maxEagleFlaps > 3 ? `GWAIHIR x${p.maxEagleFlaps} FLAPS!` : 'GWAIHIR WINGS!';
      this.addScore(1000, item.x + 14, item.y, '#fef3c7', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#fef3c7');
    } else if (item.kind === 'STING_BLADE') {
      this.sound.swordSlash();
      if (p.form === 'BLADE') {
        p.bladeLevel = Math.min(3, p.bladeLevel + 1);
      } else {
        p.form = 'BLADE';
        p.bladeLevel = 1;
        p.armorHits = 0;
        growForForm('BLADE');
      }
      p.slashCooldown = 0;
      p.slashTimer = 0;
      const label =
        p.bladeLevel === 1
          ? 'STING BLADE!'
          : p.bladeLevel === 2
            ? 'STING II! ELVEN WAVE!'
            : 'ANDURIL III! GRAND SLASH!';
      this.addScore(1000, item.x + 14, item.y, '#7dd3fc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#7dd3fc');
    } else if (item.kind === 'ENT_DRAUGHT') {
      this.sound.giantGrow();
      p.giantStacks = p.giantTimer > 0 ? Math.min(4, p.giantStacks + 1) : 1;
      p.giantTimer = Math.min(25, (p.giantTimer > 0 ? p.giantTimer : 0) + (p.giantTimer > 0 ? 8 : 10));
      const gDims = this.getGiantDimensions(p.giantStacks);
      if (p.width < gDims.width || p.height < gDims.height) {
        this.applyPlayerDimensions(gDims.width, gDims.height);
      }
      this.triggerShake(6 + p.giantStacks * 1.5, 0.28);
      const label =
        p.giantStacks === 1
          ? 'ENT-DRAUGHT!'
          : p.giantStacks === 2
            ? 'ENT x2! TITAN!'
            : p.giantStacks === 3
              ? 'ENT x3! COLOSSAL!'
              : 'ENT x4! WORLD-BREAKER!';
      this.addScore(1000, item.x + 14, item.y, '#84cc16', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#84cc16');
    } else if (item.kind === 'PHIAL_GALADRIEL') {
      this.sound.phialSpark();
      p.phialLevel = p.phialTimer > 0 ? Math.min(3, p.phialLevel + 1) : 1;
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.phialTimer = Math.min(
        34,
        (p.phialTimer > 0 ? p.phialTimer : 0) + Math.round((p.phialTimer > 0 ? 10 : 12) * samMult)
      );
      p.phialWispCooldown = 0;
      const label = p.phialLevel === 1 ? 'PHIAL OF LIGHT!' : `PHIAL x${p.phialLevel}! RADIANCE!`;
      this.addScore(1000, item.x + 14, item.y, '#e0f2fe', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#e0f2fe');
    } else if (item.kind === 'STARLIGHT_MAGNET') {
      this.sound.powerupCollect();
      p.magnetLevel = p.magnetTimer > 0 ? Math.min(3, p.magnetLevel + 1) : 1;
      p.magnetTimer = Math.min(36, (p.magnetTimer > 0 ? p.magnetTimer : 0) + (p.magnetTimer > 0 ? 12 : 15));
      const label = p.magnetLevel === 1 ? 'STARLIGHT!' : `STARLIGHT x${p.magnetLevel}! WIDE PULL!`;
      this.addScore(1000, item.x + 14, item.y, '#7dd3fc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#7dd3fc');
    } else if (item.kind === 'ONE_RING') {
      this.sound.powerupCollect();
      this.sound.startMusic('RING');
      const wasActive = p.ringTimer > 0;
      const hobbitBonus = this.selectedHero === 'HOBBIT' ? 2.5 : 0;
      p.ringTimer = Math.min(28, (wasActive ? p.ringTimer : 0) + (wasActive ? 8 : 11) + hobbitBonus);
      if (!wasActive) p.starCombo = 0;
      this.addScore(1000, item.x + 14, item.y, '#fbbf24', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, wasActive ? 'RING EXTENDED!' : 'ONE RING!', '#fbbf24');
    } else if (item.kind === 'STAR_EARENDIL') {
      this.sound.powerupCollect();
      this.sound.startMusic('RING');
      const wasActive = p.ringTimer > 0;
      p.ringTimer = Math.min(26, (wasActive ? p.ringTimer : 0) + (wasActive ? 8 : 11));
      if (!wasActive) p.starCombo = 0;
      this.addScore(1000, item.x + 14, item.y, '#fde047', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, wasActive ? 'STAR EXTENDED!' : 'STAR POWER!', '#fde047');
    } else if (item.kind === 'MIRUVOR_1UP') {
      this.lives++;
      this.sound.oneUp();
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
      } else if (p.sizeBonus < 3) {
        p.sizeBonus++;
        if (p.giantTimer <= 0) {
          const dims = this.getNormalDimensions(p.form, p.sizeBonus);
          this.applyPlayerDimensions(dims.width, dims.height);
        }
      }
      this.spawnFloatingLabel(item.x + 14, item.y, '1-UP', '#4ade80', 1.1, -56);
    } else if (item.kind === 'STAFF_WHITE') {
      this.sound.lightningCast();
      if (p.form === 'WIZARD_WHITE') {
        p.wizardLevel = Math.min(3, p.wizardLevel + 1);
      } else {
        p.form = 'WIZARD_WHITE';
        p.wizardLevel = 1;
        p.armorHits = 0;
        growForForm('WIZARD_WHITE');
      }
      const label =
        p.wizardLevel === 1
          ? 'WHITE STAFF!'
          : p.wizardLevel === 2
            ? 'WHITE STAFF II! TWIN BOLT!'
            : 'ISTARI LORD III! TRI-LIGHT!';
      this.addScore(1000, item.x + 14, item.y, '#fef08a', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#fef08a');
    } else if (item.kind === 'HORN_GONDOR') {
      this.sound.hornBlast();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.hornTimer = Math.min(
        32,
        (p.hornTimer > 0 ? p.hornTimer : 0) + Math.round((p.hornTimer > 0 ? 10 : 12) * samMult)
      );
      this.triggerShake(9.5, 0.34);
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      // Sonic blast clears enemy projectiles & knocks back/defeats nearby enemies!
      for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
        const pr = this.projectiles[pi];
        if (
          pr.kind === 'PLAYER_FIRE' ||
          pr.kind === 'PLAYER_ARROW' ||
          pr.kind === 'PLAYER_AXE' ||
          pr.kind === 'PLAYER_LIGHT' ||
          pr.kind === 'PLAYER_STING' ||
          pr.kind === 'PLAYER_PAN'
        ) {
          continue;
        }
        if (Math.hypot(pr.x - px, pr.y - py) <= 460) {
          this.spawnParticles(pr.x, pr.y, '#fde047', 6, 120, false);
          this.projectiles.splice(pi, 1);
        }
      }
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
        const dist = Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py);
        if (dist <= 420) {
          const dir = e.x + e.width / 2 >= px ? 1 : -1;
          if (this.isBossKind(e.kind)) {
            this.damageBoss(e, 2, dir, 'HORN BLAST!');
          } else {
            this.defeatEnemyByImpact(e, dir, 'SLAM');
          }
        }
      }
      this.addScore(1000, item.x + 14, item.y, '#fbbf24', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'HORN OF GONDOR!', '#fbbf24');
    } else if (item.kind === 'ATHELAS_HERB') {
      this.sound.athelasHeal();
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
      }
      p.athelasWard = Math.min(4, p.athelasWard + 1);
      p.invulnTimer = Math.max(p.invulnTimer, 1.2);
      this.addScore(1000, item.x + 14, item.y, '#34d399', '1000');
      this.spawnFloatingLabel(
        item.x + 14,
        item.y - 16,
        p.athelasWard === 1 ? 'KINGSFOIL WARD!' : `KINGSFOIL x${p.athelasWard}!`,
        '#34d399'
      );
    }
    this.pushParticles(createItemCollectParticles(item));
    this.emitHud(true);
  }

  private updateCoins(dt: number): void {
    const list = this.inSubArea ? this.subCoins : this.coins;
    const grid = this.activeGrid();
    const p = this.player;
    const px = p.x + p.width / 2;
    const py = p.y + p.height / 2;

    for (const c of list) {
      if (c.collected) continue;

      if (c.bouncing) {
        c.vy = Math.min(MAX_FALL_SPEED, (c.vy ?? 0) + GRAVITY * 0.65 * dt);
        c.x += (c.vx ?? 0) * dt;
        const prevB = c.y + 28;
        c.y += c.vy * dt;

        const maxWorldX = grid[0].length * TILE_SIZE - 32;
        if (c.x < this.cameraX) {
          c.x = this.cameraX;
          c.vx = Math.abs(c.vx ?? 0);
        } else if (c.x > maxWorldX) {
          c.x = maxWorldX;
          c.vx = -Math.abs(c.vx ?? 0);
        }

        const midCol = Math.max(0, Math.min(grid[0].length - 1, Math.floor((c.x + 16) / TILE_SIZE)));
        const botRow = Math.floor((c.y + 28) / TILE_SIZE);
        if (botRow >= 0 && botRow < GRID_ROWS) {
          const t = grid[botRow][midCol] as TileType;
          if (c.vy > 0 && (isSolidTile(t) || (isOneWayBridge(t) && prevB <= botRow * TILE_SIZE + 8))) {
            c.y = botRow * TILE_SIZE - 28;
            if (Math.abs(c.vy) > 95) {
              c.vy = -Math.abs(c.vy) * 0.52;
              c.vx = (c.vx ?? 0) * 0.82;
            } else {
              c.vy = 0;
              c.vx = 0;
              c.bouncing = false;
            }
          }
        }
      }

      let magnetized = false;
      if (p.magnetTimer > 0) {
        const cx = c.x + 16;
        const cy = c.y + 16;
        const dist = Math.hypot(px - cx, py - cy);
        const magnetRadius = 165 + Math.max(0, p.magnetLevel - 1) * 85;
        if (dist > 4 && dist <= magnetRadius) {
          magnetized = true;
          const pull = (360 + Math.max(0, p.magnetLevel - 1) * 110) * dt;
          c.x += ((px - cx) / dist) * pull;
          c.y += ((py - cy) / dist) * pull;
        }
      }

      if (
        p.x < c.x + 26 &&
        p.x + p.width > c.x + 6 &&
        p.y < c.y + 28 &&
        p.y + p.height > c.y + 4
      ) {
        c.collected = true;
        this.addCoin(c.x + 16, c.y);
        if (magnetized) {
          this.sound.magnetChime();
        }
        this.pushParticles(
          createCoinCollectParticles(c.x + 16, c.y + 16, this.level.biome === 'MORIA', magnetized)
        );
      }
    }
  }

  private updateProjectiles(dt: number): void {
    const grid = this.activeGrid();
    const p = this.player;

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (
        pr.kind === 'PLAYER_FIRE' ||
        pr.kind === 'PLAYER_ARROW' ||
        pr.kind === 'PLAYER_AXE' ||
        pr.kind === 'PLAYER_LIGHT' ||
        pr.kind === 'PLAYER_STING' ||
        pr.kind === 'PLAYER_PAN'
      ) {
        if (pr.kind === 'PLAYER_FIRE') {
          pr.vy = Math.min(MAX_FALL_SPEED, pr.vy + GRAVITY * 0.75 * dt);
        } else if (pr.kind === 'PLAYER_AXE' || pr.kind === 'PLAYER_PAN') {
          pr.vy = Math.min(MAX_FALL_SPEED, pr.vy + GRAVITY * 0.58 * dt);
        }
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;

        const col = Math.floor(pr.x / TILE_SIZE);
        const row = Math.floor((pr.y + pr.radius) / TILE_SIZE);
        const hitCol = Math.floor((pr.x + Math.sign(pr.vx) * pr.radius) / TILE_SIZE);
        const midRow = Math.floor(pr.y / TILE_SIZE);

        // Sting & Anduril blade waves slice right through cobwebs!
        if (pr.kind === 'PLAYER_STING' && grid[midRow]?.[hitCol] === TileType.WEB_SNARE) {
          grid[midRow][hitCol] = TileType.EMPTY;
          this.spawnParticles(hitCol * TILE_SIZE + 16, midRow * TILE_SIZE + 16, '#7dd3fc', 6, 95, false);
        }

        // Wall impact (Heavy Dwarven Axe, Cast-iron Pan & White Staff Lightning shatter bricks cleanly!)
        if (isSolidTile(grid[midRow]?.[hitCol])) {
          if (
            (pr.kind === 'PLAYER_AXE' || pr.kind === 'PLAYER_PAN' || pr.kind === 'PLAYER_LIGHT') &&
            grid[midRow]?.[hitCol] === TileType.BRICK
          ) {
            this.breakRockTile(hitCol, midRow);
          } else if (pr.kind !== 'PLAYER_AXE' && pr.kind !== 'PLAYER_PAN') {
            this.spawnParticles(
              pr.x,
              pr.y,
              pr.kind === 'PLAYER_LIGHT'
                ? '#fef08a'
                : pr.kind === 'PLAYER_STING'
                  ? '#7dd3fc'
                  : pr.kind === 'PLAYER_ARROW'
                    ? '#6ee7b7'
                    : '#f97316',
              6,
              100,
              false
            );
            this.projectiles.splice(i, 1);
            continue;
          }
        }
        // Floor bounce for Fireball (and single clang bounce for Shire Pan)
        if (pr.kind === 'PLAYER_FIRE' && pr.vy > 0 && isSolidTile(grid[row]?.[col])) {
          pr.y = row * TILE_SIZE - pr.radius;
          pr.vy = -290;
          pr.bounces++;
        } else if (pr.kind === 'PLAYER_PAN' && pr.vy > 0 && isSolidTile(grid[row]?.[col])) {
          if (pr.bounces < 1) {
            pr.y = row * TILE_SIZE - pr.radius;
            pr.vy = -230;
            pr.bounces++;
          } else {
            this.spawnParticles(pr.x, pr.y, '#94a3b8', 5, 90, false);
            this.projectiles.splice(i, 1);
            continue;
          }
        }

        // Enemy hit (PLAYER_LIGHT pierces normal enemies cleanly!)
        let hitEnemy = false;
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (
            pr.x + pr.radius > e.x &&
            pr.x - pr.radius < e.x + e.width &&
            pr.y + pr.radius > e.y &&
            pr.y - pr.radius < e.y + e.height
          ) {
            const isLight = pr.kind === 'PLAYER_LIGHT';
            if (isLight && e.hitFlashTimer && e.hitFlashTimer > 0) {
              continue;
            }
            if (!isLight) {
              hitEnemy = true;
            }
            this.spawnParticles(
              pr.x,
              pr.y,
              isLight
                ? '#fef08a'
                : pr.kind === 'PLAYER_STING'
                  ? '#7dd3fc'
                  : pr.kind === 'PLAYER_ARROW'
                    ? '#6ee7b7'
                    : pr.kind === 'PLAYER_AXE' || pr.kind === 'PLAYER_PAN'
                      ? '#e2e8f0'
                      : '#fb923c',
              7,
              110,
              false
            );
            const bossDmg = pr.kind === 'PLAYER_AXE' || pr.kind === 'PLAYER_PAN' || isLight ? 2 : 1;
            const hitMethod: DefeatMethod =
              pr.kind === 'PLAYER_FIRE' || isLight ? 'FIRE' : 'SLASH';
            if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.damageBoss(
                  e,
                  bossDmg,
                  Math.sign(pr.vx) || 1,
                  isLight
                    ? 'SMITE!'
                    : pr.kind === 'PLAYER_AXE'
                      ? 'CLEAVE!'
                      : pr.kind === 'PLAYER_PAN'
                        ? 'CLANG!'
                        : pr.kind === 'PLAYER_STING'
                          ? 'STING!'
                          : 'HIT!',
                  hitMethod
                );
              }
              hitEnemy = true;
              break;
            } else if (e.kind === 'TROLL' && e.hp > bossDmg) {
              this.damageHeavyEnemy(e, bossDmg, Math.sign(pr.vx) || 1, hitMethod);
              if (isLight) e.hitFlashTimer = 0.25;
              hitEnemy = true;
              break;
            } else {
              this.defeatEnemyByImpact(e, Math.sign(pr.vx) || 1, hitMethod);
              if (!isLight) break;
            }
          }
        }
        if (hitEnemy) {
          this.projectiles.splice(i, 1);
          continue;
        }
      } else {
        // Enemy Projectiles (slowed down when Phial of Galadriel is active!)
        const projDt = p.phialTimer > 0 ? dt * 0.52 : dt;
        if (
          pr.kind === 'ORC_AXE' ||
          pr.kind === 'GOLD_BAG' ||
          pr.kind === 'SILVER_SPOON' ||
          pr.kind === 'TROLL_BOULDER'
        ) {
          pr.vy += GRAVITY * (pr.kind === 'TROLL_BOULDER' ? 0.65 : 0.58) * projDt;
        }
        pr.x += pr.vx * projDt;
        pr.y += pr.vy * projDt;

        // Heavy Troll boulders shatter cleanly when striking solid ground
        if (pr.kind === 'TROLL_BOULDER' && pr.vy > 0) {
          const bCol = Math.floor(pr.x / TILE_SIZE);
          const bRow = Math.floor((pr.y + pr.radius) / TILE_SIZE);
          if (isSolidTile(grid[bRow]?.[bCol])) {
            this.sound.trollSlam();
            this.spawnParticles(pr.x, pr.y, '#a8a29e', 10, 140, true);
            this.projectiles.splice(i, 1);
            continue;
          }
        }

        // Phial of Galadriel Starlight Shield intercepts close hazard projectiles periodically
        if (p.phialTimer > 0 && p.phialWispCooldown <= 0) {
          const dist = Math.hypot(pr.x - (p.x + p.width / 2), pr.y - (p.y + p.height / 2));
          const wardRadius = 52 + Math.max(0, p.phialLevel - 1) * 26;
          if (dist <= wardRadius) {
            p.phialWispCooldown = Math.max(0.35, 1.1 - Math.max(0, p.phialLevel - 1) * 0.35);
            this.sound.phialSpark();
            this.addScore(50, pr.x, pr.y, '#e0f2fe', 'WARD!');
            this.spawnParticles(pr.x, pr.y, '#e0f2fe', 8, 120, false);
            this.projectiles.splice(i, 1);
            continue;
          }
        }

        if (
          !p.dead &&
          p.x < pr.x + pr.radius &&
          p.x + p.width > pr.x - pr.radius &&
          p.y < pr.y + pr.radius &&
          p.y + p.height > pr.y - pr.radius
        ) {
          const isFireProj = pr.kind === 'BALROG_FIRE' || pr.kind === 'SAURON_BOLT';
          if (isFireProj) {
            if (p.ringTimer <= 0 && p.invulnTimer <= 0) {
              this.destroyPlayerByFire(pr.x, pr.y);
            }
          } else if (p.ringTimer <= 0 && p.giantTimer <= 0) {
            this.hurtPlayer();
          }
          this.projectiles.splice(i, 1);
          continue;
        }
      }
    }
  }

  private updateEnemies(dt: number): void {
    if (this.inSubArea) return;
    const grid = this.activeGrid();
    const p = this.player;
    const eDt = p.phialTimer > 0 ? dt * 0.54 : dt;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.alive) continue;

      if (e.squished) {
        e.squishTimer -= dt;
        if (e.squishTimer <= 0) e.alive = false;
        continue;
      }

      // Only activate enemies near camera
      if (Math.abs(e.x - this.cameraX - VIEW_WIDTH / 2) > VIEW_WIDTH * 0.85 && !this.bossCollapseActive) {
        continue;
      }

      e.animTime += eDt;
      if (e.hitFlashTimer && e.hitFlashTimer > 0) {
        e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
      }

      if (e.kind === 'SPIDER') {
        const playerStandingOnPipe =
          Math.abs(p.x + p.width / 2 - (e.homeX + e.width / 2)) < 28 &&
          p.y + p.height <= e.homeY + 6;
        const cycle = (e.animTime * 1.1) % 3.4;
        let offset = 28;
        if (cycle < 1.2) offset = 28 - (cycle / 1.2) * 52;
        else if (cycle < 2.2) offset = -24;
        else offset = -24 + ((cycle - 2.2) / 1.2) * 52;

        if (playerStandingOnPipe && offset > 18) {
          e.y = e.homeY + 28;
        } else {
          e.y = e.homeY + offset;
        }
      } else if (e.kind === 'LAVA_SPARK') {
        const cycle = (e.animTime * 0.9) % 2.6;
        if (cycle < 1.4) {
          const tNorm = cycle / 1.4; // 0..1 parabola
          e.y = e.homeY + 24 - Math.sin(tNorm * Math.PI) * 185;
        } else {
          e.y = e.homeY + 40;
        }
      } else if (e.kind === 'NAZGUL_BAT') {
        e.x += e.vx * eDt;
        e.y = e.homeY + Math.sin(e.animTime * 4) * 26;
        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x > e.patrolMax) {
          e.x = e.patrolMax;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;
      } else if (e.kind === 'RINGWRAITH') {
        e.x += e.vx * eDt;
        e.y = e.homeY + Math.sin(e.animTime * 3.0) * 20;
        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x > e.patrolMax) {
          e.x = e.patrolMax;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = p.x < e.x ? -1 : 1;
        e.actionTimer -= eDt;
        if (e.actionTimer <= 0 && Math.abs(p.x - e.x) < 420) {
          e.actionTimer = 2.4 + Math.random() * 0.8;
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'SHADOW_BOLT',
            x: e.x + (e.facing > 0 ? e.width : 0),
            y: e.y + 18,
            vx: e.facing * 235,
            vy: Math.max(-75, Math.min(75, (p.y - e.y) * 0.4)),
            radius: 7,
            life: 2.4,
            bounces: 0,
          });
        }
      } else if (e.kind === 'BALROG' || e.kind === 'SAURON') {
        e.vy = Math.min(MAX_FALL_SPEED, e.vy + GRAVITY * 0.7 * eDt);
        e.x += e.vx * eDt;
        e.y += e.vy * eDt;
        e.facing = p.x < e.x ? -1 : 1;

        if (!this.bossCollapseActive) {
          if (e.patrolMin !== undefined && e.x < e.patrolMin) {
            e.x = e.patrolMin;
            e.vx = Math.abs(e.vx);
          } else if (e.patrolMax !== undefined && e.x + e.width > e.patrolMax) {
            e.x = e.patrolMax - e.width;
            e.vx = -Math.abs(e.vx);
          }
          // Floor check on bridge
          const botRow = Math.floor((e.y + e.height) / TILE_SIZE);
          const midCol = Math.floor((e.x + e.width / 2) / TILE_SIZE);
          if (isSolidTile(grid[botRow]?.[midCol])) {
            if (!e.onGround && e.vy > 210) {
              this.triggerShake(e.kind === 'SAURON' ? 4.5 : 3.5, 0.14);
            }
            e.y = botRow * TILE_SIZE - e.height;
            e.vy = 0;
            e.onGround = true;
          }
          e.actionTimer -= eDt;
          if (e.actionTimer <= 0) {
            const isSauron = e.kind === 'SAURON';
            e.actionTimer = e.phaseTwo
              ? (isSauron ? 0.95 : 1.1) + Math.random() * 0.65
              : (isSauron ? 1.45 : 1.6) + Math.random() * 0.95;
            if (e.onGround && Math.random() < (e.phaseTwo ? 0.54 : 0.45)) {
              e.vy = e.phaseTwo ? -440 : -385;
              e.onGround = false;
            } else {
              const projKind = isSauron ? 'SAURON_BOLT' : 'BALROG_FIRE';
              const projSpeed = isSauron ? 275 : 245;
              if (e.phaseTwo) {
                for (const vy of [-80, 0, 80]) {
                  this.projectiles.push({
                    id: this.nextEntityId++,
                    kind: projKind,
                    x: e.x + (e.facing > 0 ? e.width : 0),
                    y: e.y + 28,
                    vx: e.facing * (projSpeed + 20),
                    vy,
                    radius: isSauron ? 9 : 8,
                    life: 3.0,
                    bounces: 0,
                  });
                }
              } else {
                this.projectiles.push({
                  id: this.nextEntityId++,
                  kind: projKind,
                  x: e.x + (e.facing > 0 ? e.width : 0),
                  y: e.y + 28,
                  vx: e.facing * projSpeed,
                  vy: (Math.random() - 0.5) * 40,
                  radius: isSauron ? 9 : 8,
                  life: 3.0,
                  bounces: 0,
                });
              }
            }
          }
        }
        if (e.y > VIEW_HEIGHT + 80) {
          e.alive = false;
          this.defeatedEnemies++;
          this.sound.bossRoar();
          this.addScore(3000, e.x + e.width / 2, VIEW_HEIGHT - 64, '#fde047', '+3000');
        }
      } else {
        // Ground walkers & arena bosses
        e.vy = Math.min(MAX_FALL_SPEED, e.vy + GRAVITY * eDt);
        e.x += e.vx * eDt;

        const topR = Math.max(0, Math.floor((e.y + 4) / TILE_SIZE));
        const botR = Math.min(GRID_ROWS - 1, Math.floor((e.y + e.height - 4) / TILE_SIZE));

        if (e.vx > 0) {
          const rc = Math.floor((e.x + e.width) / TILE_SIZE);
          for (let r = topR; r <= botR; r++) {
            if (isSolidTile(grid[r]?.[rc])) {
              e.x = rc * TILE_SIZE - e.width - 0.01;
              e.vx = -Math.abs(e.vx);
              break;
            }
          }
        } else if (e.vx < 0) {
          const lc = Math.floor(e.x / TILE_SIZE);
          for (let r = topR; r <= botR; r++) {
            if (isSolidTile(grid[r]?.[lc])) {
              e.x = (lc + 1) * TILE_SIZE + 0.01;
              e.vx = Math.abs(e.vx);
              break;
            }
          }
        }

        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x > e.patrolMax) {
          e.x = e.patrolMax;
          e.vx = -Math.abs(e.vx);
        }
        if (e.vx !== 0) e.facing = e.vx > 0 ? 1 : -1;

        const prevB = e.y + e.height;
        e.y += e.vy * eDt;
        e.onGround = false;
        const lc = Math.max(0, Math.floor((e.x + 2) / TILE_SIZE));
        const rc = Math.min(grid[0].length - 1, Math.floor((e.x + e.width - 2) / TILE_SIZE));
        const br = Math.floor((e.y + e.height) / TILE_SIZE);
        if (br >= 0 && br < GRID_ROWS) {
          for (let c = lc; c <= rc; c++) {
            const t = grid[br][c] as TileType;
            if (isSolidTile(t) || (isOneWayBridge(t) && prevB <= br * TILE_SIZE + 6)) {
              e.y = br * TILE_SIZE - e.height;
              e.vy = 0;
              e.onGround = true;
              break;
            }
          }
        }

        // Static Biome Spike & Lava hazards affect enemies too
        if (e.alive && !e.squished) {
          const hCMin = Math.max(0, Math.floor((e.x + 4) / TILE_SIZE));
          const hCMax = Math.min(grid[0].length - 1, Math.floor((e.x + e.width - 4) / TILE_SIZE));
          const hRMin = Math.max(0, Math.floor((e.y + 4) / TILE_SIZE));
          const hRMax = Math.min(GRID_ROWS - 1, Math.floor((e.y + e.height - 1) / TILE_SIZE));
          let hitKind: 'SPIKE' | 'FIRE' | 'WATER' | null = null;
          for (let r = hRMin; r <= hRMax && !hitKind; r++) {
            for (let c = hCMin; c <= hCMax; c++) {
              const tile = grid[r]?.[c] as TileType;
              if (tile === TileType.SPIKE_TRAP) {
                const sx1 = c * TILE_SIZE + 5;
                const sx2 = (c + 1) * TILE_SIZE - 5;
                const sy1 = r * TILE_SIZE + 16;
                const sy2 = (r + 1) * TILE_SIZE;
                if (e.x + e.width > sx1 && e.x < sx2 && e.y + e.height > sy1 && e.y < sy2) {
                  hitKind = 'SPIKE';
                  break;
                }
              } else if (tile === TileType.LAVA_TOP || tile === TileType.LAVA_FILL) {
                hitKind = this.isWaterBiome() ? 'WATER' : 'FIRE';
                break;
              }
            }
          }
          if (hitKind) {
            this.applyEnvironmentalHazardToEnemy(e, hitKind, e.facing ? -e.facing : 1);
            if (!e.alive) continue;
          }
        }

        // Boss, Ranged & Special Enemy Patterns
        if (e.kind === 'WARG_RIDER') {
          const distX = Math.abs(p.x - e.x);
          e.actionTimer -= eDt;
          if (e.onGround && e.actionTimer <= 0 && distX < 250 && Math.abs(p.y - e.y) < 110) {
            const leapDir = p.x < e.x ? -1 : 1;
            e.vy = -315;
            e.vx = leapDir * 175;
            e.facing = leapDir as 1 | -1;
            e.onGround = false;
            e.actionTimer = 1.9;
          }
        } else if (e.kind === 'TROLL') {
          e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eDt;
          if (e.actionTimer <= 0 && Math.abs(p.x - e.x) < 380) {
            e.actionTimer = 2.6 + Math.random() * 0.9;
            if (e.onGround && Math.random() < 0.45) {
              e.vy = -270;
              e.onGround = false;
              this.sound.trollSlam();
              this.triggerShake(4, 0.14);
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'TROLL_BOULDER',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 12,
                vx: e.facing * 205,
                vy: -315,
                radius: 10,
                life: 2.8,
                bounces: 0,
              });
            }
          }
        } else if (e.kind === 'ARCHER') {
          e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eDt;
          if (e.actionTimer <= 0) {
            e.actionTimer = 2.2 + Math.random() * 0.8;
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'ORC_AXE',
              x: e.x + e.width / 2,
              y: e.y + 8,
              vx: e.facing * 175,
              vy: -320,
              radius: 7,
              life: 2.5,
              bounces: 0,
            });
          }
        } else if (e.kind === 'LOBELIA') {
          e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eDt;
          if (e.actionTimer <= 0) {
            e.actionTimer = e.phaseTwo ? 1.3 + Math.random() * 0.5 : 1.95 + Math.random() * 0.7;
            if (e.onGround && Math.random() < (e.phaseTwo ? 0.5 : 0.35)) {
              e.vy = e.phaseTwo ? -375 : -305;
              e.onGround = false;
            } else if (e.phaseTwo) {
              for (const mult of [0.72, 1.18]) {
                this.projectiles.push({
                  id: this.nextEntityId++,
                  kind: 'SILVER_SPOON',
                  x: e.x + e.width / 2,
                  y: e.y + 12,
                  vx: e.facing * 205 * mult,
                  vy: -345,
                  radius: 7,
                  life: 2.6,
                  bounces: 0,
                });
              }
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'SILVER_SPOON',
                x: e.x + e.width / 2,
                y: e.y + 12,
                vx: e.facing * 195,
                vy: -330,
                radius: 7,
                life: 2.6,
                bounces: 0,
              });
            }
          }
        } else if (e.kind === 'GIANT_SPIDER') {
          e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eDt;
          if (e.actionTimer <= 0) {
            e.actionTimer = e.phaseTwo ? 0.95 + Math.random() * 0.5 : 1.55 + Math.random() * 0.7;
            if (e.onGround && Math.random() < (e.phaseTwo ? 0.6 : 0.5)) {
              e.vy = e.phaseTwo ? -460 : -390;
              e.vx = e.facing * (e.phaseTwo ? 135 : 95);
              e.onGround = false;
            } else if (e.phaseTwo) {
              for (const vy of [-48, 48]) {
                this.projectiles.push({
                  id: this.nextEntityId++,
                  kind: 'SPIDER_WEB',
                  x: e.x + (e.facing > 0 ? e.width : 0),
                  y: e.y + 18,
                  vx: e.facing * 255,
                  vy,
                  radius: 8,
                  life: 2.6,
                  bounces: 0,
                });
              }
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'SPIDER_WEB',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 18,
                vx: e.facing * 235,
                vy: (Math.random() - 0.5) * 28,
                radius: 8,
                life: 2.6,
                bounces: 0,
              });
            }
          }
        } else if (e.kind === 'MASTER') {
          e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eDt;
          if (e.actionTimer <= 0) {
            e.actionTimer = e.phaseTwo ? 1.1 + Math.random() * 0.5 : 1.65 + Math.random() * 0.7;
            if (e.onGround && Math.random() < (e.phaseTwo ? 0.42 : 0.35)) {
              e.vy = e.phaseTwo ? -365 : -310;
              e.onGround = false;
            } else if (e.phaseTwo) {
              for (const mult of [0.75, 1.15]) {
                this.projectiles.push({
                  id: this.nextEntityId++,
                  kind: 'GOLD_BAG',
                  x: e.x + e.width / 2,
                  y: e.y + 16,
                  vx: e.facing * 195 * mult,
                  vy: -355,
                  radius: 8,
                  life: 2.6,
                  bounces: 0,
                });
              }
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'GOLD_BAG',
                x: e.x + e.width / 2,
                y: e.y + 16,
                vx: e.facing * 195,
                vy: -340,
                radius: 8,
                life: 2.6,
                bounces: 0,
              });
            }
          }
        } else if (e.kind === 'SARUMAN') {
          e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eDt;
          if (e.actionTimer <= 0) {
            e.actionTimer = e.phaseTwo ? 1.15 + Math.random() * 0.55 : 1.7 + Math.random() * 0.8;
            if (e.phaseTwo) {
              for (const vy of [-55, 55]) {
                this.projectiles.push({
                  id: this.nextEntityId++,
                  kind: 'SARUMAN_ORB',
                  x: e.x + (e.facing > 0 ? e.width : 0),
                  y: e.y + 16,
                  vx: e.facing * 255,
                  vy,
                  radius: 7,
                  life: 2.8,
                  bounces: 0,
                });
              }
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'SARUMAN_ORB',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 16,
                vx: e.facing * 235,
                vy: (Math.random() - 0.5) * 35,
                radius: 7,
                life: 2.8,
                bounces: 0,
              });
            }
          }
        }

        // Moving Shell knocks out other enemies!
        if (e.kind === 'URUK_SHELL' && e.shellMoving) {
          for (const other of this.enemies) {
            if (other.id === e.id || !other.alive || other.squished || other.kind === 'LAVA_SPARK') continue;
            if (
              e.x < other.x + other.width &&
              e.x + e.width > other.x &&
              e.y < other.y + other.height &&
              e.y + e.height > other.y
            ) {
              const shellDir = Math.sign(e.vx) || 1;
              if (this.isBossKind(other.kind)) {
                e.alive = false;
                this.damageBoss(other, 2, shellDir, 'SHELL HIT!');
              } else {
                e.shellCombo = (e.shellCombo ?? 0) + 1;
                if (e.shellCombo > SMB_SHELL_CHAIN.length) {
                  this.lives++;
                  this.sound.oneUp();
                  this.spawnFloatingLabel(other.x + other.width / 2, other.y, '1-UP', '#4ade80', 1.0, -56);
                  this.defeatEnemyByImpact(other, shellDir, 'SHELL', 0);
                  this.emitHud(true);
                } else {
                  const shellPts = SMB_SHELL_CHAIN[e.shellCombo - 1];
                  this.defeatEnemyByImpact(other, shellDir, 'SHELL', shellPts);
                }
              }
            }
          }
        }

        if (e.y > VIEW_HEIGHT + 40) {
          e.alive = false;
        }
      }

      // Player <-> Enemy collision
      if (!p.dead && e.alive && !e.squished) {
        const stompRangeX = p.x - 2 < e.x + e.width && p.x + p.width + 2 > e.x;
        const stompRangeY = p.y + 2 < e.y + e.height && p.y + p.height >= e.y - 2;
        if (stompRangeX && stompRangeY) {
          const isBoss = this.isBossKind(e.kind);

          if (p.ringTimer > 0) {
            if (isBoss) {
              p.vx = -p.facing * 200;
              p.vy = -240;
              this.damageBoss(e, 3, p.facing, 'SMASH!');
            } else {
              p.starCombo++;
              if (p.starCombo > SMB_STAR_CHAIN.length) {
                this.lives++;
                this.sound.oneUp();
                e.alive = false;
                this.defeatedEnemies++;
                this.spawnFloatingLabel(e.x + e.width / 2, e.y, '1-UP', '#4ade80', 1.0, -56);
                this.pushParticles(createEnemyDefeatParticles(e, 'STAR', p.facing));
                this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
                this.emitHud(true);
              } else {
                const pts = SMB_STAR_CHAIN[p.starCombo - 1];
                e.alive = false;
                this.defeatedEnemies++;
                this.sound.kick();
                this.addScore(pts, e.x + e.width / 2, e.y, '#fde047', String(pts));
                this.pushParticles(createEnemyDefeatParticles(e, 'STAR', p.facing));
                this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
              }
            }
            continue;
          }

          // Ent-draught Giant Crush!
          if (p.giantTimer > 0 && e.kind !== 'LAVA_SPARK') {
            if (isBoss) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                p.vx = -p.facing * 180;
                p.vy = -250;
                this.damageBoss(e, 2, p.facing, 'ENT CRUSH!');
              }
            } else {
              this.defeatEnemyByImpact(e, p.facing, 'GIANT');
            }
            continue;
          }

          // Rocket Ramming Impact
          if (p.rocketTimer > 0 && e.kind !== 'LAVA_SPARK') {
            if (isBoss) {
              p.rocketTimer = 0;
              p.vx = -p.facing * 220;
              p.vy = -260;
              p.invulnTimer = 0.6;
              this.damageBoss(e, 2, p.facing, 'BLAST!');
            } else {
              this.defeatEnemyByImpact(e, p.facing, 'ROCKET');
            }
            continue;
          }

          // Stationary Shell Kick
          if (e.kind === 'URUK_SHELL' && !e.shellMoving) {
            const kickDir = p.x + p.width / 2 < e.x + e.width / 2 ? 1 : -1;
            e.shellMoving = true;
            e.shellCombo = 0;
            e.vx = kickDir * 440;
            e.x += kickDir * 12;
            this.sound.kick();
            this.addScore(400, e.x + 12, e.y, '#fbbf24', '400');
            continue;
          }

          // Stomp Check (Balrog & Sauron cannot be foot-stomped)
          const canStomp =
            e.kind === 'GOBLIN' ||
            e.kind === 'URUK' ||
            e.kind === 'URUK_SHELL' ||
            e.kind === 'SPIDER' ||
            e.kind === 'ARCHER' ||
            e.kind === 'NAZGUL_BAT' ||
            e.kind === 'ALFRID' ||
            e.kind === 'WARG_RIDER' ||
            e.kind === 'BOMBER_ORC' ||
            e.kind === 'TROLL' ||
            e.kind === 'RINGWRAITH' ||
            e.kind === 'LOBELIA' ||
            e.kind === 'GIANT_SPIDER' ||
            e.kind === 'MASTER' ||
            e.kind === 'SARUMAN';
          const prevBottom = p.y + p.height - Math.max(0, p.vy) * dt;
          const stompZoneY = e.y + Math.max(18, e.height * 0.68);
          const descendingOrApex = p.vy >= -110 || p.slamming;
          const isStomping =
            canStomp &&
            descendingOrApex &&
            (p.slamming || p.y + p.height <= stompZoneY || prevBottom <= stompZoneY);

          if (isStomping) {
            p.stompCombo++;
            if (p.form === 'SPRING') {
              this.sound.springJump();
              p.vy = this.input.jump ? -535 : -390;
              p.airSpringsLeft = p.maxAirSprings;
              p.airSpringAvailable = true;
            } else {
              this.sound.stomp(p.stompCombo);
              p.vy = this.input.jump ? -460 : -320;
            }
            p.slamming = false;
            if (p.stompCombo > SMB_STOMP_CHAIN.length) {
              this.lives++;
              this.sound.oneUp();
              this.spawnFloatingLabel(e.x + e.width / 2, e.y, '1-UP', '#4ade80', 1.0, -56);
              this.emitHud(true);
            } else {
              const comboPts = SMB_STOMP_CHAIN[p.stompCombo - 1];
              this.addScore(comboPts, e.x + e.width / 2, e.y, '#fef08a', String(comboPts));
            }

            if (e.kind === 'GOBLIN') {
              e.squished = true;
              e.squishTimer = 0.45;
              e.vx = 0;
              this.defeatedEnemies++;
              this.pushParticles(createEnemyDefeatParticles(e, 'STOMP'));
              this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
            } else if (e.kind === 'URUK') {
              this.pushParticles(createEnemyDefeatParticles(e, 'CRACK'));
              e.kind = 'URUK_SHELL';
              e.height = 24;
              e.y += 16;
              e.vx = 0;
              e.shellMoving = false;
              e.shellCombo = 0;
              this.defeatedEnemies++;
              this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
            } else if (e.kind === 'URUK_SHELL') {
              e.shellMoving = false;
              e.shellCombo = 0;
              e.vx = 0;
              this.pushParticles(createEnemyDefeatParticles(e, 'CRACK'));
            } else if (e.kind === 'TROLL') {
              this.damageHeavyEnemy(e, 1, p.facing, 'STOMP');
            } else if (e.kind === 'BOMBER_ORC') {
              this.defeatEnemyByImpact(e, p.facing, 'STOMP', 0);
            } else if (this.isBossKind(e.kind)) {
              this.damageBoss(e, 1, p.facing, 'STOMP!');
            } else {
              e.alive = false;
              this.defeatedEnemies++;
              if (e.kind === 'ALFRID') {
                this.addCoin(e.x + e.width / 2, e.y);
              }
              this.pushParticles(createEnemyDefeatParticles(e, 'STOMP'));
              this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
            }
          } else {
            // Side-contact hurtbox is slightly inset so grazing upper/outer corners doesn't punish unfairly
            const sideHitX = p.x + 5 < e.x + e.width - 3 && p.x + p.width - 5 > e.x + 3;
            const sideHitY = p.y + 4 < e.y + e.height - 2 && p.y + p.height - 2 > e.y + 3;
            if (sideHitX && sideHitY) {
              if (e.kind === 'LAVA_SPARK') {
                if (p.invulnTimer <= 0) {
                  this.destroyPlayerByFire(e.x + e.width / 2, e.y + e.height / 2);
                }
              } else if (!(isBoss && e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.hurtPlayer();
              }
            }
          }
        }
      }
    }
  }

  private updateHazards(dt: number): void {
    if (this.inSubArea) return;
    const p = this.player;
    const hDt = p.phialTimer > 0 ? dt * 0.54 : dt;

    for (const h of this.hazards) {
      h.animTime += hDt;

      if (h.kind === 'TRAP_SPIKE') {
        const cycle = (h.animTime + h.cycleOffset) % 2.8;
        if (cycle < 1.5) {
          h.activeFactor = 0;
          h.warning = false;
        } else if (cycle < 2.05) {
          h.activeFactor = 0.24;
          h.warning = true;
        } else {
          h.activeFactor = 1;
          h.warning = false;
        }

        if (h.activeFactor >= 0.9) {
          if (
            !p.dead &&
            p.ringTimer <= 0 &&
            p.giantTimer <= 0 &&
            p.slashTimer <= 0 &&
            p.invulnTimer <= 0 &&
            p.x + p.width > h.x + 5 &&
            p.x < h.x + h.width - 5 &&
            p.y + p.height > h.y + 8 &&
            p.y < h.y + h.height
          ) {
            this.hurtPlayer();
            if (!p.dead) p.vy = -310;
          }

          for (const e of this.enemies) {
            if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
            if (Math.abs(e.x - this.cameraX - VIEW_WIDTH / 2) > VIEW_WIDTH * 0.85) continue;
            if (
              e.x + e.width > h.x + 5 &&
              e.x < h.x + h.width - 5 &&
              e.y + e.height > h.y + 8 &&
              e.y < h.y + h.height
            ) {
              this.applyEnvironmentalHazardToEnemy(e, 'SPIKE', e.facing ? -e.facing : 1);
            }
          }
        }
      } else if (h.kind === 'FIRE_JET') {
        const cycle = (h.animTime + h.cycleOffset) % 3.2;
        if (cycle < 1.8) {
          h.activeFactor = 0;
          h.warning = false;
        } else if (cycle < 2.45) {
          h.activeFactor = 0.2;
          h.warning = true;
        } else {
          h.activeFactor = 1;
          h.warning = false;
          if (Math.random() < 0.35 && Math.abs(h.x - (this.cameraX + VIEW_WIDTH / 2)) < VIEW_WIDTH) {
            this.spawnParticles(h.x + h.width / 2, h.y - 44, '#fb923c', 1, 90, false);
          }
        }

        if (h.activeFactor >= 0.85) {
          if (
            !p.dead &&
            p.ringTimer <= 0 &&
            p.invulnTimer <= 0 &&
            p.x + p.width > h.x + 6 &&
            p.x < h.x + h.width - 6 &&
            p.y + p.height > h.y - 64 &&
            p.y < h.y - 2
          ) {
            this.destroyPlayerByFire(h.x + h.width / 2, h.y - 28);
          }

          for (const e of this.enemies) {
            if (!e.alive || e.squished || e.kind === 'LAVA_SPARK' || e.kind === 'BALROG') continue;
            if (Math.abs(e.x - this.cameraX - VIEW_WIDTH / 2) > VIEW_WIDTH * 0.85) continue;
            if (
              e.x + e.width > h.x + 6 &&
              e.x < h.x + h.width - 6 &&
              e.y + e.height > h.y - 64 &&
              e.y < h.y - 2
            ) {
              this.applyEnvironmentalHazardToEnemy(e, 'FIRE', e.facing ? -e.facing : 1);
            }
          }
        }
      } else if (h.kind === 'SAW_BLADE') {
        h.x += h.vx * hDt;
        if (h.patrolMin !== undefined && h.x < h.patrolMin) {
          h.x = h.patrolMin;
          h.vx = Math.abs(h.vx);
        } else if (h.patrolMax !== undefined && h.x > h.patrolMax) {
          h.x = h.patrolMax;
          h.vx = -Math.abs(h.vx);
        }

        if (
          !p.dead &&
          p.ringTimer <= 0 &&
          p.giantTimer <= 0 &&
          p.slashTimer <= 0 &&
          p.invulnTimer <= 0
        ) {
          if (
            p.x + p.width > h.x + 5 &&
            p.x < h.x + h.width - 5 &&
            p.y + p.height > h.y + 5 &&
            p.y < h.y + h.height - 4
          ) {
            this.hurtPlayer();
            if (!p.dead) p.vy = -320;
          }
        }
      }
    }
  }

  private applyEnvironmentalHazardToEnemy(
    e: EnemyEntity,
    hazardType: 'SPIKE' | 'FIRE' | 'WATER',
    hitDir: number
  ): void {
    if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') return;
    if (hazardType === 'FIRE' && e.kind === 'BALROG') return;

    if (hazardType === 'WATER') {
      e.alive = false;
      this.defeatedEnemies++;
      this.pushParticles(createWaterSplashParticles(e.x + e.width / 2, e.y + e.height / 2));
      this.addScore(100, e.x + e.width / 2, e.y, '#7dd3fc', '100');
      return;
    }

    if (this.isBossKind(e.kind)) {
      if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
        e.vy = -250;
        this.damageBoss(
          e,
          1,
          hitDir,
          hazardType === 'FIRE' ? 'SCORCHED!' : 'SPIKED!',
          hazardType === 'FIRE' ? 'FIRE' : 'SLAM'
        );
      }
      return;
    }

    const onScreen =
      e.x + e.width >= this.cameraX - 24 && e.x <= this.cameraX + VIEW_WIDTH + 24;
    if (onScreen) {
      this.defeatEnemyByImpact(e, hitDir, hazardType === 'FIRE' ? 'FIRE' : 'SLAM');
    } else {
      e.alive = false;
    }
  }

  private registerEnemyDefeatCombo(x: number, y: number): void {
    this.killCombo++;
    this.killComboTimer = 2.8;
    if (this.killCombo >= 3) {
      const label =
        this.killCombo >= 6
          ? `${this.killCombo}x FELLOWSHIP!`
          : this.killCombo >= 4
            ? `${this.killCombo}x RAMPAGE!`
            : `${this.killCombo}x STREAK!`;
      this.spawnFloatingLabel(x, y - 6, label, '#38bdf8', 0.8);
    }
    if (this.killCombo === 5 || this.killCombo === 8) {
      this.sound.comboMilestone();
      for (const vx of [-125, 0, 125]) {
        this.coins.push({
          id: this.nextEntityId++,
          x: x - 16,
          y: Math.min(y, VIEW_HEIGHT - 80),
          collected: false,
          bobOffset: vx * 0.01,
          vx,
          vy: -290 - Math.random() * 50,
          bouncing: true,
        });
      }
    }
  }

  private spawnBossCoinFountain(e: EnemyEntity): void {
    const count = e.kind === 'SAURON' || e.kind === 'BALROG' ? 8 : 6;
    const cx = e.x + e.width / 2 - 16;
    const cy = e.y + e.height * 0.35;
    for (let i = 0; i < count; i++) {
      const ratio = count > 1 ? i / (count - 1) - 0.5 : 0;
      this.coins.push({
        id: this.nextEntityId++,
        x: cx,
        y: cy,
        collected: false,
        bobOffset: i * 0.6,
        vx: ratio * 310 + (Math.random() - 0.5) * 40,
        vy: -310 - Math.random() * 130,
        bouncing: true,
      });
    }
  }

  private damageBoss(
    e: EnemyEntity,
    amount: number,
    hitDir: number,
    label = 'HIT!',
    defeatMethod: DefeatMethod = 'FIRE'
  ): void {
    e.hp = Math.max(0, e.hp - amount);
    e.hitFlashTimer = 0.24;
    this.sound.kick();
    this.triggerShake(8, 0.25);
    this.hitStopTimer = Math.max(this.hitStopTimer, e.hp <= 0 ? 0.08 : 0.045);
    this.addScore(150 * amount, e.x + e.width / 2, e.y, '#fb923c', label);

    if (!e.phaseTwo && e.hp > 0 && e.hp <= Math.ceil(e.maxHp / 2)) {
      e.phaseTwo = true;
      e.vx = Math.sign(e.vx || -1) * Math.abs(e.vx) * 1.35;
      this.sound.bossRoar();
      this.triggerShake(10, 0.36);
      this.hitStopTimer = Math.max(this.hitStopTimer, 0.065);
      this.floatingTexts.push({
        x: e.x + e.width / 2,
        y: e.y - 18,
        vy: -48,
        text: 'ENRAGED!',
        color: '#f97316',
        life: 1.0,
        maxLife: 1.0,
      });
      this.spawnParticles(e.x + e.width / 2, e.y + e.height / 2, '#f97316', 14, 160, false);

      if (e.kind === 'SARUMAN') {
        this.enemies.push({
          id: this.nextEntityId++,
          kind: 'URUK',
          x: e.x - e.facing * 42,
          y: 11 * TILE_SIZE,
          vx: e.facing * 64,
          vy: -140,
          width: 26,
          height: 40,
          facing: e.facing,
          alive: true,
          squished: false,
          squishTimer: 0,
          shellMoving: false,
          onGround: false,
          animTime: 0,
          homeX: e.x,
          homeY: 11 * TILE_SIZE,
          actionTimer: 1,
          hp: 1,
          maxHp: 1,
          phaseTwo: false,
        });
      }
    }

    if (e.hp <= 0) {
      this.defeatEnemyByImpact(e, hitDir, defeatMethod);
    } else {
      this.pushParticles(createEnemyDefeatParticles(e, 'CRACK'));
      this.emitHud(true);
    }
  }

  private isWaterBiome(): boolean {
    return (
      this.level.biome === 'SHIRE' ||
      this.level.biome === 'MIRKWOOD' ||
      this.level.biome === 'LAKETOWN'
    );
  }

  private getImmersedLiquidRow(): number | null {
    const p = this.player;
    const grid = this.activeGrid();
    const colsCount = grid[0]?.length ?? 0;
    if (colsCount === 0) return null;

    const isLiquid = (tile: TileType | undefined): boolean =>
      tile === TileType.LAVA_TOP || tile === TileType.LAVA_FILL;

    // Require player's full body span (within a 2px edge tolerance) to be inside liquid columns
    const leftEdgeX = p.x + 2;
    const rightEdgeX = p.x + p.width - 2;
    const cLeft = Math.floor(leftEdgeX / TILE_SIZE);
    const cRight = Math.floor(rightEdgeX / TILE_SIZE);
    if (cLeft < 0 || cRight >= colsCount) return null;

    const playerBottom = p.y + p.height;
    const startRow = Math.max(0, Math.floor((p.y + p.height * 0.5) / TILE_SIZE));
    const endRow = Math.min(GRID_ROWS - 1, Math.floor((playerBottom - 1) / TILE_SIZE));

    for (let r = startRow; r <= endRow; r++) {
      let allLiquid = true;
      let hasSurfaceTile = false;
      for (let c = cLeft; c <= cRight; c++) {
        const tile = grid[r]?.[c] as TileType | undefined;
        if (!isLiquid(tile)) {
          allLiquid = false;
          break;
        }
        if (tile === TileType.LAVA_TOP) {
          hasSurfaceTile = true;
        }
      }
      if (!allLiquid) continue;

      // Liquid surface is drawn at r * TILE_SIZE + 6; require sinking clearly past the surface
      const minSubmergeOffset = hasSurfaceTile ? 16 : 6;
      if (playerBottom >= r * TILE_SIZE + minSubmergeOffset) {
        return r;
      }
    }
    return null;
  }

  private isBreakableRockTile(col: number, row: number, tile: TileType): boolean {
    if (tile === TileType.BRICK) return true;
    if (tile === TileType.STONE_STEP) {
      return (
        !this.inSubArea &&
        row >= 2 &&
        row <= 12 &&
        col * TILE_SIZE < this.level.goalX - TILE_SIZE * 3
      );
    }
    return false;
  }

  private breakRockTile(col: number, row: number): void {
    const grid = this.activeGrid();
    if (!grid[row]?.[col]) return;
    grid[row][col] = TileType.EMPTY;
    this.sound.brickBreak();
    this.addScore(
      50,
      col * TILE_SIZE + TILE_SIZE / 2,
      row * TILE_SIZE + 4,
      '#fde047',
      '50'
    );
    this.pushParticles(
      createRockBreakParticles(
        col * TILE_SIZE + TILE_SIZE / 2,
        row * TILE_SIZE + TILE_SIZE / 2,
        this.level.biome
      )
    );
  }

  private triggerBomberExplosion(e: EnemyEntity): void {
    const cx = e.x + e.width / 2;
    const cy = e.y + e.height / 2;
    this.sound.explosion(false);
    this.triggerShake(8, 0.28);
    this.pushParticles(createFireExplosionParticles(cx, cy, 1.25));
    this.spawnFloatingLabel(cx, e.y - 18, 'POWDER BLAST!', '#fde047');

    const grid = this.activeGrid();
    const cMin = Math.max(0, Math.floor((cx - 72) / TILE_SIZE));
    const cMax = Math.min(grid[0].length - 1, Math.floor((cx + 72) / TILE_SIZE));
    const rMin = Math.max(0, Math.floor((cy - 72) / TILE_SIZE));
    const rMax = Math.min(GRID_ROWS - 1, Math.floor((cy + 72) / TILE_SIZE));
    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        const tile = grid[r]?.[c] as TileType;
        if (this.isBreakableRockTile(c, r, tile)) {
          this.breakRockTile(c, r);
        }
      }
    }

    for (const other of this.enemies) {
      if (other.id === e.id || !other.alive || other.squished || other.kind === 'LAVA_SPARK') continue;
      if (Math.hypot(other.x + other.width / 2 - cx, other.y + other.height / 2 - cy) <= 92) {
        const dir = other.x + other.width / 2 >= cx ? 1 : -1;
        if (this.isBossKind(other.kind)) {
          if (!(other.hitFlashTimer && other.hitFlashTimer > 0)) {
            this.damageBoss(other, 1, dir, 'BLAST!');
          }
        } else {
          this.defeatEnemyByImpact(other, dir, 'FIRE');
        }
      }
    }
  }

  private damageHeavyEnemy(e: EnemyEntity, amount: number, dir: number, method: DefeatMethod): void {
    e.hp = Math.max(0, e.hp - amount);
    e.hitFlashTimer = 0.24;
    if (e.hp > 0) {
      this.sound.trollSlam();
      this.triggerShake(4.2, 0.14);
      this.pushParticles(createEnemyDefeatParticles(e, 'CRACK', dir));
      this.spawnFloatingLabel(e.x + e.width / 2, e.y - 16, `${e.hp} HP`, '#fbbf24');
      return;
    }
    this.defeatEnemyByImpact(e, dir, method, method === 'STOMP' ? 0 : undefined);
  }

  private enemyImpactScore(kind: EnemyEntity['kind']): number {
    switch (kind) {
      case 'GOBLIN':
        return 100;
      case 'BOMBER_ORC':
        return 400;
      case 'ALFRID':
        return 500;
      case 'RINGWRAITH':
        return 800;
      case 'TROLL':
        return 1000;
      case 'LOBELIA':
      case 'GIANT_SPIDER':
      case 'MASTER':
      case 'SARUMAN':
      case 'BALROG':
      case 'SAURON':
        return 5000;
      default:
        return 200;
    }
  }

  private defeatEnemyByImpact(
    e: EnemyEntity,
    dir: number,
    method: DefeatMethod = 'FIRE',
    customPoints?: number
  ): void {
    e.alive = false;
    this.defeatedEnemies++;
    const isBoss = this.isBossKind(e.kind);
    if (method === 'FIRE') {
      this.sound.explosion(isBoss);
      this.triggerShake(isBoss ? 15 : 6.8, isBoss ? 0.48 : 0.24);
    } else {
      this.sound.kick();
    }
    const pts = customPoints !== undefined ? customPoints : this.enemyImpactScore(e.kind);
    if (isBoss) {
      this.sound.bossRoar();
      this.triggerShake(13, 0.45);
      this.hitStopTimer = Math.max(this.hitStopTimer, 0.08);
      if (pts > 0) {
        this.addScore(pts, e.x + e.width / 2, e.y, '#fde047', String(pts));
      }
      this.pushParticles(createEnemyDefeatParticles(e, method, dir));
      this.spawnBossCoinFountain(e);
      this.emitHud(true);
    } else if (e.kind === 'BOMBER_ORC') {
      if (pts > 0) {
        this.addScore(pts, e.x + e.width / 2, e.y, '#fde047', String(pts));
      }
      this.pushParticles(createEnemyDefeatParticles(e, method, dir));
      this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
      this.triggerBomberExplosion(e);
    } else if (e.kind === 'TROLL') {
      this.sound.trollSlam();
      this.triggerShake(7.5, 0.24);
      if (pts > 0) {
        this.addScore(pts, e.x + e.width / 2, e.y, '#fbbf24', String(pts));
      }
      this.spawnFloatingLabel(e.x + e.width / 2, e.y - 16, 'TROLL SLAIN!', '#fbbf24');
      this.pushParticles(createEnemyDefeatParticles(e, method, dir));
      for (const vx of [-110, 0, 110]) {
        this.coins.push({
          id: this.nextEntityId++,
          x: e.x + e.width / 2 - 14,
          y: e.y + 8,
          collected: false,
          bobOffset: vx * 0.01,
          vx,
          vy: -280,
          bouncing: true,
        });
      }
      this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
    } else if (e.kind === 'ALFRID') {
      this.addCoin(e.x + e.width / 2, e.y);
      if (pts > 0) {
        this.addScore(pts, e.x + e.width / 2, e.y - 14, '#fbbf24', String(pts));
      }
      this.pushParticles(createEnemyDefeatParticles(e, method, dir));
      this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 24);
    } else {
      if (pts > 0) {
        this.addScore(
          pts,
          e.x + e.width / 2,
          e.y,
          method === 'FIRE' ? '#fde047' : '#fef08a',
          String(pts)
        );
      }
      this.pushParticles(createEnemyDefeatParticles(e, method, dir));
      this.registerEnemyDefeatCombo(e.x + e.width / 2, e.y - 14);
    }
  }

  private hurtPlayer(): void {
    const p = this.player;
    if (p.invulnTimer > 0 || p.ringTimer > 0 || p.dead) return;
    this.tookDamageThisStage = true;

    if (p.athelasWard > 0) {
      p.athelasWard--;
      p.invulnTimer = 1.65;
      this.sound.athelasHeal();
      this.triggerShake(6, 0.22);
      this.damageFlashTimer = 0.16;
      this.spawnParticles(p.x + p.width / 2, p.y + p.height / 2, '#34d399', 14, 150, false);
      this.floatingTexts.push({
        x: p.x + p.width / 2,
        y: p.y - 10,
        vy: -42,
        text: p.athelasWard > 0 ? 'KINGSFOIL SAVED!' : 'LAST WARD USED!',
        color: '#34d399',
        life: 0.85,
        maxLife: 0.85,
      });
      this.emitHud(true);
      return;
    }

    if (p.form === 'MITHRIL' && p.armorHits > 0) {
      p.armorHits--;
      p.invulnTimer = 1.6;
      this.sound.armorBreak();
      this.triggerShake(8, 0.28);
      this.damageFlashTimer = 0.2;
      this.spawnParticles(p.x + p.width / 2, p.y + p.height / 2, '#7dd3fc', 10, 140, false);
      if (p.armorHits <= 0) {
        p.form = 'LEMBAS';
      }
      this.floatingTexts.push({
        x: p.x + p.width / 2,
        y: p.y - 10,
        vy: -42,
        text: p.armorHits > 0 ? 'WARD HELD!' : 'WARD BROKEN',
        color: '#7dd3fc',
        life: 0.75,
        maxLife: 0.75,
      });
      this.emitHud(true);
      return;
    }

    if (p.sizeBonus > 0) {
      p.sizeBonus--;
      if (p.giantTimer <= 0) {
        const dims = this.getNormalDimensions(p.form, p.sizeBonus);
        this.applyPlayerDimensions(dims.width, dims.height);
      }
      p.slamming = false;
      p.rocketTimer = 0;
      p.invulnTimer = 1.8;
      this.sound.hurt();
      this.triggerShake(7.5, 0.24);
      this.damageFlashTimer = 0.2;
      this.floatingTexts.push({
        x: p.x + p.width / 2,
        y: p.y - 10,
        vy: -42,
        text: 'SHRUNK!',
        color: '#4ade80',
        life: 0.75,
        maxLife: 0.75,
      });
      this.emitHud(true);
      return;
    }

    if (p.form !== 'HALFLING') {
      p.form = 'HALFLING';
      p.istariLevel = 1;
      p.maxAirSprings = 1;
      p.airSpringsLeft = 0;
      p.rocketLevel = 1;
      p.rocketAirLeft = 0;
      p.maxEagleFlaps = 3;
      p.bladeLevel = 1;
      p.wizardLevel = 1;
      if (p.giantTimer <= 0) {
        this.applyPlayerDimensions(24, 28);
      }
      p.slamming = false;
      p.rocketTimer = 0;
      p.invulnTimer = 2.0;
      this.sound.hurt();
      this.triggerShake(9.5, 0.32);
      this.damageFlashTimer = 0.24;
      this.emitHud(true);
    } else {
      this.killPlayer();
    }
  }

  private killPlayer(): void {
    const p = this.player;
    if (p.dead) return;
    this.tookDamageThisStage = true;
    p.dead = true;
    p.exploded = false;
    p.deathTimer = 1.6;
    p.vx = 0;
    p.vy = -460;
    this.sound.death();
    this.triggerShake(11.5, 0.38);
    this.damageFlashTimer = 0.3;
  }

  private drownPlayerInWater(splashX?: number, splashY?: number): void {
    const p = this.player;
    if (p.dead) return;
    this.tookDamageThisStage = true;
    p.dead = true;
    p.exploded = false;
    p.deathTimer = 1.45;
    p.vx = 0;
    p.vy = -250;
    const cx = splashX ?? p.x + p.width / 2;
    const cy = splashY ?? p.y + p.height;
    this.sound.stopMusic();
    this.sound.floodWave();
    this.sound.death(0.2);
    this.pushParticles(createWaterSplashParticles(cx, cy));
    this.floatingTexts.push({
      x: cx,
      y: cy - 16,
      vy: -44,
      text: 'SPLASH!',
      color: '#7dd3fc',
      life: 0.9,
      maxLife: 0.9,
    });
  }

  private destroyPlayerByFire(blastX?: number, blastY?: number): void {
    const p = this.player;
    if (p.dead) return;
    this.tookDamageThisStage = true;
    p.dead = true;
    p.exploded = true;
    p.deathTimer = 1.65;
    p.vx = 0;
    p.vy = 0;
    const cx = blastX !== undefined ? (blastX + p.x + p.width / 2) / 2 : p.x + p.width / 2;
    const cy = blastY !== undefined ? (blastY + p.y + p.height / 2) / 2 : p.y + p.height / 2;
    this.sound.stopMusic();
    this.sound.explosion(true);
    this.sound.death(0.32);
    this.triggerShake(16, 0.55);
    this.damageFlashTimer = 0.48;
    this.hitStopTimer = 0.08;
    this.pushParticles(createFireExplosionParticles(cx, cy, 1.55));
    this.floatingTexts.push({
      x: cx,
      y: cy - 16,
      vy: -56,
      text: 'KABOOM!',
      color: '#fde047',
      life: 1.05,
      maxLife: 1.05,
    });
  }

  private updateCamera(): void {
    const gridWidth = this.activeGrid()[0].length * TILE_SIZE;
    const targetCam = this.player.x - VIEW_WIDTH * 0.36;
    const clamped = Math.max(0, Math.min(targetCam, gridWidth - VIEW_WIDTH));
    // Classic SMB camera mostly scrolls forward (allow gentle slight backtrack of 60px)
    if (this.inSubArea) {
      this.cameraX = clamped;
    } else {
      this.cameraX = Math.max(this.cameraX - 0.5, clamped);
    }
  }

  private render(): void {
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0 && this.shakeDuration > 0) {
      const decay = Math.pow(this.shakeTimer / this.shakeDuration, 0.75);
      const amp = this.shakeIntensity * decay;
      shakeX = Math.round((Math.random() * 2 - 1) * amp);
      shakeY = Math.round((Math.random() * 2 - 1) * amp);
    }

    const crumbleShakeTiles = new Set<string>();
    for (const [k, entry] of this.crumblingTiles.entries()) {
      if (entry.state === 'SHAKING') crumbleShakeTiles.add(k);
    }

    const pipeWarpLabels: Array<{ x: number; y: number; label: string }> = [];
    const pipeHints: Array<{ x: number; y: number; standingOn: boolean }> = [];
    if (this.level.pipeWarps) {
      for (const w of this.level.pipeWarps) {
        if (this.inSubArea && !w.toSubArea && w.label) {
          pipeWarpLabels.push({
            x: (w.col + 1) * TILE_SIZE,
            y: w.row * TILE_SIZE - 10,
            label: w.label,
          });
        }
        if (w.toSubArea !== this.inSubArea) {
          const pipeLeft = w.col * TILE_SIZE;
          const pipeRight = (w.col + 2) * TILE_SIZE;
          const pipeTop = w.row * TILE_SIZE;
          const standingOn =
            this.player.onGround &&
            this.player.x + this.player.width > pipeLeft + 2 &&
            this.player.x < pipeRight - 2 &&
            Math.abs(this.player.y + this.player.height - pipeTop) <= 6;
          pipeHints.push({
            x: (w.col + 1) * TILE_SIZE,
            y: pipeTop - 8,
            standingOn,
          });
        }
      }
    }

    const nearbyEnemy = this.enemies.some(
      (e) =>
        e.alive &&
        !e.squished &&
        Math.hypot(e.x + e.width / 2 - (this.player.x + this.player.width / 2), e.y - this.player.y) < 220
    );

    renderGame(this.ctx, {
      level: this.level,
      tiles: this.activeGrid(),
      inSubArea: this.inSubArea,
      hero: this.selectedHero,
      cameraX: this.cameraX,
      time: this.elapsedTime,
      player: this.player,
      enemies: this.enemies,
      hazards: this.hazards,
      items: this.items,
      coins: this.inSubArea ? this.subCoins : this.coins,
      projectiles: this.projectiles,
      platforms: this.platforms,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      bumpingTiles: this.bumpingTiles,
      crumbleShakeTiles,
      floodWaveX: this.floodWaveX,
      dragonShadowX: this.dragonShadowX,
      pipeWarpLabels,
      pipeHints,
      nearbyEnemy,
      stageBannerAlpha:
        !this.inSubArea && this.stageBannerTimer > 0
          ? Math.min(1, this.stageBannerTimer * 1.4)
          : 0,
      checkpoint: this.checkpoint,
      goalBannerY: this.goalBannerY,
      beaconLit: this.beaconLit,
      goalSequenceActive: this.goalSequenceActive,
      goalSequenceTimer: this.goalSequenceTimer,
      blackArrowPos: this.blackArrowPos,
      smaugStruck: this.smaugStruck,
      shakeX,
      shakeY,
      damageFlash: this.damageFlashTimer,
    });
  }

  private getActiveBoss(): ActiveBossHud | null {
    if (this.inSubArea) return null;
    if (this.gameState !== 'PLAYING' && this.gameState !== 'PAUSED') return null;

    for (const e of this.enemies) {
      if (!e.alive || !this.isBossKind(e.kind)) continue;
      if (e.x >= this.cameraX - 80 && e.x <= this.cameraX + VIEW_WIDTH + 120) {
        const meta =
          e.kind === 'LOBELIA'
            ? { name: 'Lobelia Sackville-Baggins', title: 'Shire Boss' }
            : e.kind === 'GIANT_SPIDER'
              ? { name: 'Giant Mirkwood Spider', title: 'Mirkwood Boss' }
              : e.kind === 'MASTER'
                ? { name: 'The Master of Lake-town', title: 'Lake-town Boss' }
                : e.kind === 'SARUMAN'
                  ? { name: 'Saruman the White', title: 'Isengard Boss' }
                  : e.kind === 'SAURON'
                    ? { name: 'Sauron · The Dark Lord', title: 'Mount Doom Boss' }
                    : { name: "Durin's Bane · Balrog", title: 'Moria Boss' };
        return {
          kind: e.kind,
          name: meta.name,
          title: meta.title,
          hp: Math.max(0, e.hp),
          maxHp: e.maxHp,
          phaseTwo: Boolean(e.phaseTwo),
        };
      }
    }
    return null;
  }

  private emitHud(force: boolean): void {
    const activeBoss = this.getActiveBoss();
    const bossSignature = activeBoss
      ? `${activeBoss.kind}:${activeBoss.hp}/${activeBoss.maxHp}:${activeBoss.phaseTwo ? 1 : 0}`
      : 'NONE';

    const now = performance.now();
    if (!force && bossSignature === this.lastEmittedBossSignature && now - this.lastHudEmit < 120) {
      return;
    }
    this.lastHudEmit = now;
    this.lastEmittedBossSignature = bossSignature;

    const formTier = formTierFor(this.player.form, this.player);

    this.onHudChange({
      gameState: this.gameState,
      score: this.score,
      highScore: this.highScore,
      coins: this.coinsCount,
      lives: this.lives,
      stageIndex: this.stageIndex,
      hero: this.selectedHero,
      worldCode: this.level.code,
      worldName: this.level.name,
      worldSubtitle: this.level.subtitle,
      timeLeft: Math.ceil(this.timeLeft),
      form: this.player.form,
      formTier,
      sizeBonus: this.player.sizeBonus,
      hasRing: this.player.ringTimer > 0,
      ringSeconds: Math.ceil(this.player.ringTimer),
      hasMagnet: this.player.magnetTimer > 0,
      magnetSeconds: Math.ceil(this.player.magnetTimer),
      armorHits: this.player.armorHits,
      rocketReady: this.player.form === 'ROCKET' && this.player.rocketCooldown <= 0,
      eagleFlaps: this.player.eagleFlaps,
      giantSeconds: Math.ceil(this.player.giantTimer),
      giantStacks: this.player.giantStacks,
      phialSeconds: Math.ceil(this.player.phialTimer),
      hornSeconds: Math.ceil(this.player.hornTimer),
      athelasWard: this.player.athelasWard,
      muted: this.sound.isMuted(),
      inSubArea: this.inSubArea,
      defeatedEnemies: this.defeatedEnemies,
      stageBonus: this.stageBonus,
      comboCount: this.killCombo,
      comboProgress: this.killCombo > 0 ? Math.min(1, this.killComboTimer / 2.8) : 0,
      noDamageStage: !this.tookDamageThisStage,
      bossSlain: this.bossSlainOnClear,
      stageScore: this.stageScore,
      stageRank: this.stageRank,
      isNewStageRecord: this.isNewStageRecord,
      activeBoss,
    });
  }
}
