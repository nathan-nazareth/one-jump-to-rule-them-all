export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'STAGE_CLEAR'
  | 'GAME_OVER'
  | 'VICTORY';

export type HeroId =
  | 'HOBBIT'
  | 'SAM'
  | 'LEGOLAS'
  | 'GIMLI'
  | 'ARAGORN'
  | 'GANDALF'
  | 'BOROMIR'
  | 'EOWYN'
  | 'MERRY'
  | 'PIPPIN'
  | 'GALADRIEL'
  | 'FEANOR'
  | 'FINGOLFIN'
  | 'LUTHIEN'
  | 'TURIN'
  | 'EARENDIL'
  | 'THORIN'
  | 'ELROND'
  | 'GLORFINDEL'
  | 'FARAMIR'
  | 'BARD'
  | 'BOMBADIL';

export type PowerUpForm =
  | 'HALFLING'
  | 'LEMBAS'
  | 'ISTARI'
  | 'ROCKET'
  | 'MITHRIL'
  | 'EAGLE'
  | 'BLADE'
  | 'WIZARD_WHITE'
  | 'BOW'
  | 'HAMMER'
  | 'SPEAR'
  | 'NARSIL'
  | 'SILMARIL'
  | 'RINGIL'
  | 'BOOMERANG'
  | 'FROST_ORB'
  | 'GROND';

export type BiomeType =
  | 'SHIRE'
  | 'MIRKWOOD'
  | 'LAKETOWN'
  | 'MORIA'
  | 'ISENGARD'
  | 'RIVENDELL'
  | 'FANGORN'
  | 'ROHAN'
  | 'HELMS_DEEP'
  | 'MINAS_TIRITH'
  | 'CIRITH_UNGOL'
  | 'MORDOR'
  | 'DORIATH'
  | 'GONDOLIN'
  | 'BRAGOLLACH'
  | 'THANGORODRIM'
  | 'WEATHERTOP'
  | 'LOTHLORIEN'
  | 'EREBOR'
  | 'BLACK_GATE';

export type WeatherType = 'CLEAR' | 'RAIN' | 'SNOW' | 'ASH_STORM' | 'MIST';

