export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'STAGE_CLEAR'
  | 'GAME_OVER'
  | 'VICTORY';

export type HeroId = 'HOBBIT' | 'SAM' | 'LEGOLAS' | 'GIMLI' | 'ARAGORN' | 'GANDALF';

export type PowerUpForm =
  | 'HALFLING'
  | 'LEMBAS'
  | 'ISTARI'
  | 'SPRING'
  | 'ROCKET'
  | 'MITHRIL'
  | 'EAGLE'
  | 'BLADE'
  | 'WIZARD_WHITE';

export type BiomeType =
  | 'SHIRE'
  | 'MIRKWOOD'
  | 'LAKETOWN'
  | 'MORIA'
  | 'ISENGARD'
  | 'MORDOR';

export type GoalKind =
  | 'SHIRE_FERRY'
  | 'MIRKWOOD_BARREL'
  | 'LAKETOWN_LANCE'
  | 'MORIA_GATE'
  | 'ISENGARD_PALANTIR'
  | 'MORDOR_RING';

export enum TileType {
  EMPTY = 0,
  GROUND = 1,
  BRICK = 2,
  RUNE_COIN = 3,
  RUNE_POWER = 4, // Spawns Lembas if Halfling, Flame of Anor if big
  RUNE_RING = 5, // Spawns The One Ring
  RUNE_1UP = 6, // Hidden or visible 1-Up Miruvor
  USED_BLOCK = 7,
  STONE_STEP = 8,
  PIPE_TOP_L = 9,
  PIPE_TOP_R = 10,
  PIPE_BODY_L = 11,
  PIPE_BODY_R = 12,
  BRIDGE = 13,
  LAVA_TOP = 14,
  LAVA_FILL = 15,
  MULTI_COIN_BRICK = 17,
  BOSS_BRIDGE = 18,
  AXE_LEVER = 19,
  GOAL_POLE = 20,
  GOAL_TOP = 21,
  CASTLE_STONE = 22,
  RUNE_SPRING = 23, // Spawns Spring of Rivendell
  RUNE_ROCKET = 24, // Spawns Gandalf's Firework Rocket
  RUNE_MITHRIL = 25, // Spawns Dwarven Mithril Mail
  RUNE_MAGNET = 26, // Spawns Lothlorien Starlight Magnet
  RUNE_STAR = 27, // Spawns Star of Earendil (Mario Starman equivalent)
  CRUMBLE_BRIDGE = 28, // Crumbling timber/stone plank that drops & respawns
  FLOODGATE_LEVER = 29, // Isengard Ent-dam floodgate switch
  RUNE_EAGLE = 30, // Spawns Feather of Gwaihir (Great Eagle Glide & Triple Flap)
  RUNE_BLADE = 31, // Spawns Sting / Anduril Elven Blade (Sword Slash + Deflect)
  RUNE_ENT = 32, // Spawns Ent-draught (Mega Giant Form)
  RUNE_PHIAL = 33, // Spawns Phial of Galadriel (Time-Slow + Starlight Shield)
  SPIKE_TRAP = 34, // Biome-styled spikes/thorns/caltrops
  WEB_SNARE = 35, // Mirkwood sticky cobweb snare (slows movement, cuttable with Sting)
  ICE_PLANK = 36, // Lake-town black-ice frosted pier planks (low-friction slide)
  VENT_BASE = 37, // Solid grate/fissure base for periodic fire/magma jets
  RUNE_LEMBAS = 38, // Dedicated Lembas Bread block (always spawns Lembas)
  RUNE_STAFF = 39, // Spawns Gandalf the White's Staff (piercing lightning beams)
  RUNE_HORN = 40, // Spawns Horn of Gondor (sonic blast + rally speed)
  RUNE_ATHELAS = 41, // Spawns Kingsfoil / Athelas Herb (ward shield + vitality)
}

export type HazardKind = 'TRAP_SPIKE' | 'FIRE_JET' | 'SAW_BLADE';

