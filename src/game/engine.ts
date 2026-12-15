import { SoundEngine } from './audio';
import { ALL_POWERUP_RUNES, GRID_ROWS, LEVELS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from './levels';
import { clearStageRecords, loadGameSettings, loadStageRecords, saveGameSettings, saveStageRecords, type StageRecord } from './storage';
import { computeStageRank, mergeStageRecord } from './rank';
import { formTierFor } from './hud';
import {
  createAmbientParticle,
  createBouncePadParticles,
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
  GameSettings,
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
  WeatherType,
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
    t === TileType.RUNE_ROCKET ||
    t === TileType.RUNE_MITHRIL ||
    t === TileType.RUNE_STAR ||
    t === TileType.RUNE_EAGLE ||
    t === TileType.RUNE_BLADE ||
    t === TileType.RUNE_ENT ||
    t === TileType.RUNE_PHIAL ||
    t === TileType.RUNE_LEMBAS ||
    t === TileType.RUNE_STAFF ||
    t === TileType.RUNE_HORN ||
    t === TileType.RUNE_ATHELAS ||
    t === TileType.RUNE_BOW ||
    t === TileType.RUNE_DURIN ||
    t === TileType.RUNE_SHADOWFAX ||
    t === TileType.RUNE_MALLORN ||
    t === TileType.RUNE_CLOAK ||
    t === TileType.RUNE_AEGLOS ||
    t === TileType.RUNE_NARSIL ||
    t === TileType.RUNE_PALANTIR ||
    t === TileType.RUNE_ROHAN ||
    t === TileType.RUNE_SILMARIL ||
    t === TileType.RUNE_RINGIL ||
    t === TileType.RUNE_NAUGLAMIR ||
    t === TileType.RUNE_LUTHIEN ||
    t === TileType.RUNE_BOOMERANG ||
    t === TileType.RUNE_FROST_ORB ||
    t === TileType.RUNE_GROND ||
    t === TileType.RUNE_MIRROR ||
    t === TileType.RUNE_BEORN ||
    t === TileType.RUNE_RADAGAST ||
    t === TileType.RUNE_ELENDIL ||
    t === TileType.RUNE_BOMBADIL ||
    t === TileType.RUNE_THORIN_KEY ||
    t === TileType.RUNE_MANWE ||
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
  public weather: WeatherType = 'CLEAR';
  public weatherSeconds: number = 45;
  private weatherTimer: number = 45;
  private selectedHero: HeroId = 'HOBBIT';
  private stageIndex = 0;
  private level!: LevelDefinition;
  private tiles!: number[][];
  private subTiles: number[][] | null = null;
  private inSubArea = false;

  private multiCoinCounts = new Map<string, number>();
  private crumblingTiles = new Map<
    string,
    { col: number; row: number; state: 'SHAKING' | 'GONE'; timer: number; inSubArea: boolean }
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
  private bossCollapseMinCol = 136;
  private bossBridgeRow = 11;
  private leverTiles: Array<{col: number; row: number}> = [];
  private bossCollapseTimer = 0;
  private bossVictoryWalk = false;
  private stageBannerTimer = 0;
  private bricksBrokenCount = 0;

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
  private hordeSpawnTimer = 0;
  private standingPlatform: MovingPlatform | null = null;
  private settings: GameSettings;

  constructor(canvas: HTMLCanvasElement, onHudChange: (hud: HudSnapshot) => void) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.onHudChange = onHudChange;
    this.settings = loadGameSettings();
    this.sound.setAudioPrefs(this.settings.sfxEnabled, this.settings.musicEnabled, false);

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

  public getSettings(): GameSettings {
    return { ...this.settings };
  }

  public updateSettings(partial: Partial<GameSettings>): GameSettings {
    this.settings = { ...this.settings, ...partial };
    saveGameSettings(this.settings);
    const activeBiome = this.player?.ringTimer > 0 ? 'RING' : this.level.biome;
    this.sound.setAudioPrefs(
      this.settings.sfxEnabled,
      this.settings.musicEnabled,
      this.gameState === 'PLAYING'
    );
    if (this.gameState === 'PLAYING' && this.settings.musicEnabled) {
      this.sound.startMusic(activeBiome);
    }
    if (!this.settings.weatherEnabled) {
      this.weather = 'CLEAR';
      this.weatherSeconds = 0;
    } else if (this.weather === 'CLEAR' && this.weatherTimer <= 0) {
      this.weatherTimer = 45;
      this.weatherSeconds = 45;
    }
    if (!this.settings.screenShake) {
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.shakeDuration = 0;
    }
    this.emitHud(true);
    return { ...this.settings };
  }

  public resetStageRecords(): void {
    clearStageRecords();
    this.stageRecords = {};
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
    if (this.sound.isMuted() && !this.settings.sfxEnabled && !this.settings.musicEnabled) {
      this.settings = { ...this.settings, sfxEnabled: true, musicEnabled: true };
      saveGameSettings(this.settings);
      this.sound.setAudioPrefs(true, true, false);
      this.sound.setMuted(false, this.gameState === 'PLAYING');
      if (this.gameState === 'PLAYING') {
        this.sound.startMusic(this.player?.ringTimer > 0 ? 'RING' : this.level.biome);
      }
      this.emitHud(true);
      return false;
    }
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
    this.lives =
      this.selectedHero === 'TURIN'
        ? 6
        : this.selectedHero === 'SAM' ||
            this.selectedHero === 'THORIN' ||
            this.selectedHero === 'ELROND'
          ? 4
          : this.selectedHero === 'GLORFINDEL'
            ? 2
            : 3;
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
        rocketLevel: this.player.rocketLevel,
        maxEagleFlaps: this.player.maxEagleFlaps,
        bladeLevel: this.player.bladeLevel,
        armorHits: this.player.armorHits,
        mithrilMastery: this.player.mithrilMastery,
        wizardLevel: this.player.wizardLevel,
        bowLevel: this.player.bowLevel,
        hammerLevel: this.player.hammerLevel,
        spearLevel: this.player.spearLevel,
        narsilLevel: this.player.narsilLevel,
        silmarilLevel: this.player.silmarilLevel,
        ringilLevel: this.player.ringilLevel,
        boomerangLevel: this.player.boomerangLevel,
        frostLevel: this.player.frostLevel,
        grondLevel: this.player.grondLevel,
        athelasWard: this.player.athelasWard,
        phialLevel: this.player.phialLevel,
      };
      this.loadStage(this.stageIndex + 1, carryForm, true, carryStacks);
      this.gameState = 'PLAYING';
      this.sound.startMusic(this.level.biome);
      this.emitHud(true);
    } else {
      this.finalizeStageMastery(true);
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

  private shuffleMysteryBlocks(grid: number[][], partitionThirds: boolean): void {
    const mysterySet = new Set<TileType>([TileType.RUNE_COIN, ...ALL_POWERUP_RUNES]);
    const cols = grid[0]?.length ?? 0;
    if (cols === 0) return;
    const third = cols / 3;
    const buckets: Array<Array<{ r: number; c: number; tile: TileType }>> = partitionThirds
      ? [[], [], []]
      : [[]];

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r][c] as TileType;
        if (!mysterySet.has(t)) continue;
        const idx = !partitionThirds ? 0 : c < third ? 0 : c < third * 2 ? 1 : 2;
        buckets[idx].push({ r, c, tile: t });
      }
    }

    for (const bucket of buckets) {
      const tiles = bucket.map((b) => b.tile);
      for (let i = tiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = tiles[i];
        tiles[i] = tiles[j];
        tiles[j] = tmp;
      }
      for (let i = 0; i < bucket.length; i++) {
        grid[bucket[i].r][bucket[i].c] = tiles[i];
      }
    }
  }

  private loadStage(
    index: number,
    form: PowerUpForm,
    resetCheckpoint: boolean,
    carryStacks?: {
      sizeBonus: number;
      istariLevel: number;
      rocketLevel: number;
      maxEagleFlaps: number;
      bladeLevel: number;
      armorHits: number;
      mithrilMastery?: number;
      wizardLevel?: number;
      bowLevel?: number;
      hammerLevel?: number;
      spearLevel?: number;
      narsilLevel?: number;
      silmarilLevel?: number;
      ringilLevel?: number;
      boomerangLevel?: number;
      frostLevel?: number;
      grondLevel?: number;
      athelasWard?: number;
      phialLevel?: number;
    }
  ): void {
    this.stageIndex = index;
    this.level = LEVELS[index];
    const b = this.level.biome;
    if (!this.settings.weatherEnabled) {
      this.weather = 'CLEAR';
    } else if (
      b === 'MORIA' ||
      b === 'RIVENDELL' ||
      b === 'LAKETOWN' ||
      b === 'DORIATH' ||
      b === 'WEATHERTOP'
    ) {
      this.weather = 'RAIN';
    } else if (b === 'HELMS_DEEP' || b === 'EREBOR') {
      this.weather = 'SNOW';
    } else if (
      b === 'MORDOR' ||
      b === 'BRAGOLLACH' ||
      b === 'THANGORODRIM' ||
      b === 'ISENGARD' ||
      b === 'BLACK_GATE'
    ) {
      this.weather = 'ASH_STORM';
    } else if (b === 'LOTHLORIEN') {
      this.weather = 'CLEAR';
    } else {
      this.weather = 'MIST';
    }
    this.weatherSeconds = 45;
    this.weatherTimer = 45;
    this.tiles = cloneGrid(this.level.tiles);
    this.shuffleMysteryBlocks(this.tiles, true);
    this.subTiles = this.level.subAreaTiles ? cloneGrid(this.level.subAreaTiles) : null;
    if (this.subTiles) {
      this.shuffleMysteryBlocks(this.subTiles, false);
    }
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
    this.hordeSpawnTimer = 2.6;
    this.standingPlatform = null;
    this.leverTiles = [];
    this.bossBridgeRow = 11;
    for (const [rowIndex, row] of this.tiles.entries()) {
      for (const [colIndex, tile] of row.entries()) {
        if (tile === TileType.AXE_LEVER || tile === TileType.FLOODGATE_LEVER) {
          this.leverTiles.push({col: colIndex, row: rowIndex});
        }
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
    const rocketLevel = carryStacks?.rocketLevel ?? 1;
    const istariLevel = carryStacks?.istariLevel ?? 1;
    const maxEagleFlaps = carryStacks?.maxEagleFlaps ?? 3;
    const bladeLevel = carryStacks?.bladeLevel ?? 1;
    const wizardLevel = carryStacks?.wizardLevel ?? 1;
    const bowLevel = carryStacks?.bowLevel ?? 1;
    const hammerLevel = carryStacks?.hammerLevel ?? 1;
    const spearLevel = carryStacks?.spearLevel ?? 1;
    const narsilLevel = carryStacks?.narsilLevel ?? 1;
    const silmarilLevel = carryStacks?.silmarilLevel ?? 1;
    const ringilLevel = carryStacks?.ringilLevel ?? 1;
    const boomerangLevel = carryStacks?.boomerangLevel ?? 1;
    const frostLevel = carryStacks?.frostLevel ?? 1;
    const grondLevel = carryStacks?.grondLevel ?? 1;
    const phialLevel = carryStacks?.phialLevel ?? 1;
    const athelasWard =
      carryStacks?.athelasWard ??
      (this.selectedHero === 'ARAGORN' ||
      this.selectedHero === 'BOROMIR' ||
      this.selectedHero === 'FINGOLFIN' ||
      this.selectedHero === 'TURIN' ||
      this.selectedHero === 'ELROND'
        ? 1
        : 0);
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
      starEarendilTimer: 0,
      starMeteorCooldown: 0,
      armorHits:
        form === 'MITHRIL'
          ? Math.max(
              this.selectedHero === 'GIMLI' || this.selectedHero === 'THORIN' ? 2 : 1,
              carryStacks?.armorHits ?? 0
            )
          : 0,
      mithrilMastery: form === 'MITHRIL' ? (carryStacks?.mithrilMastery ?? 0) : 0,
      airSpringAvailable:
        this.selectedHero === 'MERRY' || this.selectedHero === 'EARENDIL',
      airSpringsLeft:
        this.selectedHero === 'MERRY' || this.selectedHero === 'EARENDIL' ? 1 : 0,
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
      phialTimer:
        this.selectedHero === 'GALADRIEL' || this.selectedHero === 'LUTHIEN'
          ? 8
          : this.selectedHero === 'EARENDIL' || this.selectedHero === 'ELROND'
            ? 6
            : 0,
      phialLevel,
      phialWispCooldown: 0,
      wizardLevel,
      bowLevel,
      hammerLevel,
      spearLevel,
      narsilLevel,
      silmarilLevel,
      ringilLevel,
      boomerangLevel,
      frostLevel,
      grondLevel,
      hornTimer: 0,
      shadowfaxTimer: 0,
      athelasWard,
      shieldCharges: this.selectedHero === 'BOROMIR' ? 5 : 0,
      maxShieldCharges: this.selectedHero === 'BOROMIR' ? 5 : 0,
      meleeGuard:
        this.selectedHero === 'FINGOLFIN'
          ? 3
          : this.selectedHero === 'FEANOR' || this.selectedHero === 'THORIN'
            ? 2
            : 0,
      cloakTimer: 0,
      cloakDashReady: true,
      cloakDashCooldown: 0,
      relicActionCooldown: 0,
      palantirTimer: 0,
      palantirZapCooldown: 0,
      rohanTimer: 0,
      nauglamirTimer: 0,
      luthienTimer: this.selectedHero === 'LUTHIEN' ? 6 : 0,
      mirrorTimer: 0,
      beornTimer: 0,
      radagastTimer: 0,
      radagastCooldown: 0,
      elendilTimer: 0,
      bombadilTimer: 0,
      ereborTimer: 0,
      manweTimer: 0,
      feverTimer: 0,
      slamming: false,
      wasOnGround: false,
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
      } else if (spec.kind === 'CORSAIR') {
        width = 26;
        height = 38;
        vx = -84;
      } else if (spec.kind === 'EASTERLING') {
        width = 28;
        height = 42;
        vx = -56;
        hp = 2;
      } else if (spec.kind === 'URUK_BERSERKER') {
        width = 28;
        height = 42;
        vx = -92;
        hp = 2;
      } else if (spec.kind === 'FELL_BEAST') {
        width = 44;
        height = 30;
        vx = -88;
        hp = 2;
      } else if (spec.kind === 'CAVE_DRAKE') {
        width = 40;
        height = 38;
        vx = -62;
        hp = 3;
      } else if (spec.kind === 'LOBELIA') {
        width = 30;
        height = 38;
        vx = -64;
        hp = 3;
      } else if (spec.kind === 'GIANT_SPIDER') {
        width = 44;
        height = 32;
        vx = -78;
        hp = 2;
      } else if (spec.kind === 'NECROMANCER') {
        width = 44;
        height = 68;
        vx = -68;
        hp = 9;
      } else if (spec.kind === 'STONE_TROLL') {
        width = 40;
        height = 52;
        vx = -40;
        hp = 3;
      } else if (spec.kind === 'OLOG_HAI') {
        width = 44;
        height = 56;
        vx = -52;
        hp = 4;
      } else if (spec.kind === 'SNOW_TROLL') {
        width = 40;
        height = 52;
        vx = -54;
        hp = 3;
      } else if (spec.kind === 'BARROW_WIGHT') {
        width = 30;
        height = 44;
        vx = -62;
        hp = 2;
      } else if (spec.kind === 'CREBAIN') {
        width = 30;
        height = 22;
        vx = -108;
        hp = 1;
      } else if (spec.kind === 'HARADRIM') {
        width = 28;
        height = 40;
        vx = -74;
        hp = 2;
      } else if (spec.kind === 'HUORN') {
        width = 38;
        height = 54;
        vx = -44;
        hp = 3;
      } else if (spec.kind === 'WATCHER_TENTACLE') {
        width = 30;
        height = 56;
        vx = 0;
        hp = 2;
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
      } else if (spec.kind === 'WITCH_KING') {
        width = 42;
        height = 64;
        vx = -74;
        hp = 7;
      } else if (spec.kind === 'SAURON') {
        width = 50;
        height = 78;
        vx = -64;
        hp = 8;
      } else if (spec.kind === 'WEREWOLF') {
        width = 34;
        height = 30;
        vx = -102;
        hp = 1;
      } else if (spec.kind === 'VAMPIRE_BAT') {
        width = 38;
        height = 24;
        vx = -94;
        hp = 1;
      } else if (spec.kind === 'UNGOLIANT_SPAWN') {
        width = 42;
        height = 34;
        vx = -78;
        hp = 2;
      } else if (spec.kind === 'COLD_DRAKE') {
        width = 42;
        height = 38;
        vx = -66;
        hp = 3;
      } else if (spec.kind === 'GOTHMOG') {
        width = 52;
        height = 76;
        vx = -64;
        hp = 7;
      } else if (spec.kind === 'GLAURUNG') {
        width = 58;
        height = 48;
        vx = -70;
        hp = 8;
      } else if (spec.kind === 'MORGOTH') {
        width = 54;
        height = 84;
        vx = -68;
        hp = 10;
      }

      const x = spec.col * TILE_SIZE + (spec.kind === 'SPIDER' ? 19 : 3);
      const y = spec.row * TILE_SIZE - (height - TILE_SIZE);
      const isStaticHazardEnemy =
        spec.kind === 'SPIDER' ||
        spec.kind === 'LAVA_SPARK' ||
        spec.kind === 'WATCHER_TENTACLE';
      const defaultPatrolMin = isStaticHazardEnemy
        ? undefined
        : Math.max(TILE_SIZE * 2, x - 4.5 * TILE_SIZE);
      const defaultPatrolMax = isStaticHazardEnemy
        ? undefined
        : Math.min((this.level.widthCols - 3) * TILE_SIZE - width, x + 4.5 * TILE_SIZE);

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
        patrolMin: spec.patrolCols ? spec.patrolCols[0] * TILE_SIZE : defaultPatrolMin,
        patrolMax: spec.patrolCols ? spec.patrolCols[1] * TILE_SIZE : defaultPatrolMax,
        pipePauseTimer: 0,
        baseVx: vx,
        stunTimer: 0,
        frozenTimer: 0,
      };
    });
  }

  private activeGrid(): number[][] {
    return this.inSubArea && this.subTiles ? this.subTiles : this.tiles;
  }

  private pushFloatingText(ft: FloatingText): void {
    this.floatingTexts.push(ft);
    if (this.floatingTexts.length > 80) {
      this.floatingTexts.splice(0, this.floatingTexts.length - 80);
    }
  }

  private spawnFloatingLabel(
    x: number,
    y: number,
    text: string,
    color = '#fef08a',
    life = 0.9,
    vy = -46
  ): void {
    this.pushFloatingText({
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
      this.pushFloatingText({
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
    const coinMult = this.player.ereborTimer > 0 ? 2 : 1;
    this.coinsCount += coinMult;
    this.coinStreak++;
    this.coinStreakTimer = 1.45;
    this.sound.coin(this.coinStreak);

    const baseCoinPts =
      this.selectedHero === 'MERRY' || this.selectedHero === 'THORIN'
        ? 250
        : this.selectedHero === 'PIPPIN'
          ? 225
          : 200;
    const feverMult = this.player.feverTimer > 0 ? 2 : 1;
    const coinPts = baseCoinPts * coinMult * feverMult;
    this.addScore(coinPts, x, y, '#fbbf24', String(coinPts));

    // In Moria, mithril coins slightly strengthen Mithril Mail in every aspect!
    if (this.level.biome === 'MORIA' && this.player.form === 'MITHRIL') {
      const nextMastery = Math.min(25, (this.player.mithrilMastery || 0) + 1);
      const gained = nextMastery > (this.player.mithrilMastery || 0);
      this.player.mithrilMastery = nextMastery;
      if (gained) {
        if (nextMastery % 6 === 0 && this.player.armorHits < 8) {
          this.player.armorHits = Math.min(8, this.player.armorHits + 1);
          this.spawnFloatingLabel(
            x,
            y - 24,
            `MITHRIL WARD +1 (${this.player.armorHits})`,
            '#7dd3fc',
            0.95
          );
        } else {
          this.addScore(15 * nextMastery);
          if (nextMastery % 3 === 1) {
            this.spawnFloatingLabel(x, y - 22, `COAT TEMPERED +${nextMastery}`, '#bae6fd', 0.72);
          }
        }
        this.spawnParticles(
          this.player.x + this.player.width / 2,
          this.player.y + this.player.height / 2,
          '#7dd3fc',
          5,
          110,
          false
        );
        this.emitHud(true);
      }
    }

    if (this.coinStreak >= 10 && this.coinStreak % 10 === 0) {
      this.sound.comboMilestone();
      this.spawnFloatingLabel(x, y - 16, `x${this.coinStreak} STREAK!`, '#fde047', 0.85);
      const wasFever = this.player.feverTimer > 0;
      this.player.feverTimer = Math.min(18, (wasFever ? this.player.feverTimer : 0) + (wasFever ? 4.5 : 7.5));
      if (!wasFever) {
        this.sound.feverStart();
        this.spawnFloatingLabel(x, y - 34, 'FEVER RUSH!', '#fde047', 1.15);
      } else {
        this.spawnFloatingLabel(x, y - 34, 'FEVER EXTENDED!', '#fde047', 0.9);
      }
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
    if (!this.settings.screenShake) return;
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
    if (this.settings.weatherEnabled) {
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        this.weatherTimer = 45;
        const choices: WeatherType[] = ['CLEAR', 'RAIN', 'SNOW', 'ASH_STORM', 'MIST'];
        const nextIdx = (choices.indexOf(this.weather) + 1) % choices.length;
        this.weather = choices[nextIdx];
        this.emitHud(true);
      }
      this.weatherSeconds = Math.ceil(this.weatherTimer);
    } else {
      this.weather = 'CLEAR';
      this.weatherSeconds = 0;
    }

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
            rocketLevel: this.player.rocketLevel,
            maxEagleFlaps: this.player.maxEagleFlaps,
            bladeLevel: this.player.bladeLevel,
            armorHits: this.player.armorHits,
            mithrilMastery: this.player.mithrilMastery,
            wizardLevel: this.player.wizardLevel,
            bowLevel: this.player.bowLevel,
            hammerLevel: this.player.hammerLevel,
            spearLevel: this.player.spearLevel,
            narsilLevel: this.player.narsilLevel,
            silmarilLevel: this.player.silmarilLevel,
            ringilLevel: this.player.ringilLevel,
            boomerangLevel: this.player.boomerangLevel,
            frostLevel: this.player.frostLevel,
            grondLevel: this.player.grondLevel,
            athelasWard: this.player.athelasWard,
            phialLevel: this.player.phialLevel,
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

    // Handle Boss Bridge Collapse Sequence (Moria, Mount Doom, Gondolin, Bragollach, Thangorodrim)
    if (this.bossCollapseActive) {
      this.bossCollapseTimer -= dt;
      if (this.bossCollapseTimer <= 0) {
        this.bossCollapseTimer = 0.08;
        if (this.bossCollapseCol >= this.bossCollapseMinCol) {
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
      // Update falling Boss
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
    this.updateHeroHordeSpawning(dt);
    this.updateHazards(dt);

    // Check Checkpoint activation (also restores a Halfling back to Lembas stature!)
    if (!this.inSubArea && !this.checkpoint.activated && this.player.x >= this.checkpoint.x) {
      this.checkpoint.activated = true;
      this.sound.checkpoint();
      if (this.player.form === 'HALFLING') {
        this.player.form = 'LEMBAS';
        if (this.player.giantTimer <= 0) {
          const dims = this.getNormalDimensions('LEMBAS', this.player.sizeBonus);
          this.applyPlayerDimensions(dims.width, dims.height);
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
      const p = this.player;
      const floodLever = this.leverTiles.find(
        (l) =>
          this.tiles[l.row]?.[l.col] === TileType.FLOODGATE_LEVER &&
          p.x + p.width >= l.col * TILE_SIZE - 8 &&
          p.x <= (l.col + 1) * TILE_SIZE + 8 &&
          p.y + p.height >= l.row * TILE_SIZE - 8 &&
          p.y <= (l.row + 1) * TILE_SIZE + 8
      );
      if (floodLever) {
        this.tiles[floodLever.row][floodLever.col] = TileType.EMPTY;
        this.leverTiles = this.leverTiles.filter((l) => l !== floodLever);
        this.floodWaveActive = true;
        this.floodWaveX = 117 * TILE_SIZE;
        this.floodHitBoss = false;
        this.sound.floodWave();
        this.triggerShake(9.5, 0.52);
        this.addScore(1000, floodLever.col * TILE_SIZE, (floodLever.row - 1) * TILE_SIZE, '#38bdf8', 'ENT FLOOD!');
        this.spawnParticles(
          floodLever.col * TILE_SIZE + 16,
          floodLever.row * TILE_SIZE + 16,
          '#38bdf8',
          14,
          175,
          false
        );
      }
    }

    // Check Boss Axe Lever in Boss Realms, or Dark Lord defeat check before final goal
    if (!this.inSubArea && this.level.isBossStage) {
      const p = this.player;
      const lever = this.leverTiles.find(
        (l) =>
          this.tiles[l.row]?.[l.col] === TileType.AXE_LEVER &&
          p.x + p.width >= l.col * TILE_SIZE - 8 &&
          p.x <= (l.col + 1) * TILE_SIZE + 8 &&
          p.y + p.height >= l.row * TILE_SIZE - 8 &&
          p.y <= (l.row + 1) * TILE_SIZE + 8
      );
      if (lever) {
        this.tiles[lever.row][lever.col] = TileType.EMPTY;
        this.leverTiles = this.leverTiles.filter((l) => l !== lever);
        this.bossCollapseActive = true;
        this.bossCollapseCol = lever.col - 2;
        let minCol = lever.col - 2;
        let scanCol = minCol - 1;
        let gapCols = 0;
        while (scanCol > 0 && gapCols <= 3) {
          const tile = this.tiles[this.bossBridgeRow]?.[scanCol];
          if (tile === TileType.BOSS_BRIDGE) {
            minCol = scanCol;
            gapCols = 0;
          } else if (tile === TileType.GROUND || tile === TileType.CASTLE_STONE) {
            break;
          } else {
            gapCols++;
          }
          scanCol--;
        }
        this.bossCollapseMinCol = Math.min(lever.col - 2, minCol);
        this.bossCollapseTimer = 0.05;
        this.sound.bridgeCollapse();
        this.sound.bossRoar();
        this.triggerShake(8, 0.9);
        this.addScore(5000, lever.col * TILE_SIZE, (lever.row - 1) * TILE_SIZE, '#fbbf24', '+5000');
      } else if (this.level.isFinalStage && this.player.x + this.player.width >= this.level.goalX - 6) {
        const finalBoss = this.enemies.find(
          (e) => (e.kind === 'SAURON' || e.kind === 'MORGOTH') && e.alive
        );
        if (!finalBoss) {
          this.startGoalSequence();
          return;
        } else if (this.sauronWarnTimer <= 0) {
          this.sauronWarnTimer = 1.6;
          this.pushFloatingText({
            x: this.player.x + this.player.width / 2,
            y: this.player.y - 16,
            vy: -42,
            text: finalBoss.kind === 'MORGOTH' ? 'BEST MORGOTH FIRST!' : 'BEST SAURON FIRST!',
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
                : gKind === 'RIVENDELL_SHARDS'
                  ? 'NARSIL RESTORED!'
                  : gKind === 'FANGORN_AWAKEN'
                    ? 'ENTS AWAKENED!'
                    : gKind === 'ROHAN_BEACON'
                      ? 'BEACON LIT!'
                      : gKind === 'HELMS_HORN'
                        ? 'HORN OF HELM!'
                        : gKind === 'WHITE_TREE'
                          ? 'WHITE TREE REKINDLED!'
                          : gKind === 'SHELOB_LAIR'
                            ? 'PASS CLEARED!'
                            : gKind === 'MELIAN_GIRDLE'
                              ? 'GIRDLE OF MELIAN!'
                              : gKind === 'GONDOLIN_FOUNTAIN'
                                ? 'GONDOLIN SAVED!'
                                : gKind === 'FINGOLFIN_DUEL'
                                  ? 'RINGIL TRIUMPHS!'
                                  : gKind === 'WEATHERTOP_FLAME'
                                    ? 'AMON SÛL FLAME!'
                                    : gKind === 'MIRROR_FOUNTAIN'
                                      ? 'MIRROR LIGHT!'
                                      : gKind === 'ARKENSTONE_THRONE'
                                        ? 'ARKENSTONE RECLAIMED!'
                                        : gKind === 'MORANNON_STAND'
                                          ? 'FOR FRODO!'
                                          : gKind === 'SILMARIL_CROWN'
                                            ? 'SILMARIL RECLAIMED!'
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
        this.pushFloatingText({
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
    } else if (
      gKind === 'RIVENDELL_SHARDS' ||
      gKind === 'FANGORN_AWAKEN' ||
      gKind === 'ROHAN_BEACON' ||
      gKind === 'HELMS_HORN' ||
      gKind === 'WHITE_TREE' ||
      gKind === 'SHELOB_LAIR' ||
      gKind === 'MELIAN_GIRDLE' ||
      gKind === 'GONDOLIN_FOUNTAIN' ||
      gKind === 'FINGOLFIN_DUEL' ||
      gKind === 'WEATHERTOP_FLAME' ||
      gKind === 'MIRROR_FOUNTAIN' ||
      gKind === 'ARKENSTONE_THRONE' ||
      gKind === 'MORANNON_STAND' ||
      gKind === 'MORDOR_RING'
    ) {
      if (gKind === 'MORDOR_RING') {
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
          this.pushFloatingText({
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
        if (t >= 3.05) {
          this.finishStageClear();
        }
        return;
      }
      p.facing = 1;
      if (t < 0.75) {
        p.x = gx - 14;
        p.y =
          (gKind === 'MELIAN_GIRDLE'
            ? 12
            : gKind === 'HELMS_HORN' ||
                gKind === 'ROHAN_BEACON' ||
                gKind === 'SHELOB_LAIR' ||
                gKind === 'GONDOLIN_FOUNTAIN' ||
                gKind === 'FINGOLFIN_DUEL'
              ? 11
              : 10) *
            TILE_SIZE -
          p.height;
        if (t >= 0.25 && !this.goalPhaseFlag) {
          this.goalPhaseFlag = true;
          this.beaconLit = true;
          this.triggerShake(7, 0.28);
          const colBurst =
            gKind === 'RIVENDELL_SHARDS' || gKind === 'GONDOLIN_FOUNTAIN' || gKind === 'MIRROR_FOUNTAIN'
              ? '#7dd3fc'
              : gKind === 'FANGORN_AWAKEN'
                ? '#4ade80'
                : gKind === 'ROHAN_BEACON' ||
                    gKind === 'HELMS_HORN' ||
                    gKind === 'FINGOLFIN_DUEL' ||
                    gKind === 'WEATHERTOP_FLAME' ||
                    gKind === 'MORANNON_STAND'
                  ? '#fbbf24'
                  : gKind === 'SHELOB_LAIR' || gKind === 'MELIAN_GIRDLE'
                    ? '#c084fc'
                    : gKind === 'ARKENSTONE_THRONE'
                      ? '#fef08a'
                      : '#e0f2fe';
          this.spawnParticles(gx + 16, p.y + 8, colBurst, 18, 195, true);
          this.pushParticles([
            {
              x: gx + 16,
              y: p.y + 8,
              vx: 0,
              vy: 0,
              size: 10,
              endSize: 82,
              color: colBurst,
              life: 0.55,
              maxLife: 0.55,
              gravity: 0,
              shape: 'RING',
              glow: true,
            },
          ]);
        }
      } else {
        p.vx = 140;
        p.animTime += dt;
        this.movePlayerHorizontal(dt);
        this.applyPlayerVertical(dt);
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.42 + Math.random() * 0.28;
          this.sound.firework();
          this.pushParticles(
            createFireworkBurst(this.level.castleX - 24 + Math.random() * 120, 62 + Math.random() * 105)
          );
        }
      }
      if (p.x >= this.level.castleX + 24 || t >= 2.95) {
        this.finishStageClear();
      }
    } else {
      // SILMARIL_CROWN: Reclaim the Silmaril from Morgoth's Iron Crown at Thangorodrim!
      p.facing = 1;
      p.x = gx - 8;
      p.y = 11 * TILE_SIZE - p.height;
      if (t < 1.35 && Math.random() < 0.55) {
        const prog = t / 1.35;
        const sx = gx + 16;
        const sy = 11 * TILE_SIZE - 42 - Math.sin(prog * Math.PI * 0.5) * 62;
        this.spawnParticles(sx + (Math.random() - 0.5) * 18, sy, '#fef9c3', 1, 70, false);
      } else if (t >= 1.35 && !this.goalPhaseFlag) {
        this.goalPhaseFlag = true;
        this.sound.silmarilRay();
        this.triggerShake(13, 0.55);
        this.pushParticles(createFireworkBurst(gx + 16, 8 * TILE_SIZE));
        this.spawnParticles(gx + 16, 9 * TILE_SIZE, '#fef08a', 26, 250, true);
        this.pushFloatingText({
          x: gx + 16,
          y: 7.5 * TILE_SIZE,
          vy: -45,
          text: 'SILMARILS HALLOWED!',
          color: '#fef9c3',
          life: 1.5,
          maxLife: 1.5,
        });
      }
      if (t >= 1.5) {
        this.fireworkTimer -= dt;
        if (this.fireworkTimer <= 0) {
          this.fireworkTimer = 0.36 + Math.random() * 0.25;
          this.sound.firework();
          this.pushParticles(createFireworkBurst(gx - 40 + Math.random() * 200, 60 + Math.random() * 115));
        }
      }
      if (t >= 3.25) {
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
      const grid = entry.inSubArea ? this.subTiles : this.tiles;
      if (!grid || !grid[entry.row]) {
        this.crumblingTiles.delete(key);
        continue;
      }
      entry.timer -= dt;
      if (entry.state === 'SHAKING' && entry.timer <= 0) {
        grid[entry.row][entry.col] = TileType.EMPTY;
        this.sound.brickBreak();
        if (entry.inSubArea === this.inSubArea) {
          this.spawnParticles(
            entry.col * TILE_SIZE + 16,
            entry.row * TILE_SIZE + 8,
            this.level.biome === 'MORIA' ? '#64748b' : '#b45309',
            7,
            120,
            true
          );
        }
        entry.state = 'GONE';
        entry.timer = 2.8;
      } else if (entry.state === 'GONE' && entry.timer <= 0) {
        grid[entry.row][entry.col] = TileType.CRUMBLE_BRIDGE;
        if (entry.inSubArea === this.inSubArea) {
          this.spawnParticles(
            entry.col * TILE_SIZE + 16,
            entry.row * TILE_SIZE + 8,
            '#e2e8f0',
            4,
            60,
            false
          );
        }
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
    if ((p.cloakDashCooldown ?? 0) > 0) {
      p.cloakDashCooldown = Math.max(0, (p.cloakDashCooldown ?? 0) - dt);
    }
    if ((p.relicActionCooldown ?? 0) > 0) {
      p.relicActionCooldown = Math.max(0, (p.relicActionCooldown ?? 0) - dt);
    }
    if (p.slashTimer > 0) {
      p.slashTimer = Math.max(0, p.slashTimer - dt);
      this.performBladeSlashCheck();
    }


    if (p.phialWispCooldown > 0) p.phialWispCooldown = Math.max(0, p.phialWispCooldown - dt);
    if (p.hornTimer > 0) p.hornTimer = Math.max(0, p.hornTimer - dt);
    if (p.rohanTimer > 0) {
      p.rohanTimer = Math.max(0, p.rohanTimer - dt);
      if (Math.abs(p.vx) > 70 && Math.random() < 0.35) {
        this.spawnParticles(
          p.x + p.width / 2 - p.facing * 8,
          p.y + p.height - 4,
          Math.random() < 0.5 ? '#fbbf24' : '#4ade80',
          1,
          70,
          false
        );
      }
    }
    if (p.cloakTimer > 0) {
      p.cloakTimer = Math.max(0, p.cloakTimer - dt);
      if (Math.random() < 0.25) {
        this.spawnParticles(
          p.x + Math.random() * p.width,
          p.y + Math.random() * p.height,
          '#6ee7b7',
          1,
          30,
          false
        );
      }
    }
    if (p.palantirZapCooldown > 0) p.palantirZapCooldown = Math.max(0, p.palantirZapCooldown - dt);
    if (p.mirrorTimer > 0) {
      p.mirrorTimer = Math.max(0, p.mirrorTimer - dt);
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      for (const pr of this.projectiles) {
        if (pr.kind.startsWith('PLAYER_')) continue;
        if (Math.hypot(pr.x - px, pr.y - py) <= 125) {
          this.sound.mirrorChime();
          this.addScore(120, pr.x, pr.y, '#38bdf8', 'MIRROR PARRY!');
          this.spawnParticles(pr.x, pr.y, '#7dd3fc', 8, 130, false);
          pr.kind = 'PLAYER_STING';
          pr.vx = (pr.x >= px ? 1 : -1) * 510;
          pr.vy = -12;
          pr.radius = 9;
          pr.life = 1.6;
          pr.bounces = 0;
        }
      }
    }
    if (p.beornTimer > 0) {
      p.beornTimer = Math.max(0, p.beornTimer - dt);
      if (Math.random() < 0.35) {
        this.spawnParticles(
          p.x + Math.random() * p.width,
          p.y + Math.random() * p.height,
          Math.random() < 0.5 ? '#f59e0b' : '#b45309',
          1,
          55,
          false
        );
      }
    }
    if (p.radagastCooldown > 0) p.radagastCooldown = Math.max(0, p.radagastCooldown - dt);
    if (p.radagastTimer > 0) {
      p.radagastTimer = Math.max(0, p.radagastTimer - dt);
      if (p.radagastCooldown <= 0 && !this.inSubArea) {
        const px = p.x + p.width / 2;
        const py = p.y + p.height / 2;
        // Radagast's woodland birds prioritize airborne foes, bats, & spiders across the screen!
        let target: EnemyEntity | null = null;
        let bestScore = Infinity;
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (e.x + e.width < this.cameraX || e.x > this.cameraX + VIEW_WIDTH) continue;
          const d = Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py);
          if (d > 420) continue;
          const isAirOrSpider =
            e.kind === 'NAZGUL_BAT' ||
            e.kind === 'VAMPIRE_BAT' ||
            e.kind === 'CREBAIN' ||
            e.kind === 'FELL_BEAST' ||
            e.kind === 'SPIDER' ||
            e.kind === 'GIANT_SPIDER';
          const score = isAirOrSpider ? d * 0.4 : d;
          if (score < bestScore) {
            bestScore = score;
            target = e;
          }
        }
        if (target) {
          p.radagastCooldown = 0.72;
          const tx = target.x + target.width / 2;
          const ty = target.y + target.height / 2;
          this.sound.radagastChirp();
          this.spawnParticles(tx, ty, '#fbbf24', 9, 135, false);
          this.spawnFloatingLabel(tx, target.y - 12, 'FLOCK SWOOP!', '#fde047', 0.6);
          const dir = tx >= px ? 1 : -1;
          if (this.isBossKind(target.kind)) {
            if (!(target.hitFlashTimer && target.hitFlashTimer > 0)) {
              this.damageBoss(target, 1, dir, 'RADAGAST!');
            }
          } else if (target.hp > 1) {
            if (!(target.hitFlashTimer && target.hitFlashTimer > 0)) {
              this.damageHeavyEnemy(target, 1, dir, 'STAR');
            }
          } else {
            this.defeatEnemyByImpact(target, dir, 'STAR');
          }
        }
      }
    }
    if (p.elendilTimer > 0) {
      p.elendilTimer = Math.max(0, p.elendilTimer - dt);
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      const angleBase = this.elapsedTime * 6.2;
      const orbRadius = 46;
      const starPositions = [
        { x: px + Math.cos(angleBase) * orbRadius, y: py + Math.sin(angleBase) * orbRadius },
        { x: px + Math.cos(angleBase + Math.PI) * orbRadius, y: py + Math.sin(angleBase + Math.PI) * orbRadius },
      ];
      for (const orb of starPositions) {
        for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
          const pr = this.projectiles[pi];
          if (pr.kind.startsWith('PLAYER_')) continue;
          if (Math.hypot(pr.x - orb.x, pr.y - orb.y) <= pr.radius + 16) {
            this.spawnParticles(pr.x, pr.y, '#fef08a', 6, 110, false);
            this.projectiles.splice(pi, 1);
          }
        }
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (
            orb.x + 14 > e.x &&
            orb.x - 14 < e.x + e.width &&
            orb.y + 14 > e.y &&
            orb.y - 14 < e.y + e.height
          ) {
            const dir = e.x + e.width / 2 >= px ? 1 : -1;
            if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.damageBoss(e, 1, dir, 'ELENDIL!');
              }
            } else if (e.hp > 1) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.damageHeavyEnemy(e, 1, dir, 'STAR');
              }
            } else {
              this.defeatEnemyByImpact(e, dir, 'STAR');
            }
          }
        }
      }
    }
    if (p.bombadilTimer > 0) {
      p.bombadilTimer = Math.max(0, p.bombadilTimer - dt);
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
        const pr = this.projectiles[pi];
        if (pr.kind.startsWith('PLAYER_')) continue;
        if (Math.hypot(pr.x - px, pr.y - py) <= 95) {
          this.sound.bombadilTune();
          const coinList = this.inSubArea ? this.subCoins : this.coins;
          coinList.push({
            id: this.nextEntityId++,
            x: pr.x - 14,
            y: pr.y - 14,
            collected: false,
            bobOffset: 0,
            vx: 0,
            vy: -160,
            bouncing: true,
          });
          this.spawnFloatingLabel(pr.x, pr.y - 10, 'HEY DOL!', '#fbbf24', 0.55);
          this.projectiles.splice(pi, 1);
        }
      }
    }
    if (p.ereborTimer > 0) {
      p.ereborTimer = Math.max(0, p.ereborTimer - dt);
      if (Math.random() < 0.28) {
        this.spawnParticles(p.x + Math.random() * p.width, p.y + Math.random() * p.height, '#fbbf24', 1, 40, false);
      }
    }
    if (p.manweTimer > 0) {
      p.manweTimer = Math.max(0, p.manweTimer - dt);
      if (Math.random() < 0.3) {
        this.spawnParticles(p.x + Math.random() * p.width, p.y + p.height * 0.7, '#e0f2fe', 1, 50, false);
      }
    }
    if (p.feverTimer > 0) {
      p.feverTimer = Math.max(0, p.feverTimer - dt);
      if (Math.random() < 0.5) {
        this.spawnParticles(
          p.x + p.width / 2 + (Math.random() - 0.5) * 18,
          p.y + Math.random() * p.height,
          Math.random() < 0.5 ? '#fde047' : '#f97316',
          1,
          75,
          false
        );
      }
    }
    if (p.nauglamirTimer > 0) {
      p.nauglamirTimer = Math.max(0, p.nauglamirTimer - dt);
      if (Math.random() < 0.28) {
        this.spawnParticles(
          p.x + p.width / 2 + (Math.random() - 0.5) * 18,
          p.y + Math.random() * p.height,
          '#fbbf24',
          1,
          36,
          false
        );
      }
    }
    if (p.luthienTimer > 0) {
      p.luthienTimer = Math.max(0, p.luthienTimer - dt);
      if (Math.random() < 0.32) {
        this.spawnParticles(
          p.x + p.width / 2 + (Math.random() - 0.5) * 24,
          p.y + Math.random() * p.height,
          Math.random() < 0.5 ? '#a5b4fc' : '#c084fc',
          1,
          32,
          false
        );
      }
    }
    if (p.palantirTimer > 0) {
      p.palantirTimer = Math.max(0, p.palantirTimer - dt);
      if (p.palantirZapCooldown <= 0 && !this.inSubArea) {
        const px = p.x + p.width / 2;
        const py = p.y + p.height / 2;
        const targets: EnemyEntity[] = [];
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (e.x + e.width < this.cameraX || e.x > this.cameraX + VIEW_WIDTH) continue;
          if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 440) {
            targets.push(e);
            if (targets.length >= 4) break;
          }
        }
        if (targets.length > 0) {
          p.palantirZapCooldown = 1.95;
          this.sound.palantirPulse();
          for (const target of targets) {
            const nx = target.x + target.width / 2;
            const ny = target.y + target.height / 2;
            target.stunTimer = Math.max(target.stunTimer ?? 0, 1.45);
            this.spawnParticles(nx, ny, '#a5b4fc', 8, 145, false);
            const dir = nx >= px ? 1 : -1;
            if (this.isBossKind(target.kind)) {
              if (!(target.hitFlashTimer && target.hitFlashTimer > 0)) {
                this.damageBoss(target, 1, dir, 'FORESIGHT!');
              }
            } else if (target.hp > 1) {
              if (!(target.hitFlashTimer && target.hitFlashTimer > 0)) {
                this.damageHeavyEnemy(target, 1, dir, 'STAR');
              }
            } else {
              this.defeatEnemyByImpact(target, dir, 'STAR');
            }
          }
          this.spawnFloatingLabel(px, p.y - 18, `PALANTÍR SHOCK x${targets.length}!`, '#a5b4fc', 0.7);
        }
      }
    }
    if (p.shadowfaxTimer > 0) {
      p.shadowfaxTimer = Math.max(0, p.shadowfaxTimer - dt);
      if (Math.abs(p.vx) > 65 && Math.random() < 0.45) {
        this.spawnParticles(
          p.x + p.width / 2 - p.facing * 10,
          p.y + p.height - 6,
          Math.random() < 0.5 ? '#f8fafc' : '#bae6fd',
          1,
          75,
          false
        );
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

    if (p.starMeteorCooldown > 0) p.starMeteorCooldown = Math.max(0, p.starMeteorCooldown - dt);
    if (p.starEarendilTimer > 0) {
      p.starEarendilTimer = Math.max(0, p.starEarendilTimer - dt);
      if (Math.random() < 0.4) {
        this.spawnParticles(p.x + Math.random() * p.width, p.y - 6, '#fde047', 1, 75, false);
      }
      if (p.starMeteorCooldown <= 0 && !this.inSubArea) {
        const px = p.x + p.width / 2;
        let target: EnemyEntity | null = null;
        let bestDist = 420;
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (e.x + e.width < this.cameraX || e.x > this.cameraX + VIEW_WIDTH) continue;
          const d = Math.abs(e.x + e.width / 2 - px);
          if (d < bestDist) {
            bestDist = d;
            target = e;
          }
        }
        if (target) {
          p.starMeteorCooldown = 0.44;
          this.sound.silmarilRay();
          const tx = target.x + target.width / 2;
          const ty = target.y + target.height / 2;
          this.spawnParticles(tx, ty - 28, '#fef08a', 8, 155, false);
          this.spawnParticles(tx, ty, '#fbbf24', 10, 175, false);
          this.spawnFloatingLabel(tx, target.y - 14, 'STARFALL!', '#fde047', 0.65);
          const dir = tx >= px ? 1 : -1;
          if (this.isBossKind(target.kind)) {
            if (!(target.hitFlashTimer && target.hitFlashTimer > 0)) {
              this.damageBoss(target, 2, dir, 'EVENSTAR!');
            }
          } else if (target.hp > 2) {
            if (!(target.hitFlashTimer && target.hitFlashTimer > 0)) {
              this.damageHeavyEnemy(target, 2, dir, 'STAR');
            }
          } else {
            this.defeatEnemyByImpact(target, dir, 'STAR', 300);
          }
        }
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

    // Innate Sword Slash in base/Lembas form for Fëanor, Fingolfin, and Túrin!
    if (
      runJustPressed &&
      (p.form === 'HALFLING' || p.form === 'LEMBAS') &&
      (this.selectedHero === 'FEANOR' ||
        this.selectedHero === 'FINGOLFIN' ||
        this.selectedHero === 'TURIN') &&
      p.slashCooldown <= 0
    ) {
      p.slashTimer = 0.2;
      p.slashCooldown = 0.28;
      p.throwAnimTimer = 0.2;
      this.sound.swordSlash();
      const slashColor =
        this.selectedHero === 'TURIN'
          ? '#a855f7'
          : this.selectedHero === 'FINGOLFIN'
            ? '#7dd3fc'
            : '#fde047';
      this.spawnParticles(
        p.x + p.width / 2 + p.facing * 20,
        p.y + p.height * 0.45,
        slashColor,
        8,
        140,
        false
      );
      this.performBladeSlashCheck();
      if (this.selectedHero === 'TURIN') {
        this.emitTurinActionDamage(p.x + p.width / 2 + p.facing * 22, p.y + p.height * 0.5, 108, 'GURTHANG!');
      }
    }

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
          const stingVys = lvl === 1 ? [0] : lvl === 2 ? [-28, 28] : [-80, -28, 28, 80];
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
          const panVys = lvl === 1 ? [-240] : lvl === 2 ? [-205, -305] : [-165, -230, -295, -360];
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
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-28, 28] : [-84, -42, 0, 42, 84];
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
      } else if (this.selectedHero === 'GIMLI' || this.selectedHero === 'THORIN') {
        const projKind = this.selectedHero === 'THORIN' ? 'PLAYER_HAMMER' : 'PLAYER_AXE';
        if (this.projectiles.filter((pr) => pr.kind === projKind).length < 2 * lvl) {
          p.fireCooldown = Math.max(0.24, 0.34 - (lvl - 1) * 0.04);
          p.throwAnimTimer = 0.2;
          if (this.selectedHero === 'THORIN') {
            this.sound.hammerThrow();
          } else {
            this.sound.axeThrow();
          }
          const arcVys = lvl === 1 ? [-270] : lvl === 2 ? [-230, -335] : [-180, -245, -310, -375];
          arcVys.forEach((vy, idx) => {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: projKind,
              x: p.x + p.width / 2 + p.facing * 12,
              y: p.y + p.height * 0.38,
              vx: p.facing * (320 + idx * 24) + p.vx * 0.25,
              vy,
              radius: this.selectedHero === 'THORIN' ? 10 : 9,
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
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-26, 26] : [-76, -26, 26, 76];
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
      } else if (
        this.selectedHero === 'GANDALF' ||
        this.selectedHero === 'GALADRIEL' ||
        this.selectedHero === 'LUTHIEN' ||
        this.selectedHero === 'ELROND'
      ) {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_LIGHT').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.18, 0.27 - (lvl - 1) * 0.04);
          p.throwAnimTimer = 0.18;
          this.sound.lightningCast();
          const boltVys = lvl === 1 ? [0] : lvl === 2 ? [-38, 38] : [-90, -30, 30, 90];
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
      } else if (
        this.selectedHero === 'FEANOR' ||
        this.selectedHero === 'EARENDIL' ||
        this.selectedHero === 'GLORFINDEL'
      ) {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_SILMARIL').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.14, 0.23 - (lvl - 1) * 0.03);
          p.throwAnimTimer = 0.17;
          this.sound.silmarilRay();
          const rayVys =
            this.selectedHero === 'FEANOR'
              ? lvl === 1
                ? [-16, 16]
                : lvl === 2
                  ? [-36, 0, 36]
                  : [-84, -42, 0, 42, 84]
              : lvl === 1
                ? [0]
                : lvl === 2
                  ? [-32, 32]
                  : [-72, -24, 24, 72];
          for (const vy of rayVys) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_SILMARIL',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.4,
              vx: p.facing * 600,
              vy,
              radius: 9,
              life: 1.55,
              bounces: 0,
            });
          }
        }
      } else if (this.selectedHero === 'FINGOLFIN') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_SPEAR').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.14, 0.21 - (lvl - 1) * 0.03);
          p.throwAnimTimer = 0.16;
          this.sound.ringilSlash();
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-24, 24] : [-72, -24, 24, 72];
          for (const vy of spreadVy) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_SPEAR',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.42,
              vx: p.facing * 610,
              vy,
              radius: 8,
              life: 1.55,
              bounces: 0,
            });
          }
        }
      } else if (this.selectedHero === 'TURIN') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_NARSIL').length < 2 * lvl) {
          p.fireCooldown = Math.max(0.18, 0.27 - (lvl - 1) * 0.04);
          p.throwAnimTimer = 0.2;
          p.slashTimer = 0.16;
          this.sound.narsilWave();
          const waveVy = lvl === 1 ? [0] : lvl === 2 ? [-30, 30] : [-75, -25, 25, 75];
          for (const vy of waveVy) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_NARSIL',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.44,
              vx: p.facing * 525,
              vy,
              radius: 10,
              life: 1.2,
              bounces: 0,
            });
          }
          this.performBladeSlashCheck();
        }
      } else if (this.selectedHero === 'BOROMIR' || this.selectedHero === 'MERRY') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_STING').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.15, 0.23 - (lvl - 1) * 0.03);
          p.throwAnimTimer = 0.18;
          this.sound.swordSlash();
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-26, 26] : [-76, -26, 26, 76];
          for (const vy of spreadVy) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_STING',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.42,
              vx: p.facing * 525,
              vy,
              radius: this.selectedHero === 'BOROMIR' ? 11 : 9,
              life: 1.2,
              bounces: 0,
            });
          }
        }
      } else if (this.selectedHero === 'EOWYN') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_SPEAR').length < 3 * lvl) {
          p.fireCooldown = Math.max(0.14, 0.22 - (lvl - 1) * 0.03);
          p.throwAnimTimer = 0.16;
          this.sound.spearThrow();
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-24, 24] : [-72, -24, 24, 72];
          for (const vy of spreadVy) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_SPEAR',
              x: p.x + p.width / 2 + p.facing * 16,
              y: p.y + p.height * 0.42,
              vx: p.facing * 575,
              vy,
              radius: 8,
              life: 1.5,
              bounces: 0,
            });
          }
        }
      } else if (this.selectedHero === 'FARAMIR' || this.selectedHero === 'BARD') {
        if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_ARROW').length < 4 * lvl) {
          p.fireCooldown = Math.max(0.13, 0.21 - (lvl - 1) * 0.03);
          p.throwAnimTimer = 0.15;
          this.sound.arrowShot();
          const spreadVy = lvl === 1 ? [0] : lvl === 2 ? [-26, 26] : [-88, -44, 0, 44, 88];
          for (const vy of spreadVy) {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'PLAYER_ARROW',
              x: p.x + p.width / 2 + p.facing * 14,
              y: p.y + p.height * 0.42,
              vx: p.facing * (this.selectedHero === 'BARD' ? 580 : 540),
              vy,
              radius: 7,
              life: 1.85,
              bounces: 0,
            });
          }
        }
      } else if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_FIRE').length < 3 * lvl) {
        p.fireCooldown = Math.max(0.16, 0.25 - (lvl - 1) * 0.04);
        p.throwAnimTimer = 0.16;
        this.sound.fireball();
        const fireVys = lvl === 1 ? [90] : lvl === 2 ? [30, 150] : [-85, 0, 85, 175];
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

    const hornCooldownMult = p.hornTimer > 0 ? 0.55 : 1;

    // Staff of the White Wizard: chain-lightning beams + true levitation hover!
    if (runJustPressed && p.form === 'WIZARD_WHITE' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.wizardLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_LIGHT').length < 3 * lvl) {
        p.fireCooldown = Math.max(0.14, 0.26 - (lvl - 1) * 0.04) * hornCooldownMult;
        p.throwAnimTimer = 0.18;
        this.sound.lightningCast();
        const lightVys = lvl === 1 ? [0] : lvl === 2 ? [-44, 44] : [-100, -34, 34, 100];
        for (const vy of lightVys) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_LIGHT',
            x: p.x + p.width / 2 + p.facing * 16,
            y: p.y + p.height * 0.4,
            vx: p.facing * (p.hornTimer > 0 ? 680 : 590),
            vy,
            radius: 9,
            life: 1.6,
            bounces: 0,
          });
        }
      }
    }

    // Bow of Galadhrim: homing seeker golden-emerald arrows (totally distinct from flat Hero arrows!)
    if (runJustPressed && p.form === 'BOW' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.bowLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_ARROW').length < 5 * lvl) {
        p.fireCooldown = Math.max(0.11, 0.19 - (lvl - 1) * 0.03) * hornCooldownMult;
        p.throwAnimTimer = 0.15;
        this.sound.arrowShot();
        const spreadVy = lvl === 1 ? [-45] : lvl === 2 ? [-130, 50] : [-190, -95, -10, 75, 160];
        for (const vy of spreadVy) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_ARROW',
            x: p.x + p.width / 2 + p.facing * 14,
            y: p.y + p.height * 0.42,
            vx: p.facing * 510,
            vy,
            radius: 7,
            life: 2.2,
            bounces: 0,
            homing: true,
          });
        }
      }
    }

    // Durin's Storm Hammer: brick-smashing warhammers + seismic Ground Slam!
    if (runJustPressed && p.form === 'HAMMER' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.hammerLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_HAMMER').length < 2 * lvl) {
        p.fireCooldown = Math.max(0.18, 0.32 - (lvl - 1) * 0.04) * hornCooldownMult;
        p.throwAnimTimer = 0.2;
        this.sound.hammerThrow();
        const arcVys = lvl === 1 ? [-255] : lvl === 2 ? [-215, -315] : [-170, -230, -295, -360];
        arcVys.forEach((vy, idx) => {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_HAMMER',
            x: p.x + p.width / 2 + p.facing * 12,
            y: p.y + p.height * 0.38,
            vx: p.facing * (350 + idx * 25) + p.vx * 0.25,
            vy,
            radius: 10,
            life: 2.1,
            bounces: 0,
          });
        });
      }
    }

    // Aeglos Frost-Spear: heavy skewering ice-wake javelins that chill heavy foes & pierce lanes!
    if (runJustPressed && p.form === 'SPEAR' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.spearLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_SPEAR').length < 3 * lvl) {
        p.fireCooldown = Math.max(0.16, 0.26 - (lvl - 1) * 0.03) * hornCooldownMult;
        p.throwAnimTimer = 0.18;
        this.sound.spearThrow();
        const spearVys = lvl === 1 ? [0] : lvl === 2 ? [-28, 28] : [-72, -24, 24, 72];
        for (const vy of spearVys) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_SPEAR',
            x: p.x + p.width / 2 + p.facing * 16,
            y: p.y + p.height * 0.42,
            vx: p.facing * 675,
            vy,
            radius: 9,
            life: 1.7,
            bounces: 0,
            pierceLeft: 3 + lvl,
          });
        }
      }
    }

    // Shards of Narsil: blazing Earth-Breaker shockwave arc that shatters stone & rock!
    if (runJustPressed && p.form === 'NARSIL' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.narsilLevel);
      p.fireCooldown = Math.max(0.18, 0.29 - (lvl - 1) * 0.04) * hornCooldownMult;
      p.slashTimer = 0.22;
      p.throwAnimTimer = 0.22;
      this.sound.narsilWave();
      this.spawnParticles(
        p.x + p.width / 2 + p.facing * 20,
        p.y + p.height * 0.45,
        '#fde047',
        8 + lvl * 3,
        150,
        false
      );
      const waveOffsets = lvl === 1 ? [0] : lvl === 2 ? [-18, 18] : [-42, -14, 14, 42];
      for (const dy of waveOffsets) {
        this.projectiles.push({
          id: this.nextEntityId++,
          kind: 'PLAYER_NARSIL',
          x: p.x + p.width / 2 + p.facing * 18,
          y: p.y + p.height * 0.55 + dy,
          vx: p.facing * 505,
          vy: 0,
          radius: 13,
          life: 1.15,
          bounces: 0,
        });
      }
      this.performBladeSlashCheck();
    }

    // Silmaril Jewel: piercing hallowed rays + purges nearby enemy bolts into score!
    if (runJustPressed && p.form === 'SILMARIL' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.silmarilLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_SILMARIL').length < 4 * lvl) {
        p.fireCooldown = Math.max(0.13, 0.23 - (lvl - 1) * 0.03) * hornCooldownMult;
        p.throwAnimTimer = 0.18;
        this.sound.silmarilRay();
        const px = p.x + p.width / 2;
        const py = p.y + p.height / 2;
        for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
          const ePr = this.projectiles[pi];
          if (ePr.kind.startsWith('PLAYER_')) continue;
          if (Math.hypot(ePr.x - px, ePr.y - py) <= 150) {
            this.addScore(50, ePr.x, ePr.y, '#fef08a', 'PURGE!');
            this.spawnParticles(ePr.x, ePr.y, '#fef9c3', 6, 110, false);
            this.projectiles.splice(pi, 1);
          }
        }
        const rayVys = lvl === 1 ? [-26, 26] : lvl === 2 ? [-64, 0, 64] : [-120, -60, 0, 60, 120];
        for (const vy of rayVys) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_SILMARIL',
            x: p.x + p.width / 2 + p.facing * 16,
            y: p.y + p.height * 0.42,
            vx: p.facing * 635,
            vy,
            radius: 10,
            life: 1.65,
            bounces: 0,
          });
        }
      }
    }

    // Ringil Frost-Blade: twin diagonal icy star-arcs that chill/freeze enemies & deal 2x boss damage!
    if (runJustPressed && p.form === 'RINGIL' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.ringilLevel);
      p.fireCooldown = Math.max(0.15, 0.25 - (lvl - 1) * 0.035) * hornCooldownMult;
      p.slashTimer = 0.22;
      p.throwAnimTimer = 0.2;
      this.sound.ringilSlash();
      this.spawnParticles(
        p.x + p.width / 2 + p.facing * 20,
        p.y + p.height * 0.45,
        '#7dd3fc',
        8 + lvl * 3,
        145,
        false
      );
      const ringilVys = lvl === 1 ? [-95, 95] : lvl === 2 ? [-130, 0, 130] : [-165, -55, 55, 165];
      for (const vy of ringilVys) {
        this.projectiles.push({
          id: this.nextEntityId++,
          kind: 'PLAYER_RINGIL',
          x: p.x + p.width / 2 + p.facing * 18,
          y: p.y + p.height * 0.44,
          vx: p.facing * 520,
          vy,
          radius: 10,
          life: 1.25,
          bounces: 0,
        });
      }
      this.performBladeSlashCheck();
    }

    // Dwarven Returning Boomerang Hatchet
    if (runJustPressed && p.form === 'BOOMERANG' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.boomerangLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_BOOMERANG').length < 2 * lvl) {
        p.fireCooldown = Math.max(0.16, 0.26 - (lvl - 1) * 0.04);
        p.throwAnimTimer = 0.18;
        this.sound.boomerangThrow();
        const vys = lvl === 1 ? [0] : lvl === 2 ? [-36, 36] : [-84, -28, 28, 84];
        for (const vy of vys) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_BOOMERANG',
            x: p.x + p.width / 2 + p.facing * 16,
            y: p.y + p.height * 0.42,
            vx: p.facing * 490,
            vy,
            radius: 10,
            life: 1.5,
            bounces: 0,
            returnTimer: 0.42,
          });
        }
      }
    }

    // Mithrin Frost-Orb: bouncing spheres that freeze enemies into sliding ice blocks!
    if (runJustPressed && p.form === 'FROST_ORB' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.frostLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_FROST_ORB').length < 3 * lvl) {
        p.fireCooldown = Math.max(0.16, 0.25 - (lvl - 1) * 0.035);
        p.throwAnimTimer = 0.17;
        this.sound.frostCast();
        const vys = lvl === 1 ? [75] : lvl === 2 ? [-10, 120] : [-95, -15, 65, 155];
        for (const vy of vys) {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_FROST_ORB',
            x: p.x + p.width / 2 + p.facing * 14,
            y: p.y + p.height * 0.42,
            vx: p.facing * 410 + p.vx * 0.2,
            vy,
            radius: 9,
            life: 2.3,
            bounces: 0,
          });
        }
      }
    }

    // Siege Mace of Grond: seismic shockwaves that crush bricks & armor!
    if (runJustPressed && p.form === 'GROND' && p.fireCooldown <= 0) {
      const lvl = Math.max(1, p.grondLevel);
      if (this.projectiles.filter((pr) => pr.kind === 'PLAYER_GROND').length < 2 * lvl) {
        p.fireCooldown = Math.max(0.22, 0.34 - (lvl - 1) * 0.04);
        p.throwAnimTimer = 0.22;
        this.sound.groundSlam();
        this.triggerShake(4.2, 0.14);
        const vys = lvl === 1 ? [-195] : lvl === 2 ? [-165, -265] : [-125, -185, -245, -310];
        vys.forEach((vy, idx) => {
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: 'PLAYER_GROND',
            x: p.x + p.width / 2 + p.facing * 16,
            y: p.y + p.height * 0.4,
            vx: p.facing * (385 + idx * 25),
            vy,
            radius: 12,
            life: 1.9,
            bounces: 0,
          });
        });
      }
    }

    // Feather of Gwaihir (EAGLE form): Active Wing-Gale & Feather Razor Volley!
    if (runJustPressed && p.form === 'EAGLE' && p.fireCooldown <= 0) {
      p.fireCooldown = 0.28 * hornCooldownMult;
      p.throwAnimTimer = 0.18;
      this.sound.eagleFlap();
      const px = p.x + p.width / 2;
      const py = p.y + p.height * 0.48;
      this.spawnParticles(px + p.facing * 14, py, '#fef3c7', 10, 145, false);
      for (const vy of [-36, 36]) {
        this.projectiles.push({
          id: this.nextEntityId++,
          kind: 'PLAYER_ARROW',
          x: px + p.facing * 14,
          y: py,
          vx: p.facing * 560,
          vy,
          radius: 7,
          life: 1.45,
          bounces: 0,
        });
      }
      if (!p.onGround) {
        p.vy = Math.min(p.vy, -165);
      }
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.kind === 'LAVA_SPARK' || this.isBossKind(e.kind)) continue;
        if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 115) {
          e.vx = p.facing * 260;
          e.vy = -210;
          e.stunTimer = Math.max(e.stunTimer ?? 0, 0.6);
        }
      }
    }

    // Mithril Mail (MITHRIL form): Active Shield Bash & Ward Shockwave!
    if (runJustPressed && p.form === 'MITHRIL' && p.slashCooldown <= 0) {
      const mastery = p.mithrilMastery || 0;
      p.slashTimer = 0.22;
      p.slashCooldown = Math.max(0.24, 0.38 - mastery * 0.005) * hornCooldownMult;
      p.throwAnimTimer = 0.18;
      p.vx = p.facing * Math.max(Math.abs(p.vx), 260 + mastery * 4);
      this.sound.deflect();
      const px = p.x + p.width / 2;
      const py = p.y + p.height * 0.5;
      this.spawnParticles(px + p.facing * 18, py, '#7dd3fc', 10, 155, false);
      this.performBladeSlashCheck();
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

    // Sting Elven Parry-Blade: ultra-fast 360° whirlwind melee cleave & projectile parry (no ranged waves!)
    if (runJustPressed && p.form === 'BLADE' && p.slashCooldown <= 0) {
      p.slashTimer = 0.24;
      p.slashCooldown = Math.max(0.16, 0.3 - (p.bladeLevel - 1) * 0.06) * hornCooldownMult;
      p.throwAnimTimer = 0.22;
      this.sound.swordSlash();
      this.spawnParticles(
        p.x + p.width / 2 + p.facing * 20,
        p.y + p.height * 0.45,
        '#7dd3fc',
        8 + p.bladeLevel * 4,
        150,
        false
      );
      this.performBladeSlashCheck();
    }

    // Elven Cloak Stealth Dash (works mid-air in non-Rocket forms AND on the ground in non-weapon forms!)
    const isStealthGroundForm =
      p.form === 'HALFLING' || p.form === 'LEMBAS' || p.form === 'MITHRIL' || p.form === 'EAGLE';
    if (
      runJustPressed &&
      p.cloakTimer > 0 &&
      p.cloakDashReady &&
      (p.cloakDashCooldown ?? 0) <= 0 &&
      p.form !== 'ROCKET' &&
      (!p.onGround || isStealthGroundForm)
    ) {
      if (!p.onGround) {
        p.cloakDashReady = false;
      } else {
        p.cloakDashCooldown = 0.55;
        p.invulnTimer = Math.max(p.invulnTimer, 0.22);
      }
      p.vx = p.facing * 435;
      if (!p.onGround) p.vy = -90;
      this.sound.cloakDash();
      this.spawnParticles(p.x + p.width / 2, p.y + p.height * 0.5, '#34d399', 10, 145, false);
    }

    // Active Relic Action Pulse when pressing Action with active relic buffs (works on-demand!)
    if (runJustPressed && (p.relicActionCooldown ?? 0) <= 0) {
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      let triggeredRelic = false;
      if (p.hornTimer > 0) {
        triggeredRelic = true;
        this.sound.hornBlast();
        this.triggerShake(6, 0.2);
        for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
          const pr = this.projectiles[pi];
          if (!pr.kind.startsWith('PLAYER_') && Math.hypot(pr.x - px, pr.y - py) <= 280) {
            this.spawnParticles(pr.x, pr.y, '#fde047', 5, 110, false);
            this.projectiles.splice(pi, 1);
          }
        }
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 210) {
            const dir = e.x + e.width / 2 >= px ? 1 : -1;
            if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) this.damageBoss(e, 1, dir, 'HORN!');
            } else {
              this.defeatEnemyByImpact(e, dir, 'SLAM');
            }
          }
        }
      } else if (p.beornTimer > 0) {
        triggeredRelic = true;
        this.sound.beornRoar();
        this.spawnParticles(px + p.facing * 20, py, '#fb923c', 10, 150, false);
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 150) {
            const dir = e.x + e.width / 2 >= px ? 1 : -1;
            if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) this.damageBoss(e, 1, dir, 'MAUL!');
            } else {
              this.defeatEnemyByImpact(e, dir, 'SLAM');
            }
          }
        }
      } else if (p.luthienTimer > 0) {
        triggeredRelic = true;
        this.sound.luthienSong();
        this.spawnParticles(px, py, '#c084fc', 10, 130, false);
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK' || this.isBossKind(e.kind)) continue;
          if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 230) {
            e.asleep = true;
            e.vx = 0;
            e.stunTimer = Math.max(e.stunTimer ?? 0, 2.5);
          }
        }
      } else if (p.palantirTimer > 0) {
        triggeredRelic = true;
        p.palantirZapCooldown = 0;
        this.sound.palantirPulse();
        this.spawnParticles(px, py, '#a5b4fc', 8, 120, false);
      } else if (p.radagastTimer > 0) {
        triggeredRelic = true;
        p.radagastCooldown = 0;
        this.sound.radagastChirp();
        this.spawnParticles(px, py - 10, '#84cc16', 8, 120, false);
      } else if (p.starEarendilTimer > 0) {
        triggeredRelic = true;
        p.starMeteorCooldown = 0;
        this.sound.silmarilRay();
        this.spawnParticles(px, py - 12, '#fde047', 8, 135, false);
      } else if (p.elendilTimer > 0 || p.phialTimer > 0 || p.ringTimer > 0) {
        triggeredRelic = true;
        this.sound.silmarilRay();
        this.spawnParticles(px, py, '#fef08a', 10, 145, false);
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK' || this.isBossKind(e.kind)) continue;
          if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 135) {
            e.stunTimer = Math.max(e.stunTimer ?? 0, 1.4);
          }
        }
      } else if (p.bombadilTimer > 0) {
        triggeredRelic = true;
        this.sound.bombadilTune();
        this.spawnParticles(px, py, '#fde047', 8, 120, false);
      } else if (p.ereborTimer > 0 || p.nauglamirTimer > 0) {
        triggeredRelic = true;
        this.sound.nauglamirChime();
        this.spawnParticles(px, py, '#fbbf24', 8, 120, false);
      } else if (p.manweTimer > 0) {
        triggeredRelic = true;
        this.sound.manweGale();
        if (!p.onGround) p.vy = Math.min(p.vy, -320);
        this.spawnParticles(px, py + 8, '#bae6fd', 10, 140, false);
      } else if (p.mirrorTimer > 0) {
        triggeredRelic = true;
        this.sound.mirrorChime();
        this.spawnParticles(px, py, '#7dd3fc', 8, 130, false);
      } else if (p.rohanTimer > 0 || p.shadowfaxTimer > 0) {
        triggeredRelic = true;
        this.sound.rohanCharge();
        this.spawnParticles(px, py + p.height * 0.3, '#f8fafc', 8, 130, false);
      } else if (p.giantTimer > 0) {
        triggeredRelic = true;
        this.triggerGimliTremor(180, 'ENT QUAKE!');
      } else if (
        isStealthGroundForm &&
        this.selectedHero !== 'FEANOR' &&
        this.selectedHero !== 'FINGOLFIN' &&
        this.selectedHero !== 'TURIN' &&
        p.form !== 'MITHRIL' &&
        p.form !== 'EAGLE'
      ) {
        triggeredRelic = true;
        p.slashTimer = 0.16;
        this.sound.swordSlash();
        this.spawnParticles(px + p.facing * 14, py, '#e7e5e4', 5, 95, false);
        this.performBladeSlashCheck();
      }
      if (triggeredRelic) {
        p.relicActionCooldown = 1.1;
      }
    }

    // Ground-Slam (Mithril, Durin Hammer, Ringil, Grond, OR Gimli/Thorin/Boromir/Turin in any grown form)
    const canSlam =
      p.form === 'MITHRIL' ||
      p.form === 'HAMMER' ||
      p.form === 'RINGIL' ||
      p.form === 'GROND' ||
      ((this.selectedHero === 'GIMLI' ||
        this.selectedHero === 'THORIN' ||
        this.selectedHero === 'BOROMIR' ||
        this.selectedHero === 'TURIN') &&
        p.form !== 'HALFLING');
    if (!p.onGround && canSlam && !p.slamming && this.input.down && p.vy > -180) {
      p.slamming = true;
      p.vx *= 0.25;
      p.vy = 700;
      this.spawnParticles(p.x + p.width / 2, p.y + p.height / 2, '#38bdf8', 6, 90, false);
    }

    const shadowfaxSpeedMult = p.shadowfaxTimer > 0 ? 1.42 : 1;
    const manweSpeedMult = p.manweTimer > 0 && !p.onGround ? 1.22 : 1;
    const feverSpeedMult = p.feverTimer > 0 ? 1.2 : 1;
    const mithrilSpeedMult = p.form === 'MITHRIL' ? 1 + (p.mithrilMastery || 0) * 0.008 : 1;
    const shadowfaxJumpBoost = p.shadowfaxTimer > 0 ? -40 : 0;
    const cloakJumpBoost = p.cloakTimer > 0 ? -55 : 0;
    const starEarendilJumpBoost = p.starEarendilTimer > 0 ? -48 : 0;
    const manweJumpBoost = p.manweTimer > 0 ? -42 : 0;
    const mithrilJumpBoost = p.form === 'MITHRIL' ? -((p.mithrilMastery || 0) * 1.6) : 0;
    const walkSpeed =
      (this.selectedHero === 'LEGOLAS'
        ? 276
        : this.selectedHero === 'GLORFINDEL'
          ? 266
          : this.selectedHero === 'FEANOR' || this.selectedHero === 'EOWYN'
            ? 250
            : this.selectedHero === 'EARENDIL'
              ? 248
              : this.selectedHero === 'FARAMIR'
                ? 244
                : this.selectedHero === 'MERRY' || this.selectedHero === 'LUTHIEN'
                  ? 242
                  : this.selectedHero === 'BARD'
                    ? 240
                    : this.selectedHero === 'ARAGORN' ||
                        this.selectedHero === 'FINGOLFIN' ||
                        this.selectedHero === 'TURIN' ||
                        this.selectedHero === 'PIPPIN'
                      ? 238
                      : this.selectedHero === 'ELROND'
                        ? 234
                        : this.selectedHero === 'GALADRIEL'
                          ? 230
                          : this.selectedHero === 'HOBBIT'
                            ? 226
                            : this.selectedHero === 'BOROMIR'
                              ? 224
                              : this.selectedHero === 'THORIN'
                                ? 220
                                : this.selectedHero === 'SAM' || this.selectedHero === 'BOMBADIL'
                                  ? 218
                                  : this.selectedHero === 'GANDALF'
                                    ? 214
                                    : this.selectedHero === 'GIMLI'
                                      ? 210
                                      : MAX_WALK_SPEED) *
      shadowfaxSpeedMult *
      manweSpeedMult *
      feverSpeedMult *
      mithrilSpeedMult;
    const runSpeed =
      (this.selectedHero === 'LEGOLAS'
        ? 406
        : this.selectedHero === 'GLORFINDEL'
          ? 392
          : this.selectedHero === 'FEANOR'
            ? 365
            : this.selectedHero === 'EOWYN'
              ? 362
              : this.selectedHero === 'EARENDIL'
                ? 358
                : this.selectedHero === 'FARAMIR'
                  ? 354
                  : this.selectedHero === 'BARD'
                    ? 348
                    : this.selectedHero === 'MERRY' || this.selectedHero === 'LUTHIEN'
                      ? 346
                      : this.selectedHero === 'ARAGORN' ||
                          this.selectedHero === 'FINGOLFIN' ||
                          this.selectedHero === 'TURIN' ||
                          this.selectedHero === 'PIPPIN'
                        ? 342
                        : this.selectedHero === 'ELROND'
                          ? 338
                          : this.selectedHero === 'GALADRIEL'
                            ? 330
                            : this.selectedHero === 'HOBBIT'
                              ? 326
                              : this.selectedHero === 'BOROMIR'
                                ? 322
                                : this.selectedHero === 'THORIN'
                                  ? 318
                                  : this.selectedHero === 'SAM'
                                    ? 315
                                    : this.selectedHero === 'BOMBADIL'
                                      ? 314
                                      : this.selectedHero === 'GANDALF'
                                        ? 308
                                        : this.selectedHero === 'GIMLI'
                                          ? 306
                                          : MAX_RUN_SPEED) *
      shadowfaxSpeedMult *
      manweSpeedMult *
      feverSpeedMult *
      mithrilSpeedMult;
    const jumpVel =
      (this.selectedHero === 'LEGOLAS'
        ? -582
        : this.selectedHero === 'GLORFINDEL'
          ? -564
          : this.selectedHero === 'EARENDIL'
            ? -554
            : this.selectedHero === 'EOWYN'
              ? -550
              : this.selectedHero === 'FEANOR'
                ? -548
                : this.selectedHero === 'FARAMIR'
                  ? -546
                  : this.selectedHero === 'PIPPIN' ||
                      this.selectedHero === 'LUTHIEN' ||
                      this.selectedHero === 'MERRY' ||
                      this.selectedHero === 'BARD'
                    ? -544
                    : this.selectedHero === 'BOMBADIL'
                      ? -542
                      : this.selectedHero === 'GIMLI'
                        ? -540
                        : this.selectedHero === 'ELROND'
                          ? -538
                          : this.selectedHero === 'ARAGORN' ||
                              this.selectedHero === 'TURIN' ||
                              this.selectedHero === 'FINGOLFIN' ||
                              this.selectedHero === 'GALADRIEL'
                            ? -536
                            : this.selectedHero === 'THORIN'
                              ? -534
                              : this.selectedHero === 'BOROMIR' || this.selectedHero === 'HOBBIT'
                                ? -530
                                : this.selectedHero === 'SAM'
                                  ? -522
                                  : this.selectedHero === 'GANDALF'
                                    ? -518
                                    : JUMP_VELOCITY) +
      shadowfaxJumpBoost +
      cloakJumpBoost +
      starEarendilJumpBoost +
      manweJumpBoost +
      mithrilJumpBoost;
    const runJumpVel =
      (this.selectedHero === 'LEGOLAS'
        ? -618
        : this.selectedHero === 'GLORFINDEL'
          ? -600
          : this.selectedHero === 'EARENDIL'
            ? -590
            : this.selectedHero === 'EOWYN'
              ? -584
              : this.selectedHero === 'FEANOR'
                ? -582
                : this.selectedHero === 'FARAMIR'
                  ? -580
                  : this.selectedHero === 'BARD'
                    ? -578
                    : this.selectedHero === 'PIPPIN' ||
                        this.selectedHero === 'LUTHIEN' ||
                        this.selectedHero === 'MERRY' ||
                        this.selectedHero === 'BOMBADIL'
                      ? -576
                      : this.selectedHero === 'GIMLI' || this.selectedHero === 'ELROND'
                        ? -572
                        : this.selectedHero === 'ARAGORN' ||
                            this.selectedHero === 'TURIN' ||
                            this.selectedHero === 'FINGOLFIN'
                          ? -570
                          : this.selectedHero === 'GALADRIEL' || this.selectedHero === 'THORIN'
                            ? -568
                            : this.selectedHero === 'BOROMIR' || this.selectedHero === 'HOBBIT'
                              ? -564
                              : this.selectedHero === 'SAM'
                                ? -556
                                : this.selectedHero === 'GANDALF'
                                  ? -550
                                  : RUN_JUMP_VELOCITY) +
      shadowfaxJumpBoost +
      cloakJumpBoost +
      starEarendilJumpBoost +
      manweJumpBoost +
      mithrilJumpBoost;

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
              p.starEarendilTimer > 0 ||
              p.giantTimer > 0 ||
              p.rocketTimer > 0 ||
              p.bombadilTimer > 0 ||
              this.selectedHero === 'BOMBADIL' ||
              p.form === 'BLADE' ||
              p.form === 'NARSIL' ||
              p.form === 'RINGIL' ||
              p.form === 'SILMARIL' ||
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
      if (p.onGround && this.selectedHero !== 'FEANOR') {
        const footCol = Math.max(0, Math.min(grid[0].length - 1, Math.floor((p.x + p.width / 2) / TILE_SIZE)));
        const footRow = Math.floor((p.y + p.height + 2) / TILE_SIZE);
        if (grid[footRow]?.[footCol] === TileType.ICE_PLANK) {
          onIce = true;
        }
      }
    }

    const inBarrowChill =
      !this.inSubArea &&
      this.selectedHero !== 'GLORFINDEL' &&
      p.ringTimer <= 0 &&
      p.phialTimer <= 0 &&
      this.enemies.some(
        (e) =>
          e.alive &&
          !e.squished &&
          !e.asleep &&
          !e.frozenTimer &&
          e.kind === 'BARROW_WIGHT' &&
          Math.hypot(e.x + e.width / 2 - (p.x + p.width / 2), e.y + e.height / 2 - (p.y + p.height / 2)) <= 95
      );

    // Rocket active surge physics vs normal movement
    if (p.rocketTimer > 0) {
      p.rocketTimer = Math.max(0, p.rocketTimer - dt);
      p.vx = p.facing * (485 + (p.rocketLevel - 1) * 45);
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
      // Horizontal Movement (with Mirkwood Web Snare slow, Barrow-wight frost chill & Lake-town Black-Ice slide!)
      const baseMax = p.ringTimer > 0 ? Math.max(360, runSpeed) : this.input.run ? runSpeed : walkSpeed;
      const slowMult = Math.max(0.5, (inWebSnare ? 0.52 : 1) * (inBarrowChill ? 0.72 : 1));
      const maxSpeed = baseMax * slowMult;
      const agilityMult = this.selectedHero === 'LEGOLAS' ? 1.38 : this.selectedHero === 'GLORFINDEL' ? 1.22 : 1;
      const isSnowy = this.weather === 'SNOW';
      const isRainy = this.weather === 'RAIN';
      const friction = (onIce || isSnowy) ? FRICTION_GROUND * 0.24 : isRainy ? FRICTION_GROUND * 0.72 : FRICTION_GROUND;
      const accel = (p.onGround ? ((onIce || isSnowy) ? ACCEL_GROUND * 0.45 : ACCEL_GROUND) : ACCEL_AIR) * agilityMult;
      const moveDir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);

      if (this.weather === 'ASH_STORM' && p.onGround && (moveDir !== 0 || Math.abs(p.vx) > 25)) {
        const windPush = Math.sin(this.elapsedTime * 2.2) * 20;
        p.vx += windPush * dt;
      }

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
      p.jumpBufferTimer = 0.15;
    } else {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.onGround) {
      p.coyoteTimer = 0.11;
      p.stompCombo = 0;
      p.wallSlideDir = 0;
      p.wallCoyoteTimer = 0;
      p.cloakDashReady = true;
      p.airSpringsLeft =
        this.selectedHero === 'MERRY' || this.selectedHero === 'EARENDIL' ? 1 : 0;
      p.airSpringAvailable = p.airSpringsLeft > 0;
      if (p.rocketTimer <= 0) {
        p.rocketAirLeft = p.form === 'ROCKET' ? p.rocketLevel : 0;
        p.rocketAirAvailable = p.rocketAirLeft > 0;
      }
      p.eagleFlaps = p.form === 'EAGLE' ? p.maxEagleFlaps : 0;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      p.wallCoyoteTimer = Math.max(0, p.wallCoyoteTimer - dt);
    }

    const activeWallDir = p.wallSlideDir !== 0 ? p.wallSlideDir : p.wallCoyoteTimer > 0 ? p.lastWallDir : 0;

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0 && !p.slamming) {
      const fast = Math.abs(p.vx) > walkSpeed * 0.9;
      const webMult = inWebSnare ? 0.86 : 1;
      if (this.standingPlatform && dt > 0) {
        const platVx = Math.max(-140, Math.min(140, (this.standingPlatform.dx / dt) * 0.45));
        p.vx += platVx;
      }
      p.vy = (fast ? runJumpVel : jumpVel) * webMult;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      this.sound.jump(p.form !== 'HALFLING');
      this.spawnParticles(p.x + p.width / 2, p.y + p.height, '#e7e5e4', 4, 70, false);
      if (p.manweTimer > 0) {
        this.sound.manweGale();
        const cx = p.x + p.width / 2;
        const cy = p.y + p.height;
        this.spawnParticles(cx, cy, '#bae6fd', 10, 145, false);
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK' || this.isBossKind(e.kind)) continue;
          if (Math.hypot(e.x + e.width / 2 - cx, e.y + e.height / 2 - cy) <= 135) {
            e.onGround = false;
            e.vy = -440;
            e.vx = (e.x + e.width / 2 >= cx ? 1 : -1) * 260;
            e.stunTimer = 0.75;
          }
        }
      }
      if (this.selectedHero === 'GIMLI') {
        this.triggerGimliTremor(160, 'TREMOR!');
      } else if (this.selectedHero === 'TURIN') {
        this.emitTurinActionDamage(p.x + p.width / 2, p.y + p.height, 98, 'DOOM WAVE!');
      }
    } else if (
      p.jumpBufferTimer > 0 &&
      !p.onGround &&
      p.coyoteTimer <= 0 &&
      !p.slamming &&
      activeWallDir !== 0
    ) {
      // Tactile Wall-Jump kick-off (preserves horizontal momentum!)
      const kickDir = (-activeWallDir) as 1 | -1;
      const baseKick = this.selectedHero === 'FARAMIR' ? 335 : 305;
      const momentumBonus = Math.min(90, Math.abs(p.vx) * 0.25);
      p.vx = kickDir * (baseKick + momentumBonus);
      p.vy = this.selectedHero === 'FARAMIR' ? -525 : -495;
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
      if (this.selectedHero === 'TURIN') {
        this.emitTurinActionDamage(p.x + p.width / 2, p.y + p.height / 2, 92, 'DOOM WAVE!');
      }
    } else if (
      jumpJustPressed &&
      !p.onGround &&
      p.coyoteTimer <= 0 &&
      (this.selectedHero === 'MERRY' || this.selectedHero === 'EARENDIL') &&
      p.airSpringsLeft > 0
    ) {
      // Merry & Earendil innate mid-air hop!
      p.airSpringsLeft--;
      p.airSpringAvailable = p.airSpringsLeft > 0;
      p.jumpBufferTimer = 0;
      p.vy = -485;
      this.sound.springJump();
      this.spawnParticles(
        p.x + p.width / 2,
        p.y + p.height,
        this.selectedHero === 'EARENDIL' ? '#fef08a' : '#6ee7b7',
        9,
        110,
        false
      );
      if (this.selectedHero === 'EARENDIL') {
        const cx = p.x + p.width / 2;
        const cy = p.y + p.height;
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (Math.abs(e.x + e.width / 2 - cx) <= 78 && e.y >= p.y && e.y <= cy + 100) {
            const dir = e.x + e.width / 2 >= cx ? 1 : -1;
            if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.damageBoss(e, 1, dir, 'EVENSTAR!');
              }
            } else {
              this.defeatEnemyByImpact(e, dir, 'STAR');
            }
          }
        }
      }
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
    const wasOnGround = p.onGround;
    const wasSlamming = p.slamming;
    this.movePlayerHorizontal(dt);
    this.applyPlayerVertical(dt);
    const landedJustNow = !wasOnGround && p.onGround;
    p.wasOnGround = p.onGround;
    if (landedJustNow) {
      if (p.form === 'ROCKET' || p.form === 'EAGLE') {
        this.emitHud(true);
      }
      if (!wasSlamming) {
        if (this.selectedHero === 'GIMLI') {
          this.triggerGimliTremor(175, 'DWARF TREMOR!');
        } else if (this.selectedHero === 'TURIN') {
          this.emitTurinActionDamage(p.x + p.width / 2, p.y + p.height, 108, 'DOOM SHOCK!');
        }
        if (p.rohanTimer > 0) {
          const cx = p.x + p.width / 2;
          const cy = p.y + p.height;
          this.sound.rohanCharge();
          this.spawnParticles(cx, cy, '#4ade80', 10, 155, false);
          for (const e of this.enemies) {
            if (!e.alive || e.squished || e.kind === 'LAVA_SPARK' || this.isBossKind(e.kind)) continue;
            if (Math.hypot(e.x + e.width / 2 - cx, e.y + e.height - cy) <= 165) {
              this.defeatEnemyByImpact(e, e.x + e.width / 2 >= cx ? 1 : -1, 'SLAM');
            }
          }
        }
      }
    }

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

    // Static Biome Spike / Thorn Trap collision (Bombadil & Star of Eärendil ignore thorns cleanly)
    if (
      !this.inSubArea &&
      !p.dead &&
      p.ringTimer <= 0 &&
      p.starEarendilTimer <= 0 &&
      p.giantTimer <= 0 &&
      p.bombadilTimer <= 0 &&
      this.selectedHero !== 'BOMBADIL' &&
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
        this.hurtPlayer('HAZARD');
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
              (p.beornTimer > 0 && tile === TileType.BRICK) ||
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
              (p.beornTimer > 0 && tile === TileType.BRICK) ||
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
        : (this.selectedHero === 'GANDALF' || p.manweTimer > 0) && this.input.jump && !p.slamming
          ? p.vy < 0
            ? GRAVITY_HOLD * 0.64
            : GRAVITY * 0.66
          : this.selectedHero === 'GIMLI' && p.vy > 0 && !p.slamming
            ? GRAVITY * 1.12
            : this.input.jump && p.vy < 0
              ? GRAVITY_HOLD
              : GRAVITY;
    p.vy = Math.min(MAX_FALL_SPEED, p.vy + effectiveG * dt);
    if (p.form === 'WIZARD_WHITE' && this.input.jump && p.vy > 28 && !p.slamming) {
      // Staff of the White: true Istari air-levitation hover!
      p.vy = 28;
    } else if ((p.form === 'EAGLE' || p.manweTimer > 0) && this.input.jump && p.vy > 115 && !p.slamming) {
      // Feather of Gwaihir / Wind of Manwë smooth wing glide!
      p.vy = 115;
    } else if (this.selectedHero === 'GANDALF' && this.input.jump && p.vy > 118 && !p.slamming) {
      // Gandalf stays aloft far longer while holding Jump
      p.vy = 118;
    } else if (
      (this.selectedHero === 'GALADRIEL' ||
        this.selectedHero === 'LUTHIEN' ||
        this.selectedHero === 'EARENDIL' ||
        this.selectedHero === 'ELROND') &&
      this.input.jump &&
      p.vy > 180 &&
      !p.slamming
    ) {
      // Natural slow-fall hover
      p.vy = 180;
    }
    const impactVy = p.vy;
    p.y += p.vy * dt;
    p.onGround = false;

    const leftCol = Math.max(0, Math.floor((p.x + 3) / TILE_SIZE));
    const rightCol = Math.min(grid[0].length - 1, Math.floor((p.x + p.width - 3) / TILE_SIZE));

    if (p.vy >= 0) {
      const botRow = Math.floor((p.y + p.height) / TILE_SIZE);
      if (botRow >= 0 && botRow < GRID_ROWS) {
        // Check BOUNCE_PAD trampoline tiles first for sky-high spring launches!
        let bouncedOnPad = false;
        for (let c = leftCol; c <= rightCol; c++) {
          const padTile = grid[botRow]?.[c] as TileType;
          const padTop = botRow * TILE_SIZE + 12;
          if (padTile === TileType.BOUNCE_PAD && p.y + p.height >= padTop) {
            const superBounce = this.input.jump;
            p.y = padTop - p.height;
            p.vy = superBounce ? -910 : -735;
            p.slamming = false;
            p.onGround = false;
            p.cloakDashReady = true;
            p.airSpringsLeft =
              this.selectedHero === 'MERRY' || this.selectedHero === 'EARENDIL' ? 1 : 0;
            p.airSpringAvailable = p.airSpringsLeft > 0;
            p.rocketAirLeft = p.form === 'ROCKET' ? p.rocketLevel : 0;
            p.rocketAirAvailable = p.rocketAirLeft > 0;
            p.eagleFlaps = p.form === 'EAGLE' ? p.maxEagleFlaps : 0;
            this.sound.springJump();
            this.triggerShake(superBounce ? 4.8 : 3.2, 0.14);
            this.bumpingTiles.push({ col: c, row: botRow, offsetY: -6, vy: -120 });
            this.pushParticles(createBouncePadParticles(c * TILE_SIZE + 16, padTop));
            this.spawnFloatingLabel(
              c * TILE_SIZE + 16,
              padTop - 16,
              superBounce ? 'SUPER BOUNCE!' : 'SPRING!',
              superBounce ? '#fde047' : '#34d399',
              0.68
            );
            bouncedOnPad = true;
            break;
          }
        }
        if (!bouncedOnPad) {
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
              if (t === TileType.CRUMBLE_BRIDGE) {
                const key = `${this.inSubArea ? 'S' : 'M'}:${c},${botRow}`;
                if (!this.crumblingTiles.has(key)) {
                  this.crumblingTiles.set(key, {
                    col: c,
                    row: botRow,
                    state: 'SHAKING',
                    timer: 0.45,
                    inSubArea: this.inSubArea,
                  });
                }
              }
              break;
            }
          }
        }
      }

      // Check Moving Platforms
      this.standingPlatform = null;
      if (!this.inSubArea && !p.onGround) {
        for (const plat of this.platforms) {
          const withinX = p.x + p.width > plat.x + 2 && p.x < plat.x + plat.width - 2;
          if (withinX && prevBottom <= plat.y + 8 && p.y + p.height >= plat.y) {
            p.y = plat.y - p.height;
            p.vy = 0;
            p.onGround = true;
            p.slamming = false;
            p.x += plat.dx;
            this.standingPlatform = plat;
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

    if (tile === TileType.RUNE_BOW) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'BOW_GALADHRIM');
      return;
    }

    if (tile === TileType.RUNE_DURIN) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'HAMMER_DURIN');
      return;
    }

    if (tile === TileType.RUNE_SHADOWFAX) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'SHADOWFAX_GRACE');
      return;
    }

    if (tile === TileType.RUNE_MALLORN) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'GOLD_MALLORN');
      return;
    }

    if (tile === TileType.RUNE_CLOAK) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'ELVEN_CLOAK');
      return;
    }

    if (tile === TileType.RUNE_AEGLOS) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'AEGLOS_SPEAR');
      return;
    }

    if (tile === TileType.RUNE_NARSIL) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'NARSIL_SHARD');
      return;
    }

    if (tile === TileType.RUNE_PALANTIR) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'PALANTIR_ORB');
      return;
    }

    if (tile === TileType.RUNE_ROHAN) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'ROHAN_STANDARD');
      return;
    }

    if (tile === TileType.RUNE_SILMARIL) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'SILMARIL_JEWEL');
      return;
    }

    if (tile === TileType.RUNE_RINGIL) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'RINGIL_BLADE');
      return;
    }

    if (tile === TileType.RUNE_NAUGLAMIR) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'NAUGLAMIR_NECKLACE');
      return;
    }

    if (tile === TileType.RUNE_LUTHIEN) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'LUTHIEN_CLOAK');
      return;
    }

    if (tile === TileType.RUNE_BOOMERANG) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'DWARVEN_HATCHET');
      return;
    }

    if (tile === TileType.RUNE_FROST_ORB) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'MITHRIN_FROST_ORB');
      return;
    }

    if (tile === TileType.RUNE_GROND) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'GROND_MACE');
      return;
    }

    if (tile === TileType.RUNE_MIRROR) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'MIRROR_GALADRIEL');
      return;
    }

    if (tile === TileType.RUNE_BEORN) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'BEORNS_FURY');
      return;
    }

    if (tile === TileType.RUNE_RADAGAST) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'RADAGAST_FLOCK');
      return;
    }

    if (tile === TileType.RUNE_ELENDIL) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'ELENDIL_STARLIGHT');
      return;
    }

    if (tile === TileType.RUNE_BOMBADIL) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'BOMBADIL_SONG');
      return;
    }

    if (tile === TileType.RUNE_THORIN_KEY) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'KEY_OF_EREBOR');
      return;
    }

    if (tile === TileType.RUNE_MANWE) {
      grid[row][col] = TileType.USED_BLOCK;
      this.bumpingTiles.push({ col, row, offsetY: -8, vy: -140 });
      this.spawnItemFromBlock(bx + 2, by, 'WIND_OF_MANWE');
      return;
    }

    this.sound.bump();
  }

  private isBossKind(kind: EnemyEntity['kind']): boolean {
    return (
      kind === 'LOBELIA' ||
      kind === 'NECROMANCER' ||
      kind === 'MASTER' ||
      kind === 'SARUMAN' ||
      kind === 'BALROG' ||
      kind === 'WITCH_KING' ||
      kind === 'SAURON' ||
      kind === 'GOTHMOG' ||
      kind === 'GLAURUNG' ||
      kind === 'MORGOTH'
    );
  }

  private performBladeSlashCheck(): void {
    const p = this.player;
    const grid = this.activeGrid();
    const aragornReach = this.selectedHero === 'ARAGORN' ? 18 : 0;
    const isWhirlwindBlade = p.form === 'BLADE' && p.bladeLevel >= 2;
    const backReach = isWhirlwindBlade ? 24 + (p.bladeLevel - 2) * 14 : 0;
    const forwardReach = 46 + aragornReach + Math.max(0, p.bladeLevel - 1) * 18;
    const sw = forwardReach + backReach;
    const sx = p.facing > 0 ? p.x + p.width - 4 - backReach : p.x - (forwardReach - 4);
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
      if (pr.kind.startsWith('PLAYER_')) {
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
        pr.vx = p.facing * (p.form === 'BLADE' ? 560 : 470);
        pr.vy = -10;
        pr.radius = p.form === 'BLADE' ? 11 : 9;
        pr.life = 1.6;
        pr.bounces = 0;
      }
    }

    // Slice enemies & bosses
    for (const e of this.enemies) {
      if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
      if (sx < e.x + e.width && sx + sw > e.x && sy < e.y + e.height && sy + sh > e.y) {
        const glorfindelUndeadBonus =
          this.selectedHero === 'GLORFINDEL' &&
          (e.kind === 'RINGWRAITH' ||
            e.kind === 'WITCH_KING' ||
            e.kind === 'NECROMANCER' ||
            e.kind === 'BARROW_WIGHT' ||
            e.kind === 'BALROG' ||
            e.kind === 'GOTHMOG')
            ? 2
            : 1;
        const heavyBonus =
          (this.selectedHero === 'ARAGORN' ||
          this.selectedHero === 'GIMLI' ||
          this.selectedHero === 'THORIN' ||
          this.selectedHero === 'BOROMIR' ||
          this.selectedHero === 'TURIN' ||
          this.selectedHero === 'FINGOLFIN' ||
          p.form === 'NARSIL' ||
          p.form === 'RINGIL' ||
          glorfindelUndeadBonus > 1 ||
          (this.selectedHero === 'EOWYN' &&
            (this.isBossKind(e.kind) ||
              e.kind === 'RINGWRAITH' ||
              e.kind === 'FELL_BEAST' ||
              e.kind === 'NAZGUL_BAT'))
            ? 2
            : 1) + (p.beornTimer > 0 ? 1 : 0);
        if (this.isBossKind(e.kind)) {
          if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            this.damageBoss(
              e,
              heavyBonus,
              p.facing,
              p.form === 'RINGIL' ? 'RINGIL!' : p.form === 'NARSIL' ? 'NARSIL!' : 'SLASH!'
            );
          }
        } else if (e.hp > 1) {
          if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            this.damageHeavyEnemy(e, heavyBonus, p.facing, 'SLASH');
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
    const mithrilMastery = p.form === 'MITHRIL' ? p.mithrilMastery || 0 : 0;
    const isHeavySlam =
      p.form === 'HAMMER' ||
      p.form === 'RINGIL' ||
      p.form === 'GROND' ||
      this.selectedHero === 'GIMLI' ||
      this.selectedHero === 'THORIN' ||
      this.selectedHero === 'TURIN' ||
      this.selectedHero === 'FINGOLFIN' ||
      mithrilMastery >= 10;
    p.slamming = false;
    this.sound.groundSlam();
    this.triggerShake(
      p.form === 'GROND' ? 11 : isHeavySlam ? 8.5 : 6 + Math.min(3, mithrilMastery * 0.12),
      0.24
    );
    this.hitStopTimer = Math.max(this.hitStopTimer, 0.04);
    const slamColor = p.form === 'RINGIL' ? '#7dd3fc' : p.form === 'GROND' ? '#f97316' : isHeavySlam ? '#fb923c' : '#38bdf8';
    this.spawnParticles(p.x + p.width / 2, botRow * TILE_SIZE, slamColor, 14, 175, false);
    this.pushParticles([
      {
        x: p.x + p.width / 2,
        y: botRow * TILE_SIZE,
        vx: 0,
        vy: 0,
        size: 12,
        endSize: (p.form === 'GROND' ? 145 : isHeavySlam ? 115 : 88) + mithrilMastery * 3,
        color: slamColor,
        life: 0.34,
        maxLife: 0.34,
        gravity: 0,
        shape: 'RING',
        glow: true,
      },
    ]);

    // Smash bricks & rocks underneath feet (and adjacent bricks when using Durin Hammer / Grond / heavy / tempered Mithril!)
    const colReach = p.form === 'GROND' || mithrilMastery >= 16 ? 2 : isHeavySlam || mithrilMastery >= 8 ? 1 : 0;
    const startCol = Math.max(0, leftCol - colReach);
    const endCol = Math.min((grid[0]?.length ?? 1) - 1, rightCol + colReach);
    for (let c = startCol; c <= endCol; c++) {
      const bt = grid[botRow]?.[c] as TileType;
      if (this.isBreakableRockTile(c, botRow, bt)) {
        this.breakRockTile(c, botRow);
      }
    }

    // Pop nearby coins delightfully upward!
    const cx = p.x + p.width / 2;
    const cy = p.y + p.height;
    const coinList = this.inSubArea ? this.subCoins : this.coins;
    for (const c of coinList) {
      if (c.collected) continue;
      if (Math.hypot(c.x + 16 - cx, c.y + 16 - cy) <= 135 + mithrilMastery * 4) {
        c.vy = -210;
        c.bouncing = true;
      }
    }

    // Shockwave knocks out nearby stomp-able enemies (Mithril coat mastery empowers radius, reach & damage!)
    const radius = (p.form === 'GROND' ? 160 : isHeavySlam ? 124 : 92) + mithrilMastery * 4;
    const verticalReach = 68 + mithrilMastery * 1.5;
    for (const e of this.enemies) {
      if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
      const ex = e.x + e.width / 2;
      const ey = e.y + e.height;
      if (Math.abs(ex - cx) <= radius && Math.abs(ey - cy) <= verticalReach) {
        if (this.isBossKind(e.kind)) {
          if ((isHeavySlam || mithrilMastery >= 6) && !(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            const bossSlamDmg =
              p.form === 'GROND'
                ? 3
                : p.form === 'HAMMER' || p.form === 'RINGIL' || mithrilMastery >= 14
                  ? 2
                  : 1;
            this.damageBoss(
              e,
              bossSlamDmg,
              ex < cx ? -1 : 1,
              p.form === 'GROND'
                ? 'GROND QUAKE!'
                : p.form === 'HAMMER'
                  ? 'DURIN SLAM!'
                  : p.form === 'RINGIL'
                    ? 'FROST SLAM!'
                    : mithrilMastery >= 6
                      ? 'MITHRIL SLAM!'
                      : 'SLAM HIT!'
            );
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
      kind === 'STING_BLADE' ||
      kind === 'PHIAL_GALADRIEL' ||
      kind === 'STAFF_WHITE' ||
      kind === 'BOW_GALADHRIM' ||
      kind === 'HAMMER_DURIN' ||
      kind === 'GOLD_MALLORN' ||
      kind === 'AEGLOS_SPEAR' ||
      kind === 'NARSIL_SHARD' ||
      kind === 'PALANTIR_ORB' ||
      kind === 'SILMARIL_JEWEL' ||
      kind === 'RINGIL_BLADE' ||
      kind === 'DWARVEN_HATCHET' ||
      kind === 'MITHRIN_FROST_ORB' ||
      kind === 'GROND_MACE' ||
      kind === 'MIRROR_GALADRIEL' ||
      kind === 'ELENDIL_STARLIGHT';
    this.items.push({
      id: this.nextEntityId++,
      kind,
      x,
      y,
      vx: stationary
        ? 0
        : kind === 'ONE_RING' || kind === 'STAR_EARENDIL'
          ? 125
          : kind === 'SHADOWFAX_GRACE' || kind === 'WIND_OF_MANWE'
            ? 105
            : kind === 'HORN_GONDOR' ||
                kind === 'ELVEN_CLOAK' ||
                kind === 'ROHAN_STANDARD' ||
                kind === 'LUTHIEN_CLOAK' ||
                kind === 'BEORNS_FURY' ||
                kind === 'RADAGAST_FLOCK' ||
                kind === 'BOMBADIL_SONG' ||
                kind === 'KEY_OF_EREBOR'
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
          item.vy = 0;
        }
      } else if (
        item.kind !== 'FLAME_OF_ANOR' &&
        item.kind !== 'FIREWORK_ROCKET' &&
        item.kind !== 'STING_BLADE' &&
        item.kind !== 'PHIAL_GALADRIEL' &&
        item.kind !== 'STAFF_WHITE' &&
        item.kind !== 'BOW_GALADHRIM' &&
        item.kind !== 'HAMMER_DURIN' &&
        item.kind !== 'GOLD_MALLORN' &&
        item.kind !== 'AEGLOS_SPEAR' &&
        item.kind !== 'NARSIL_SHARD' &&
        item.kind !== 'PALANTIR_ORB' &&
        item.kind !== 'SILMARIL_JEWEL' &&
        item.kind !== 'RINGIL_BLADE' &&
        item.kind !== 'DWARVEN_HATCHET' &&
        item.kind !== 'MITHRIN_FROST_ORB' &&
        item.kind !== 'GROND_MACE' &&
        item.kind !== 'MIRROR_GALADRIEL' &&
        item.kind !== 'ELENDIL_STARLIGHT'
      ) {
        item.vy = Math.min(MAX_FALL_SPEED, item.vy + GRAVITY * 0.75 * dt);
        item.x += item.vx * dt;

        // Horizontal wall turn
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

        // Vertical floor collision — glide smoothly with zero bounce!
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
              item.vy = 0;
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
    p.fireCooldown = 0;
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
        p.mithrilMastery = 0;
        growForForm('ISTARI');
      }
      const heroPowerTitle =
        this.selectedHero === 'HOBBIT'
          ? 'STING'
          : this.selectedHero === 'SAM'
            ? 'SHIRE PAN'
            : this.selectedHero === 'LEGOLAS' ||
                this.selectedHero === 'FARAMIR' ||
                this.selectedHero === 'BARD'
              ? 'ELVEN BOW'
              : this.selectedHero === 'GIMLI'
                ? 'AXE FURY'
                : this.selectedHero === 'THORIN'
                  ? 'EREBOR HAMMER'
                  : this.selectedHero === 'ARAGORN' || this.selectedHero === 'BOROMIR'
                    ? 'GONDOR BLADE'
                    : this.selectedHero === 'EOWYN'
                      ? 'ROHAN SPEAR'
                      : this.selectedHero === 'MERRY'
                        ? 'BARROW BLADE'
                        : this.selectedHero === 'GLORFINDEL'
                          ? 'STAR RADIANCE'
                          : this.selectedHero === 'ELROND'
                            ? 'RIVENDELL LIGHT'
                            : this.selectedHero === 'BOMBADIL'
                              ? 'SUN-SONG'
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
          : this.selectedHero === 'LEGOLAS' || this.selectedHero === 'FARAMIR'
            ? '#6ee7b7'
            : '#fbbf24';
      this.addScore(1000, item.x + 14, item.y, popColor, '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, popColor);
    } else if (item.kind === 'FIREWORK_ROCKET') {
      this.sound.powerupCollect();
      if (p.form === 'ROCKET') {
        p.rocketLevel = Math.min(3, p.rocketLevel + 1);
      } else {
        p.form = 'ROCKET';
        p.rocketLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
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
      const addHits = this.selectedHero === 'GIMLI' || this.selectedHero === 'THORIN' ? 2 : 1;
      if (p.form === 'MITHRIL') {
        p.armorHits = Math.min(8, p.armorHits + addHits);
      } else {
        p.form = 'MITHRIL';
        p.armorHits = addHits;
        growForForm('MITHRIL');
      }
      if (this.selectedHero === 'BOROMIR') {
        p.shieldCharges = Math.min(p.maxShieldCharges, p.shieldCharges + 2);
      } else if (this.selectedHero === 'FEANOR') {
        p.meleeGuard = Math.min(2, p.meleeGuard + 1);
      } else if (this.selectedHero === 'FINGOLFIN' || this.selectedHero === 'THORIN') {
        p.meleeGuard = Math.min(3, p.meleeGuard + 1);
      } else if (this.selectedHero === 'ELROND') {
        p.athelasWard = Math.min(4, p.athelasWard + 1);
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
        p.mithrilMastery = 0;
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
        p.mithrilMastery = 0;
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
      this.sound.silmarilRay();
      const wasActive = p.starEarendilTimer > 0;
      p.starEarendilTimer = Math.min(26, (wasActive ? p.starEarendilTimer : 0) + (wasActive ? 8 : 11));
      p.starMeteorCooldown = 0.05;
      this.addScore(1000, item.x + 14, item.y, '#fde047', '1000');
      this.spawnFloatingLabel(
        item.x + 14,
        item.y - 16,
        wasActive ? 'STARFALL EXTENDED!' : 'EVENSTAR! STARFALL!',
        '#fde047'
      );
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
        p.mithrilMastery = 0;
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
        if (pr.kind.startsWith('PLAYER_')) {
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
      if (this.selectedHero === 'BOROMIR') {
        p.shieldCharges = Math.min(p.maxShieldCharges, p.shieldCharges + 2);
      } else if (this.selectedHero === 'FEANOR') {
        p.meleeGuard = Math.min(2, p.meleeGuard + 1);
      } else if (this.selectedHero === 'FINGOLFIN') {
        p.meleeGuard = Math.min(3, p.meleeGuard + 1);
      }
      p.invulnTimer = Math.max(p.invulnTimer, 1.2);
      this.addScore(1000, item.x + 14, item.y, '#34d399', '1000');
      this.spawnFloatingLabel(
        item.x + 14,
        item.y - 16,
        p.athelasWard === 1 ? 'KINGSFOIL WARD!' : `KINGSFOIL x${p.athelasWard}!`,
        '#34d399'
      );
    } else if (item.kind === 'BOW_GALADHRIM') {
      this.sound.arrowShot();
      if (p.form === 'BOW') {
        p.bowLevel = Math.min(3, p.bowLevel + 1);
      } else {
        p.form = 'BOW';
        p.bowLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('BOW');
      }
      const label =
        p.bowLevel === 1
          ? 'GALADHRIM BOW!'
          : p.bowLevel === 2
            ? 'GALADHRIM II! TWIN VOLLEY!'
            : 'GALADHRIM III! TRI-VOLLEY!';
      this.addScore(1000, item.x + 14, item.y, '#fde047', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#fde047');
    } else if (item.kind === 'HAMMER_DURIN') {
      this.sound.hammerThrow();
      if (p.form === 'HAMMER') {
        p.hammerLevel = Math.min(3, p.hammerLevel + 1);
      } else {
        p.form = 'HAMMER';
        p.hammerLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('HAMMER');
      }
      const label =
        p.hammerLevel === 1
          ? "DURIN'S HAMMER!"
          : p.hammerLevel === 2
            ? 'STORM HAMMER II!'
            : 'KHAZÂD III! THUNDER!';
      this.addScore(1000, item.x + 14, item.y, '#fb923c', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#fb923c');
    } else if (item.kind === 'SHADOWFAX_GRACE') {
      this.sound.shadowfaxGallop();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.shadowfaxTimer = Math.min(
        32,
        (p.shadowfaxTimer > 0 ? p.shadowfaxTimer : 0) +
          Math.round((p.shadowfaxTimer > 0 ? 10 : 14) * samMult)
      );
      this.addScore(1000, item.x + 14, item.y, '#f8fafc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'SHADOWFAX! SWIFT WIND!', '#f8fafc');
    } else if (item.kind === 'GOLD_MALLORN') {
      this.sound.mallornBloom();
      this.triggerShake(7.5, 0.28);
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
      }
      p.athelasWard = Math.min(4, p.athelasWard + 1);
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      const grid = this.activeGrid();
      const cMin = Math.max(0, Math.floor((px - 220) / TILE_SIZE));
      const cMax = Math.min((grid[0]?.length ?? 1) - 1, Math.floor((px + 220) / TILE_SIZE));
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = cMin; c <= cMax; c++) {
          const t = grid[r]?.[c];
          if (t === TileType.WEB_SNARE || t === TileType.SPIKE_TRAP) {
            grid[r][c] = TileType.EMPTY;
            this.spawnParticles(c * TILE_SIZE + 16, r * TILE_SIZE + 16, '#fde047', 6, 95, false);
            if (t === TileType.SPIKE_TRAP) {
              const targetCoins = this.inSubArea ? this.subCoins : this.coins;
              targetCoins.push({
                id: this.nextEntityId++,
                x: c * TILE_SIZE + 2,
                y: r * TILE_SIZE,
                collected: false,
                bobOffset: c * 0.15,
                vx: (Math.random() - 0.5) * 80,
                vy: -220,
                bouncing: true,
              });
            }
          }
        }
      }
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
        const dist = Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py);
        if (dist <= 380) {
          const dir = e.x + e.width / 2 >= px ? 1 : -1;
          if (this.isBossKind(e.kind)) {
            if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
              this.damageBoss(e, 2, dir, 'MALLORN!');
            }
          } else {
            this.defeatEnemyByImpact(e, dir, 'STAR', 250);
            const targetCoins = this.inSubArea ? this.subCoins : this.coins;
            for (const cvx of [-85, 85]) {
              targetCoins.push({
                id: this.nextEntityId++,
                x: e.x + e.width / 2 - 14,
                y: e.y,
                collected: false,
                bobOffset: cvx * 0.01,
                vx: cvx,
                vy: -260 - Math.random() * 50,
                bouncing: true,
              });
            }
          }
        }
      }
      this.addScore(1000, item.x + 14, item.y, '#fbbf24', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'GOLDEN MALLORN!', '#fbbf24');
    } else if (item.kind === 'ELVEN_CLOAK') {
      this.sound.cloakDash();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.cloakTimer = Math.min(
        34,
        (p.cloakTimer > 0 ? p.cloakTimer : 0) + Math.round((p.cloakTimer > 0 ? 12 : 16) * samMult)
      );
      p.cloakDashReady = true;
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
      }
      this.addScore(1000, item.x + 14, item.y, '#34d399', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'ELVEN CLOAK! STEALTH DASH!', '#34d399');
    } else if (item.kind === 'AEGLOS_SPEAR') {
      this.sound.spearThrow();
      if (p.form === 'SPEAR') {
        p.spearLevel = Math.min(3, p.spearLevel + 1);
      } else {
        p.form = 'SPEAR';
        p.spearLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('SPEAR');
      }
      const label =
        p.spearLevel === 1
          ? 'AEGLOS SPEAR!'
          : p.spearLevel === 2
            ? 'AEGLOS II! FROST LANCE!'
            : 'AEGLOS III! TRI-GLACIER!';
      this.addScore(1000, item.x + 14, item.y, '#7dd3fc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#7dd3fc');
    } else if (item.kind === 'NARSIL_SHARD') {
      this.sound.narsilWave();
      if (p.form === 'NARSIL') {
        p.narsilLevel = Math.min(3, p.narsilLevel + 1);
      } else {
        p.form = 'NARSIL';
        p.narsilLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('NARSIL');
      }
      const label =
        p.narsilLevel === 1
          ? 'SHARDS OF NARSIL!'
          : p.narsilLevel === 2
            ? 'NARSIL II! ROYAL ARC!'
            : 'ANDÚRIL REFORGED III!';
      this.addScore(1000, item.x + 14, item.y, '#fde047', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#fde047');
    } else if (item.kind === 'PALANTIR_ORB') {
      this.sound.palantirPulse();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.palantirTimer = Math.min(
        34,
        (p.palantirTimer > 0 ? p.palantirTimer : 0) +
          Math.round((p.palantirTimer > 0 ? 12 : 16) * samMult)
      );
      p.palantirZapCooldown = 0.2;
      this.addScore(1000, item.x + 14, item.y, '#a5b4fc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'PALANTÍR! AUTO-ZAP!', '#a5b4fc');
    } else if (item.kind === 'ROHAN_STANDARD') {
      this.sound.rohanCharge();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.rohanTimer = Math.min(
        32,
        (p.rohanTimer > 0 ? p.rohanTimer : 0) + Math.round((p.rohanTimer > 0 ? 11 : 15) * samMult)
      );
      p.athelasWard = Math.min(4, p.athelasWard + 1);
      this.triggerShake(8, 0.28);
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
        if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 280) {
          const dir = e.x + e.width / 2 >= px ? 1 : -1;
          if (this.isBossKind(e.kind)) {
            this.damageBoss(e, 2, dir, 'ROHAN CHARGE!');
          } else {
            this.defeatEnemyByImpact(e, dir, 'SLAM');
          }
        }
      }
      this.addScore(1000, item.x + 14, item.y, '#fbbf24', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'ROHAN STANDARD! CHARGE!', '#fbbf24');
    } else if (item.kind === 'SILMARIL_JEWEL') {
      this.sound.silmarilRay();
      if (p.form === 'SILMARIL') {
        p.silmarilLevel = Math.min(3, p.silmarilLevel + 1);
      } else {
        p.form = 'SILMARIL';
        p.silmarilLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('SILMARIL');
      }
      const label =
        p.silmarilLevel === 1
          ? 'SILMARIL LIGHT!'
          : p.silmarilLevel === 2
            ? 'SILMARIL II! SUNBURST!'
            : 'THREE SILMARILS III!';
      this.addScore(1200, item.x + 14, item.y, '#fef08a', '1200');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#fef08a');
    } else if (item.kind === 'RINGIL_BLADE') {
      this.sound.ringilSlash();
      if (p.form === 'RINGIL') {
        p.ringilLevel = Math.min(3, p.ringilLevel + 1);
      } else {
        p.form = 'RINGIL';
        p.ringilLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('RINGIL');
      }
      const label =
        p.ringilLevel === 1
          ? 'RINGIL ICE-BLADE!'
          : p.ringilLevel === 2
            ? 'RINGIL II! GLACIER WAVE!'
            : 'FINGOLFIN III! FROST KING!';
      this.addScore(1200, item.x + 14, item.y, '#7dd3fc', '1200');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#7dd3fc');
    } else if (item.kind === 'NAUGLAMIR_NECKLACE') {
      this.sound.nauglamirChime();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.nauglamirTimer = Math.min(
        34,
        (p.nauglamirTimer > 0 ? p.nauglamirTimer : 0) +
          Math.round((p.nauglamirTimer > 0 ? 12 : 16) * samMult)
      );
      if (p.form === 'MITHRIL') {
        p.armorHits = Math.min(8, p.armorHits + 1);
      } else {
        p.form = 'MITHRIL';
        p.armorHits = Math.max(1, p.armorHits);
        growForForm('MITHRIL');
      }
      this.addScore(1200, item.x + 14, item.y, '#fbbf24', '1200');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'NAUGLAMÍR! GOLDEN KING!', '#fbbf24');
    } else if (item.kind === 'LUTHIEN_CLOAK') {
      this.sound.luthienSong();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.luthienTimer = Math.min(
        32,
        (p.luthienTimer > 0 ? p.luthienTimer : 0) +
          Math.round((p.luthienTimer > 0 ? 11 : 14) * samMult)
      );
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
      }
      this.addScore(1000, item.x + 14, item.y, '#a5b4fc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'CLOAK OF LÚTHIEN! ENCHANTED!', '#a5b4fc');
    } else if (item.kind === 'DWARVEN_HATCHET') {
      this.sound.boomerangThrow();
      if (p.form === 'BOOMERANG') {
        p.boomerangLevel = Math.min(3, p.boomerangLevel + 1);
      } else {
        p.form = 'BOOMERANG';
        p.boomerangLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('BOOMERANG');
      }
      const label =
        p.boomerangLevel === 1
          ? 'DWARVEN BOOMERANG!'
          : p.boomerangLevel === 2
            ? 'BOOMERANG II! TWIN ARC!'
            : 'DWARF LORD III! TRI-HATCHET!';
      this.addScore(1000, item.x + 14, item.y, '#fb923c', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#fb923c');
    } else if (item.kind === 'MITHRIN_FROST_ORB') {
      this.sound.frostCast();
      if (p.form === 'FROST_ORB') {
        p.frostLevel = Math.min(3, p.frostLevel + 1);
      } else {
        p.form = 'FROST_ORB';
        p.frostLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('FROST_ORB');
      }
      const label =
        p.frostLevel === 1
          ? 'MITHRIN FROST ORB!'
          : p.frostLevel === 2
            ? 'FROST ORB II! TWIN FREEZE!'
            : 'GLACIER LORD III! TRI-ORB!';
      this.addScore(1000, item.x + 14, item.y, '#7dd3fc', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#7dd3fc');
    } else if (item.kind === 'GROND_MACE') {
      this.sound.groundSlam();
      this.triggerShake(6.5, 0.2);
      if (p.form === 'GROND') {
        p.grondLevel = Math.min(3, p.grondLevel + 1);
      } else {
        p.form = 'GROND';
        p.grondLevel = 1;
        p.armorHits = 0;
        p.mithrilMastery = 0;
        growForForm('GROND');
      }
      const label =
        p.grondLevel === 1
          ? 'HAMMER OF GROND!'
          : p.grondLevel === 2
            ? 'GROND II! EARTHBREAKER!'
            : 'GROND III! CATACLYSM!';
      this.addScore(1200, item.x + 14, item.y, '#f97316', '1200');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, label, '#f97316');
    } else if (item.kind === 'MIRROR_GALADRIEL') {
      this.sound.mirrorChime();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.mirrorTimer = Math.min(
        34,
        (p.mirrorTimer > 0 ? p.mirrorTimer : 0) + Math.round((p.mirrorTimer > 0 ? 12 : 16) * samMult)
      );
      this.addScore(1000, item.x + 14, item.y, '#bae6fd', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'MIRROR WARD! AUTO-REFLECT!', '#bae6fd');
    } else if (item.kind === 'BEORNS_FURY') {
      this.sound.beornRoar();
      this.triggerShake(7.5, 0.24);
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.beornTimer = Math.min(
        28,
        (p.beornTimer > 0 ? p.beornTimer : 0) + Math.round((p.beornTimer > 0 ? 10 : 13) * samMult)
      );
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      for (const e of this.enemies) {
        if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
        if (Math.hypot(e.x + e.width / 2 - px, e.y + e.height / 2 - py) <= 210) {
          const dir = e.x + e.width / 2 >= px ? 1 : -1;
          if (this.isBossKind(e.kind)) {
            this.damageBoss(e, 2, dir, 'BEORN ROAR!');
          } else {
            this.defeatEnemyByImpact(e, dir, 'SLAM');
          }
        }
      }
      this.addScore(1000, item.x + 14, item.y, '#fb923c', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, "BEORN'S FURY! MAUL CHARGE!", '#fb923c');
    } else if (item.kind === 'RADAGAST_FLOCK') {
      this.sound.radagastChirp();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.radagastTimer = Math.min(
        34,
        (p.radagastTimer > 0 ? p.radagastTimer : 0) +
          Math.round((p.radagastTimer > 0 ? 12 : 16) * samMult)
      );
      p.radagastCooldown = 0.2;
      this.addScore(1000, item.x + 14, item.y, '#84cc16', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'RADAGAST FLOCK! WOODLAND AID!', '#84cc16');
    } else if (item.kind === 'ELENDIL_STARLIGHT') {
      this.sound.silmarilRay();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.elendilTimer = Math.min(
        30,
        (p.elendilTimer > 0 ? p.elendilTimer : 0) + Math.round((p.elendilTimer > 0 ? 10 : 14) * samMult)
      );
      this.addScore(1200, item.x + 14, item.y, '#fef08a', '1200');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'ELENDIL STAR-ORBIT! COMETS!', '#fef08a');
    } else if (item.kind === 'BOMBADIL_SONG') {
      this.sound.bombadilTune();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.bombadilTimer = Math.min(
        32,
        (p.bombadilTimer > 0 ? p.bombadilTimer : 0) +
          Math.round((p.bombadilTimer > 0 ? 11 : 15) * samMult)
      );
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
      }
      this.addScore(1000, item.x + 14, item.y, '#fde047', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'BOMBADIL SONG! GOLD TRAP WARD!', '#fde047');
    } else if (item.kind === 'KEY_OF_EREBOR') {
      this.sound.jackpot();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.ereborTimer = Math.min(
        36,
        (p.ereborTimer > 0 ? p.ereborTimer : 0) + Math.round((p.ereborTimer > 0 ? 14 : 18) * samMult)
      );
      const targetCoins = this.inSubArea ? this.subCoins : this.coins;
      for (let k = 0; k < 10; k++) {
        const ratio = k / 9 - 0.5;
        targetCoins.push({
          id: this.nextEntityId++,
          x: item.x,
          y: item.y - 6,
          collected: false,
          bobOffset: k * 0.4,
          vx: ratio * 380 + (Math.random() - 0.5) * 40,
          vy: -265 - (k % 3) * 45,
          bouncing: true,
        });
      }
      this.addScore(1200, item.x + 14, item.y, '#fbbf24', '1200');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'KEY OF EREBOR! TREASURE FOUNTAIN!', '#fbbf24');
    } else if (item.kind === 'WIND_OF_MANWE') {
      this.sound.manweGale();
      const samMult = this.selectedHero === 'SAM' ? 1.4 : 1;
      p.manweTimer = Math.min(
        32,
        (p.manweTimer > 0 ? p.manweTimer : 0) + Math.round((p.manweTimer > 0 ? 11 : 15) * samMult)
      );
      if (p.form === 'HALFLING') {
        p.form = 'LEMBAS';
        p.sizeBonus = 0;
        growForForm('LEMBAS');
      }
      this.addScore(1000, item.x + 14, item.y, '#bae6fd', '1000');
      this.spawnFloatingLabel(item.x + 14, item.y - 16, 'WIND OF MANWË! SKY GALE!', '#bae6fd');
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
      if (p.nauglamirTimer > 0 || p.radagastTimer > 0) {
        const cx = c.x + 16;
        const cy = c.y + 16;
        const dist = Math.hypot(px - cx, py - cy);
        const magnetRadius = p.nauglamirTimer > 0 ? 950 : 240;
        if (dist > 4 && dist <= magnetRadius) {
          magnetized = true;
          const pull = (p.nauglamirTimer > 0 ? 520 : 400) * dt;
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
        pr.kind === 'PLAYER_PAN' ||
        pr.kind === 'PLAYER_HAMMER' ||
        pr.kind === 'PLAYER_SPEAR' ||
        pr.kind === 'PLAYER_NARSIL' ||
        pr.kind === 'PLAYER_SILMARIL' ||
        pr.kind === 'PLAYER_RINGIL' ||
        pr.kind === 'PLAYER_BOOMERANG' ||
        pr.kind === 'PLAYER_FROST_ORB' ||
        pr.kind === 'PLAYER_GROND'
      ) {
        if (pr.kind === 'PLAYER_FIRE' || pr.kind === 'PLAYER_FROST_ORB') {
          pr.vy = Math.min(MAX_FALL_SPEED, pr.vy + GRAVITY * 0.72 * dt);
        } else if (
          pr.kind === 'PLAYER_AXE' ||
          pr.kind === 'PLAYER_PAN' ||
          pr.kind === 'PLAYER_HAMMER' ||
          pr.kind === 'PLAYER_GROND'
        ) {
          pr.vy = Math.min(
            MAX_FALL_SPEED,
            pr.vy + GRAVITY * (pr.kind === 'PLAYER_GROND' ? 0.65 : 0.58) * dt
          );
        }

        if (pr.kind === 'PLAYER_BOOMERANG' && pr.returnTimer !== undefined) {
          pr.returnTimer -= dt;
          if (pr.returnTimer <= 0) {
            const targetX = p.x + p.width / 2;
            const targetY = p.y + p.height / 2;
            const dx = targetX - pr.x;
            const dy = targetY - pr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 26 && !p.dead) {
              p.fireCooldown = 0;
              this.addScore(50, pr.x, pr.y, '#fbbf24', 'CATCH!');
              this.projectiles.splice(i, 1);
              continue;
            }
            if (dist > 1) {
              const speed = 475;
              pr.vx = (dx / dist) * speed;
              pr.vy = (dy / dist) * speed;
            }
          }
        }

        if (pr.kind === 'PLAYER_ARROW' && pr.homing) {
          let bestTarget: EnemyEntity | null = null;
          let bestDist = 400;
          for (const e of this.enemies) {
            if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
            const d = Math.hypot(e.x + e.width / 2 - pr.x, e.y + e.height / 2 - pr.y);
            if (d < bestDist) {
              bestDist = d;
              bestTarget = e;
            }
          }
          if (bestTarget) {
            const tx = bestTarget.x + bestTarget.width / 2;
            const ty = bestTarget.y + bestTarget.height / 2;
            const d = Math.hypot(tx - pr.x, ty - pr.y) || 1;
            const desiredVx = ((tx - pr.x) / d) * 530;
            const desiredVy = ((ty - pr.y) / d) * 530;
            const steer = Math.min(1, dt * 8.5);
            pr.vx += (desiredVx - pr.vx) * steer;
            pr.vy += (desiredVy - pr.vy) * steer;
            const sp = Math.hypot(pr.vx, pr.vy) || 1;
            pr.vx = (pr.vx / sp) * 530;
            pr.vy = (pr.vy / sp) * 530;
          }
        }

        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;

        const col = Math.floor(pr.x / TILE_SIZE);
        const row = Math.floor((pr.y + pr.radius) / TILE_SIZE);
        const hitCol = Math.floor((pr.x + Math.sign(pr.vx) * pr.radius) / TILE_SIZE);
        const midRow = Math.floor(pr.y / TILE_SIZE);

        // Sting, Anduril, Ringil, Silmaril, Boomerang & Narsil slice right through cobwebs!
        if (
          (pr.kind === 'PLAYER_STING' ||
            pr.kind === 'PLAYER_NARSIL' ||
            pr.kind === 'PLAYER_RINGIL' ||
            pr.kind === 'PLAYER_SILMARIL' ||
            pr.kind === 'PLAYER_BOOMERANG') &&
          grid[midRow]?.[hitCol] === TileType.WEB_SNARE
        ) {
          grid[midRow][hitCol] = TileType.EMPTY;
          this.spawnParticles(hitCol * TILE_SIZE + 16, midRow * TILE_SIZE + 16, '#7dd3fc', 6, 95, false);
        }

        // Wall impact
        const hitTile = grid[midRow]?.[hitCol] as TileType;
        const boomerangReturning = pr.kind === 'PLAYER_BOOMERANG' && (pr.returnTimer ?? 1) <= 0;
        if (isSolidTile(hitTile) && !boomerangReturning) {
          if (
            (pr.kind === 'PLAYER_AXE' ||
              pr.kind === 'PLAYER_PAN' ||
              pr.kind === 'PLAYER_LIGHT' ||
              pr.kind === 'PLAYER_RINGIL' ||
              pr.kind === 'PLAYER_BOOMERANG') &&
            hitTile === TileType.BRICK
          ) {
            this.breakRockTile(hitCol, midRow);
          } else if (
            (pr.kind === 'PLAYER_HAMMER' || pr.kind === 'PLAYER_GROND' || pr.kind === 'PLAYER_NARSIL') &&
            this.isBreakableRockTile(hitCol, midRow, hitTile)
          ) {
            this.breakRockTile(hitCol, midRow);
          } else if (pr.kind === 'PLAYER_BOOMERANG') {
            pr.returnTimer = 0;
            pr.vx = -pr.vx;
            this.spawnParticles(pr.x, pr.y, '#fbbf24', 5, 95, false);
          } else if (
            pr.kind === 'PLAYER_AXE' ||
            pr.kind === 'PLAYER_PAN' ||
            pr.kind === 'PLAYER_HAMMER'
          ) {
            const reboundDir = pr.vx >= 0 ? -1 : 1;
            pr.vx = reboundDir * Math.max(95, Math.abs(pr.vx) * 0.65);
            pr.x += reboundDir * 4;
            pr.bounces++;
            this.spawnParticles(pr.x, pr.y, '#cbd5e1', 5, 95, false);
            if (pr.bounces > 2) {
              this.projectiles.splice(i, 1);
              continue;
            }
          } else if (pr.kind !== 'PLAYER_GROND') {
            this.spawnParticles(
              pr.x,
              pr.y,
              pr.kind === 'PLAYER_LIGHT' || pr.kind === 'PLAYER_NARSIL' || pr.kind === 'PLAYER_SILMARIL'
                ? '#fef08a'
                : pr.kind === 'PLAYER_FROST_ORB'
                  ? '#67e8f9'
                  : pr.kind === 'PLAYER_STING' || pr.kind === 'PLAYER_SPEAR' || pr.kind === 'PLAYER_RINGIL'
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
          if (pr.kind === 'PLAYER_GROND') {
            this.triggerGrondSplash(pr.x, pr.y, Math.sign(pr.vx) || 1);
            this.projectiles.splice(i, 1);
            continue;
          }
        }
        // Floor bounce for Fireball, Frost Orb, single clang bounce for Shire Pan, or splash for Grond
        if (pr.kind === 'PLAYER_GROND' && pr.vy > 0 && isSolidTile(grid[row]?.[col])) {
          this.triggerGrondSplash(pr.x, row * TILE_SIZE - 4, Math.sign(pr.vx) || 1);
          this.projectiles.splice(i, 1);
          continue;
        }
        if (
          (pr.kind === 'PLAYER_FIRE' || pr.kind === 'PLAYER_FROST_ORB') &&
          pr.vy > 0 &&
          isSolidTile(grid[row]?.[col])
        ) {
          pr.y = row * TILE_SIZE - pr.radius;
          pr.vy = pr.kind === 'PLAYER_FROST_ORB' ? -255 : -290;
          pr.bounces++;
          if (pr.kind === 'PLAYER_FROST_ORB' && pr.bounces > 3) {
            this.spawnParticles(pr.x, pr.y, '#67e8f9', 7, 110, false);
            this.projectiles.splice(i, 1);
            continue;
          }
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

        // Enemy hit
        let hitEnemy = false;
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (pr.hitIds?.includes(e.id)) continue;
          if (
            pr.x + pr.radius > e.x &&
            pr.x - pr.radius < e.x + e.width &&
            pr.y + pr.radius > e.y &&
            pr.y - pr.radius < e.y + e.height
          ) {
            const isPiercing =
              pr.kind === 'PLAYER_LIGHT' ||
              pr.kind === 'PLAYER_NARSIL' ||
              pr.kind === 'PLAYER_SPEAR' ||
              pr.kind === 'PLAYER_SILMARIL' ||
              pr.kind === 'PLAYER_RINGIL' ||
              pr.kind === 'PLAYER_BOOMERANG';
            if (isPiercing && e.hitFlashTimer && e.hitFlashTimer > 0) {
              continue;
            }
            if (!pr.hitIds) pr.hitIds = [];
            pr.hitIds.push(e.id);
            if (!isPiercing) {
              hitEnemy = true;
            } else if (pr.kind === 'PLAYER_SPEAR') {
              pr.bounces++;
              const maxPierce = pr.pierceLeft ?? p.spearLevel + 1;
              if (pr.bounces >= maxPierce) hitEnemy = true;
              e.stunTimer = Math.max(e.stunTimer ?? 0, 1.5);
            }

            if (pr.kind === 'PLAYER_GROND') {
              this.triggerGrondSplash(pr.x, pr.y, Math.sign(pr.vx) || 1, e.id);
            }

            // Staff of the White chain-lightning arcs to 2 nearby foes!
            if (pr.kind === 'PLAYER_LIGHT' && p.form === 'WIZARD_WHITE') {
              let arcs = 0;
              for (const chain of this.enemies) {
                if (arcs >= 2) break;
                if (chain.id === e.id || !chain.alive || chain.squished || chain.kind === 'LAVA_SPARK') continue;
                if (Math.hypot(chain.x + chain.width / 2 - pr.x, chain.y + chain.height / 2 - pr.y) <= 155) {
                  arcs++;
                  this.spawnParticles(chain.x + chain.width / 2, chain.y + chain.height / 2, '#fef08a', 7, 130, false);
                  if (this.isBossKind(chain.kind)) {
                    if (!(chain.hitFlashTimer && chain.hitFlashTimer > 0)) {
                      this.damageBoss(chain, 1, Math.sign(pr.vx) || 1, 'CHAIN!');
                    }
                  } else if (chain.hp > 1) {
                    if (!(chain.hitFlashTimer && chain.hitFlashTimer > 0)) {
                      this.damageHeavyEnemy(chain, 1, Math.sign(pr.vx) || 1, 'FIRE');
                    }
                  } else {
                    this.defeatEnemyByImpact(chain, Math.sign(pr.vx) || 1, 'FIRE');
                  }
                }
              }
            }

            // Ringil Ice-Blade chills/freezes non-boss foes on impact!
            if (pr.kind === 'PLAYER_RINGIL' && !this.isBossKind(e.kind)) {
              e.frozenTimer = Math.max(e.frozenTimer ?? 0, 2.6);
            }

            // Frost Orb freezes non-boss foes into kickable ice blocks (or shatters already-frozen ones!)
            if (pr.kind === 'PLAYER_FROST_ORB' && !this.isBossKind(e.kind)) {
              this.spawnParticles(pr.x, pr.y, '#67e8f9', 9, 125, false);
              if (!e.frozenTimer || e.frozenTimer <= 0) {
                e.frozenTimer = 4.8;
                e.vx = 0;
                e.shellMoving = false;
                e.hitFlashTimer = 0.25;
                this.sound.iceFreeze();
                this.addScore(100, e.x + e.width / 2, e.y - 8, '#67e8f9', 'FROZEN!');
              } else {
                this.defeatEnemyByImpact(e, Math.sign(pr.vx) || 1, 'SLAM');
                const targetCoins = this.inSubArea ? this.subCoins : this.coins;
                targetCoins.push({
                  id: this.nextEntityId++,
                  x: e.x + e.width / 2 - 12,
                  y: e.y,
                  collected: false,
                  bobOffset: 0.2,
                  vx: (Math.sign(pr.vx) || 1) * 75,
                  vy: -245,
                  bouncing: true,
                });
              }
              hitEnemy = true;
              break;
            }

            this.spawnParticles(
              pr.x,
              pr.y,
              pr.kind === 'PLAYER_LIGHT' || pr.kind === 'PLAYER_NARSIL' || pr.kind === 'PLAYER_SILMARIL'
                ? '#fef08a'
                : pr.kind === 'PLAYER_FROST_ORB'
                  ? '#67e8f9'
                  : pr.kind === 'PLAYER_GROND'
                    ? '#f97316'
                    : pr.kind === 'PLAYER_BOOMERANG'
                      ? '#fbbf24'
                      : pr.kind === 'PLAYER_STING' || pr.kind === 'PLAYER_SPEAR' || pr.kind === 'PLAYER_RINGIL'
                        ? '#7dd3fc'
                        : pr.kind === 'PLAYER_ARROW'
                          ? '#6ee7b7'
                          : pr.kind === 'PLAYER_AXE' ||
                              pr.kind === 'PLAYER_PAN' ||
                              pr.kind === 'PLAYER_HAMMER'
                            ? '#e2e8f0'
                            : '#fb923c',
              7,
              110,
              false
            );
            const eowynBonus =
              this.selectedHero === 'EOWYN' &&
              (this.isBossKind(e.kind) ||
                e.kind === 'RINGWRAITH' ||
                e.kind === 'FELL_BEAST' ||
                e.kind === 'NAZGUL_BAT' ||
                e.kind === 'VAMPIRE_BAT')
                ? 1
                : 0;
            const glorfindelBonus =
              this.selectedHero === 'GLORFINDEL' &&
              (e.kind === 'RINGWRAITH' ||
                e.kind === 'WITCH_KING' ||
                e.kind === 'NECROMANCER' ||
                e.kind === 'BARROW_WIGHT' ||
                e.kind === 'BALROG' ||
                e.kind === 'GOTHMOG' ||
                e.kind === 'SAURON' ||
                e.kind === 'MORGOTH')
                ? 1
                : 0;
            const bardBonus =
              this.selectedHero === 'BARD' &&
              (e.kind === 'FELL_BEAST' ||
                e.kind === 'CAVE_DRAKE' ||
                e.kind === 'COLD_DRAKE' ||
                e.kind === 'GLAURUNG')
                ? 1
                : 0;
            const boromirBonus =
              (this.selectedHero === 'ARAGORN' ||
                this.selectedHero === 'BOROMIR' ||
                this.selectedHero === 'THORIN' ||
                this.selectedHero === 'FINGOLFIN' ||
                this.selectedHero === 'TURIN') &&
              this.isBossKind(e.kind)
                ? 1
                : 0;
            const isGentleHero =
              this.selectedHero === 'HOBBIT' ||
              this.selectedHero === 'SAM' ||
              this.selectedHero === 'MERRY' ||
              this.selectedHero === 'PIPPIN' ||
              this.selectedHero === 'BOMBADIL';
            const rawProjDmg =
              (pr.kind === 'PLAYER_GROND'
                ? 3
                : pr.kind === 'PLAYER_AXE' ||
                    pr.kind === 'PLAYER_PAN' ||
                    pr.kind === 'PLAYER_HAMMER' ||
                    pr.kind === 'PLAYER_LIGHT' ||
                    pr.kind === 'PLAYER_NARSIL' ||
                    pr.kind === 'PLAYER_SILMARIL' ||
                    pr.kind === 'PLAYER_RINGIL' ||
                    pr.kind === 'PLAYER_BOOMERANG' ||
                    pr.kind === 'PLAYER_FROST_ORB'
                  ? 2
                  : 1) +
              eowynBonus +
              glorfindelBonus +
              bardBonus +
              boromirBonus +
              (this.selectedHero === 'ARAGORN' && !this.isBossKind(e.kind) ? 1 : 0);
            const bossDmg =
              isGentleHero &&
              pr.kind !== 'PLAYER_HAMMER' &&
              pr.kind !== 'PLAYER_GROND' &&
              pr.kind !== 'PLAYER_NARSIL' &&
              pr.kind !== 'PLAYER_SILMARIL' &&
              pr.kind !== 'PLAYER_RINGIL'
                ? 1
                : rawProjDmg;
            const hitMethod: DefeatMethod =
              pr.kind === 'PLAYER_FIRE' || pr.kind === 'PLAYER_LIGHT' || pr.kind === 'PLAYER_SILMARIL'
                ? 'FIRE'
                : pr.kind === 'PLAYER_HAMMER' || pr.kind === 'PLAYER_GROND'
                  ? 'SLAM'
                  : 'SLASH';
            if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                if (pr.kind === 'PLAYER_GROND') this.triggerShake(6.5, 0.2);
                this.damageBoss(
                  e,
                  bossDmg,
                  Math.sign(pr.vx) || 1,
                  pr.kind === 'PLAYER_GROND'
                    ? 'GROND!'
                    : pr.kind === 'PLAYER_BOOMERANG'
                      ? 'THWACK!'
                      : pr.kind === 'PLAYER_FROST_ORB'
                        ? 'FROST!'
                        : pr.kind === 'PLAYER_SILMARIL'
                          ? 'SILMARIL!'
                          : pr.kind === 'PLAYER_RINGIL'
                            ? 'RINGIL!'
                            : pr.kind === 'PLAYER_LIGHT'
                              ? 'SMITE!'
                              : pr.kind === 'PLAYER_NARSIL'
                                ? 'NARSIL!'
                                : pr.kind === 'PLAYER_SPEAR'
                                  ? 'AEGLOS!'
                                  : pr.kind === 'PLAYER_HAMMER'
                                    ? 'THUNDER!'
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
            } else if (e.hp > bossDmg) {
              this.damageHeavyEnemy(e, bossDmg, Math.sign(pr.vx) || 1, hitMethod);
              if (isPiercing) e.hitFlashTimer = 0.25;
              if (!isPiercing || hitEnemy) {
                hitEnemy = true;
                break;
              }
            } else {
              this.defeatEnemyByImpact(e, Math.sign(pr.vx) || 1, hitMethod);
              if (!isPiercing || hitEnemy) break;
            }
          }
        }
        if (hitEnemy) {
          this.projectiles.splice(i, 1);
          continue;
        }
      } else {
        // Enemy Projectiles (slowed down when Phial of Galadriel or Cloak of Luthien is active!)
        const projDt = p.phialTimer > 0 || p.luthienTimer > 0 ? dt * 0.52 : dt;
        if (
          pr.kind === 'ORC_AXE' ||
          pr.kind === 'GOLD_BAG' ||
          pr.kind === 'SILVER_SPOON' ||
          pr.kind === 'TROLL_BOULDER'
        ) {
          pr.vy += GRAVITY * (pr.kind === 'TROLL_BOULDER' ? 0.65 : 0.58) * projDt;
        } else if (pr.kind === 'NECRO_SKULL') {
          const targetY = p.y + p.height * 0.5;
          pr.vy += Math.sign(targetY - pr.y) * 95 * projDt;
          pr.vy = Math.max(-115, Math.min(115, pr.vy));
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
          if (
            this.selectedHero === 'BOROMIR' &&
            p.shieldCharges > 0 &&
            p.ringTimer <= 0 &&
            p.invulnTimer <= 0
          ) {
            p.shieldCharges--;
            p.invulnTimer = Math.max(p.invulnTimer, 0.35);
            this.sound.deflect();
            this.triggerShake(4.2, 0.14);
            this.spawnParticles(pr.x, pr.y, '#fbbf24', 10, 145, false);
            this.spawnFloatingLabel(
              p.x + p.width / 2,
              p.y - 14,
              p.shieldCharges > 0 ? `SHIELD BLOCK! (${p.shieldCharges})` : 'SHIELD BROKEN!',
              p.shieldCharges > 0 ? '#fbbf24' : '#f87171',
              0.85
            );
            this.emitHud(true);
            this.projectiles.splice(i, 1);
            continue;
          }
          const isFireProj = pr.kind === 'BALROG_FIRE' || pr.kind === 'SAURON_BOLT';
          if (p.starEarendilTimer > 0) {
            this.spawnParticles(pr.x, pr.y, '#fde047', 6, 110, false);
          } else if (isFireProj) {
            if (p.ringTimer <= 0 && p.invulnTimer <= 0) {
              this.destroyPlayerByFire(pr.x, pr.y);
            }
          } else if (p.ringTimer <= 0 && p.giantTimer <= 0) {
            this.hurtPlayer('PROJECTILE');
          }
          this.projectiles.splice(i, 1);
          continue;
        }
      }
    }
  }

  private triggerGrondSplash(cx: number, cy: number, dir: number, skipEnemyId?: number): void {
    this.sound.groundSlam();
    this.triggerShake(7.5, 0.22);
    this.spawnParticles(cx, cy, '#f97316', 14, 175, false);
    this.pushParticles([
      {
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        size: 14,
        endSize: 115,
        color: '#f97316',
        life: 0.28,
        maxLife: 0.28,
        gravity: 0,
        shape: 'RING',
        glow: true,
      },
    ]);
    for (const oe of this.enemies) {
      if (oe.id === skipEnemyId || !oe.alive || oe.squished || oe.kind === 'LAVA_SPARK') continue;
      if (Math.hypot(oe.x + oe.width / 2 - cx, oe.y + oe.height / 2 - cy) <= 115) {
        if (this.isBossKind(oe.kind)) {
          if (!(oe.hitFlashTimer && oe.hitFlashTimer > 0)) {
            this.damageBoss(oe, 1, dir, 'GROND BLAST!');
          }
        } else if (oe.hp > 2) {
          if (!(oe.hitFlashTimer && oe.hitFlashTimer > 0)) {
            this.damageHeavyEnemy(oe, 2, dir, 'SLAM');
          }
        } else {
          this.defeatEnemyByImpact(oe, dir, 'SLAM');
        }
      }
    }
  }

  private updateEnemies(dt: number): void {
    if (this.inSubArea) return;
    const grid = this.activeGrid();
    const p = this.player;
    const eDt = p.phialTimer > 0 || p.luthienTimer > 0 ? dt * 0.54 : dt;
    const isHobbitHero =
      this.selectedHero === 'HOBBIT' ||
      this.selectedHero === 'SAM' ||
      this.selectedHero === 'MERRY' ||
      this.selectedHero === 'PIPPIN';
    const aggroDist =
      p.cloakTimer > 0
        ? 0
        : isHobbitHero
          ? 115
          : this.selectedHero === 'LUTHIEN'
            ? 90
            : this.selectedHero === 'FARAMIR'
              ? 205
              : this.selectedHero === 'EOWYN'
                ? 215
                : this.selectedHero === 'ARAGORN'
                  ? 370
                  : this.selectedHero === 'FEANOR' ||
                      this.selectedHero === 'FINGOLFIN' ||
                      this.selectedHero === 'TURIN' ||
                      this.selectedHero === 'EARENDIL' ||
                      this.selectedHero === 'GLORFINDEL'
                    ? 485
                    : 320;
    const fireCadenceMult = isHobbitHero
      ? 1.45
      : this.selectedHero === 'LUTHIEN'
        ? 1.4
        : this.selectedHero === 'FARAMIR'
          ? 1.25
          : this.selectedHero === 'EOWYN'
            ? 1.2
            : this.selectedHero === 'FEANOR' ||
                this.selectedHero === 'FINGOLFIN' ||
                this.selectedHero === 'TURIN'
              ? 0.78
              : 1.0;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e.alive) continue;

      if (e.squished) {
        e.squishTimer -= dt;
        if (e.squishTimer <= 0) e.alive = false;
        continue;
      }

      // Only activate enemies actually entering or inside the camera view (prevents sudden off-screen pop-in)
      const offScreen =
        (e.x + e.width < this.cameraX - 64 || e.x > this.cameraX + VIEW_WIDTH + 64) &&
        !this.bossCollapseActive &&
        !(e.shellMoving);
      if (offScreen) {
        continue;
      }
      const onVisibleScreen =
        e.x + e.width > this.cameraX + 12 && e.x < this.cameraX + VIEW_WIDTH - 12;

      if (e.stunTimer && e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - dt);
      }
      if (e.frozenTimer && e.frozenTimer > 0) {
        e.frozenTimer = Math.max(0, e.frozenTimer - dt);
        if (e.frozenTimer <= 0 && e.shellMoving) {
          e.shellMoving = false;
          e.vx = (e.facing || 1) * Math.abs(e.baseVx ?? 58);
        }
      }

      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      const ex = e.x + e.width / 2;
      const ey = e.y + e.height / 2;
      const distToPlayer = Math.hypot(ex - px, ey - py);
      const isBoss = this.isBossKind(e.kind);
      const isFrozen = Boolean(e.frozenTimer && e.frozenTimer > 0);
      const isGiantBeast =
        e.kind === 'TROLL' ||
        e.kind === 'STONE_TROLL' ||
        e.kind === 'OLOG_HAI' ||
        e.kind === 'SNOW_TROLL' ||
        e.kind === 'GIANT_SPIDER' ||
        e.kind === 'HUORN' ||
        e.kind === 'CAVE_DRAKE' ||
        e.kind === 'COLD_DRAKE' ||
        e.kind === 'FELL_BEAST';
      const isSmallFoe =
        !isBoss &&
        !isGiantBeast &&
        e.kind !== 'LAVA_SPARK' &&
        e.kind !== 'SPIDER' &&
        e.kind !== 'WATCHER_TENTACLE';

      // Lúthien puts smaller foes to sleep on approach!
      if (this.selectedHero === 'LUTHIEN' && isSmallFoe && !isFrozen) {
        if (distToPlayer <= 165) {
          if (!e.asleep) {
            e.asleep = true;
            e.vx = 0;
          }
        } else if (e.asleep && distToPlayer > 235) {
          e.asleep = false;
          e.vx = (e.facing || -1) * Math.abs(e.baseVx ?? 58);
        }
      } else if (e.asleep) {
        e.asleep = false;
      }

      // Galadriel terrifies smaller enemies away unless cornered by walls, hazards, water, or lava!
      if (
        this.selectedHero === 'GALADRIEL' &&
        isSmallFoe &&
        !e.asleep &&
        !isFrozen &&
        (!e.stunTimer || e.stunTimer <= 0)
      ) {
        if (distToPlayer <= 250) {
          const fleeDir: 1 | -1 = ex >= px ? 1 : -1;
          if (this.canEnemyFleeSafely(e, fleeDir, grid)) {
            e.fleeing = true;
            e.cornered = false;
            e.facing = fleeDir;
            e.vx = fleeDir * Math.max(78, Math.abs(e.baseVx ?? 58) * 1.28);
          } else {
            e.fleeing = false;
            e.cornered = true;
            const fightDir: 1 | -1 = px < ex ? -1 : 1;
            e.facing = fightDir;
            e.vx = fightDir * Math.max(55, Math.abs(e.baseVx ?? 58));
          }
        } else if (distToPlayer > 295) {
          e.fleeing = false;
          e.cornered = false;
        }
      } else if (e.fleeing || e.cornered) {
        e.fleeing = false;
        e.cornered = false;
      }

      if (isFrozen) {
        e.vy = Math.min(MAX_FALL_SPEED, e.vy + GRAVITY * dt);
        e.x += (e.shellMoving ? e.vx : 0) * dt;
        const topR = Math.max(0, Math.floor((e.y + 4) / TILE_SIZE));
        const botR = Math.min(GRID_ROWS - 1, Math.floor((e.y + e.height - 4) / TILE_SIZE));
        if (e.shellMoving) {
          const edgeCol = e.vx >= 0 ? Math.floor((e.x + e.width) / TILE_SIZE) : Math.floor(e.x / TILE_SIZE);
          let hitWall = false;
          for (let r = topR; r <= botR; r++) {
            if (isSolidTile(grid[r]?.[edgeCol])) {
              hitWall = true;
              break;
            }
          }
          if (hitWall) {
            this.defeatEnemyByImpact(e, Math.sign(e.vx) || 1, 'SLAM');
            this.spawnParticles(e.x + e.width / 2, e.y + e.height / 2, '#67e8f9', 12, 160, true);
            continue;
          }
          for (const other of this.enemies) {
            if (other.id === e.id || !other.alive || other.squished || other.kind === 'LAVA_SPARK') continue;
            if (
              e.x < other.x + other.width &&
              e.x + e.width > other.x &&
              e.y < other.y + other.height &&
              e.y + e.height > other.y
            ) {
              const iceDir = Math.sign(e.vx) || 1;
              if (this.isBossKind(other.kind)) {
                e.alive = false;
                this.damageBoss(other, 2, iceDir, 'ICE CRASH!');
                break;
              } else {
                this.defeatEnemyByImpact(other, iceDir, 'SLAM');
                const targetCoins = this.inSubArea ? this.subCoins : this.coins;
                targetCoins.push({
                  id: this.nextEntityId++,
                  x: other.x + other.width / 2 - 12,
                  y: other.y,
                  collected: false,
                  bobOffset: 0.1,
                  vx: iceDir * 60,
                  vy: -240,
                  bouncing: true,
                });
              }
            }
          }
        }
        const prevB = e.y + e.height;
        e.y += e.vy * dt;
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
        if (e.y > VIEW_HEIGHT + 40) e.alive = false;
      } else if (e.asleep) {
        // Sleeping enemies rest peacefully in place until Lúthien walks through them
        e.animTime += dt * 0.5;
      } else {
        const luthienDaze = p.luthienTimer > 0 && !isBoss && distToPlayer <= 230;
        const earendilDazzle = this.selectedHero === 'EARENDIL' && !isBoss && distToPlayer <= 155;
        const stunnedSlow = e.stunTimer && e.stunTimer > 0 ? 0.15 : 1;
        const eLocalDt = eDt * (luthienDaze ? 0.35 : 1) * (earendilDazzle ? 0.68 : 1) * stunnedSlow;

        e.animTime += eLocalDt;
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
      } else if (e.kind === 'WATCHER_TENTACLE') {
        const cycle = (e.animTime * 0.95) % 3.2;
        let offset = 34;
        if (cycle < 0.7) offset = 34 - (cycle / 0.7) * 76;
        else if (cycle < 1.9) offset = -42;
        else offset = -42 + ((cycle - 1.9) / 1.3) * 76;
        if (cycle < 0.16 && Math.random() < 0.35) {
          this.pushParticles(createWaterSplashParticles(e.x + e.width / 2, e.homeY + 18));
        }
        e.y = e.homeY + offset;
      } else if (e.kind === 'LAVA_SPARK') {
        const cycle = (e.animTime * 0.9) % 2.6;
        if (cycle < 1.4) {
          const tNorm = cycle / 1.4; // 0..1 parabola
          e.y = e.homeY + 24 - Math.sin(tNorm * Math.PI) * 185;
        } else {
          e.y = e.homeY + 40;
        }
      } else if (e.kind === 'NAZGUL_BAT' || e.kind === 'VAMPIRE_BAT' || e.kind === 'CREBAIN') {
        const isVamp = e.kind === 'VAMPIRE_BAT';
        const isCrebain = e.kind === 'CREBAIN';
        e.x += e.vx * eLocalDt;
        const dive =
          (isVamp || isCrebain) && onVisibleScreen && Math.abs(p.x - e.x) < aggroDist
            ? Math.sin(e.animTime * (isCrebain ? 6.4 : 5.2)) * (isCrebain ? 48 : 42)
            : Math.sin(e.animTime * 4) * 26;
        const earendilAttract =
          this.selectedHero === 'EARENDIL' && onVisibleScreen && distToPlayer <= aggroDist
            ? Math.max(-32, Math.min(32, (p.y - e.y) * 0.28))
            : 0;
        e.y = e.homeY + dive + earendilAttract;
        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x > e.patrolMax) {
          e.x = e.patrolMax;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;
      } else if (e.kind === 'RINGWRAITH' || e.kind === 'BARROW_WIGHT') {
        e.x += e.vx * eLocalDt;
        e.y = e.homeY + Math.sin(e.animTime * (e.kind === 'BARROW_WIGHT' ? 3.6 : 3.0)) * 20;
        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x > e.patrolMax) {
          e.x = e.patrolMax;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = onVisibleScreen && distToPlayer <= aggroDist ? (p.x < e.x ? -1 : 1) : e.vx >= 0 ? 1 : -1;
        e.actionTimer -= eLocalDt;
        if (onVisibleScreen && e.actionTimer <= 0 && !e.fleeing && distToPlayer <= Math.max(aggroDist, 240)) {
          e.actionTimer = (e.kind === 'BARROW_WIGHT' ? 2.1 + Math.random() * 0.7 : 2.4 + Math.random() * 0.8) * fireCadenceMult;
          if (e.kind === 'BARROW_WIGHT') {
            this.sound.wightChill();
          }
          this.projectiles.push({
            id: this.nextEntityId++,
            kind: e.kind === 'BARROW_WIGHT' ? 'WIGHT_CHILL' : 'SHADOW_BOLT',
            x: e.x + (e.facing > 0 ? e.width : 0),
            y: e.y + 18,
            vx: e.facing * (e.kind === 'BARROW_WIGHT' ? 215 : 235),
            vy: Math.max(-75, Math.min(75, (p.y - e.y) * 0.4)),
            radius: 7,
            life: 2.4,
            bounces: 0,
          });
        }
      } else if (e.kind === 'NECROMANCER') {
        e.x += e.vx * (e.phaseTwo ? 1.32 : 1) * eLocalDt;
        e.y = e.homeY + Math.sin(e.animTime * 2.5) * 28 + Math.max(-36, Math.min(36, (p.y - e.homeY) * 0.2));
        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x + e.width > e.patrolMax) {
          e.x = e.patrolMax - e.width;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = p.x < e.x ? -1 : 1;
        e.actionTimer -= eLocalDt;
        if (e.actionTimer <= 0) {
          e.actionTimer = e.phaseTwo ? 1.05 + Math.random() * 0.45 : 1.5 + Math.random() * 0.55;
          if (e.phaseTwo && Math.random() < 0.34 && e.patrolMin !== undefined && e.patrolMax !== undefined) {
            // Dol Guldur Shadow Blink teleport across arena!
            this.spawnParticles(e.x + e.width / 2, e.y + e.height / 2, '#c084fc', 12, 165, false);
            const blinkToLeft = p.x > (e.patrolMin + e.patrolMax) / 2;
            e.x = blinkToLeft ? e.patrolMin + 24 : Math.max(e.patrolMin, e.patrolMax - e.width - 24);
            this.sound.necromancerCast();
            this.spawnParticles(e.x + e.width / 2, e.y + e.height / 2, '#a855f7', 12, 165, false);
            this.spawnFloatingLabel(e.x + e.width / 2, e.y - 12, 'SHADOW BLINK!', '#c084fc', 0.7);
          } else {
            this.sound.necromancerCast();
            if (e.phaseTwo) {
              for (const vy of [-64, 0, 64]) {
                this.projectiles.push({
                  id: this.nextEntityId++,
                  kind: vy === 0 ? 'NECRO_SKULL' : 'SHADOW_BOLT',
                  x: e.x + (e.facing > 0 ? e.width : 0),
                  y: e.y + 24,
                  vx: e.facing * 260,
                  vy,
                  radius: vy === 0 ? 9 : 7,
                  life: 2.8,
                  bounces: 0,
                });
              }
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'NECRO_SKULL',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 24,
                vx: e.facing * 230,
                vy: Math.max(-75, Math.min(75, (p.y - e.y) * 0.35)),
                radius: 9,
                life: 2.7,
                bounces: 0,
              });
            }
          }
        }
      } else if (e.kind === 'FELL_BEAST') {
        const distX = Math.abs(p.x - e.x);
        const speedMult = onVisibleScreen && distX < aggroDist ? 1.45 : 1;
        e.x += e.vx * speedMult * eLocalDt;
        const swoop = Math.sin(e.animTime * 2.8) * 32;
        const dive = onVisibleScreen && distX < aggroDist && p.y > e.y ? Math.min(58, (p.y - e.y) * 0.35) : 0;
        e.y = e.homeY + swoop + dive;
        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x > e.patrolMax) {
          e.x = e.patrolMax;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = e.vx >= 0 ? 1 : -1;
      } else if (e.kind === 'WITCH_KING') {
        if (this.bossCollapseActive) {
          e.vy = Math.min(MAX_FALL_SPEED, e.vy + GRAVITY * 0.85 * dt);
          e.y += e.vy * dt;
          if (e.y > VIEW_HEIGHT + 80) {
            e.alive = false;
            this.defeatedEnemies++;
            this.sound.bossRoar();
            this.addScore(3000, e.x + e.width / 2, VIEW_HEIGHT - 64, '#fde047', '+3000');
          }
          continue;
        }
        e.x += e.vx * (e.phaseTwo ? 1.32 : 1) * eLocalDt;
        const hover = Math.sin(e.animTime * 2.6) * 34;
        const chaseY = Math.max(-44, Math.min(48, (p.y - e.homeY) * 0.25));
        e.y = e.homeY + hover + chaseY;
        if (e.patrolMin !== undefined && e.x < e.patrolMin) {
          e.x = e.patrolMin;
          e.vx = Math.abs(e.vx);
        } else if (e.patrolMax !== undefined && e.x + e.width > e.patrolMax) {
          e.x = e.patrolMax - e.width;
          e.vx = -Math.abs(e.vx);
        }
        e.facing = p.x < e.x ? -1 : 1;
        e.actionTimer -= eLocalDt;
        if (e.actionTimer <= 0) {
          e.actionTimer = e.phaseTwo ? 1.05 + Math.random() * 0.45 : 1.55 + Math.random() * 0.65;
          if (e.phaseTwo) {
            for (const vy of [-65, 0, 65]) {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: vy === 0 ? 'SAURON_BOLT' : 'SHADOW_BOLT',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 22,
                vx: e.facing * 270,
                vy,
                radius: 8,
                life: 2.7,
                bounces: 0,
              });
            }
          } else {
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'SHADOW_BOLT',
              x: e.x + (e.facing > 0 ? e.width : 0),
              y: e.y + 22,
              vx: e.facing * 245,
              vy: Math.max(-85, Math.min(85, (p.y - e.y) * 0.35)),
              radius: 8,
              life: 2.6,
              bounces: 0,
            });
          }
        }
      } else if (
        e.kind === 'BALROG' ||
        e.kind === 'SAURON' ||
        e.kind === 'GOTHMOG' ||
        e.kind === 'GLAURUNG' ||
        e.kind === 'MORGOTH'
      ) {
        e.vy = Math.min(MAX_FALL_SPEED, e.vy + GRAVITY * 0.7 * eLocalDt);
        e.x += e.vx * eLocalDt;
        e.y += e.vy * eLocalDt;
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
              this.triggerShake(
                e.kind === 'SAURON' || e.kind === 'MORGOTH' ? 4.8 : 3.5,
                0.14
              );
            }
            e.y = botRow * TILE_SIZE - e.height;
            e.vy = 0;
            e.onGround = true;
          }
          e.actionTimer -= eLocalDt;
          if (e.actionTimer <= 0) {
            const isDarkLord = e.kind === 'SAURON' || e.kind === 'MORGOTH';
            e.actionTimer = e.phaseTwo
              ? (isDarkLord ? 0.9 : 1.05) + Math.random() * 0.6
              : (isDarkLord ? 1.4 : 1.55) + Math.random() * 0.9;
            if (e.onGround && Math.random() < (e.phaseTwo ? 0.54 : 0.45)) {
              e.vy = e.phaseTwo ? -445 : -390;
              e.onGround = false;
            } else {
              const projKind = isDarkLord
                ? 'SAURON_BOLT'
                : 'BALROG_FIRE';
              const projSpeed = isDarkLord ? 285 : e.kind === 'GLAURUNG' ? 270 : 245;
              if (e.phaseTwo) {
                for (const vy of [-80, 0, 80]) {
                  this.projectiles.push({
                    id: this.nextEntityId++,
                    kind: projKind,
                    x: e.x + (e.facing > 0 ? e.width : 0),
                    y: e.y + 28,
                    vx: e.facing * (projSpeed + 20),
                    vy,
                    radius: isDarkLord ? 9 : 8,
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
                  radius: isDarkLord ? 9 : 8,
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
        e.vy = Math.min(MAX_FALL_SPEED, e.vy + GRAVITY * eLocalDt);
        e.x += e.vx * eLocalDt;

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

        if (!e.stunTimer || e.stunTimer <= 0) {
          if (e.patrolMin !== undefined && e.x < e.patrolMin) {
            e.x = e.patrolMin;
            e.vx = Math.abs(e.vx);
          } else if (e.patrolMax !== undefined && e.x + e.width > e.patrolMax) {
            e.x = e.patrolMax - e.width;
            e.vx = -Math.abs(e.vx);
          }
        }
        if (e.vx !== 0 && (!e.stunTimer || e.stunTimer <= 0)) e.facing = e.vx > 0 ? 1 : -1;

        const prevB = e.y + e.height;
        e.y += e.vy * eLocalDt;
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
              if ((!e.stunTimer || e.stunTimer <= 0) && !e.fleeing && e.baseVx) {
                const targetSpeed = Math.abs(e.baseVx);
                if (Math.abs(e.vx) > targetSpeed * 1.35) {
                  e.vx = (Math.sign(e.vx) || 1) * targetSpeed;
                }
              }
              break;
            }
          }
        }

        // Patrolling ground walkers turn gently at platform ledges and spike/lava edges
        if (
          e.onGround &&
          !isBoss &&
          !e.shellMoving &&
          !e.fleeing &&
          (!e.stunTimer || e.stunTimer <= 0) &&
          e.vx !== 0
        ) {
          const lookX = e.vx > 0 ? e.x + e.width + 6 : e.x - 6;
          const lookCol = Math.max(0, Math.min((grid[0]?.length ?? 1) - 1, Math.floor(lookX / TILE_SIZE)));
          const footRow = Math.min(GRID_ROWS - 1, Math.floor((e.y + e.height + 6) / TILE_SIZE));
          const aheadFloor = (grid[footRow]?.[lookCol] ?? TileType.EMPTY) as TileType;
          if (
            (!isSolidTile(aheadFloor) && !isOneWayBridge(aheadFloor)) ||
            aheadFloor === TileType.SPIKE_TRAP ||
            aheadFloor === TileType.LAVA_TOP ||
            aheadFloor === TileType.LAVA_FILL
          ) {
            e.vx = -e.vx;
            e.facing = e.vx >= 0 ? 1 : -1;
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

        // Boss, Ranged & Special Enemy Patterns (non-boss attacks require foe to be visible on screen!)
        if (e.fleeing || (e.stunTimer && e.stunTimer > 0)) {
          // Fleeing or recently thrown enemies refrain from special charges & shots while fleeing/airborne
        } else if (e.kind === 'WARG_RIDER') {
          const distX = Math.abs(p.x - e.x);
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.onGround && e.actionTimer <= 0 && distX < aggroDist && Math.abs(p.y - e.y) < 110) {
            const leapDir = p.x < e.x ? -1 : 1;
            e.vy = -315;
            e.vx = leapDir * 175;
            e.facing = leapDir as 1 | -1;
            e.onGround = false;
            e.actionTimer = 1.9 * fireCadenceMult;
          }
        } else if (e.kind === 'TROLL' || e.kind === 'STONE_TROLL' || e.kind === 'OLOG_HAI' || e.kind === 'SNOW_TROLL') {
          if (onVisibleScreen && distToPlayer <= aggroDist) e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.actionTimer <= 0 && distToPlayer <= Math.max(aggroDist, 280)) {
            e.actionTimer = (e.kind === 'OLOG_HAI' ? 2.1 + Math.random() * 0.7 : 2.5 + Math.random() * 0.85) * fireCadenceMult;
            if (e.kind === 'OLOG_HAI' && e.onGround && Math.random() < 0.52) {
              e.vy = -295;
              e.vx = e.facing * 125;
              e.onGround = false;
              this.sound.trollSlam();
              this.triggerShake(4.8, 0.16);
            } else if (e.kind === 'SNOW_TROLL' && Math.random() < 0.65) {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'FROST_BOLT',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 14,
                vx: e.facing * 230,
                vy: -20,
                radius: 8,
                life: 2.4,
                bounces: 0,
              });
            } else if (e.onGround && Math.random() < 0.42) {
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
                vx: e.facing * (e.kind === 'STONE_TROLL' ? 190 : 210),
                vy: -315,
                radius: 10,
                life: 2.8,
                bounces: 0,
              });
            }
          }
        } else if (e.kind === 'HARADRIM') {
          if (onVisibleScreen && distToPlayer <= aggroDist) e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.actionTimer <= 0 && distToPlayer <= aggroDist) {
            e.actionTimer = (1.9 + Math.random() * 0.7) * fireCadenceMult;
            if (e.onGround && Math.random() < 0.35) {
              e.vy = -275;
              e.onGround = false;
            }
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: 'HARADRIM_DART',
              x: e.x + (e.facing > 0 ? e.width : 0),
              y: e.y + 14,
              vx: e.facing * 290,
              vy: Math.max(-45, Math.min(45, (p.y - e.y) * 0.25)),
              radius: 6,
              life: 2.0,
              bounces: 0,
            });
          }
        } else if (e.kind === 'HUORN') {
          if (!e.phaseTwo) {
            // Ambush! Camouflaged motionless until player comes near
            e.vx = 0;
            if (onVisibleScreen && distToPlayer <= 165) {
              e.phaseTwo = true;
              const awakeDir: 1 | -1 = p.x < e.x ? -1 : 1;
              e.facing = awakeDir;
              e.vx = awakeDir * 86;
              this.spawnParticles(e.x + e.width / 2, e.y + 16, '#4ade80', 10, 130, false);
              this.spawnFloatingLabel(e.x + e.width / 2, e.y - 12, 'HUORN AWAKENS!', '#86efac', 0.75);
            }
          }
        } else if (e.kind === 'ARCHER') {
          if (onVisibleScreen && distToPlayer <= aggroDist) e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.actionTimer <= 0 && distToPlayer <= aggroDist) {
            e.actionTimer = (2.2 + Math.random() * 0.8) * fireCadenceMult;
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
          if (onVisibleScreen && distToPlayer <= aggroDist) e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.actionTimer <= 0 && distToPlayer <= Math.max(aggroDist, 260)) {
            e.actionTimer = (1.75 + Math.random() * 0.75) * fireCadenceMult;
            if (e.onGround && Math.random() < 0.52) {
              e.vy = -380;
              e.vx = e.facing * 120;
              e.onGround = false;
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'SPIDER_WEB',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 16,
                vx: e.facing * 235,
                vy: (Math.random() - 0.5) * 28,
                radius: 8,
                life: 2.4,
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
        } else if (e.kind === 'CORSAIR') {
          const distX = Math.abs(p.x - e.x);
          if (onVisibleScreen && distX < aggroDist && Math.abs(p.y - e.y) < 90) {
            const chargeDir = p.x < e.x ? -1 : 1;
            e.vx = chargeDir * 105;
            e.facing = chargeDir as 1 | -1;
          }
        } else if (e.kind === 'URUK_BERSERKER') {
          const distX = Math.abs(p.x - e.x);
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.onGround && e.actionTimer <= 0 && distX < aggroDist && Math.abs(p.y - e.y) < 110) {
            const leapDir = p.x < e.x ? -1 : 1;
            e.vy = -305;
            e.vx = leapDir * 150;
            e.facing = leapDir as 1 | -1;
            e.onGround = false;
            e.actionTimer = 1.8 * fireCadenceMult;
          }
        } else if (e.kind === 'CAVE_DRAKE' || e.kind === 'COLD_DRAKE') {
          if (onVisibleScreen && distToPlayer <= aggroDist) e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.actionTimer <= 0 && distToPlayer <= Math.max(aggroDist, 280)) {
            e.actionTimer = (2.25 + Math.random() * 0.8) * fireCadenceMult;
            this.projectiles.push({
              id: this.nextEntityId++,
              kind: e.kind === 'COLD_DRAKE' ? 'FROST_BOLT' : 'BALROG_FIRE',
              x: e.x + (e.facing > 0 ? e.width : 0),
              y: e.y + 14,
              vx: e.facing * 245,
              vy: -30,
              radius: 7,
              life: 2.35,
              bounces: 0,
            });
          }
        } else if (e.kind === 'WEREWOLF') {
          const distX = Math.abs(p.x - e.x);
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.onGround && e.actionTimer <= 0 && distX < aggroDist && Math.abs(p.y - e.y) < 115) {
            const leapDir = p.x < e.x ? -1 : 1;
            e.vy = -335;
            e.vx = leapDir * 195;
            e.facing = leapDir as 1 | -1;
            e.onGround = false;
            e.actionTimer = 1.65 * fireCadenceMult;
          }
        } else if (e.kind === 'UNGOLIANT_SPAWN') {
          if (onVisibleScreen && distToPlayer <= aggroDist) e.facing = p.x < e.x ? -1 : 1;
          e.actionTimer -= eLocalDt;
          if (onVisibleScreen && e.actionTimer <= 0 && distToPlayer <= aggroDist) {
            e.actionTimer = (2.1 + Math.random() * 0.7) * fireCadenceMult;
            if (e.onGround && Math.random() < 0.45) {
              e.vy = -350;
              e.onGround = false;
            } else {
              this.projectiles.push({
                id: this.nextEntityId++,
                kind: 'SPIDER_WEB',
                x: e.x + (e.facing > 0 ? e.width : 0),
                y: e.y + 14,
                vx: e.facing * 230,
                vy: (Math.random() - 0.5) * 26,
                radius: 7,
                life: 2.4,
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
      } // end !e.asleep && !isFrozen

      // Player <-> Enemy collision
      if (!p.dead && e.alive && !e.squished) {
        const stompRangeX = p.x - 2 < e.x + e.width && p.x + p.width + 2 > e.x;
        const stompRangeY = p.y + 2 < e.y + e.height && p.y + p.height >= e.y - 2;
        if (stompRangeX && stompRangeY) {
          const isBoss = this.isBossKind(e.kind);

          // Frozen non-boss enemy can be kicked as a bowling ice block!
          if (isFrozen && !isBoss) {
            if (!e.shellMoving) {
              const kickDir = p.x + p.width / 2 < e.x + e.width / 2 ? 1 : -1;
              e.shellMoving = true;
              e.vx = kickDir * 460;
              e.x += kickDir * 14;
              this.sound.kick();
              this.addScore(300, e.x + 14, e.y, '#67e8f9', 'ICE BOWL!');
            }
            continue;
          }

          // Walking through an enemy Lúthien lulled to sleep defeats it peacefully!
          if (e.asleep && !isBoss) {
            this.defeatEnemyByImpact(e, p.facing || 1, 'STAR');
            this.spawnFloatingLabel(e.x + e.width / 2, e.y - 14, 'SLUMBER!', '#c4b5fd', 0.65);
            continue;
          }

          // Beorn's Fury mauls enemies on contact!
          if (p.beornTimer > 0 && !isBoss && e.kind !== 'LAVA_SPARK') {
            this.defeatEnemyByImpact(e, p.facing || 1, 'SLAM');
            this.spawnFloatingLabel(e.x + e.width / 2, e.y - 14, 'BEAR MAUL!', '#fdba74', 0.65);
            continue;
          }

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
                const pts = SMB_STAR_CHAIN[p.starCombo - 1] * (p.rohanTimer > 0 ? 2 : 1);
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

          // Grace of Shadowfax high-speed gale trample!
          if (p.shadowfaxTimer > 0 && !isBoss && e.kind !== 'LAVA_SPARK' && Math.abs(p.vx) > 210) {
            this.defeatEnemyByImpact(e, p.facing || 1, 'SLAM');
            this.spawnParticles(e.x + e.width / 2, e.y + e.height / 2, '#f8fafc', 8, 150, true);
            continue;
          }

          // Cloak of Luthien Star-Song Aura shields & defeats minor threats safely on contact!
          if (p.luthienTimer > 0 && !isBoss && e.kind !== 'LAVA_SPARK') {
            this.defeatEnemyByImpact(e, p.facing || 1, 'STAR');
            this.spawnFloatingLabel(e.x + e.width / 2, e.y - 14, 'STAR-SONG!', '#a5b4fc', 0.6);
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

          // Stomp Check (Balrog, Gothmog & Sauron are wreathed in shadow-fire; others can be stomped!)
          const canStomp =
            e.kind === 'GOBLIN' ||
            e.kind === 'URUK' ||
            e.kind === 'URUK_SHELL' ||
            e.kind === 'SPIDER' ||
            e.kind === 'ARCHER' ||
            e.kind === 'NAZGUL_BAT' ||
            e.kind === 'VAMPIRE_BAT' ||
            e.kind === 'CREBAIN' ||
            e.kind === 'WEREWOLF' ||
            e.kind === 'UNGOLIANT_SPAWN' ||
            e.kind === 'COLD_DRAKE' ||
            e.kind === 'ALFRID' ||
            e.kind === 'WARG_RIDER' ||
            e.kind === 'BOMBER_ORC' ||
            e.kind === 'TROLL' ||
            e.kind === 'STONE_TROLL' ||
            e.kind === 'OLOG_HAI' ||
            e.kind === 'SNOW_TROLL' ||
            e.kind === 'BARROW_WIGHT' ||
            e.kind === 'HARADRIM' ||
            e.kind === 'HUORN' ||
            e.kind === 'WATCHER_TENTACLE' ||
            e.kind === 'RINGWRAITH' ||
            e.kind === 'CORSAIR' ||
            e.kind === 'EASTERLING' ||
            e.kind === 'URUK_BERSERKER' ||
            e.kind === 'FELL_BEAST' ||
            e.kind === 'CAVE_DRAKE' ||
            e.kind === 'LOBELIA' ||
            e.kind === 'GIANT_SPIDER' ||
            e.kind === 'NECROMANCER' ||
            e.kind === 'MASTER' ||
            e.kind === 'SARUMAN' ||
            e.kind === 'WITCH_KING' ||
            e.kind === 'GLAURUNG' ||
            e.kind === 'MORGOTH';
          const prevBottom = p.y + p.height - Math.max(0, p.vy) * dt;
          const stompZoneY = e.y + Math.max(18, e.height * 0.68);
          const descendingOrApex = p.vy >= -110 || p.slamming;
          const isStomping =
            canStomp &&
            descendingOrApex &&
            (p.slamming || p.y + p.height <= stompZoneY || prevBottom <= stompZoneY);

          if (isStomping) {
            p.stompCombo++;
            p.cloakDashReady = true;
            this.sound.stomp(p.stompCombo);
            p.vy = this.input.jump ? (p.feverTimer > 0 ? -520 : -470) : p.feverTimer > 0 ? -365 : -330;
            if (this.selectedHero === 'MERRY' || this.selectedHero === 'EARENDIL') {
              p.airSpringsLeft = 1;
              p.airSpringAvailable = true;
            }
            if (p.form === 'EAGLE') {
              p.eagleFlaps = Math.max(p.eagleFlaps, 1);
            }
            p.slamming = false;
            if (p.stompCombo > SMB_STOMP_CHAIN.length) {
              this.lives++;
              this.sound.oneUp();
              this.spawnFloatingLabel(e.x + e.width / 2, e.y, '1-UP', '#4ade80', 1.0, -56);
              this.emitHud(true);
            } else {
              const comboPts =
                SMB_STOMP_CHAIN[p.stompCombo - 1] *
                (p.rohanTimer > 0 || p.nauglamirTimer > 0 || p.ereborTimer > 0 || p.feverTimer > 0
                  ? 2
                  : 1);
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
            } else if (
              e.kind === 'TROLL' ||
              e.kind === 'STONE_TROLL' ||
              e.kind === 'OLOG_HAI' ||
              e.kind === 'SNOW_TROLL' ||
              e.kind === 'GIANT_SPIDER' ||
              e.kind === 'BARROW_WIGHT' ||
              e.kind === 'HARADRIM' ||
              e.kind === 'HUORN' ||
              e.kind === 'WATCHER_TENTACLE' ||
              e.kind === 'EASTERLING' ||
              e.kind === 'URUK_BERSERKER' ||
              e.kind === 'FELL_BEAST' ||
              e.kind === 'CAVE_DRAKE' ||
              e.kind === 'UNGOLIANT_SPAWN' ||
              e.kind === 'COLD_DRAKE'
            ) {
              const mithrilStompBonus = p.form === 'MITHRIL' && (p.mithrilMastery || 0) >= 8 ? 1 : 0;
              const beornBonus = p.beornTimer > 0 ? 1 : 0;
              const stompDmg =
                (this.selectedHero === 'ARAGORN' ||
                this.selectedHero === 'EOWYN' ||
                this.selectedHero === 'GIMLI' ||
                this.selectedHero === 'THORIN' ||
                this.selectedHero === 'GLORFINDEL' ||
                this.selectedHero === 'BOROMIR' ||
                this.selectedHero === 'TURIN' ||
                this.selectedHero === 'FINGOLFIN' ||
                this.selectedHero === 'FEANOR'
                  ? 2
                  : 1) +
                mithrilStompBonus +
                beornBonus;
              this.damageHeavyEnemy(e, stompDmg, p.facing, 'STOMP');
            } else if (e.kind === 'BOMBER_ORC') {
              this.defeatEnemyByImpact(e, p.facing, 'STOMP', 0);
            } else if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                const mithrilStompBonus = p.form === 'MITHRIL' && (p.mithrilMastery || 0) >= 12 ? 1 : 0;
                const beornBonus = p.beornTimer > 0 ? 1 : 0;
                const bossStompDmg =
                  (this.selectedHero === 'ARAGORN' ||
                  this.selectedHero === 'TURIN' ||
                  this.selectedHero === 'FINGOLFIN' ||
                  this.selectedHero === 'GLORFINDEL'
                    ? 2
                    : 1) +
                  mithrilStompBonus +
                  beornBonus;
                this.damageBoss(e, bossStompDmg, p.facing, 'STOMP!');
              }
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
              if (p.starEarendilTimer > 0) {
                continue;
              } else if (e.kind === 'LAVA_SPARK') {
                if (p.invulnTimer <= 0) {
                  this.destroyPlayerByFire(e.x + e.width / 2, e.y + e.height / 2);
                }
              } else if (!(isBoss && e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.hurtPlayer('MELEE');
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
            p.starEarendilTimer <= 0 &&
            p.giantTimer <= 0 &&
            p.cloakTimer <= 0 &&
            p.slashTimer <= 0 &&
            p.bombadilTimer <= 0 &&
            this.selectedHero !== 'BOMBADIL' &&
            p.invulnTimer <= 0 &&
            p.x + p.width > h.x + 5 &&
            p.x < h.x + h.width - 5 &&
            p.y + p.height > h.y + 8 &&
            p.y < h.y + h.height
          ) {
            this.hurtPlayer('HAZARD');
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
            p.starEarendilTimer <= 0 &&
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
          p.starEarendilTimer <= 0 &&
          p.giantTimer <= 0 &&
          p.cloakTimer <= 0 &&
          p.slashTimer <= 0 &&
          p.bombadilTimer <= 0 &&
          this.selectedHero !== 'BOMBADIL' &&
          p.invulnTimer <= 0
        ) {
          if (
            p.x + p.width > h.x - 1 &&
            p.x < h.x + h.width + 1 &&
            p.y + p.height > h.y &&
            p.y < h.y + h.height
          ) {
            const knockDir = p.x + p.width / 2 >= h.x + h.width / 2 ? 1 : -1;
            this.hurtPlayer('HAZARD');
            if (!p.dead) {
              p.vx = knockDir * 230;
              p.vy = -320;
            }
            this.triggerShake(5.5, 0.18);
            this.spawnParticles(h.x + h.width / 2, h.y + h.height / 2, '#fde047', 10, 170, true);
          }
        }

        // Spinning Saw Blades slice enemies that cross their path!
        for (const e of this.enemies) {
          if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
          if (
            e.x + e.width > h.x + 4 &&
            e.x < h.x + h.width - 4 &&
            e.y + e.height > h.y + 4 &&
            e.y < h.y + h.height - 2
          ) {
            const hitDir = e.x + e.width / 2 >= h.x + h.width / 2 ? 1 : -1;
            if (this.isBossKind(e.kind)) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.damageBoss(e, 1, hitDir, 'SAWED!', 'SLASH');
              }
            } else if (e.hp > 1) {
              if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
                this.damageHeavyEnemy(e, 1, hitDir, 'SLASH');
              }
            } else {
              const onScreen =
                e.x + e.width >= this.cameraX - 40 && e.x <= this.cameraX + VIEW_WIDTH + 40;
              if (onScreen) {
                this.defeatEnemyByImpact(e, hitDir, 'SLASH');
                this.spawnParticles(
                  h.x + h.width / 2,
                  h.y + h.height / 2,
                  '#fde047',
                  7,
                  155,
                  true
                );
              } else {
                e.alive = false;
                this.defeatedEnemies++;
              }
            }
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
    if (this.killCombo >= 4 && this.killCombo % 4 === 0) {
      const wasFever = this.player.feverTimer > 0;
      this.player.feverTimer = Math.min(18, (wasFever ? this.player.feverTimer : 0) + (wasFever ? 4.5 : 7.5));
      if (!wasFever) this.sound.feverStart();
      this.spawnFloatingLabel(x, y - 22, wasFever ? 'FEVER EXTENDED! 2x' : 'FEVER RUSH! 2x', '#f472b6', 1.0);
    } else if (this.killCombo >= 3) {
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
      this.player.cloakDashReady = true;
      const targetCoins = this.inSubArea ? this.subCoins : this.coins;
      for (const vx of [-125, 0, 125]) {
        targetCoins.push({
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
    const count =
      e.kind === 'SAURON' ||
      e.kind === 'BALROG' ||
      e.kind === 'MORGOTH' ||
      e.kind === 'GLAURUNG' ||
      e.kind === 'GOTHMOG'
        ? 8
        : 6;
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
      if (e.kind === 'MORGOTH') {
        this.sound.morgothRoar();
      } else {
        this.sound.bossRoar();
      }
      this.triggerShake(10, 0.36);
      this.hitStopTimer = Math.max(this.hitStopTimer, 0.065);
      this.pushFloatingText({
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
      } else if (e.kind === 'NECROMANCER') {
        for (const offset of [-56, 56]) {
          this.enemies.push({
            id: this.nextEntityId++,
            kind: 'GIANT_SPIDER',
            x: e.x + offset,
            y: 11 * TILE_SIZE,
            vx: (offset < 0 ? -1 : 1) * 76,
            vy: -150,
            width: 44,
            height: 32,
            facing: offset < 0 ? -1 : 1,
            alive: true,
            squished: false,
            squishTimer: 0,
            shellMoving: false,
            onGround: false,
            animTime: 0,
            homeX: e.x + offset,
            homeY: 11 * TILE_SIZE,
            actionTimer: 1.2,
            hp: 2,
            maxHp: 2,
            phaseTwo: false,
            baseVx: 76,
          });
        }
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
      this.level.biome === 'LAKETOWN' ||
      this.level.biome === 'RIVENDELL' ||
      this.level.biome === 'FANGORN' ||
      this.level.biome === 'ROHAN' ||
      this.level.biome === 'WEATHERTOP' ||
      this.level.biome === 'LOTHLORIEN' ||
      this.level.biome === 'DORIATH' ||
      this.level.biome === 'GONDOLIN'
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
    const prevTile = grid[row]?.[col];
    if (!prevTile) return;
    grid[row][col] = TileType.EMPTY;
    this.sound.brickBreak();
    this.addScore(
      50,
      col * TILE_SIZE + TILE_SIZE / 2,
      row * TILE_SIZE + 4,
      '#fde047',
      '50'
    );
    if (prevTile === TileType.BRICK) {
      this.bricksBrokenCount++;
      if (this.bricksBrokenCount % 5 === 0) {
        const coinList = this.inSubArea ? this.subCoins : this.coins;
        coinList.push({
          id: this.nextEntityId++,
          x: col * TILE_SIZE + 2,
          y: row * TILE_SIZE - 8,
          collected: false,
          bobOffset: col * 0.1,
          vx: (Math.random() - 0.5) * 90,
          vy: -260,
          bouncing: true,
        });
      }
    }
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
      case 'SPIDER':
        return 150;
      case 'CREBAIN':
      case 'URUK':
      case 'LAVA_SPARK':
        return 200;
      case 'CORSAIR':
      case 'URUK_SHELL':
      case 'ARCHER':
        return 250;
      case 'NAZGUL_BAT':
        return 300;
      case 'HARADRIM':
      case 'WARG_RIDER':
        return 350;
      case 'BOMBER_ORC':
        return 400;
      case 'EASTERLING':
        return 450;
      case 'ALFRID':
      case 'URUK_BERSERKER':
      case 'WATCHER_TENTACLE':
        return 500;
      case 'BARROW_WIGHT':
        return 550;
      case 'FELL_BEAST':
      case 'GIANT_SPIDER':
        return 650;
      case 'HUORN':
        return 750;
      case 'RINGWRAITH':
        return 800;
      case 'CAVE_DRAKE':
        return 900;
      case 'WEREWOLF':
        return 350;
      case 'VAMPIRE_BAT':
        return 300;
      case 'UNGOLIANT_SPAWN':
        return 600;
      case 'COLD_DRAKE':
        return 950;
      case 'TROLL':
      case 'STONE_TROLL':
      case 'SNOW_TROLL':
        return 1000;
      case 'OLOG_HAI':
        return 1250;
      case 'LOBELIA':
      case 'NECROMANCER':
      case 'MASTER':
      case 'SARUMAN':
      case 'WITCH_KING':
      case 'BALROG':
      case 'SAURON':
      case 'GOTHMOG':
      case 'GLAURUNG':
      case 'MORGOTH':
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
    const basePts = customPoints !== undefined ? customPoints : this.enemyImpactScore(e.kind);
    const hasTreasureBoost =
      this.player.nauglamirTimer > 0 || this.player.ereborTimer > 0 || this.player.feverTimer > 0;
    const pts = basePts * (hasTreasureBoost ? 2 : 1);
    if ((this.player.nauglamirTimer > 0 || this.player.ereborTimer > 0) && !isBoss) {
      const targetCoins = this.inSubArea ? this.subCoins : this.coins;
      targetCoins.push({
        id: this.nextEntityId++,
        x: e.x + e.width / 2 - 14,
        y: e.y,
        collected: false,
        bobOffset: dir * 0.05,
        vx: dir * 75,
        vy: -245,
        bouncing: true,
      });
    }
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
    } else if (
      e.kind === 'TROLL' ||
      e.kind === 'STONE_TROLL' ||
      e.kind === 'OLOG_HAI' ||
      e.kind === 'SNOW_TROLL'
    ) {
      this.sound.trollSlam();
      this.triggerShake(7.5, 0.24);
      if (pts > 0) {
        this.addScore(pts, e.x + e.width / 2, e.y, '#fbbf24', String(pts));
      }
      this.spawnFloatingLabel(
        e.x + e.width / 2,
        e.y - 16,
        e.kind === 'OLOG_HAI' ? 'OLOG-HAI SLAIN!' : e.kind === 'SNOW_TROLL' ? 'SNOW-TROLL SLAIN!' : 'TROLL SLAIN!',
        '#fbbf24'
      );
      this.pushParticles(createEnemyDefeatParticles(e, method, dir));
      const targetCoins = this.inSubArea ? this.subCoins : this.coins;
      for (const vx of [-110, 0, 110]) {
        targetCoins.push({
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

  private triggerGimliTremor(radius: number, label: string): void {
    const p = this.player;
    const cx = p.x + p.width / 2;
    const cy = p.y + p.height;
    const hasMithril = p.form === 'MITHRIL';
    const effectiveRadius = radius + (hasMithril ? (p.mithrilMastery || 0) * 4 : 0);
    let affected = 0;

    for (const e of this.enemies) {
      if (!e.alive || e.squished || e.kind === 'LAVA_SPARK' || e.kind === 'SPIDER' || e.kind === 'WATCHER_TENTACLE') continue;
      if (this.isBossKind(e.kind)) continue;
      const ex = e.x + e.width / 2;
      const ey = e.y + e.height / 2;
      const dist = Math.hypot(ex - cx, ey - cy);
      if (dist <= effectiveRadius && Math.abs(ey - cy) <= 95) {
        const dir: 1 | -1 = ex >= cx ? 1 : -1;
        affected++;
        if (hasMithril) {
          this.defeatEnemyByImpact(e, dir, 'SLAM');
        } else {
          // Throw nearby enemy far away horizontally without killing it!
          e.onGround = false;
          e.y -= 4;
          e.vx = dir * 440;
          e.vy = -335;
          e.facing = dir;
          e.stunTimer = 0.72;
          if (e.patrolMin !== undefined) {
            e.patrolMin = Math.min(e.patrolMin, Math.max(0, e.x - 420));
          }
          if (e.patrolMax !== undefined) {
            e.patrolMax = Math.max(e.patrolMax, e.x + 420);
          }
          this.spawnParticles(ex, ey, '#d6d3d1', 7, 135, false);
        }
      }
    }

    if (affected > 0) {
      this.sound.trollSlam();
      this.triggerShake(hasMithril ? 7.5 : 5.5, 0.22);
      this.spawnParticles(cx, cy, hasMithril ? '#7dd3fc' : '#f59e0b', 10, 145, false);
      this.spawnFloatingLabel(
        cx,
        p.y - 12,
        hasMithril ? 'MITHRIL CRUSH!' : label,
        hasMithril ? '#7dd3fc' : '#fbbf24',
        0.7
      );
    }
  }

  private emitTurinActionDamage(cx: number, cy: number, radius: number, label: string): void {
    let hitAny = false;
    for (const e of this.enemies) {
      if (!e.alive || e.squished || e.kind === 'LAVA_SPARK') continue;
      const ex = e.x + e.width / 2;
      const ey = e.y + e.height / 2;
      if (Math.hypot(ex - cx, ey - cy) <= radius) {
        const dir: 1 | -1 = ex >= cx ? 1 : -1;
        hitAny = true;
        if (this.isBossKind(e.kind)) {
          if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            this.damageBoss(e, 1, dir, label);
          }
        } else if (e.hp > 1) {
          if (!(e.hitFlashTimer && e.hitFlashTimer > 0)) {
            this.damageHeavyEnemy(e, 1, dir, 'SLAM');
          }
        } else {
          this.defeatEnemyByImpact(e, dir, 'SLAM');
        }
      }
    }
    if (hitAny) {
      this.sound.narsilWave();
      this.triggerShake(5.5, 0.18);
      this.spawnParticles(cx, cy, '#a855f7', 10, 155, false);
    }
  }

  private canEnemyFleeSafely(e: EnemyEntity, fleeDir: 1 | -1, grid: number[][]): boolean {
    const stepX = fleeDir > 0 ? e.x + e.width + 20 : e.x - 20;
    if (stepX < TILE_SIZE || stepX > (grid[0]?.length ?? 1) * TILE_SIZE - TILE_SIZE) {
      return false;
    }
    if (e.patrolMin !== undefined && fleeDir < 0 && e.x - 16 <= e.patrolMin) {
      return false;
    }
    if (e.patrolMax !== undefined && fleeDir > 0 && e.x + 16 >= e.patrolMax) {
      return false;
    }

    const colAhead = Math.max(0, Math.min((grid[0]?.length ?? 1) - 1, Math.floor(stepX / TILE_SIZE)));
    const midRow = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor((e.y + e.height * 0.5) / TILE_SIZE)));
    const footRow = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor((e.y + e.height + 6) / TILE_SIZE)));

    const wallTile = grid[midRow]?.[colAhead] as TileType;
    if (isSolidTile(wallTile) || wallTile === TileType.SPIKE_TRAP) {
      return false;
    }

    const floorTile = grid[footRow]?.[colAhead] as TileType;
    const belowFloorTile = grid[Math.min(GRID_ROWS - 1, footRow + 1)]?.[colAhead] as TileType;
    if (
      floorTile === TileType.SPIKE_TRAP ||
      floorTile === TileType.VENT_BASE ||
      floorTile === TileType.LAVA_TOP ||
      floorTile === TileType.LAVA_FILL ||
      belowFloorTile === TileType.LAVA_TOP ||
      belowFloorTile === TileType.LAVA_FILL
    ) {
      return false;
    }
    if (!isSolidTile(floorTile) && !isOneWayBridge(floorTile)) {
      return false;
    }

    for (const h of this.hazards) {
      if (Math.abs(h.x + h.width / 2 - stepX) <= 34 && Math.abs(h.y - e.y) <= 68) {
        return false;
      }
    }
    return true;
  }

  private updateHeroHordeSpawning(dt: number): void {
    if (this.inSubArea || this.goalSequenceActive || this.bossCollapseActive) return;
    // Only Túrin Turambar's curse draws unending waves — strictly spawned off-screen ahead
    if (this.selectedHero !== 'TURIN') {
      return;
    }
    if (this.player.x >= this.level.goalX - TILE_SIZE * 5) return;

    this.hordeSpawnTimer -= dt;
    if (this.hordeSpawnTimer > 0) return;

    const activeNear = this.enemies.filter(
      (e) =>
        e.alive &&
        !e.squished &&
        Math.abs(e.x - this.player.x) < VIEW_WIDTH * 1.15
    ).length;

    this.hordeSpawnTimer = 3.6;
    if (activeNear >= 24) return;

    const grid = this.activeGrid();
    const gridCols = grid[0]?.length ?? 1;
    const minOffscreenCol = Math.ceil((this.cameraX + VIEW_WIDTH + 40) / TILE_SIZE);
    const tryOffsets = [0, 2, 4, 6];
    let spawnCol = -1;
    let spawnRow = -1;
    for (const offset of tryOffsets) {
      const col = Math.max(2, Math.min(gridCols - 4, minOffscreenCol + offset));
      if (col * TILE_SIZE <= this.cameraX + VIEW_WIDTH + 24) continue;
      if (col * TILE_SIZE >= this.level.goalX - TILE_SIZE * 3) continue;
      for (let r = 6; r < GRID_ROWS - 1; r++) {
        if (
          isSolidTile(grid[r + 1]?.[col]) &&
          !isSolidTile(grid[r]?.[col]) &&
          !isSolidTile(grid[r - 1]?.[col]) &&
          grid[r]?.[col] !== TileType.LAVA_TOP &&
          grid[r]?.[col] !== TileType.SPIKE_TRAP
        ) {
          spawnCol = col;
          spawnRow = r;
          break;
        }
      }
      if (spawnCol >= 0) break;
    }
    if (spawnCol < 0 || spawnRow < 0) return;

    const hordeKinds: EnemyEntity['kind'][] = [
      'GOBLIN',
      'WARG_RIDER',
      'ARCHER',
      'WEREWOLF',
      'URUK_BERSERKER',
      'BOMBER_ORC',
      'NAZGUL_BAT',
    ];
    const kind = hordeKinds[Math.floor(Math.random() * hordeKinds.length)];
    const isFlyer = kind === 'NAZGUL_BAT';
    const width = kind === 'WARG_RIDER' ? 38 : kind === 'NAZGUL_BAT' ? 36 : 26;
    const height = kind === 'NAZGUL_BAT' ? 24 : kind === 'URUK_BERSERKER' ? 42 : 34;
    const baseSpeed =
      kind === 'WEREWOLF'
        ? 98
        : kind === 'WARG_RIDER'
          ? 92
          : kind === 'URUK_BERSERKER'
            ? 88
            : 68;
    const x = spawnCol * TILE_SIZE;
    const y = (isFlyer ? Math.max(4, spawnRow - 3) : spawnRow) * TILE_SIZE - (height - TILE_SIZE);
    const dir: 1 | -1 = -1;

    this.enemies.push({
      id: this.nextEntityId++,
      kind,
      x,
      y,
      vx: dir * baseSpeed,
      vy: 0,
      width,
      height,
      facing: dir,
      alive: true,
      squished: false,
      squishTimer: 0,
      shellMoving: false,
      onGround: !isFlyer,
      animTime: 0,
      homeX: x,
      homeY: y,
      actionTimer: 0.9,
      hp: kind === 'URUK_BERSERKER' ? 2 : 1,
      maxHp: kind === 'URUK_BERSERKER' ? 2 : 1,
      phaseTwo: false,
      patrolMin: Math.max(TILE_SIZE * 2, x - 5 * TILE_SIZE),
      patrolMax: Math.min((gridCols - 3) * TILE_SIZE - width, x + 5 * TILE_SIZE),
      baseVx: baseSpeed,
      stunTimer: 0,
      frozenTimer: 0,
    });
  }

  private hurtPlayer(source: 'MELEE' | 'PROJECTILE' | 'HAZARD' = 'HAZARD'): void {
    const p = this.player;
    if (p.invulnTimer > 0 || p.ringTimer > 0 || p.starEarendilTimer > 0 || p.dead) return;
    this.tookDamageThisStage = true;

    // Fëanor & Fingolfin sustain direct melee/contact hits with Sword Guard (NOT thrown projectiles!)
    if (source === 'MELEE' && p.meleeGuard > 0) {
      p.meleeGuard--;
      p.invulnTimer = 1.45;
      this.sound.deflect();
      this.triggerShake(6, 0.2);
      this.damageFlashTimer = 0.16;
      this.spawnParticles(p.x + p.width / 2, p.y + p.height / 2, '#7dd3fc', 12, 150, false);
      this.pushFloatingText({
        x: p.x + p.width / 2,
        y: p.y - 10,
        vy: -42,
        text: p.meleeGuard > 0 ? `SWORD GUARD! (${p.meleeGuard})` : 'GUARD BROKEN!',
        color: '#7dd3fc',
        life: 0.85,
        maxLife: 0.85,
      });
      this.emitHud(true);
      return;
    }

    if (p.athelasWard > 0) {
      p.athelasWard--;
      p.invulnTimer = 1.65;
      this.sound.athelasHeal();
      this.triggerShake(6, 0.22);
      this.damageFlashTimer = 0.16;
      this.spawnParticles(p.x + p.width / 2, p.y + p.height / 2, '#34d399', 14, 150, false);
      this.pushFloatingText({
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
      this.pushFloatingText({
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
      this.pushFloatingText({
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
      p.mithrilMastery = 0;
      p.istariLevel = 1;
      p.airSpringsLeft = 0;
      p.rocketLevel = 1;
      p.rocketAirLeft = 0;
      p.maxEagleFlaps = 3;
      p.bladeLevel = 1;
      p.wizardLevel = 1;
      p.bowLevel = 1;
      p.hammerLevel = 1;
      p.spearLevel = 1;
      p.narsilLevel = 1;
      p.silmarilLevel = 1;
      p.ringilLevel = 1;
      p.boomerangLevel = 1;
      p.frostLevel = 1;
      p.grondLevel = 1;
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
    this.pushFloatingText({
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
    this.pushFloatingText({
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
    for (const entry of this.crumblingTiles.values()) {
      if (entry.state === 'SHAKING' && entry.inSubArea === this.inSubArea) {
        crumbleShakeTiles.add(`${entry.col},${entry.row}`);
      }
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
      weather: this.weather,
      showRunePreview: this.settings.showRunePreview,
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
            : e.kind === 'NECROMANCER'
              ? { name: 'The Necromancer of Dol Guldur', title: 'Mirkwood Boss' }
              : e.kind === 'MASTER'
                ? { name: 'The Master of Lake-town', title: 'Lake-town Boss' }
                : e.kind === 'SARUMAN'
                  ? { name: 'Saruman the White', title: 'Isengard Boss' }
                  : e.kind === 'WITCH_KING'
                    ? { name: 'Witch-king of Angmar', title: 'Cirith Ungol Boss' }
                    : e.kind === 'SAURON'
                      ? { name: 'Sauron · The Dark Lord', title: 'Mount Doom Boss' }
                      : e.kind === 'GOTHMOG'
                        ? { name: 'Gothmog · Lord of Balrogs', title: 'Gondolin Boss' }
                        : e.kind === 'GLAURUNG'
                          ? { name: 'Glaurung · Father of Dragons', title: 'Bragollach Boss' }
                          : e.kind === 'MORGOTH'
                            ? { name: 'Morgoth Bauglir · Dark Enemy', title: 'Thangorodrim Final Boss' }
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
      starEarendilSeconds: Math.ceil(this.player.starEarendilTimer),
      armorHits: this.player.armorHits,
      mithrilMastery: this.player.mithrilMastery || 0,
      rocketReady: this.player.form === 'ROCKET' && this.player.rocketCooldown <= 0,
      eagleFlaps: this.player.eagleFlaps,
      giantSeconds: Math.ceil(this.player.giantTimer),
      giantStacks: this.player.giantStacks,
      phialSeconds: Math.ceil(this.player.phialTimer),
      hornSeconds: Math.ceil(this.player.hornTimer),
      shadowfaxSeconds: Math.ceil(this.player.shadowfaxTimer),
      cloakSeconds: Math.ceil(this.player.cloakTimer),
      palantirSeconds: Math.ceil(this.player.palantirTimer),
      rohanSeconds: Math.ceil(this.player.rohanTimer),
      nauglamirSeconds: Math.ceil(this.player.nauglamirTimer),
      luthienSeconds: Math.ceil(this.player.luthienTimer),
      mirrorSeconds: Math.ceil(this.player.mirrorTimer),
      beornSeconds: Math.ceil(this.player.beornTimer),
      radagastSeconds: Math.ceil(this.player.radagastTimer),
      elendilSeconds: Math.ceil(this.player.elendilTimer),
      bombadilSeconds: Math.ceil(this.player.bombadilTimer),
      ereborSeconds: Math.ceil(this.player.ereborTimer),
      manweSeconds: Math.ceil(this.player.manweTimer),
      feverSeconds: Math.ceil(this.player.feverTimer),
      athelasWard: this.player.athelasWard,
      shieldCharges: this.player.shieldCharges,
      meleeGuard: this.player.meleeGuard,
      muted: this.sound.isMuted(),
      showRunePreview: this.settings.showRunePreview,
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
      weather: this.weather,
      weatherSeconds: this.weatherSeconds,
    });
  }
}