export type GoalKind =
  | 'SHIRE_FERRY'
  | 'MIRKWOOD_BARREL'
  | 'LAKETOWN_LANCE'
  | 'MORIA_GATE'
  | 'ISENGARD_PALANTIR'
  | 'RIVENDELL_SHARDS'
  | 'FANGORN_AWAKEN'
  | 'ROHAN_BEACON'
  | 'HELMS_HORN'
  | 'WHITE_TREE'
  | 'SHELOB_LAIR'
  | 'MORDOR_RING'
  | 'MELIAN_GIRDLE'
  | 'GONDOLIN_FOUNTAIN'
  | 'FINGOLFIN_DUEL'
  | 'SILMARIL_CROWN'
  | 'WEATHERTOP_FLAME'
  | 'MIRROR_FOUNTAIN'
  | 'ARKENSTONE_THRONE'
  | 'MORANNON_STAND';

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
  BOUNCE_PAD = 16, // Elven Spring-Pad / Siege Trampoline tile
  MULTI_COIN_BRICK = 17,
  BOSS_BRIDGE = 18,
  AXE_LEVER = 19,
  GOAL_POLE = 20,
  GOAL_TOP = 21,
  CASTLE_STONE = 22,
  RUNE_ROCKET = 24, // Spawns Gandalf's Firework Rocket
  RUNE_MITHRIL = 25, // Spawns Dwarven Mithril Mail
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
  RUNE_BOW = 42, // Spawns Bow of Galadhrim (rapid multi-arrow Elven archery)
  RUNE_DURIN = 43, // Spawns Durin's Storm Hammer (brick-smashing warhammers & heavy slam)
  RUNE_SHADOWFAX = 44, // Spawns Grace of Shadowfax (gale sprint speed + auto-trample)
  RUNE_MALLORN = 45, // Spawns Golden Mallorn Bough (transmute nearby foes into gold coins)
  RUNE_CLOAK = 46, // Spawns Elven Cloak (stealth dash + spike/snare ward + high leap)
  RUNE_AEGLOS = 47, // Spawns Aeglos Frost-Spear (piercing silver ice-spears)
  RUNE_NARSIL = 48, // Spawns Shards of Narsil (golden shockwave arcs that shatter bricks)
  RUNE_PALANTIR = 49, // Spawns Palantir Orb (auto-zaps nearby foes & slows threats)
  RUNE_ROHAN = 50, // Spawns Standard of Rohan (cavalry speed surge + hoofbeat blast + ward)
  RUNE_SILMARIL = 51, // Spawns Silmaril Jewel (piercing hallowed twin-rays + projectile purge)
  RUNE_RINGIL = 52, // Spawns Ringil Frost-Blade (ice cleave + frost-waves, 2x heavy/boss damage)
  RUNE_NAUGLAMIR = 54, // Spawns Nauglamir Necklace (full-screen coin pull + Mithril hit + 2x gold burst)
  RUNE_LUTHIEN = 55, // Spawns Cloak of Luthien (star-song aura dazes/slows nearby foes + safe contact)
  RUNE_BOOMERANG = 56, // Spawns Returning War-Hatchet (boomerang axes that slice & return)
  RUNE_FROST_ORB = 57, // Spawns Ered Mithrin Frost-Orb (freezes enemies solid for ice-bowling)
  RUNE_GROND = 58, // Spawns Grond's Earth-Shaker (seismic shockwaves & heavy smash)
  RUNE_MIRROR = 59, // Spawns Mirror of Galadriel (reflects incoming enemy shots as silver bolts)
  RUNE_BEORN = 60, // Spawns Beorn's Bear Fury (berserk speed + contact maul + coin burst)
  RUNE_RADAGAST = 61, // Spawns Flock of Radagast (circling woodland birds attack foes & fetch coins)
  RUNE_ELENDIL = 62, // Spawns Star of Elendil (orbiting star-comets shred foes & shots)
  RUNE_BOMBADIL = 63, // Spawns Song of Tom Bombadil (immune to thorns/webs, turns bolts to coins)
  RUNE_THORIN_KEY = 64, // Spawns Key of Erebor (double coin value & treasure drops)
  RUNE_MANWE = 65, // Spawns Wind of Manwe (soaring tailwinds + whirlwind launch on jumps)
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
  | 'CORSAIR'
  | 'EASTERLING'
  | 'URUK_BERSERKER'
  | 'FELL_BEAST'
  | 'CAVE_DRAKE'
  | 'LOBELIA'
  | 'GIANT_SPIDER'
  | 'MASTER'
  | 'SARUMAN'
  | 'BALROG'
  | 'WITCH_KING'
  | 'SAURON'
  | 'WEREWOLF'
  | 'VAMPIRE_BAT'
  | 'UNGOLIANT_SPAWN'
  | 'COLD_DRAKE'
  | 'GOTHMOG'
  | 'GLAURUNG'
  | 'MORGOTH'
  | 'NECROMANCER'
  | 'STONE_TROLL'
  | 'OLOG_HAI'
  | 'SNOW_TROLL'
  | 'BARROW_WIGHT'
  | 'CREBAIN'
  | 'HARADRIM'
  | 'HUORN'
  | 'WATCHER_TENTACLE';

export type ItemKind =
  | 'LEMBAS'
  | 'FLAME_OF_ANOR'
  | 'ONE_RING'
  | 'MIRUVOR_1UP'
  | 'FIREWORK_ROCKET'
  | 'MITHRIL_MAIL'
  | 'STAR_EARENDIL'
  | 'FEATHER_GWAIHIR'
  | 'STING_BLADE'
  | 'ENT_DRAUGHT'
  | 'PHIAL_GALADRIEL'
  | 'STAFF_WHITE'
  | 'HORN_GONDOR'
  | 'ATHELAS_HERB'
  | 'BOW_GALADHRIM'
  | 'HAMMER_DURIN'
  | 'SHADOWFAX_GRACE'
  | 'GOLD_MALLORN'
  | 'ELVEN_CLOAK'
  | 'AEGLOS_SPEAR'
  | 'NARSIL_SHARD'
  | 'PALANTIR_ORB'
  | 'ROHAN_STANDARD'
  | 'SILMARIL_JEWEL'
  | 'RINGIL_BLADE'
  | 'NAUGLAMIR_NECKLACE'
  | 'LUTHIEN_CLOAK'
  | 'DWARVEN_HATCHET'
  | 'MITHRIN_FROST_ORB'
  | 'GROND_MACE'
  | 'MIRROR_GALADRIEL'
  | 'BEORNS_FURY'
  | 'RADAGAST_FLOCK'
  | 'ELENDIL_STARLIGHT'
  | 'BOMBADIL_SONG'
  | 'KEY_OF_EREBOR'
  | 'WIND_OF_MANWE';