export type EnemyKind =
  | 'GOBLIN'
  | 'URUK'
  | 'URUK_SHELL'
  | 'SPIDER'
  | 'ARCHER'
  | 'NAZGUL_BAT'
  | 'LAVA_SPARK'
  | 'ALFRID'
  | 'WARG_RIDER'
  | 'BOMBER_ORC'
  | 'TROLL'
  | 'RINGWRAITH'
  | 'LOBELIA'
  | 'GIANT_SPIDER'
  | 'MASTER'
  | 'SARUMAN'
  | 'BALROG'
  | 'SAURON';

export type ItemKind =
  | 'LEMBAS'
  | 'FLAME_OF_ANOR'
  | 'ONE_RING'
  | 'MIRUVOR_1UP'
  | 'SPRING_BOOTS'
  | 'FIREWORK_ROCKET'
  | 'MITHRIL_MAIL'
  | 'STARLIGHT_MAGNET'
  | 'STAR_EARENDIL'
  | 'FEATHER_GWAIHIR'
  | 'STING_BLADE'
  | 'ENT_DRAUGHT'
  | 'PHIAL_GALADRIEL'
  | 'STAFF_WHITE'
  | 'HORN_GONDOR'
  | 'ATHELAS_HERB';

export type ProjectileKind =
  | 'PLAYER_FIRE'
  | 'PLAYER_ARROW'
  | 'PLAYER_AXE'
  | 'PLAYER_LIGHT'
  | 'PLAYER_STING'
  | 'PLAYER_PAN'
  | 'ORC_AXE'
  | 'TROLL_BOULDER'
  | 'SHADOW_BOLT'
  | 'BALROG_FIRE'
  | 'GOLD_BAG'
  | 'SARUMAN_ORB'
  | 'SILVER_SPOON'
  | 'SPIDER_WEB'
  | 'SAURON_BOLT';

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  facing: 1 | -1;
  onGround: boolean;
  crouching: boolean;
  form: PowerUpForm;
  sizeBonus: number;
  ringTimer: number;
  magnetTimer: number;
  magnetLevel: number;
  armorHits: number;
  airSpringAvailable: boolean;
  airSpringsLeft: number;
  maxAirSprings: number;
  rocketTimer: number;
  rocketCooldown: number;
  rocketAirAvailable: boolean;
  rocketAirLeft: number;
  rocketLevel: number;
  istariLevel: number;
  eagleFlaps: number;
  maxEagleFlaps: number;
  slashTimer: number;
  slashCooldown: number;
  bladeLevel: number;
  giantTimer: number;
  giantStacks: number;
  phialTimer: number;
  phialLevel: number;
  phialWispCooldown: number;
  wizardLevel: number;
  hornTimer: number;
  athelasWard: number;
  slamming: boolean;
  invulnTimer: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  animTime: number;
  fireCooldown: number;
  throwAnimTimer: number;
  stompCombo: number;
  starCombo: number;
  dead: boolean;
  exploded?: boolean;
  deathTimer: number;
  skidding: boolean;
  wallSlideDir: -1 | 0 | 1;
  wallCoyoteTimer: number;
  lastWallDir: -1 | 0 | 1;
  enteringPipe: boolean;
  pipeTarget?: { x: number; y: number; inSubArea: boolean };
  pipeAnimTimer: number;
  pipeStartY?: number;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  facing: 1 | -1;
  alive: boolean;
  squished: boolean;
  squishTimer: number;
  shellMoving: boolean;
  onGround: boolean;
  animTime: number;
  homeX: number;
  homeY: number;
  actionTimer: number;
  hp: number;
  maxHp: number;
  phaseTwo?: boolean;
  patrolMin?: number;
  patrolMax?: number;
  pipePauseTimer?: number;
  hitFlashTimer?: number;
  shellCombo?: number;
}

export interface ItemEntity {
  id: number;
  kind: ItemKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  emergeY: number;
  emerging: boolean;
  onGround: boolean;
  animTime: number;
}