export type ProjectileKind =
  | 'PLAYER_FIRE'
  | 'PLAYER_ARROW'
  | 'PLAYER_AXE'
  | 'PLAYER_LIGHT'
  | 'PLAYER_STING'
  | 'PLAYER_PAN'
  | 'PLAYER_HAMMER'
  | 'PLAYER_SPEAR'
  | 'PLAYER_NARSIL'
  | 'PLAYER_SILMARIL'
  | 'PLAYER_RINGIL'
  | 'PLAYER_BOOMERANG'
  | 'PLAYER_FROST_ORB'
  | 'PLAYER_GROND'
  | 'ORC_AXE'
  | 'TROLL_BOULDER'
  | 'SHADOW_BOLT'
  | 'BALROG_FIRE'
  | 'GOLD_BAG'
  | 'SARUMAN_ORB'
  | 'SILVER_SPOON'
  | 'SPIDER_WEB'
  | 'SAURON_BOLT'
  | 'FROST_BOLT'
  | 'NECRO_SKULL'
  | 'WIGHT_CHILL'
  | 'HARADRIM_DART';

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
  starEarendilTimer: number;
  starMeteorCooldown: number;
  armorHits: number;
  mithrilMastery: number;
  airSpringAvailable: boolean;
  airSpringsLeft: number;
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
  bowLevel: number;
  hammerLevel: number;
  spearLevel: number;
  narsilLevel: number;
  hornTimer: number;
  shadowfaxTimer: number;
  athelasWard: number;
  shieldCharges: number;
  maxShieldCharges: number;
  meleeGuard: number;
  cloakTimer: number;
  cloakDashReady: boolean;
  cloakDashCooldown?: number;
  relicActionCooldown?: number;
  palantirTimer: number;
  palantirZapCooldown: number;
  rohanTimer: number;
  silmarilLevel: number;
  ringilLevel: number;
  nauglamirTimer: number;
  luthienTimer: number;
  boomerangLevel: number;
  frostLevel: number;
  grondLevel: number;
  mirrorTimer: number;
  beornTimer: number;
  radagastTimer: number;
  radagastCooldown: number;
  elendilTimer: number;
  bombadilTimer: number;
  ereborTimer: number;
  manweTimer: number;
  feverTimer: number;
  slamming: boolean;
  wasOnGround?: boolean;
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
  asleep?: boolean;
  fleeing?: boolean;
  cornered?: boolean;
  stunTimer?: number;
  frozenTimer?: number;
  baseVx?: number;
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
  returnTimer?: number;
  homing?: boolean;
  pierceLeft?: number;
  hitIds?: number[];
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
  starEarendilSeconds: number;
  armorHits: number;
  mithrilMastery: number;
  showRunePreview: boolean;
  rocketReady: boolean;
  eagleFlaps: number;
  giantSeconds: number;
  giantStacks: number;
  phialSeconds: number;
  hornSeconds: number;
  shadowfaxSeconds: number;
  athelasWard: number;
  shieldCharges: number;
  meleeGuard: number;
  cloakSeconds: number;
  palantirSeconds: number;
  rohanSeconds: number;
  nauglamirSeconds: number;
  luthienSeconds: number;
  mirrorSeconds: number;
  beornSeconds: number;
  radagastSeconds: number;
  elendilSeconds: number;
  bombadilSeconds: number;
  ereborSeconds: number;
  manweSeconds: number;
  feverSeconds: number;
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
  weather: WeatherType;
  weatherSeconds: number;
}

export interface GameSettings {
  showRunePreview: boolean;
  sfxEnabled: boolean;
  musicEnabled: boolean;
  screenShake: boolean;
  weatherEnabled: boolean;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  run: boolean;
}