export interface ProjectileEntity {
  id: number;
  kind: ProjectileKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  bounces: number;
}

export interface CoinEntity {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
  vx?: number;
  vy?: number;
  bouncing?: boolean;
}

export interface MovingPlatform {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  speed: number;
  progress: number;
  dir: 1 | -1;
  dx: number;
  dy: number;
}

export interface HazardEntity {
  id: number;
  kind: HazardKind;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  patrolMin?: number;
  patrolMax?: number;
  cycleOffset: number;
  animTime: number;
  activeFactor: number;
  warning: boolean;
}

export type ParticleShape = 'SQUARE' | 'SPARK' | 'STAR' | 'RING' | 'LEAF' | 'EMBER';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  endSize?: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  drag?: number;
  shape?: ParticleShape;
  glow?: boolean;
  rotation?: number;
  spin?: number;
  holdAlpha?: boolean;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface BumpingTile {
  col: number;
  row: number;
  offsetY: number;
  vy: number;
}

export interface PipeWarp {
  col: number;
  row: number;
  targetX: number;
  targetY: number;
  toSubArea: boolean;
  direction: 'DOWN' | 'RIGHT';
  targetStageIndex?: number;
  label?: string;
}

export interface Checkpoint {
  x: number;
  y: number;
  activated: boolean;
}

export interface LevelDefinition {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  biome: BiomeType;
  widthCols: number;
  heightRows: number;
  timeLimit: number;
  spawnX: number;
  spawnY: number;
  checkpointX: number;
  checkpointY: number;
  goalX: number;
  castleX: number;
  goalKind: GoalKind;
  isBossStage: boolean;
  isFinalStage?: boolean;
  bossName?: string;
  tiles: number[][];
  subAreaTiles?: number[][];
  subAreaCoins?: Array<{ col: number; row: number }>;
  pipeWarps?: PipeWarp[];
  coins: Array<{ col: number; row: number }>;
  enemies: Array<{
    kind: EnemyKind;
    col: number;
    row: number;
    patrolCols?: [number, number];
  }>;
  platforms?: Array<{
    col: number;
    row: number;
    widthCols: number;
    endCol: number;
    endRow: number;
    speed: number;
  }>;
  hazards?: Array<{
    kind: HazardKind;
    col: number;
    row: number;
    patrolCols?: [number, number];
    cycleOffset?: number;
    speed?: number;
  }>;
}

export type StageRank = 'S' | 'A' | 'B' | 'C';

export const STAGE_RANKS: readonly StageRank[] = ['S', 'A', 'B', 'C'];
/** Higher rank value = better mastery. */
export const RANK_VALUE: Record<StageRank, number> = {S: 4, A: 3, B: 2, C: 1};

export interface ActiveBossHud {
  kind: EnemyKind;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  phaseTwo: boolean;
}

export interface HudSnapshot {
  gameState: GameState;
  score: number;
  highScore: number;
  coins: number;
  lives: number;
  stageIndex: number;
  hero: HeroId;
  worldCode: string;
  worldName: string;
  worldSubtitle: string;
  timeLeft: number;
  form: PowerUpForm;
  formTier: number;
  sizeBonus: number;
  hasRing: boolean;
  ringSeconds: number;
  hasMagnet: boolean;
  magnetSeconds: number;
  armorHits: number;
  rocketReady: boolean;
  eagleFlaps: number;
  giantSeconds: number;
  giantStacks: number;
  phialSeconds: number;
  hornSeconds: number;
  athelasWard: number;
  muted: boolean;
  inSubArea: boolean;
  defeatedEnemies: number;
  stageBonus: number;
  comboCount: number;
  comboProgress: number;
  noDamageStage: boolean;
  bossSlain: boolean;
  stageScore: number;
  stageRank: StageRank;
  isNewStageRecord: boolean;
  activeBoss: ActiveBossHud | null;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  run: boolean;
}
