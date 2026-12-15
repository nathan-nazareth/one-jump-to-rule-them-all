import { LevelDefinition, TileType } from './types';

export const TILE_SIZE = 32;
export const VIEW_WIDTH = 800;
export const VIEW_HEIGHT = 480;
export const GRID_ROWS = 15; // 15 * 32 = 480

function createGrid(cols: number, rows = GRID_ROWS): number[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(TileType.EMPTY));
}

function fillRect(
  grid: number[][],
  col: number,
  row: number,
  w: number,
  h: number,
  tile: TileType
): void {
  for (let r = row; r < row + h; r++) {
    if (r < 0 || r >= grid.length) continue;
    for (let c = col; c < col + w; c++) {
      if (c < 0 || c >= grid[0].length) continue;
      grid[r][c] = tile;
    }
  }
}

function placePipe(grid: number[][], col: number, topRow: number, bottomRow: number): void {
  if (topRow < 0 || bottomRow >= grid.length) return;
  if (col < 0 || col + 1 >= grid[0].length) return;
  grid[topRow][col] = TileType.PIPE_TOP_L;
  grid[topRow][col + 1] = TileType.PIPE_TOP_R;
  for (let r = topRow + 1; r <= bottomRow; r++) {
    grid[r][col] = TileType.PIPE_BODY_L;
    grid[r][col + 1] = TileType.PIPE_BODY_R;
  }
}

function placeStairAsc(
  grid: number[][],
  startCol: number,
  baseRow: number,
  height: number,
  tile = TileType.STONE_STEP
): void {
  for (let i = 0; i < height; i++) {
    const col = startCol + i;
    for (let r = baseRow - i; r <= baseRow; r++) {
      if (r >= 0 && r < grid.length && col < grid[0].length) {
        grid[r][col] = tile;
      }
    }
  }
}

function placeStairDesc(
  grid: number[][],
  startCol: number,
  baseRow: number,
  height: number,
  tile = TileType.STONE_STEP
): void {
  for (let i = 0; i < height; i++) {
    const col = startCol + i;
    const h = height - i;
    for (let r = baseRow - h + 1; r <= baseRow; r++) {
      if (r >= 0 && r < grid.length && col < grid[0].length) {
        grid[r][col] = tile;
      }
    }
  }
}

function buildShireLevel(): LevelDefinition {
  const cols = 180;
  const g = createGrid(cols);

  // Ground spans with classic Mario chasms & Brandywine River at far east
  fillRect(g, 0, 13, 68, 2, TileType.GROUND);
  fillRect(g, 71, 13, 15, 2, TileType.GROUND);
  fillRect(g, 89, 13, 40, 2, TileType.GROUND);
  fillRect(g, 132, 13, 35, 2, TileType.GROUND);
  fillRect(g, 167, 13, 2, 1, TileType.BRIDGE);
  fillRect(g, 169, 13, 11, 1, TileType.LAVA_TOP);
  fillRect(g, 167, 14, 13, 1, TileType.LAVA_FILL);

  // Opening ? & Brick cluster (SMB 1-1 homage)
  g[9][12] = TileType.RUNE_SILMARIL;
  g[9][14] = TileType.RUNE_CLOAK; // Elven Cloak stealth dash
  g[9][16] = TileType.RUNE_COIN;
  g[9][18] = TileType.RUNE_LEMBAS; // Dedicated Lembas Bread
  g[9][19] = TileType.RUNE_ATHELAS; // Fragrant Kingsfoil protective ward
  g[9][20] = TileType.BRICK;
  g[9][21] = TileType.RUNE_POWER; // Lembas Bread / Flame of Anor
  g[9][22] = TileType.BRICK;
  g[9][23] = TileType.RUNE_BOOMERANG; // Spring Boots
  g[9][24] = TileType.BRICK;
  g[5][22] = TileType.RUNE_COIN;
  g[5][24] = TileType.RUNE_HORN; // Horn of Gondor rally blast

  // Pipes (Hobbit chimneys) & spring bounce pad
  g[12][26] = TileType.BOUNCE_PAD;
  placePipe(g, 28, 11, 12); // 2 tall
  g[9][30] = TileType.RUNE_BLADE; // Early Sting Blade!
  g[9][32] = TileType.RUNE_RINGIL;
  g[9][34] = TileType.RUNE_STAR; // Star of Earendil
  g[9][36] = TileType.RUNE_BOW; // Bow of the Galadhrim
  g[5][36] = TileType.RUNE_FROST_ORB;
  placePipe(g, 38, 10, 12); // 3 tall
  g[9][42] = TileType.RUNE_EAGLE; // Great Eagle Feather!
  g[5][42] = TileType.RUNE_SHADOWFAX; // Grace of Shadowfax
  g[9][44] = TileType.RUNE_LEMBAS; // Extra Lembas for size stacking!
  placePipe(g, 46, 9, 12);  // 4 tall
  g[9][50] = TileType.RUNE_AEGLOS; // Aeglos Frost-Spear
  placePipe(g, 57, 9, 12);  // 4 tall - SECRET PIPE DOWN TO HOBBIT CELLAR

  // Mid-section after chasm 1
  g[9][72] = TileType.RUNE_NAUGLAMIR;
  g[9][74] = TileType.RUNE_LEMBAS;
  g[9][76] = TileType.BRICK;
  g[9][77] = TileType.RUNE_BLADE; // Sting Elven Blade!
  g[9][78] = TileType.RUNE_ROCKET; // Gandalf's Firework Rocket
  g[9][79] = TileType.BRICK;

  // Elevated brick skyway
  fillRect(g, 80, 5, 6, 1, TileType.BRICK);
  g[9][82] = TileType.RUNE_NARSIL; // Shards of Narsil crescent wave!
  fillRect(g, 86, 13, 1, 2, TileType.GROUND);
  g[12][86] = TileType.BOUNCE_PAD;

  // Multi-coin block & Ring section
  g[9][90] = TileType.RUNE_MALLORN; // Golden Mallorn Bough
  fillRect(g, 92, 9, 3, 1, TileType.BRICK);
  g[9][93] = TileType.RUNE_STAFF; // White Staff lightning powerup!
  g[9][95] = TileType.MULTI_COIN_BRICK;
  g[5][95] = TileType.RUNE_LUTHIEN;
  g[9][98] = TileType.RUNE_DURIN; // Hammer of Durin

  g[9][101] = TileType.BRICK;
  g[9][102] = TileType.BRICK;
  g[5][102] = TileType.RUNE_RING; // The One Ring!
  g[9][104] = TileType.RUNE_ENT; // Paired Ent-draught Giant Elixir!
  g[9][105] = TileType.RUNE_ENT; // Ent-draught Giant Elixir!
  g[5][106] = TileType.RUNE_GROND; // Extra Spring Boots

  g[9][108] = TileType.RUNE_MIRROR; // Lothlorien Starlight Magnet
  g[9][109] = TileType.RUNE_PALANTIR; // Seeing-stone Palantir Orb!
  g[9][111] = TileType.RUNE_POWER;
  g[5][111] = TileType.RUNE_MITHRIL; // Dwarven Mithril Mail
  g[9][114] = TileType.RUNE_PHIAL; // Phial of Galadriel
  g[5][114] = TileType.RUNE_PHIAL; // Paired Phial for stacking!

  // Pipe with Mirkwood Spider
  placePipe(g, 120, 10, 12);

  // Double staircase over chasm 3 (cols 129..131)
  placeStairAsc(g, 125, 12, 4);
  placeStairDesc(g, 132, 12, 4);

  // Exit pipe from secret Hobbit Cellar
  placePipe(g, 136, 11, 12);
  g[9][139] = TileType.RUNE_BOW;
  g[9][141] = TileType.RUNE_ROHAN; // Standard of Rohan rally!

  // Lobelia Sackville-Baggins Arena at Bag End Courtyard (cols 141..159)
  g[9][143] = TileType.RUNE_LEMBAS;
  g[5][143] = TileType.RUNE_1UP;
  fillRect(g, 144, 9, 5, 1, TileType.BRICK);
  g[9][146] = TileType.RUNE_POWER;
  g[9][148] = TileType.RUNE_ROCKET;
  g[5][146] = TileType.RUNE_BLADE;
  g[5][148] = TileType.RUNE_MITHRIL;
  g[9][152] = TileType.RUNE_SHADOWFAX;
  g[5][152] = TileType.RUNE_SILMARIL;
  g[9][155] = TileType.RUNE_BEORN;

  // Bucklebury Ferry Pier on the Brandywine River (goalX = 168)

  // Secret Hobbit Cellar Sub-Area (25 cols wide)
  const sub = createGrid(25);
  fillRect(sub, 0, 13, 25, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 24, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 25, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 11, 3, TileType.BRICK);
  sub[6][7] = TileType.RUNE_LEMBAS;
  sub[6][9] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_BLADE;
  placePipe(sub, 20, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) {
    subAreaCoins.push({ col: c, row: 8 });
    if (c % 2 === 0) subAreaCoins.push({ col: c, row: c === 12 ? 5 : 6 });
  }

  return {
    id: 0,
    code: '1-1',
    name: 'The Shire',
    subtitle: 'Bag End to Bucklebury Ferry',
    biome: 'SHIRE',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 360,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 84 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 168 * TILE_SIZE,
    castleX: 175 * TILE_SIZE,
    goalKind: 'SHIRE_FERRY',
    isBossStage: false,
    bossName: 'Lobelia Sackville-Baggins',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      {
        col: 57,
        row: 9,
        targetX: 3 * TILE_SIZE,
        targetY: 3 * TILE_SIZE,
        toSubArea: true,
        direction: 'DOWN',
      },
      {
        col: 20,
        row: 10,
        targetX: 136 * TILE_SIZE + 8,
        targetY: 9 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        label: 'EXIT',
      },
    ],
    coins: [
      { col: 32, row: 11 },
      { col: 33, row: 11 },
      { col: 42, row: 7 },
      { col: 43, row: 7 },
      { col: 81, row: 4 },
      { col: 82, row: 4 },
      { col: 83, row: 4 },
      { col: 84, row: 4 },
      { col: 145, row: 7 },
      { col: 146, row: 7 },
      { col: 147, row: 7 },
    ],
    enemies: [
      { kind: 'GOBLIN', col: 22, row: 12 },
      { kind: 'GOBLIN', col: 41, row: 12 },
      { kind: 'GOBLIN', col: 52, row: 12 },
      { kind: 'GOBLIN', col: 81, row: 4, patrolCols: [80, 85] },
      { kind: 'URUK', col: 96, row: 12 },
      { kind: 'ARCHER', col: 112, row: 12, patrolCols: [109, 115] },
      { kind: 'SPIDER', col: 120, row: 10 },
      { kind: 'GOBLIN', col: 139, row: 12 },
      { kind: 'LOBELIA', col: 151, row: 12, patrolCols: [142, 158] },
    ],
  };
}

function buildMirkwoodLevel(): LevelDefinition {
  const cols = 182;
  const g = createGrid(cols);

  // Enchanted River trenches
  fillRect(g, 44, 13, 5, 1, TileType.LAVA_TOP);
  fillRect(g, 44, 14, 5, 1, TileType.LAVA_FILL);
  fillRect(g, 94, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 94, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 134, 13, 6, 1, TileType.LAVA_TOP);
  fillRect(g, 134, 14, 6, 1, TileType.LAVA_FILL);

  // Forest floor spans leading to Thranduil's Wine-Barrel River Sluice
  fillRect(g, 0, 13, 44, 2, TileType.GROUND);
  fillRect(g, 49, 13, 45, 2, TileType.GROUND);
  fillRect(g, 104, 13, 30, 2, TileType.GROUND);
  fillRect(g, 140, 13, 29, 2, TileType.GROUND);
  fillRect(g, 168, 13, 2, 1, TileType.BRIDGE);
  fillRect(g, 170, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 169, 14, 13, 1, TileType.LAVA_FILL);

  // Opening forest blocks
  g[9][7] = TileType.RUNE_SILMARIL;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][12] = TileType.BRICK;
  g[9][13] = TileType.RUNE_COIN;
  g[9][14] = TileType.RUNE_BLADE; // Sting glows blue near Spiders!
  g[9][16] = TileType.RUNE_ATHELAS;
  g[5][16] = TileType.RUNE_NAUGLAMIR;
  g[9][18] = TileType.RUNE_CLOAK;

  // Canopy boughs & Spring Boots showcase
  fillRect(g, 20, 9, 6, 1, TileType.BRIDGE);
  g[9][23] = TileType.RUNE_RADAGAST;
  g[5][23] = TileType.RUNE_ELENDIL;
  g[9][26] = TileType.RUNE_BOW;
  g[12][27] = TileType.BOUNCE_PAD;
  fillRect(g, 28, 6, 5, 1, TileType.BRIDGE);

  // Hollow spider-pipes & Star of Earendil
  placePipe(g, 33, 10, 12);
  g[9][37] = TileType.RUNE_MALLORN;
  g[9][38] = TileType.RUNE_AEGLOS;
  g[5][38] = TileType.RUNE_RINGIL;
  g[9][40] = TileType.RUNE_STAR;

  // First Enchanted River crossing
  fillRect(g, 45, 11, 3, 1, TileType.BRIDGE);

  // Deep forest thickets
  g[9][53] = TileType.RUNE_LEMBAS;
  fillRect(g, 54, 9, 5, 1, TileType.BRICK);
  g[9][55] = TileType.RUNE_STAFF;
  g[9][56] = TileType.MULTI_COIN_BRICK;
  g[5][56] = TileType.RUNE_BOMBADIL;
  g[9][59] = TileType.RUNE_DURIN;
  placePipe(g, 62, 10, 12); // Secret pipe to Thranduil's Barrel Vault!
  g[9][65] = TileType.RUNE_ROCKET;
  g[9][67] = TileType.RUNE_ROCKET;
  fillRect(g, 69, 6, 5, 1, TileType.BRIDGE);
  g[6][71] = TileType.RUNE_PHIAL; // Phial of Galadriel lights the dark woods!
  placePipe(g, 76, 9, 12);
  g[9][79] = TileType.RUNE_LUTHIEN;
  g[9][81] = TileType.RUNE_SHADOWFAX;
  g[9][83] = TileType.RUNE_NARSIL;
  g[9][85] = TileType.RUNE_ENT; // Paired Ent-draught in Mirkwood!
  g[9][86] = TileType.RUNE_ENT;
  g[12][91] = TileType.BOUNCE_PAD;

  // Wide Enchanted River (94..103): high canopy bridge + moving log raft
  fillRect(g, 94, 7, 8, 1, TileType.BRIDGE);

  // Wood-elf outpost beyond river
  g[9][106] = TileType.RUNE_LEMBAS;
  g[5][106] = TileType.RUNE_HORN;
  fillRect(g, 107, 9, 4, 1, TileType.BRICK);
  g[9][108] = TileType.RUNE_THORIN_KEY;
  g[5][108] = TileType.RUNE_MANWE;
  g[9][110] = TileType.RUNE_BLADE;
  g[9][112] = TileType.RUNE_PALANTIR;
  placePipe(g, 114, 10, 12);
  g[5][116] = TileType.RUNE_EAGLE;
  g[9][118] = TileType.RUNE_EAGLE;
  g[9][120] = TileType.RUNE_MITHRIL;
  g[9][122] = TileType.RUNE_MITHRIL;
  g[5][120] = TileType.RUNE_1UP;
  g[9][125] = TileType.RUNE_DURIN;
  g[5][125] = TileType.RUNE_SILMARIL;
  g[9][127] = TileType.RUNE_MALLORN;
  g[5][129] = TileType.RUNE_BOOMERANG;
  g[9][131] = TileType.RUNE_ROHAN;

  // Third river crossing
  fillRect(g, 135, 10, 4, 1, TileType.BRIDGE);

  // Mirkwood Sticky Spider-Web Snares & Blackwood Venom Thorns
  g[12][21] = TileType.WEB_SNARE;
  g[12][22] = TileType.WEB_SNARE;
  g[12][41] = TileType.SPIKE_TRAP;
  g[12][110] = TileType.WEB_SNARE;
  g[12][111] = TileType.WEB_SNARE;
  g[12][129] = TileType.SPIKE_TRAP;

  // Giant Mirkwood Spider Web-Nest Arena (cols 141..160)
  fillRect(g, 145, 8, 6, 1, TileType.BRIDGE);
  g[8][148] = TileType.RUNE_BLADE;
  g[4][146] = TileType.RUNE_LEMBAS;
  g[4][148] = TileType.RUNE_PHIAL;
  g[5][144] = TileType.RUNE_RING;

  // Thranduil's Elven River Watergate & Wine Barrels at goalX = 169

  // Thranduil's Barrel River Vault & Warp Zone Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.LAVA_TOP);
  fillRect(sub, 0, 14, 26, 1, TileType.LAVA_FILL);
  fillRect(sub, 0, 13, 6, 2, TileType.STONE_STEP);
  fillRect(sub, 14, 13, 12, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 7, 11, 2, 1, TileType.BRIDGE);
  fillRect(sub, 11, 10, 2, 1, TileType.BRIDGE);
  sub[6][9] = TileType.RUNE_LEMBAS;
  sub[6][11] = TileType.RUNE_1UP;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [
    { col: 7, row: 9 },
    { col: 8, row: 9 },
    { col: 11, row: 8 },
    { col: 12, row: 8 },
    { col: 7, row: 7 },
    { col: 8, row: 7 },
    { col: 11, row: 4 },
    { col: 12, row: 4 },
  ];

  return {
    id: 1,
    code: '1-2',
    name: 'Mirkwood',
    subtitle: 'Spider-haunted Woods to Dol Guldur',
    biome: 'MIRKWOOD',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 350,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 88 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 169 * TILE_SIZE,
    castleX: 176 * TILE_SIZE,
    goalKind: 'MIRKWOOD_BARREL',
    isBossStage: true,
    bossName: 'The Necromancer of Dol Guldur',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      {
        col: 62,
        row: 10,
        targetX: 2 * TILE_SIZE,
        targetY: 9 * TILE_SIZE,
        toSubArea: true,
        direction: 'DOWN',
      },
      {
        col: 16,
        row: 10,
        targetX: 114 * TILE_SIZE + 8,
        targetY: 8 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        label: 'EXIT',
      },
      {
        col: 21,
        row: 10,
        targetX: 3 * TILE_SIZE,
        targetY: 11 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        targetStageIndex: 4,
        label: 'WARP 1-5',
      },
    ],
    platforms: [
      { col: 95, row: 11, widthCols: 3, endCol: 100, endRow: 11, speed: 68 },
    ],
    coins: [
      { col: 21, row: 7 },
      { col: 22, row: 7 },
      { col: 29, row: 4 },
      { col: 30, row: 4 },
      { col: 31, row: 4 },
      { col: 70, row: 4 },
      { col: 71, row: 4 },
      { col: 96, row: 5 },
      { col: 97, row: 5 },
      { col: 98, row: 5 },
      { col: 136, row: 8 },
      { col: 137, row: 8 },
    ],
    enemies: [
      { kind: 'GOBLIN', col: 17, row: 12 },
      { kind: 'GIANT_SPIDER', col: 25, row: 12, patrolCols: [20, 31] },
      { kind: 'ARCHER', col: 30, row: 5, patrolCols: [28, 32] },
      { kind: 'SPIDER', col: 33, row: 10 },
      { kind: 'GIANT_SPIDER', col: 40, row: 12, patrolCols: [35, 43] },
      { kind: 'GOBLIN', col: 52, row: 12 },
      { kind: 'GIANT_SPIDER', col: 57, row: 12, patrolCols: [50, 61] },
      { kind: 'ARCHER', col: 66, row: 12, patrolCols: [64, 74] },
      { kind: 'HUORN', col: 70, row: 12, patrolCols: [66, 75] },
      { kind: 'GIANT_SPIDER', col: 72, row: 12, patrolCols: [67, 75] },
      { kind: 'SPIDER', col: 76, row: 9 },
      { kind: 'GIANT_SPIDER', col: 83, row: 12, patrolCols: [78, 89] },
      { kind: 'STONE_TROLL', col: 86, row: 12, patrolCols: [81, 92] },
      { kind: 'CREBAIN', col: 96, row: 5, patrolCols: [92, 102] },
      { kind: 'NAZGUL_BAT', col: 98, row: 6, patrolCols: [93, 103] },
      { kind: 'ARCHER', col: 108, row: 12, patrolCols: [105, 112] },
      { kind: 'GIANT_SPIDER', col: 117, row: 12, patrolCols: [112, 123] },
      { kind: 'WARG_RIDER', col: 122, row: 12, patrolCols: [117, 128] },
      { kind: 'GIANT_SPIDER', col: 127, row: 12, patrolCols: [122, 133] },
      { kind: 'URUK_BERSERKER', col: 129, row: 12, patrolCols: [123, 133] },
      { kind: 'GIANT_SPIDER', col: 144, row: 12, patrolCols: [140, 149] },
      { kind: 'NECROMANCER', col: 152, row: 10, patrolCols: [142, 159] },
    ],
  };
}

function buildLaketownLevel(): LevelDefinition {
  const cols = 182;
  const g = createGrid(cols);

  // Cold Long Lake water across entire bottom
  fillRect(g, 0, 13, cols, 1, TileType.LAVA_TOP);
  fillRect(g, 0, 14, cols, 1, TileType.LAVA_FILL);

  // Stilted wooden town piers
  fillRect(g, 0, 13, 32, 2, TileType.GROUND);
  fillRect(g, 42, 13, 31, 2, TileType.GROUND);
  fillRect(g, 85, 13, 30, 2, TileType.GROUND);
  fillRect(g, 130, 13, 52, 2, TileType.GROUND);

  // Canal 1 (32..41) bridge + ferry
  fillRect(g, 33, 11, 3, 1, TileType.BRIDGE);

  // Early Lake-town docks
  g[9][7] = TileType.RUNE_SILMARIL;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][12] = TileType.BRICK;
  g[9][13] = TileType.RUNE_COIN;
  g[9][15] = TileType.RUNE_ATHELAS;
  g[5][15] = TileType.RUNE_RINGIL;
  g[9][16] = TileType.RUNE_CLOAK;
  fillRect(g, 18, 9, 5, 1, TileType.BRICK);
  g[9][21] = TileType.RUNE_FROST_ORB;
  g[9][23] = TileType.RUNE_GROND;
  g[9][25] = TileType.RUNE_BOW;
  placePipe(g, 27, 10, 12);
  g[12][30] = TileType.BOUNCE_PAD;

  // Marketplace Pier 2 (42..72)
  g[9][44] = TileType.RUNE_MALLORN;
  g[9][47] = TileType.BRICK;
  g[9][48] = TileType.RUNE_STAR;
  g[9][49] = TileType.RUNE_EAGLE;
  g[5][49] = TileType.RUNE_HORN;
  g[9][51] = TileType.RUNE_EAGLE;
  g[9][53] = TileType.RUNE_AEGLOS;
  g[5][53] = TileType.RUNE_MIRROR;
  fillRect(g, 55, 9, 6, 1, TileType.BRIDGE);
  g[9][56] = TileType.RUNE_DURIN;
  g[9][58] = TileType.MULTI_COIN_BRICK; // Alfrid's hidden tax stash!
  g[9][61] = TileType.RUNE_LEMBAS;
  fillRect(g, 62, 6, 5, 1, TileType.BRIDGE);
  g[6][64] = TileType.RUNE_ROCKET;
  g[9][64] = TileType.RUNE_ROCKET;
  placePipe(g, 68, 10, 12);

  // Canal 2 (73..84) stepping dock planks + crumbling dock boards
  fillRect(g, 74, 11, 3, 1, TileType.BRIDGE);
  fillRect(g, 79, 10, 4, 1, TileType.CRUMBLE_BRIDGE);

  // Checkpoint Pier 3 (85..114)
  g[9][89] = TileType.RUNE_SHADOWFAX;
  g[9][91] = TileType.RUNE_NARSIL;
  g[5][91] = TileType.RUNE_NAUGLAMIR;
  g[9][93] = TileType.BRICK;
  g[9][94] = TileType.RUNE_BEORN;
  g[9][95] = TileType.RUNE_STAFF;
  g[5][95] = TileType.RUNE_1UP;
  g[9][96] = TileType.RUNE_BLADE;
  fillRect(g, 99, 5, 4, 1, TileType.BRICK);
  g[5][100] = TileType.RUNE_RING;
  g[9][103] = TileType.RUNE_PHIAL;
  g[5][103] = TileType.RUNE_PALANTIR;
  g[9][105] = TileType.RUNE_MITHRIL;
  g[5][105] = TileType.RUNE_LUTHIEN;
  g[9][107] = TileType.RUNE_MITHRIL;
  g[5][107] = TileType.RUNE_RADAGAST;
  placePipe(g, 111, 10, 12);
  g[12][113] = TileType.BOUNCE_PAD;

  // Canal 3 (115..129) upper rafter + ferry barge
  fillRect(g, 119, 7, 5, 1, TileType.BRIDGE);

  // Lake-town Slippery Black-Ice Dock Planks & Rusted Harbor Caltraps
  fillRect(g, 45, 13, 10, 1, TileType.ICE_PLANK);
  fillRect(g, 90, 13, 10, 1, TileType.ICE_PLANK);
  fillRect(g, 132, 13, 5, 1, TileType.ICE_PLANK);
  g[12][14] = TileType.SPIKE_TRAP;
  g[12][66] = TileType.SPIKE_TRAP;
  g[12][109] = TileType.SPIKE_TRAP;

  // Master of Lake-town's Grand Pier (130..181)
  g[9][133] = TileType.RUNE_ROHAN;
  g[5][133] = TileType.RUNE_ELENDIL;
  g[9][135] = TileType.RUNE_ENT; // Paired Ent-draught to smash the Master's pier!
  g[9][136] = TileType.RUNE_POWER;
  g[9][137] = TileType.RUNE_ENT; // Smash the Master's pier with Ent-draught!
  g[5][136] = TileType.RUNE_LEMBAS;
  g[9][140] = TileType.RUNE_BOW;
  g[5][140] = TileType.RUNE_SILMARIL;
  g[9][142] = TileType.RUNE_DURIN;
  // Warehouse rafters above the Master's fight
  fillRect(g, 145, 8, 9, 1, TileType.BRIDGE);

  // Bard's Clocktower Dais & Dwarven Wind-Lance
  fillRect(g, 161, 12, 10, 1, TileType.STONE_STEP);

  // Smaug's Treasure Vault Sub-Area (25 cols)
  const sub = createGrid(25);
  fillRect(sub, 0, 13, 25, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 24, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 25, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 11, 3, TileType.BRICK);
  sub[6][8] = TileType.RUNE_LEMBAS;
  sub[6][10] = TileType.RUNE_STAR;
  sub[6][12] = TileType.RUNE_BLADE;
  placePipe(sub, 20, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) {
    subAreaCoins.push({ col: c, row: 8 });
    if (c % 2 === 1) subAreaCoins.push({ col: c, row: 6 });
  }

  return {
    id: 2,
    code: '1-3',
    name: 'Lake-town',
    subtitle: 'Esgaroth Docks to the Master’s Hall',
    biome: 'LAKETOWN',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 350,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 88 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 166 * TILE_SIZE,
    castleX: 174 * TILE_SIZE,
    goalKind: 'LAKETOWN_LANCE',
    isBossStage: false,
    bossName: 'The Master of Lake-town',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      {
        col: 68,
        row: 10,
        targetX: 2 * TILE_SIZE,
        targetY: 9 * TILE_SIZE,
        toSubArea: true,
        direction: 'DOWN',
      },
      {
        col: 20,
        row: 10,
        targetX: 111 * TILE_SIZE + 16,
        targetY: 8 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        label: 'EXIT',
      },
    ],
    platforms: [
      { col: 37, row: 11, widthCols: 3, endCol: 40, endRow: 11, speed: 58 },
      { col: 116, row: 11, widthCols: 3, endCol: 125, endRow: 11, speed: 74 },
    ],
    coins: [
      { col: 19, row: 7 },
      { col: 20, row: 7 },
      { col: 63, row: 4 },
      { col: 64, row: 4 },
      { col: 65, row: 4 },
      { col: 75, row: 9 },
      { col: 80, row: 8 },
      { col: 81, row: 8 },
      { col: 120, row: 5 },
      { col: 121, row: 5 },
      { col: 122, row: 5 },
      { col: 148, row: 6 },
      { col: 149, row: 6 },
      { col: 150, row: 6 },
    ],
    enemies: [
      { kind: 'ARCHER', col: 21, row: 12, patrolCols: [16, 25] },
      { kind: 'ALFRID', col: 24, row: 12, patrolCols: [16, 26] },
      { kind: 'CREBAIN', col: 35, row: 6, patrolCols: [31, 42] },
      { kind: 'CORSAIR', col: 49, row: 12, patrolCols: [44, 56] },
      { kind: 'GOBLIN', col: 45, row: 12 },
      { kind: 'SNOW_TROLL', col: 48, row: 12, patrolCols: [43, 56] },
      { kind: 'BOMBER_ORC', col: 52, row: 12, patrolCols: [45, 62] },
      { kind: 'ALFRID', col: 56, row: 12, patrolCols: [50, 65] },
      { kind: 'HARADRIM', col: 60, row: 12, patrolCols: [54, 67] },
      { kind: 'ARCHER', col: 63, row: 5, patrolCols: [62, 66] },
      { kind: 'WATCHER_TENTACLE', col: 76, row: 13 },
      { kind: 'NAZGUL_BAT', col: 79, row: 6, patrolCols: [74, 83] },
      { kind: 'TROLL', col: 91, row: 12, patrolCols: [86, 98] },
      { kind: 'ARCHER', col: 94, row: 12, patrolCols: [90, 99] },
      { kind: 'ALFRID', col: 97, row: 12, patrolCols: [91, 105] },
      { kind: 'WARG_RIDER', col: 100, row: 12, patrolCols: [90, 108] },
      { kind: 'URUK', col: 102, row: 12 },
      { kind: 'SNOW_TROLL', col: 107, row: 12, patrolCols: [101, 113] },
      { kind: 'CREBAIN', col: 118, row: 6, patrolCols: [114, 128] },
      { kind: 'NAZGUL_BAT', col: 121, row: 5, patrolCols: [116, 127] },
      { kind: 'CORSAIR', col: 135, row: 12, patrolCols: [131, 141] },
      { kind: 'TROLL', col: 137, row: 12, patrolCols: [131, 142] },
      { kind: 'TROLL', col: 144, row: 12, patrolCols: [138, 150] },
      { kind: 'MASTER', col: 151, row: 12, patrolCols: [143, 157] },
    ],
  };
}

function buildMoriaLevel(): LevelDefinition {
  const cols = 180;
  const g = createGrid(cols);

  // Underground Dwarven ceiling with skylight gaps
  fillRect(g, 0, 0, 18, 2, TileType.STONE_STEP);
  fillRect(g, 22, 0, 44, 2, TileType.STONE_STEP);
  fillRect(g, 74, 0, 38, 2, TileType.STONE_STEP);
  fillRect(g, 118, 0, 32, 2, TileType.STONE_STEP);

  // Bottom abyss lava under the Bridge of Khazad-dum (cols 136..153)
  fillRect(g, 136, 13, 18, 1, TileType.LAVA_TOP);
  fillRect(g, 136, 14, 18, 1, TileType.LAVA_FILL);

  // Ground sections with Moria chasms
  fillRect(g, 0, 13, 34, 2, TileType.GROUND);
  fillRect(g, 37, 13, 24, 2, TileType.GROUND);
  // Wide chasm 61..74 crossed via crumbling Dwarven ledge & moving lift
  fillRect(g, 64, 11, 4, 1, TileType.CRUMBLE_BRIDGE);
  fillRect(g, 75, 13, 32, 2, TileType.GROUND);
  // Chasm 107..117 crossed via lift
  fillRect(g, 118, 13, 18, 2, TileType.GROUND);
  // Step up onto the Bridge of Khazad-dum
  fillRect(g, 132, 11, 4, 2, TileType.STONE_STEP);

  // Opening Rune blocks
  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_POWER;
  g[9][11] = TileType.RUNE_COIN;
  g[9][12] = TileType.RUNE_BOMBADIL;
  g[9][13] = TileType.RUNE_COIN;
  g[9][14] = TileType.RUNE_THORIN_KEY;
  g[9][15] = TileType.RUNE_ATHELAS;
  g[5][15] = TileType.RUNE_RINGIL;
  g[9][17] = TileType.RUNE_DURIN; // Hammer of Durin in Khazad-dûm!

  // Stepped Dwarven columns
  fillRect(g, 19, 11, 2, 2, TileType.STONE_STEP);
  g[8][19] = TileType.RUNE_CLOAK;
  fillRect(g, 23, 9, 2, 4, TileType.STONE_STEP);
  fillRect(g, 27, 11, 2, 2, TileType.STONE_STEP);
  g[12][33] = TileType.BOUNCE_PAD;

  // Brick corridor with upper route
  g[9][38] = TileType.RUNE_BOW;
  fillRect(g, 40, 9, 7, 1, TileType.BRICK);
  g[9][40] = TileType.RUNE_ENT; // Paired Ent-draught in Moria!
  g[9][41] = TileType.RUNE_PHIAL; // Light of Earendil in dark Moria!
  g[9][42] = TileType.RUNE_ENT;
  g[9][43] = TileType.MULTI_COIN_BRICK;
  g[9][45] = TileType.RUNE_STAR;
  g[9][46] = TileType.RUNE_PHIAL;
  g[9][48] = TileType.RUNE_AEGLOS;
  g[9][50] = TileType.RUNE_MANWE;
  fillRect(g, 42, 5, 5, 1, TileType.BRICK);
  g[5][42] = TileType.RUNE_ROCKET;
  g[5][43] = TileType.RUNE_HORN;
  g[5][44] = TileType.RUNE_ROCKET;

  // Stone pipes with Mirkwood spiders
  placePipe(g, 52, 10, 12);
  placePipe(g, 57, 9, 12);

  // Beyond first chasm
  fillRect(g, 78, 9, 5, 1, TileType.BRICK);
  g[9][78] = TileType.RUNE_EAGLE;
  g[5][78] = TileType.RUNE_EAGLE;
  g[9][80] = TileType.RUNE_MITHRIL;
  g[9][82] = TileType.RUNE_MITHRIL;
  g[5][80] = TileType.RUNE_1UP;
  g[9][85] = TileType.RUNE_SHADOWFAX;
  g[5][85] = TileType.RUNE_NAUGLAMIR;
  g[9][87] = TileType.RUNE_STAFF;
  g[5][87] = TileType.RUNE_NARSIL;
  g[9][89] = TileType.RUNE_LEMBAS;

  // Brick fortress with Goblin Archers
  fillRect(g, 92, 9, 6, 1, TileType.STONE_STEP);
  fillRect(g, 94, 5, 4, 1, TileType.BRICK);
  g[5][95] = TileType.RUNE_RING; // One Ring in high alcove!
  g[9][98] = TileType.RUNE_PALANTIR;
  g[9][100] = TileType.RUNE_MALLORN;
  g[5][100] = TileType.RUNE_LUTHIEN;

  placePipe(g, 102, 10, 12); // Secret pipe to Chamber of Mazarbul!
  g[12][105] = TileType.BOUNCE_PAD;

  // Post-platform stretch & East-gate approach
  g[9][119] = TileType.RUNE_BOW;
  fillRect(g, 121, 9, 4, 1, TileType.BRICK);
  g[9][121] = TileType.RUNE_BLADE;
  g[5][121] = TileType.RUNE_SILMARIL;
  g[9][122] = TileType.RUNE_BLADE;
  g[5][123] = TileType.RUNE_BOOMERANG;
  g[9][124] = TileType.RUNE_FROST_ORB;
  g[9][125] = TileType.RUNE_LEMBAS;
  g[5][125] = TileType.RUNE_DURIN;
  placePipe(g, 127, 10, 12); // Exit pipe from Chamber of Mazarbul!
  g[9][130] = TileType.RUNE_ROHAN;
  g[5][130] = TileType.RUNE_GROND;

  // THE BRIDGE OF KHAZAD-DUM (cols 136..153, row 11) — Durin's Bane Awaits!
  fillRect(g, 136, 11, 18, 1, TileType.BOSS_BRIDGE);
  fillRect(g, 141, 6, 7, 1, TileType.STONE_STEP);
  g[10][155] = TileType.AXE_LEVER;
  fillRect(g, 154, 11, 26, 4, TileType.GROUND);

  // Moria Cavern Stalagmite Spikes
  g[12][25] = TileType.SPIKE_TRAP;
  g[12][99] = TileType.SPIKE_TRAP;

  // East-gate War-Horn & Sunlit Archway of Dimrill Dale (goalX = 165)

  // Chamber of Mazarbul Vault & Warp Zone to Mount Doom (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 4, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_LEMBAS;
  sub[6][8] = TileType.RUNE_1UP;
  sub[6][11] = TileType.RUNE_PHIAL;
  sub[6][13] = TileType.RUNE_STAFF;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 5; c <= 12; c++) {
    subAreaCoins.push({ col: c, row: 8 });
  }

  return {
    id: 3,
    code: '1-4',
    name: 'Mines of Moria',
    subtitle: 'West-gate to Bridge of Khazad-dûm',
    biome: 'MORIA',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 360,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 86 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 165 * TILE_SIZE,
    castleX: 172 * TILE_SIZE,
    goalKind: 'MORIA_GATE',
    isBossStage: true,
    isFinalStage: false,
    bossName: "Durin's Bane · Balrog",
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      {
        col: 102,
        row: 10,
        targetX: 2 * TILE_SIZE,
        targetY: 9 * TILE_SIZE,
        toSubArea: true,
        direction: 'DOWN',
      },
      {
        col: 16,
        row: 10,
        targetX: 127 * TILE_SIZE + 8,
        targetY: 8 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        label: 'EXIT',
      },
      {
        col: 21,
        row: 10,
        targetX: 3 * TILE_SIZE,
        targetY: 11 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        targetStageIndex: 5,
        label: 'WARP 1-6',
      },
    ],
    platforms: [
      { col: 69, row: 11, widthCols: 3, endCol: 72, endRow: 7, speed: 58 },
      { col: 108, row: 11, widthCols: 3, endCol: 114, endRow: 11, speed: 75 },
    ],
    hazards: [
      { kind: 'TRAP_SPIKE', col: 17, row: 12, cycleOffset: 0 },
      { kind: 'TRAP_SPIKE', col: 50, row: 12, cycleOffset: 0.9 },
      { kind: 'TRAP_SPIKE', col: 83, row: 12, cycleOffset: 0.45 },
      { kind: 'TRAP_SPIKE', col: 121, row: 12, cycleOffset: 1.35 },
    ],
    coins: [
      { col: 19, row: 9 },
      { col: 23, row: 7 },
      { col: 27, row: 9 },
      { col: 35, row: 10 },
      { col: 43, row: 3 },
      { col: 44, row: 3 },
      { col: 45, row: 3 },
      { col: 65, row: 9 },
      { col: 66, row: 9 },
      { col: 143, row: 4 },
      { col: 144, row: 4 },
      { col: 145, row: 4 },
    ],
    enemies: [
      { kind: 'GOBLIN', col: 15, row: 12 },
      { kind: 'WATCHER_TENTACLE', col: 35, row: 13 },
      { kind: 'URUK', col: 31, row: 12 },
      { kind: 'STONE_TROLL', col: 39, row: 12, patrolCols: [37, 46] },
      { kind: 'ARCHER', col: 45, row: 4, patrolCols: [42, 46] },
      { kind: 'BOMBER_ORC', col: 42, row: 12, patrolCols: [38, 50] },
      { kind: 'GOBLIN', col: 44, row: 12 },
      { kind: 'URUK', col: 48, row: 12 },
      { kind: 'SPIDER', col: 52, row: 10 },
      { kind: 'SPIDER', col: 57, row: 9 },
      { kind: 'NAZGUL_BAT', col: 66, row: 7, patrolCols: [62, 72] },
      { kind: 'ARCHER', col: 80, row: 12, patrolCols: [76, 82] },
      { kind: 'TROLL', col: 84, row: 12, patrolCols: [78, 90] },
      { kind: 'TROLL', col: 88, row: 12, patrolCols: [84, 98] },
      { kind: 'CAVE_DRAKE', col: 91, row: 12, patrolCols: [84, 98] },
      { kind: 'ARCHER', col: 94, row: 8, patrolCols: [92, 97] },
      { kind: 'GOBLIN', col: 97, row: 12 },
      { kind: 'WARG_RIDER', col: 100, row: 12, patrolCols: [95, 105] },
      { kind: 'WATCHER_TENTACLE', col: 112, row: 13 },
      { kind: 'CREBAIN', col: 116, row: 6, patrolCols: [110, 122] },
      { kind: 'URUK_BERSERKER', col: 120, row: 12, patrolCols: [118, 126] },
      { kind: 'OLOG_HAI', col: 122, row: 12, patrolCols: [118, 130] },
      { kind: 'URUK', col: 124, row: 12 },
      { kind: 'ARCHER', col: 125, row: 12, patrolCols: [122, 126] },
      { kind: 'RINGWRAITH', col: 129, row: 7, patrolCols: [122, 133] },
      { kind: 'LAVA_SPARK', col: 136, row: 13 },
      { kind: 'BALROG', col: 147, row: 8, patrolCols: [137, 152] },
    ],
  };
}

function buildIsengardLevel(): LevelDefinition {
  const cols = 180;
  const g = createGrid(cols);

  // Foundry smelting pits
  fillRect(g, 49, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 49, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 104, 13, 13, 1, TileType.LAVA_TOP);
  fillRect(g, 104, 14, 13, 1, TileType.LAVA_FILL);

  // Basalt Ring of Isengard ground spans
  fillRect(g, 0, 13, 49, 2, TileType.GROUND);
  fillRect(g, 59, 13, 45, 2, TileType.GROUND);
  fillRect(g, 117, 13, 63, 2, TileType.GROUND);

  // Opening forge battlements
  g[9][7] = TileType.RUNE_SILMARIL;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][12] = TileType.BRICK;
  g[9][13] = TileType.RUNE_COIN;
  g[9][14] = TileType.RUNE_ATHELAS;
  g[9][16] = TileType.RUNE_BOW;
  g[5][16] = TileType.RUNE_RINGIL;
  fillRect(g, 18, 10, 2, 3, TileType.STONE_STEP);
  g[9][22] = TileType.RUNE_CLOAK;
  fillRect(g, 25, 9, 6, 1, TileType.BRICK);
  g[9][26] = TileType.RUNE_ROCKET;
  g[9][28] = TileType.RUNE_ROCKET;
  g[9][32] = TileType.RUNE_SHADOWFAX;
  placePipe(g, 35, 10, 12); // Secret pipe to Orthanc Vault!
  g[9][42] = TileType.RUNE_STAR;
  g[9][45] = TileType.RUNE_MALLORN;
  g[5][45] = TileType.RUNE_MIRROR;
  g[9][47] = TileType.RUNE_AEGLOS;
  g[12][48] = TileType.BOUNCE_PAD;

  // Forge Pit 1 iron bridge
  fillRect(g, 51, 11, 6, 1, TileType.BRIDGE);

  // Uruk-hai Armory courtyard
  fillRect(g, 65, 9, 6, 1, TileType.STONE_STEP);
  g[9][65] = TileType.RUNE_ENT; // Paired Ent-draught to storm Isengard!
  g[9][66] = TileType.RUNE_ENT;
  g[9][67] = TileType.RUNE_HORN;
  g[9][68] = TileType.RUNE_BEORN;
  g[9][70] = TileType.RUNE_RADAGAST;
  g[9][72] = TileType.RUNE_DURIN;
  g[5][72] = TileType.RUNE_NAUGLAMIR;
  g[9][74] = TileType.MULTI_COIN_BRICK;
  fillRect(g, 76, 5, 5, 1, TileType.BRICK);
  g[5][78] = TileType.RUNE_RING;
  g[9][82] = TileType.RUNE_EAGLE;
  g[9][85] = TileType.RUNE_NARSIL;
  g[5][85] = TileType.RUNE_LUTHIEN;

  // Checkpoint at col 88
  placePipe(g, 92, 10, 12);
  g[9][94] = TileType.RUNE_LEMBAS;
  g[9][96] = TileType.RUNE_MITHRIL;
  g[9][98] = TileType.RUNE_MITHRIL;
  g[5][96] = TileType.RUNE_1UP;
  g[9][101] = TileType.RUNE_PALANTIR;
  g[12][103] = TileType.BOUNCE_PAD;

  // Forge Pit 2 (cols 104..116) crossed via foundry lift & high catwalk
  fillRect(g, 107, 7, 5, 1, TileType.BRIDGE);

  // Approach to Orthanc & Ent-dam Floodgate Gantry
  fillRect(g, 121, 9, 5, 1, TileType.BRICK);
  g[9][121] = TileType.RUNE_PHIAL;
  g[5][121] = TileType.RUNE_PHIAL;
  g[9][122] = TileType.RUNE_STAFF;
  g[9][123] = TileType.RUNE_ELENDIL;
  g[5][123] = TileType.RUNE_BOMBADIL;
  g[9][125] = TileType.RUNE_BLADE;
  g[5][125] = TileType.RUNE_THORIN_KEY;
  g[9][128] = TileType.RUNE_BOW;
  placePipe(g, 130, 10, 12);
  g[9][133] = TileType.RUNE_ROHAN;
  g[5][133] = TileType.RUNE_SILMARIL;
  fillRect(g, 136, 9, 5, 1, TileType.BRIDGE);
  g[9][136] = TileType.RUNE_POWER;
  g[5][136] = TileType.RUNE_LEMBAS;
  g[8][139] = TileType.FLOODGATE_LEVER;
  g[9][143] = TileType.RUNE_DURIN;
  g[5][143] = TileType.RUNE_SHADOWFAX;

  // Isengard Uruk Iron Spikes & Foundry Furnace Vent Grates
  g[13][31] = TileType.VENT_BASE;
  g[12][38] = TileType.SPIKE_TRAP;
  g[12][62] = TileType.SPIKE_TRAP;
  g[13][79] = TileType.VENT_BASE;
  g[13][127] = TileType.VENT_BASE;
  g[12][137] = TileType.SPIKE_TRAP;

  // Orthanc Duel Causeway (Saruman's Terrace)
  fillRect(g, 146, 8, 8, 1, TileType.STONE_STEP);
  // Obsidian Steps & Orthanc Palantir Terrace
  placeStairAsc(g, 160, 12, 2);
  fillRect(g, 162, 10, 12, 3, TileType.STONE_STEP);

  // Orthanc Armory Vault Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 9, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_LEMBAS;
  sub[6][8] = TileType.RUNE_EAGLE;
  sub[6][9] = TileType.RUNE_EAGLE;
  sub[6][11] = TileType.RUNE_1UP;
  sub[6][13] = TileType.RUNE_HORN;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 13; c++) {
    subAreaCoins.push({ col: c, row: 8 });
  }

  return {
    id: 4,
    code: '1-5',
    name: 'Isengard',
    subtitle: 'Ring of Isengard to Orthanc',
    biome: 'ISENGARD',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 350,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 88 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 167 * TILE_SIZE,
    castleX: 173 * TILE_SIZE,
    goalKind: 'ISENGARD_PALANTIR',
    isBossStage: false,
    bossName: 'Saruman the White',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      {
        col: 35,
        row: 10,
        targetX: 2 * TILE_SIZE,
        targetY: 9 * TILE_SIZE,
        toSubArea: true,
        direction: 'DOWN',
      },
      {
        col: 16,
        row: 10,
        targetX: 92 * TILE_SIZE + 8,
        targetY: 8 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        label: 'EXIT',
      },
      {
        col: 21,
        row: 10,
        targetX: 3 * TILE_SIZE,
        targetY: 11 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        targetStageIndex: 6,
        label: 'WARP 1-7',
      },
    ],
    platforms: [
      { col: 105, row: 11, widthCols: 3, endCol: 113, endRow: 10, speed: 72 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 22, row: 12, patrolCols: [21, 26], speed: 115 },
      { kind: 'FIRE_JET', col: 31, row: 13, cycleOffset: 0 },
      { kind: 'FIRE_JET', col: 79, row: 13, cycleOffset: 1.1 },
      { kind: 'SAW_BLADE', col: 97, row: 12, patrolCols: [95, 102], speed: 132 },
      { kind: 'FIRE_JET', col: 127, row: 13, cycleOffset: 0.55 },
    ],
    coins: [
      { col: 26, row: 7 },
      { col: 27, row: 7 },
      { col: 52, row: 9 },
      { col: 53, row: 9 },
      { col: 54, row: 9 },
      { col: 108, row: 5 },
      { col: 109, row: 5 },
      { col: 110, row: 5 },
      { col: 148, row: 6 },
      { col: 149, row: 6 },
      { col: 150, row: 6 },
    ],
    enemies: [
      { kind: 'URUK', col: 15, row: 12 },
      { kind: 'CREBAIN', col: 21, row: 6, patrolCols: [16, 28] },
      { kind: 'URUK', col: 25, row: 12, patrolCols: [20, 29] },
      { kind: 'ARCHER', col: 28, row: 8, patrolCols: [25, 30] },
      { kind: 'GOBLIN', col: 28, row: 12 },
      { kind: 'WARG_RIDER', col: 32, row: 12, patrolCols: [25, 38] },
      { kind: 'URUK_BERSERKER', col: 38, row: 12, patrolCols: [37, 46] },
      { kind: 'STONE_TROLL', col: 42, row: 12, patrolCols: [36, 48] },
      { kind: 'GOBLIN', col: 40, row: 12 },
      { kind: 'URUK', col: 45, row: 12 },
      { kind: 'LAVA_SPARK', col: 50, row: 13 },
      { kind: 'LAVA_SPARK', col: 57, row: 13 },
      { kind: 'ARCHER', col: 67, row: 8, patrolCols: [65, 70] },
      { kind: 'BOMBER_ORC', col: 69, row: 12, patrolCols: [62, 76] },
      { kind: 'URUK', col: 72, row: 12 },
      { kind: 'ARCHER', col: 78, row: 4, patrolCols: [76, 80] },
      { kind: 'NAZGUL_BAT', col: 82, row: 6, patrolCols: [76, 86] },
      { kind: 'TROLL', col: 85, row: 12, patrolCols: [81, 91] },
      { kind: 'SPIDER', col: 92, row: 10 },
      { kind: 'GOBLIN', col: 99, row: 12, patrolCols: [94, 103] },
      { kind: 'LAVA_SPARK', col: 109, row: 13 },
      { kind: 'NAZGUL_BAT', col: 110, row: 5, patrolCols: [104, 115] },
      { kind: 'ARCHER', col: 123, row: 12, patrolCols: [119, 126] },
      { kind: 'OLOG_HAI', col: 124, row: 12, patrolCols: [119, 132] },
      { kind: 'URUK', col: 124, row: 12 },
      { kind: 'RINGWRAITH', col: 128, row: 6, patrolCols: [119, 134] },
      { kind: 'ARCHER', col: 133, row: 12 },
      { kind: 'ARCHER', col: 139, row: 8, patrolCols: [136, 140] },
      { kind: 'SARUMAN', col: 151, row: 12, patrolCols: [143, 158] },
    ],
  };
}

function buildRivendellLevel(): LevelDefinition {
  const cols = 184;
  const g = createGrid(cols);

  // Sparkling Bruinen waterfall gorges
  fillRect(g, 36, 13, 8, 1, TileType.LAVA_TOP);
  fillRect(g, 36, 14, 8, 1, TileType.LAVA_FILL);
  fillRect(g, 74, 13, 11, 1, TileType.LAVA_TOP);
  fillRect(g, 74, 14, 11, 1, TileType.LAVA_FILL);
  fillRect(g, 114, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 114, 14, 12, 1, TileType.LAVA_FILL);

  // Elven valley terraces
  fillRect(g, 0, 13, 36, 2, TileType.GROUND);
  fillRect(g, 44, 13, 30, 2, TileType.GROUND);
  fillRect(g, 85, 13, 29, 2, TileType.GROUND);
  fillRect(g, 126, 13, 58, 2, TileType.GROUND);

  // Western Gate Terraces (early)
  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_CLOAK;
  g[9][12] = TileType.RUNE_POWER;
  g[9][14] = TileType.RUNE_ATHELAS;
  g[5][14] = TileType.RUNE_RINGIL;
  g[9][16] = TileType.RUNE_AEGLOS;
  fillRect(g, 19, 9, 6, 1, TileType.BRICK);
  g[9][20] = TileType.RUNE_BOW;
  g[9][22] = TileType.RUNE_PHIAL;
  g[9][24] = TileType.RUNE_MANWE;
  g[5][22] = TileType.RUNE_STAR;
  g[9][29] = TileType.RUNE_SHADOWFAX;
  g[9][32] = TileType.RUNE_MALLORN;
  g[5][32] = TileType.RUNE_BOOMERANG;
  g[12][34] = TileType.BOUNCE_PAD;

  // Bruinen Gorge 1 (36..43)
  fillRect(g, 37, 11, 5, 1, TileType.BRIDGE);

  // Last Homely House Gardens (mid)
  g[9][47] = TileType.RUNE_DURIN;
  g[9][49] = TileType.RUNE_ROCKET;
  g[9][51] = TileType.RUNE_HORN;
  g[5][51] = TileType.RUNE_NAUGLAMIR;
  fillRect(g, 54, 9, 5, 1, TileType.STONE_STEP);
  g[9][55] = TileType.RUNE_BLADE;
  g[9][57] = TileType.MULTI_COIN_BRICK;
  g[5][56] = TileType.RUNE_RING;
  placePipe(g, 62, 10, 12); // Secret pipe to Hall of Fire Vault!
  g[9][66] = TileType.RUNE_ENT;
  g[9][67] = TileType.RUNE_ENT;
  g[9][69] = TileType.RUNE_EAGLE;
  g[5][69] = TileType.RUNE_1UP;
  g[12][72] = TileType.BOUNCE_PAD;

  // Waterfall Gorge 2 (74..84)
  fillRect(g, 76, 8, 6, 1, TileType.CRUMBLE_BRIDGE);

  // Checkpoint at col 88 + Council Courtyard
  g[9][91] = TileType.RUNE_NARSIL;
  g[9][93] = TileType.RUNE_MITHRIL;
  g[9][95] = TileType.RUNE_FROST_ORB;
  g[5][93] = TileType.RUNE_STAFF;
  fillRect(g, 99, 9, 5, 1, TileType.BRICK);
  g[9][101] = TileType.RUNE_PALANTIR;
  g[9][106] = TileType.RUNE_ROHAN;
  g[5][106] = TileType.RUNE_LUTHIEN;
  g[12][112] = TileType.BOUNCE_PAD;

  // Waterfall Gorge 3 (114..125)
  fillRect(g, 117, 7, 5, 1, TileType.BRIDGE);

  // Eastern Forge of Narsil (late)
  g[9][129] = TileType.RUNE_LEMBAS;
  g[9][131] = TileType.RUNE_NARSIL;
  g[9][133] = TileType.RUNE_AEGLOS;
  g[5][131] = TileType.RUNE_PHIAL;
  placePipe(g, 136, 10, 12);
  g[9][140] = TileType.RUNE_CLOAK;
  g[5][140] = TileType.RUNE_GROND;
  g[9][142] = TileType.RUNE_ROHAN;
  g[5][142] = TileType.RUNE_SILMARIL;
  fillRect(g, 146, 8, 8, 1, TileType.BRIDGE);

  // Elven guard traps & ford vents
  g[12][27] = TileType.SPIKE_TRAP;
  g[12][60] = TileType.SPIKE_TRAP;
  g[13][97] = TileType.VENT_BASE;
  g[12][109] = TileType.SPIKE_TRAP;
  g[13][144] = TileType.VENT_BASE;
  g[12][151] = TileType.SPIKE_TRAP;

  // Reunited Narsil Forge Dais (row 10 stone top for RIVENDELL_SHARDS)
  placeStairAsc(g, 160, 12, 3);
  fillRect(g, 163, 10, 14, 3, TileType.STONE_STEP);

  // Hall of Fire Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_NARSIL;
  sub[6][8] = TileType.RUNE_AEGLOS;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_CLOAK;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 5,
    code: '1-6',
    name: 'Rivendell',
    subtitle: 'Bruinen Ford to the Hall of Fire',
    biome: 'RIVENDELL',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 355,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 88 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 169 * TILE_SIZE,
    castleX: 176 * TILE_SIZE,
    goalKind: 'RIVENDELL_SHARDS',
    isBossStage: false,
    bossName: 'Fell Nazgûl Raiding Party',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 62, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 136 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 7, label: 'WARP 1-8' },
    ],
    platforms: [
      { col: 75, row: 11, widthCols: 3, endCol: 81, endRow: 11, speed: 68 },
      { col: 115, row: 11, widthCols: 3, endCol: 122, endRow: 10, speed: 76 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 24, row: 12, patrolCols: [21, 26], speed: 124 },
      { kind: 'FIRE_JET', col: 97, row: 13, cycleOffset: 0 },
      { kind: 'TRAP_SPIKE', col: 104, row: 12, cycleOffset: 0.7 },
      { kind: 'FIRE_JET', col: 144, row: 13, cycleOffset: 0.5 },
    ],
    coins: [
      { col: 21, row: 7 }, { col: 22, row: 7 },
      { col: 38, row: 9 }, { col: 39, row: 9 },
      { col: 77, row: 6 }, { col: 78, row: 6 },
      { col: 118, row: 5 }, { col: 119, row: 5 },
      { col: 148, row: 6 }, { col: 149, row: 6 }, { col: 150, row: 6 },
    ],
    enemies: [
      { kind: 'GOBLIN', col: 17, row: 12 },
      { kind: 'ARCHER', col: 21, row: 8, patrolCols: [19, 24] },
      { kind: 'BARROW_WIGHT', col: 25, row: 11, patrolCols: [20, 32] },
      { kind: 'CORSAIR', col: 29, row: 12, patrolCols: [24, 34] },
      { kind: 'STONE_TROLL', col: 33, row: 12, patrolCols: [28, 35] },
      { kind: 'NAZGUL_BAT', col: 39, row: 6, patrolCols: [36, 43] },
      { kind: 'URUK', col: 48, row: 12 },
      { kind: 'EASTERLING', col: 52, row: 12, patrolCols: [46, 58] },
      { kind: 'ARCHER', col: 56, row: 8, patrolCols: [54, 58] },
      { kind: 'SPIDER', col: 62, row: 10 },
      { kind: 'WARG_RIDER', col: 66, row: 12, patrolCols: [60, 72] },
      { kind: 'CREBAIN', col: 70, row: 5, patrolCols: [63, 75] },
      { kind: 'FELL_BEAST', col: 78, row: 5, patrolCols: [73, 84] },
      { kind: 'URUK_BERSERKER', col: 92, row: 12, patrolCols: [89, 98] },
      { kind: 'BOMBER_ORC', col: 101, row: 12, patrolCols: [95, 107] },
      { kind: 'ARCHER', col: 102, row: 8, patrolCols: [99, 103] },
      { kind: 'RINGWRAITH', col: 106, row: 6, patrolCols: [98, 113] },
      { kind: 'NAZGUL_BAT', col: 118, row: 5, patrolCols: [113, 124] },
      { kind: 'FELL_BEAST', col: 122, row: 4, patrolCols: [114, 126] },
      { kind: 'EASTERLING', col: 130, row: 12, patrolCols: [127, 135] },
      { kind: 'CORSAIR', col: 134, row: 12, patrolCols: [128, 139] },
      { kind: 'SPIDER', col: 136, row: 10 },
      { kind: 'TROLL', col: 141, row: 12, patrolCols: [137, 148] },
      { kind: 'SNOW_TROLL', col: 145, row: 12, patrolCols: [140, 152] },
      { kind: 'CAVE_DRAKE', col: 147, row: 12, patrolCols: [142, 155] },
      { kind: 'ARCHER', col: 149, row: 7, patrolCols: [146, 153] },
      { kind: 'URUK_BERSERKER', col: 152, row: 12, patrolCols: [146, 158] },
      { kind: 'URUK', col: 155, row: 12 },
      { kind: 'RINGWRAITH', col: 156, row: 6, patrolCols: [148, 160] },
      { kind: 'GOBLIN', col: 158, row: 12 },
    ],
  };
}

function buildFangornLevel(): LevelDefinition {
  const cols = 186;
  const g = createGrid(cols);

  // Entwash springs & flooded mire
  fillRect(g, 38, 13, 9, 1, TileType.LAVA_TOP);
  fillRect(g, 38, 14, 9, 1, TileType.LAVA_FILL);
  fillRect(g, 84, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 84, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 122, 13, 11, 1, TileType.LAVA_TOP);
  fillRect(g, 122, 14, 11, 1, TileType.LAVA_FILL);

  // Mossy Fangorn earth
  fillRect(g, 0, 13, 38, 2, TileType.GROUND);
  fillRect(g, 47, 13, 37, 2, TileType.GROUND);
  fillRect(g, 96, 13, 26, 2, TileType.GROUND);
  fillRect(g, 133, 13, 53, 2, TileType.GROUND);

  // Outer Eaves of Fangorn (early)
  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_POWER;
  g[9][12] = TileType.RUNE_ATHELAS;
  g[5][12] = TileType.RUNE_RINGIL;
  g[9][14] = TileType.RUNE_ENT;
  g[9][15] = TileType.RUNE_ENT;
  fillRect(g, 18, 9, 5, 1, TileType.BRICK);
  g[9][19] = TileType.RUNE_CLOAK;
  g[9][21] = TileType.RUNE_BLADE;
  g[12][22] = TileType.BOUNCE_PAD;
  fillRect(g, 23, 6, 5, 1, TileType.BRIDGE);
  g[6][25] = TileType.RUNE_EAGLE;
  g[9][29] = TileType.RUNE_MALLORN;
  g[9][32] = TileType.RUNE_AEGLOS;
  g[5][32] = TileType.RUNE_MIRROR;
  g[9][35] = TileType.RUNE_BEORN;

  // Entwash Crossing 1 (38..46)
  fillRect(g, 40, 11, 5, 1, TileType.BRIDGE);

  // Deep Canopy & Root-Snares (mid)
  g[9][50] = TileType.RUNE_BOW;
  g[9][52] = TileType.RUNE_STAR;
  g[9][54] = TileType.RUNE_ROCKET;
  fillRect(g, 57, 9, 6, 1, TileType.STONE_STEP);
  g[9][58] = TileType.RUNE_DURIN;
  g[9][60] = TileType.MULTI_COIN_BRICK;
  g[5][59] = TileType.RUNE_RING;
  placePipe(g, 66, 10, 12); // Secret pipe to Entmoot Amber Vault!
  g[9][70] = TileType.RUNE_SHADOWFAX;
  g[5][70] = TileType.RUNE_NAUGLAMIR;
  g[9][73] = TileType.RUNE_NARSIL;
  g[9][76] = TileType.RUNE_PHIAL;
  g[5][73] = TileType.RUNE_1UP;
  g[12][82] = TileType.BOUNCE_PAD;

  // Entwash Crossing 2 (84..95)
  fillRect(g, 86, 8, 5, 1, TileType.CRUMBLE_BRIDGE);

  // Checkpoint at col 98 + Wellinghall Glade
  g[9][102] = TileType.RUNE_MITHRIL;
  g[9][104] = TileType.RUNE_RADAGAST;
  g[9][106] = TileType.RUNE_STAFF;
  g[5][104] = TileType.RUNE_HORN;
  g[9][110] = TileType.RUNE_PALANTIR;
  g[9][114] = TileType.RUNE_ROHAN;
  g[5][114] = TileType.RUNE_LUTHIEN;
  g[12][120] = TileType.BOUNCE_PAD;

  // Entwash Crossing 3 (122..132)
  fillRect(g, 125, 7, 5, 1, TileType.BRIDGE);

  // Derndingle Approach (late)
  g[9][136] = TileType.RUNE_LEMBAS;
  g[5][136] = TileType.RUNE_ELENDIL;
  g[9][138] = TileType.RUNE_ROHAN;
  g[9][140] = TileType.RUNE_NARSIL;
  g[5][140] = TileType.RUNE_SILMARIL;
  g[5][138] = TileType.RUNE_PALANTIR;
  placePipe(g, 143, 10, 12);
  fillRect(g, 148, 8, 7, 1, TileType.BRIDGE);
  g[8][151] = TileType.RUNE_MALLORN;
  g[8][153] = TileType.RUNE_CLOAK;

  // Sticky root-webs & bramble thorns
  g[12][17] = TileType.WEB_SNARE;
  g[12][18] = TileType.WEB_SNARE;
  g[12][33] = TileType.SPIKE_TRAP;
  g[12][62] = TileType.SPIKE_TRAP;
  g[12][78] = TileType.WEB_SNARE;
  g[12][116] = TileType.SPIKE_TRAP;
  g[12][147] = TileType.SPIKE_TRAP;

  // Derndingle Entmoot Dais (row 10 stone top for FANGORN_AWAKEN)
  placeStairAsc(g, 162, 12, 3);
  fillRect(g, 165, 10, 14, 3, TileType.STONE_STEP);

  // Entmoot Amber Vault Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_ENT;
  sub[6][8] = TileType.RUNE_ROHAN;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_PALANTIR;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 6,
    code: '1-7',
    name: 'Fangorn Forest',
    subtitle: 'Entwash Glades to Derndingle',
    biome: 'FANGORN',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 360,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 98 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 171 * TILE_SIZE,
    castleX: 178 * TILE_SIZE,
    goalKind: 'FANGORN_AWAKEN',
    isBossStage: false,
    bossName: 'Grishnákh’s Raiders',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 66, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 143 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 8, label: 'WARP 1-9' },
    ],
    platforms: [
      { col: 85, row: 11, widthCols: 3, endCol: 92, endRow: 11, speed: 74 },
      { col: 123, row: 11, widthCols: 3, endCol: 130, endRow: 10, speed: 78 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 26, row: 12, patrolCols: [24, 31], speed: 130 },
      { kind: 'TRAP_SPIKE', col: 54, row: 12, cycleOffset: 0.4 },
      { kind: 'SAW_BLADE', col: 107, row: 12, patrolCols: [104, 112], speed: 134 },
      { kind: 'TRAP_SPIKE', col: 139, row: 12, cycleOffset: 0.9 },
      { kind: 'TRAP_SPIKE', col: 155, row: 12, cycleOffset: 0.2 },
    ],
    coins: [
      { col: 24, row: 4 }, { col: 25, row: 4 }, { col: 26, row: 4 },
      { col: 41, row: 9 }, { col: 42, row: 9 },
      { col: 87, row: 6 }, { col: 88, row: 6 },
      { col: 126, row: 5 }, { col: 127, row: 5 },
      { col: 150, row: 6 }, { col: 152, row: 6 },
    ],
    enemies: [
      { kind: 'URUK', col: 16, row: 12 },
      { kind: 'HUORN', col: 25, row: 12, patrolCols: [20, 31] },
      { kind: 'ARCHER', col: 20, row: 8, patrolCols: [18, 22] },
      { kind: 'URUK_BERSERKER', col: 30, row: 12, patrolCols: [25, 36] },
      { kind: 'NAZGUL_BAT', col: 42, row: 6, patrolCols: [38, 46] },
      { kind: 'CORSAIR', col: 50, row: 12, patrolCols: [47, 56] },
      { kind: 'BOMBER_ORC', col: 56, row: 12, patrolCols: [50, 62] },
      { kind: 'ARCHER', col: 59, row: 8, patrolCols: [57, 62] },
      { kind: 'SPIDER', col: 66, row: 10 },
      { kind: 'WARG_RIDER', col: 72, row: 12, patrolCols: [68, 80] },
      { kind: 'STONE_TROLL', col: 74, row: 12, patrolCols: [68, 81] },
      { kind: 'CAVE_DRAKE', col: 77, row: 12, patrolCols: [71, 82] },
      { kind: 'FELL_BEAST', col: 88, row: 5, patrolCols: [83, 95] },
      { kind: 'EASTERLING', col: 103, row: 12, patrolCols: [99, 109] },
      { kind: 'TROLL', col: 108, row: 12, patrolCols: [101, 114] },
      { kind: 'HUORN', col: 112, row: 12, patrolCols: [106, 118] },
      { kind: 'URUK_BERSERKER', col: 115, row: 12, patrolCols: [110, 119] },
      { kind: 'RINGWRAITH', col: 118, row: 6, patrolCols: [108, 121] },
      { kind: 'NAZGUL_BAT', col: 126, row: 6, patrolCols: [122, 132] },
      { kind: 'FELL_BEAST', col: 130, row: 4, patrolCols: [122, 133] },
      { kind: 'URUK', col: 137, row: 12 },
      { kind: 'EASTERLING', col: 141, row: 12, patrolCols: [135, 146] },
      { kind: 'SPIDER', col: 143, row: 10 },
      { kind: 'BOMBER_ORC', col: 146, row: 12, patrolCols: [140, 152] },
      { kind: 'CAVE_DRAKE', col: 150, row: 12, patrolCols: [145, 157] },
      { kind: 'ARCHER', col: 150, row: 7, patrolCols: [148, 154] },
      { kind: 'TROLL', col: 154, row: 12, patrolCols: [148, 160] },
      { kind: 'TROLL', col: 156, row: 12, patrolCols: [149, 160] },
      { kind: 'WARG_RIDER', col: 157, row: 12, patrolCols: [151, 161] },
      { kind: 'RINGWRAITH', col: 158, row: 6, patrolCols: [149, 161] },
      { kind: 'URUK_BERSERKER', col: 160, row: 12, patrolCols: [153, 161] },
    ],
  };
}

function buildRohanLevel(): LevelDefinition {
  const cols = 186;
  const g = createGrid(cols);

  // Snowbourn mountain rivers
  fillRect(g, 42, 13, 9, 1, TileType.LAVA_TOP);
  fillRect(g, 42, 14, 9, 1, TileType.LAVA_FILL);
  fillRect(g, 88, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 88, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 124, 13, 11, 1, TileType.LAVA_TOP);
  fillRect(g, 124, 14, 11, 1, TileType.LAVA_FILL);

  // Golden plains of the Riddermark
  fillRect(g, 0, 13, 42, 2, TileType.GROUND);
  fillRect(g, 51, 13, 37, 2, TileType.GROUND);
  fillRect(g, 100, 13, 24, 2, TileType.GROUND);
  fillRect(g, 135, 13, 51, 2, TileType.GROUND);

  // Westfold Plains (early)
  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_ROHAN;
  g[9][12] = TileType.RUNE_SHADOWFAX;
  g[9][14] = TileType.RUNE_POWER;
  g[9][16] = TileType.RUNE_ATHELAS;
  g[5][16] = TileType.RUNE_RINGIL;
  fillRect(g, 20, 9, 6, 1, TileType.BRICK);
  g[9][21] = TileType.RUNE_CLOAK;
  g[9][23] = TileType.RUNE_BOW;
  g[9][25] = TileType.RUNE_BOMBADIL;
  g[5][23] = TileType.RUNE_HORN;
  g[9][30] = TileType.RUNE_AEGLOS;
  g[9][34] = TileType.RUNE_MALLORN;
  g[5][34] = TileType.RUNE_THORIN_KEY;
  g[9][37] = TileType.RUNE_STAR;
  g[12][40] = TileType.BOUNCE_PAD;

  // Snowbourn Ford 1 (42..50)
  fillRect(g, 44, 11, 5, 1, TileType.BRIDGE);

  // Horse-lord Watchtower Plains (mid)
  g[9][54] = TileType.RUNE_BLADE;
  g[9][56] = TileType.RUNE_DURIN;
  g[9][58] = TileType.RUNE_ROCKET;
  fillRect(g, 61, 9, 5, 1, TileType.STONE_STEP);
  g[9][62] = TileType.RUNE_NARSIL;
  g[9][64] = TileType.MULTI_COIN_BRICK;
  g[5][63] = TileType.RUNE_RING;
  placePipe(g, 70, 10, 12); // Secret pipe to Meduseld Vault!
  g[9][74] = TileType.RUNE_ENT;
  g[9][75] = TileType.RUNE_ENT;
  g[9][78] = TileType.RUNE_EAGLE;
  g[5][78] = TileType.RUNE_1UP;
  g[9][81] = TileType.RUNE_PHIAL;
  g[5][81] = TileType.RUNE_NAUGLAMIR;
  g[12][86] = TileType.BOUNCE_PAD;

  // Snowbourn Gorge 2 (88..99)
  fillRect(g, 90, 8, 5, 1, TileType.CRUMBLE_BRIDGE);

  // Checkpoint at col 102 + Harrowdale Steps
  g[9][104] = TileType.RUNE_MITHRIL;
  g[9][106] = TileType.RUNE_MANWE;
  g[9][108] = TileType.RUNE_STAFF;
  g[5][106] = TileType.RUNE_PALANTIR;
  g[9][113] = TileType.RUNE_PALANTIR;
  g[9][116] = TileType.RUNE_ROHAN;
  g[5][116] = TileType.RUNE_LUTHIEN;
  g[12][122] = TileType.BOUNCE_PAD;

  // Snowbourn Gorge 3 (124..134)
  fillRect(g, 127, 7, 5, 1, TileType.BRIDGE);

  // Edoras Citadel Causeway (late)
  g[9][138] = TileType.RUNE_LEMBAS;
  g[5][138] = TileType.RUNE_BOOMERANG;
  g[9][140] = TileType.RUNE_NARSIL;
  g[9][142] = TileType.RUNE_AEGLOS;
  g[5][142] = TileType.RUNE_SILMARIL;
  g[5][140] = TileType.RUNE_CLOAK;
  placePipe(g, 145, 10, 12);
  fillRect(g, 149, 8, 7, 1, TileType.BRIDGE);
  g[8][151] = TileType.RUNE_PALANTIR;
  g[8][153] = TileType.RUNE_ROHAN;

  // Rohan siege stakes & signal fires
  g[12][28] = TileType.SPIKE_TRAP;
  g[12][67] = TileType.SPIKE_TRAP;
  g[13][80] = TileType.VENT_BASE;
  g[12][111] = TileType.SPIKE_TRAP;
  g[13][144] = TileType.VENT_BASE;
  g[12][155] = TileType.SPIKE_TRAP;

  // Meduseld Golden Hall Beacon Dais (row 11 stone top for ROHAN_BEACON)
  placeStairAsc(g, 162, 12, 2);
  fillRect(g, 164, 11, 15, 2, TileType.STONE_STEP);

  // Meduseld Mead-Hall Vault Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_ROHAN;
  sub[6][8] = TileType.RUNE_SHADOWFAX;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_NARSIL;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 7,
    code: '1-8',
    name: 'Edoras of Rohan',
    subtitle: 'Plains of the Mark to Meduseld',
    biome: 'ROHAN',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 360,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 102 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 171 * TILE_SIZE,
    castleX: 178 * TILE_SIZE,
    goalKind: 'ROHAN_BEACON',
    isBossStage: false,
    bossName: 'Sharkey’s Dunlending Horde',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 70, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 145 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 9, label: 'WARP 1-10' },
    ],
    platforms: [
      { col: 89, row: 11, widthCols: 3, endCol: 96, endRow: 11, speed: 78 },
      { col: 125, row: 11, widthCols: 3, endCol: 132, endRow: 10, speed: 82 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 32, row: 12, patrolCols: [29, 36], speed: 136 },
      { kind: 'FIRE_JET', col: 80, row: 13, cycleOffset: 0 },
      { kind: 'SAW_BLADE', col: 115, row: 12, patrolCols: [112, 120], speed: 140 },
      { kind: 'FIRE_JET', col: 144, row: 13, cycleOffset: 0.7 },
      { kind: 'TRAP_SPIKE', col: 152, row: 12, cycleOffset: 0.3 },
    ],
    coins: [
      { col: 22, row: 7 }, { col: 24, row: 7 },
      { col: 45, row: 9 }, { col: 46, row: 9 },
      { col: 91, row: 6 }, { col: 92, row: 6 },
      { col: 128, row: 5 }, { col: 129, row: 5 },
      { col: 151, row: 6 }, { col: 152, row: 6 }, { col: 153, row: 6 },
    ],
    enemies: [
      { kind: 'URUK', col: 17, row: 12 },
      { kind: 'CREBAIN', col: 25, row: 6, patrolCols: [19, 32] },
      { kind: 'ARCHER', col: 22, row: 8, patrolCols: [20, 25] },
      { kind: 'WARG_RIDER', col: 31, row: 12, patrolCols: [26, 38] },
      { kind: 'CORSAIR', col: 38, row: 12, patrolCols: [33, 41] },
      { kind: 'NAZGUL_BAT', col: 45, row: 6, patrolCols: [42, 50] },
      { kind: 'EASTERLING', col: 55, row: 12, patrolCols: [52, 60] },
      { kind: 'HARADRIM', col: 60, row: 12, patrolCols: [54, 66] },
      { kind: 'ARCHER', col: 63, row: 8, patrolCols: [61, 65] },
      { kind: 'BOMBER_ORC', col: 64, row: 12, patrolCols: [58, 69] },
      { kind: 'SPIDER', col: 70, row: 10 },
      { kind: 'URUK_BERSERKER', col: 75, row: 12, patrolCols: [71, 82] },
      { kind: 'CAVE_DRAKE', col: 83, row: 12, patrolCols: [76, 86] },
      { kind: 'FELL_BEAST', col: 93, row: 5, patrolCols: [87, 99] },
      { kind: 'WARG_RIDER', col: 105, row: 12, patrolCols: [101, 111] },
      { kind: 'EASTERLING', col: 109, row: 12, patrolCols: [104, 115] },
      { kind: 'TROLL', col: 117, row: 12, patrolCols: [111, 121] },
      { kind: 'OLOG_HAI', col: 118, row: 12, patrolCols: [112, 122] },
      { kind: 'RINGWRAITH', col: 119, row: 6, patrolCols: [110, 123] },
      { kind: 'NAZGUL_BAT', col: 128, row: 6, patrolCols: [124, 134] },
      { kind: 'FELL_BEAST', col: 131, row: 4, patrolCols: [124, 135] },
      { kind: 'CORSAIR', col: 138, row: 12, patrolCols: [135, 143] },
      { kind: 'URUK_BERSERKER', col: 141, row: 12, patrolCols: [136, 146] },
      { kind: 'SPIDER', col: 145, row: 10 },
      { kind: 'BOMBER_ORC', col: 148, row: 12, patrolCols: [142, 154] },
      { kind: 'CAVE_DRAKE', col: 152, row: 12, patrolCols: [147, 158] },
      { kind: 'ARCHER', col: 151, row: 7, patrolCols: [149, 155] },
      { kind: 'TROLL', col: 155, row: 12, patrolCols: [149, 160] },
      { kind: 'STONE_TROLL', col: 156, row: 12, patrolCols: [150, 161] },
      { kind: 'WARG_RIDER', col: 157, row: 12, patrolCols: [152, 161] },
      { kind: 'RINGWRAITH', col: 158, row: 6, patrolCols: [150, 161] },
      { kind: 'EASTERLING', col: 160, row: 12, patrolCols: [154, 161] },
    ],
  };
}

function buildHelmsDeepLevel(): LevelDefinition {
  const cols = 184;
  const g = createGrid(cols);

  // Deeping Stream culvert & Saruman powder breach pit
  fillRect(g, 44, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 44, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 102, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 102, 14, 12, 1, TileType.LAVA_FILL);

  // Hornburg stone causeway & battlement spans
  fillRect(g, 0, 13, 44, 2, TileType.GROUND);
  fillRect(g, 54, 13, 48, 2, TileType.GROUND);
  fillRect(g, 114, 13, 70, 2, TileType.GROUND);

  // Early Deeping Wall courtyard
  g[9][7] = TileType.RUNE_SILMARIL;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][13] = TileType.RUNE_ATHELAS;
  g[9][15] = TileType.RUNE_BOW;
  g[5][15] = TileType.RUNE_RINGIL;
  g[9][17] = TileType.RUNE_CLOAK;
  fillRect(g, 21, 9, 6, 1, TileType.BRICK);
  g[9][23] = TileType.RUNE_BLADE;
  g[9][25] = TileType.RUNE_FROST_ORB;
  g[5][24] = TileType.RUNE_GROND;
  g[9][36] = TileType.RUNE_STAR;
  g[9][40] = TileType.RUNE_MALLORN;
  g[5][40] = TileType.RUNE_MIRROR;
  g[9][42] = TileType.RUNE_AEGLOS;
  g[12][43] = TileType.BOUNCE_PAD;

  // Deeping Wall Culvert Bridge (cols 45..52)
  fillRect(g, 45, 11, 4, 1, TileType.BRIDGE);
  fillRect(g, 50, 10, 3, 1, TileType.CRUMBLE_BRIDGE);

  // Middle Hornburg Ramparts & Armory
  g[9][57] = TileType.RUNE_DURIN;
  g[9][59] = TileType.RUNE_HORN;
  g[9][61] = TileType.RUNE_SHADOWFAX;
  fillRect(g, 62, 9, 5, 1, TileType.STONE_STEP);
  g[9][63] = TileType.RUNE_ROCKET;
  g[9][65] = TileType.RUNE_ROCKET;
  g[5][64] = TileType.RUNE_RING;
  fillRect(g, 70, 5, 5, 1, TileType.BRICK);
  g[9][70] = TileType.RUNE_NARSIL;
  g[5][68] = TileType.RUNE_NAUGLAMIR;
  placePipe(g, 75, 10, 12); // Secret pipe down to Hornburg Armory Vault!

  // Checkpoint at col 80
  g[9][82] = TileType.RUNE_ENT;
  g[9][83] = TileType.RUNE_ENT;
  g[9][84] = TileType.RUNE_MITHRIL;
  g[5][84] = TileType.RUNE_1UP;
  g[9][86] = TileType.MULTI_COIN_BRICK;
  g[9][96] = TileType.RUNE_EAGLE;
  g[5][96] = TileType.RUNE_EAGLE;
  g[9][99] = TileType.RUNE_PALANTIR;
  g[5][99] = TileType.RUNE_LUTHIEN;
  g[12][100] = TileType.BOUNCE_PAD;

  // Siege Gap 2 (cols 102..113) crossed via siege lift & upper battlement walkway
  fillRect(g, 105, 7, 5, 1, TileType.BRIDGE);

  // Inner Bailey & Great Hall Causeway
  fillRect(g, 118, 9, 7, 1, TileType.BRICK);
  g[9][119] = TileType.RUNE_PHIAL;
  g[5][119] = TileType.RUNE_PHIAL;
  g[9][121] = TileType.RUNE_STAFF;
  g[9][123] = TileType.RUNE_BEORN;
  g[5][123] = TileType.RUNE_RADAGAST;
  g[9][126] = TileType.RUNE_ROHAN;
  placePipe(g, 132, 10, 12);
  g[9][136] = TileType.RUNE_BOW;
  g[5][136] = TileType.RUNE_ELENDIL;
  g[9][138] = TileType.RUNE_DURIN;
  g[5][138] = TileType.RUNE_LEMBAS;
  g[9][140] = TileType.RUNE_SHADOWFAX;
  g[5][140] = TileType.RUNE_SILMARIL;
  fillRect(g, 146, 8, 7, 1, TileType.BRIDGE);

  // Siege caltraps & burning pitch vents
  g[13][20] = TileType.VENT_BASE;
  g[12][38] = TileType.SPIKE_TRAP;
  g[12][72] = TileType.SPIKE_TRAP;
  g[13][128] = TileType.VENT_BASE;
  g[12][143] = TileType.SPIKE_TRAP;

  // Ascending Hornburg Keep Steps to Horn of Helm Hammerhand (goalX = 168)
  placeStairAsc(g, 160, 12, 2);
  fillRect(g, 162, 11, 13, 2, TileType.STONE_STEP);

  // Hornburg Armory Vault Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_DURIN;
  sub[6][8] = TileType.RUNE_BOW;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_SHADOWFAX;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) {
    subAreaCoins.push({ col: c, row: 8 });
  }

  return {
    id: 8,
    code: '1-9',
    name: "Helm's Deep",
    subtitle: 'Deeping Wall to the Hornburg',
    biome: 'HELMS_DEEP',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 360,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 80 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 168 * TILE_SIZE,
    castleX: 175 * TILE_SIZE,
    goalKind: 'HELMS_HORN',
    isBossStage: false,
    bossName: 'Uruk Siege Host',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      {
        col: 75,
        row: 10,
        targetX: 2 * TILE_SIZE,
        targetY: 9 * TILE_SIZE,
        toSubArea: true,
        direction: 'DOWN',
      },
      {
        col: 16,
        row: 10,
        targetX: 132 * TILE_SIZE + 8,
        targetY: 8 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        label: 'EXIT',
      },
      {
        col: 21,
        row: 10,
        targetX: 3 * TILE_SIZE,
        targetY: 11 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        targetStageIndex: 10,
        label: 'WARP 1-11',
      },
    ],
    platforms: [
      { col: 103, row: 11, widthCols: 3, endCol: 111, endRow: 10, speed: 78 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 20, row: 13, cycleOffset: 0 },
      { kind: 'SAW_BLADE', col: 30, row: 12, patrolCols: [28, 34], speed: 128 },
      { kind: 'TRAP_SPIKE', col: 67, row: 12, cycleOffset: 0.6 },
      { kind: 'SAW_BLADE', col: 91, row: 12, patrolCols: [88, 95], speed: 138 },
      { kind: 'TRAP_SPIKE', col: 116, row: 12, cycleOffset: 0.35 },
      { kind: 'FIRE_JET', col: 128, row: 13, cycleOffset: 0.9 },
      { kind: 'TRAP_SPIKE', col: 147, row: 12, cycleOffset: 1.2 },
    ],
    coins: [
      { col: 22, row: 7 },
      { col: 23, row: 7 },
      { col: 46, row: 9 },
      { col: 47, row: 9 },
      { col: 71, row: 3 },
      { col: 72, row: 3 },
      { col: 73, row: 3 },
      { col: 106, row: 5 },
      { col: 107, row: 5 },
      { col: 148, row: 6 },
      { col: 149, row: 6 },
      { col: 150, row: 6 },
    ],
    enemies: [
      { kind: 'URUK', col: 17, row: 12 },
      { kind: 'ARCHER', col: 24, row: 8, patrolCols: [21, 26] },
      { kind: 'GOBLIN', col: 26, row: 12 },
      { kind: 'URUK_BERSERKER', col: 29, row: 12, patrolCols: [25, 35] },
      { kind: 'URUK', col: 32, row: 12, patrolCols: [27, 36] },
      { kind: 'OLOG_HAI', col: 34, row: 12, patrolCols: [28, 41] },
      { kind: 'WARG_RIDER', col: 36, row: 12, patrolCols: [33, 43] },
      { kind: 'BOMBER_ORC', col: 42, row: 12, patrolCols: [38, 43] },
      { kind: 'LAVA_SPARK', col: 49, row: 13 },
      { kind: 'URUK', col: 60, row: 12 },
      { kind: 'ARCHER', col: 64, row: 8, patrolCols: [62, 66] },
      { kind: 'BOMBER_ORC', col: 69, row: 12, patrolCols: [63, 74] },
      { kind: 'ARCHER', col: 72, row: 4, patrolCols: [70, 74] },
      { kind: 'NAZGUL_BAT', col: 77, row: 6, patrolCols: [72, 83] },
      { kind: 'EASTERLING', col: 88, row: 12, patrolCols: [84, 94] },
      { kind: 'URUK', col: 92, row: 12, patrolCols: [87, 97] },
      { kind: 'TROLL', col: 98, row: 12, patrolCols: [92, 101] },
      { kind: 'CREBAIN', col: 100, row: 5, patrolCols: [92, 106] },
      { kind: 'LAVA_SPARK', col: 108, row: 13 },
      { kind: 'NAZGUL_BAT', col: 109, row: 5, patrolCols: [103, 113] },
      { kind: 'FELL_BEAST', col: 111, row: 4, patrolCols: [103, 114] },
      { kind: 'ARCHER', col: 120, row: 8, patrolCols: [118, 124] },
      { kind: 'BOMBER_ORC', col: 122, row: 12, patrolCols: [116, 126] },
      { kind: 'WARG_RIDER', col: 130, row: 12, patrolCols: [125, 136] },
      { kind: 'SPIDER', col: 132, row: 10 },
      { kind: 'RINGWRAITH', col: 136, row: 6, patrolCols: [126, 144] },
      { kind: 'CORSAIR', col: 141, row: 12, patrolCols: [137, 146] },
      { kind: 'CAVE_DRAKE', col: 145, row: 12, patrolCols: [140, 152] },
      { kind: 'TROLL', col: 148, row: 12, patrolCols: [142, 155] },
      { kind: 'OLOG_HAI', col: 150, row: 12, patrolCols: [144, 157] },
      { kind: 'TROLL', col: 153, row: 12, patrolCols: [146, 158] },
      { kind: 'URUK', col: 152, row: 12 },
      { kind: 'ARCHER', col: 150, row: 7, patrolCols: [146, 152] },
    ],
  };
}

function buildMinasTirithLevel(): LevelDefinition {
  const cols = 190;
  const g = createGrid(cols);

  // Pelennor siege-fire trenches
  fillRect(g, 46, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 46, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 104, 13, 13, 1, TileType.LAVA_TOP);
  fillRect(g, 104, 14, 13, 1, TileType.LAVA_FILL);

  // White City marble tiers & causeways
  fillRect(g, 0, 13, 46, 2, TileType.GROUND);
  fillRect(g, 56, 13, 48, 2, TileType.GROUND);
  fillRect(g, 117, 13, 73, 2, TileType.GROUND);

  // Lower First Circle Gate
  g[9][7] = TileType.RUNE_SILMARIL;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][13] = TileType.RUNE_ATHELAS;
  g[9][15] = TileType.RUNE_SHADOWFAX;
  g[5][15] = TileType.RUNE_RINGIL;
  g[9][17] = TileType.RUNE_CLOAK;
  fillRect(g, 21, 9, 5, 1, TileType.BRICK);
  g[9][22] = TileType.RUNE_STAFF;
  g[9][24] = TileType.RUNE_DURIN;
  g[9][36] = TileType.RUNE_STAR;
  g[9][41] = TileType.RUNE_MALLORN;
  g[5][41] = TileType.RUNE_BOMBADIL;
  g[9][44] = TileType.RUNE_AEGLOS;
  g[12][45] = TileType.BOUNCE_PAD;

  // Siege Fire Trench 1 (cols 46..55)
  fillRect(g, 47, 11, 4, 1, TileType.BRIDGE);
  fillRect(g, 52, 9, 3, 1, TileType.CRUMBLE_BRIDGE);

  // Mid Citadel Terraces
  g[9][60] = TileType.RUNE_BOW;
  g[9][62] = TileType.RUNE_ROCKET;
  g[5][62] = TileType.RUNE_HORN;
  g[9][64] = TileType.RUNE_THORIN_KEY;
  g[5][64] = TileType.RUNE_MANWE;
  g[9][68] = TileType.RUNE_NARSIL;
  g[5][68] = TileType.RUNE_NAUGLAMIR;
  placePipe(g, 70, 10, 12); // Secret pipe down to Citadel Treasury Vault!

  fillRect(g, 76, 5, 5, 1, TileType.BRICK);
  g[5][78] = TileType.RUNE_RING;

  // Checkpoint at col 82
  fillRect(g, 84, 9, 4, 1, TileType.STONE_STEP);
  g[9][84] = TileType.RUNE_MITHRIL;
  g[5][84] = TileType.RUNE_1UP;
  g[9][86] = TileType.MULTI_COIN_BRICK;
  g[9][95] = TileType.RUNE_EAGLE;
  g[5][95] = TileType.RUNE_EAGLE;
  g[9][99] = TileType.RUNE_ENT;
  g[9][100] = TileType.RUNE_ENT;
  g[9][101] = TileType.RUNE_PALANTIR;
  g[5][101] = TileType.RUNE_LUTHIEN;
  g[12][102] = TileType.BOUNCE_PAD;

  // Siege Fire Trench 2 (cols 104..116)
  fillRect(g, 108, 7, 5, 1, TileType.BRIDGE);

  // Sixth Circle & Court of the Fountain
  fillRect(g, 121, 9, 6, 1, TileType.BRICK);
  g[9][122] = TileType.RUNE_BLADE;
  g[9][124] = TileType.RUNE_PHIAL;
  g[5][124] = TileType.RUNE_PHIAL;
  g[9][126] = TileType.RUNE_BOOMERANG;
  g[5][126] = TileType.RUNE_FROST_ORB;
  g[9][129] = TileType.RUNE_ROHAN;
  g[5][129] = TileType.RUNE_SILMARIL;
  placePipe(g, 134, 10, 12);

  g[9][140] = TileType.RUNE_DURIN;
  g[5][140] = TileType.RUNE_GROND;
  g[9][142] = TileType.RUNE_SHADOWFAX;
  g[5][142] = TileType.RUNE_LEMBAS;
  g[9][144] = TileType.RUNE_MALLORN;
  g[5][144] = TileType.RUNE_AEGLOS;
  g[4][152] = TileType.RUNE_CLOAK;
  fillRect(g, 148, 8, 8, 1, TileType.STONE_STEP);

  // Siege fire vents & Morgul spikes
  g[13][19] = TileType.VENT_BASE;
  g[12][39] = TileType.SPIKE_TRAP;
  g[13][74] = TileType.VENT_BASE;
  g[12][97] = TileType.SPIKE_TRAP;
  g[13][130] = TileType.VENT_BASE;
  g[12][146] = TileType.SPIKE_TRAP;

  // Marble Promenade to the White Tree (goalX = 174)
  placeStairAsc(g, 165, 12, 3);
  fillRect(g, 168, 10, 14, 3, TileType.STONE_STEP);

  // Citadel Treasury Vault Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_MALLORN;
  sub[6][8] = TileType.RUNE_SHADOWFAX;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_HORN;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) {
    subAreaCoins.push({ col: c, row: 8 });
  }

  return {
    id: 9,
    code: '1-10',
    name: 'Minas Tirith',
    subtitle: 'Pelennor Gate to the White Tree',
    biome: 'MINAS_TIRITH',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 365,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 82 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 174 * TILE_SIZE,
    castleX: 181 * TILE_SIZE,
    goalKind: 'WHITE_TREE',
    isBossStage: false,
    bossName: 'Pelennor Siege Vanguard',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      {
        col: 70,
        row: 10,
        targetX: 2 * TILE_SIZE,
        targetY: 9 * TILE_SIZE,
        toSubArea: true,
        direction: 'DOWN',
      },
      {
        col: 16,
        row: 10,
        targetX: 134 * TILE_SIZE + 8,
        targetY: 8 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        label: 'EXIT',
      },
      {
        col: 21,
        row: 10,
        targetX: 3 * TILE_SIZE,
        targetY: 11 * TILE_SIZE,
        toSubArea: false,
        direction: 'DOWN',
        targetStageIndex: 11,
        label: 'WARP 1-12',
      },
    ],
    platforms: [
      { col: 105, row: 11, widthCols: 3, endCol: 114, endRow: 10, speed: 80 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 19, row: 13, cycleOffset: 0 },
      { kind: 'SAW_BLADE', col: 30, row: 12, patrolCols: [28, 34], speed: 132 },
      { kind: 'TRAP_SPIKE', col: 67, row: 12, cycleOffset: 0.5 },
      { kind: 'FIRE_JET', col: 74, row: 13, cycleOffset: 1.0 },
      { kind: 'SAW_BLADE', col: 90, row: 12, patrolCols: [87, 94], speed: 140 },
      { kind: 'TRAP_SPIKE', col: 119, row: 12, cycleOffset: 0.25 },
      { kind: 'FIRE_JET', col: 130, row: 13, cycleOffset: 0.45 },
      { kind: 'TRAP_SPIKE', col: 155, row: 12, cycleOffset: 1.1 },
    ],
    coins: [
      { col: 22, row: 7 },
      { col: 23, row: 7 },
      { col: 48, row: 9 },
      { col: 49, row: 9 },
      { col: 77, row: 3 },
      { col: 78, row: 3 },
      { col: 79, row: 3 },
      { col: 109, row: 5 },
      { col: 110, row: 5 },
      { col: 150, row: 6 },
      { col: 151, row: 6 },
      { col: 152, row: 6 },
    ],
    enemies: [
      { kind: 'URUK', col: 17, row: 12 },
      { kind: 'ARCHER', col: 23, row: 8, patrolCols: [21, 25] },
      { kind: 'CORSAIR', col: 28, row: 12, patrolCols: [24, 34] },
      { kind: 'HARADRIM', col: 30, row: 12, patrolCols: [25, 36] },
      { kind: 'WARG_RIDER', col: 32, row: 12, patrolCols: [27, 38] },
      { kind: 'EASTERLING', col: 37, row: 12, patrolCols: [33, 44] },
      { kind: 'BOMBER_ORC', col: 43, row: 12, patrolCols: [39, 45] },
      { kind: 'LAVA_SPARK', col: 51, row: 13 },
      { kind: 'URUK', col: 58, row: 12 },
      { kind: 'BOMBER_ORC', col: 66, row: 12, patrolCols: [60, 72] },
      { kind: 'SPIDER', col: 70, row: 10 },
      { kind: 'ARCHER', col: 78, row: 4, patrolCols: [76, 80] },
      { kind: 'RINGWRAITH', col: 79, row: 6, patrolCols: [73, 85] },
      { kind: 'URUK_BERSERKER', col: 88, row: 12, patrolCols: [84, 95] },
      { kind: 'URUK', col: 91, row: 12, patrolCols: [87, 96] },
      { kind: 'OLOG_HAI', col: 94, row: 12, patrolCols: [88, 100] },
      { kind: 'TROLL', col: 96, row: 12, patrolCols: [89, 102] },
      { kind: 'LAVA_SPARK', col: 111, row: 13 },
      { kind: 'NAZGUL_BAT', col: 110, row: 5, patrolCols: [104, 116] },
      { kind: 'FELL_BEAST', col: 113, row: 4, patrolCols: [104, 117] },
      { kind: 'ARCHER', col: 123, row: 8, patrolCols: [121, 126] },
      { kind: 'WARG_RIDER', col: 125, row: 12, patrolCols: [119, 132] },
      { kind: 'HARADRIM', col: 129, row: 12, patrolCols: [124, 136] },
      { kind: 'SPIDER', col: 134, row: 10 },
      { kind: 'BOMBER_ORC', col: 138, row: 12, patrolCols: [133, 145] },
      { kind: 'RINGWRAITH', col: 142, row: 6, patrolCols: [135, 149] },
      { kind: 'CAVE_DRAKE', col: 147, row: 12, patrolCols: [141, 155] },
      { kind: 'OLOG_HAI', col: 149, row: 12, patrolCols: [143, 157] },
      { kind: 'TROLL', col: 151, row: 12, patrolCols: [145, 159] },
      { kind: 'TROLL', col: 153, row: 12, patrolCols: [147, 160] },
      { kind: 'ARCHER', col: 151, row: 7, patrolCols: [148, 155] },
      { kind: 'URUK', col: 154, row: 12 },
      { kind: 'EASTERLING', col: 156, row: 12, patrolCols: [149, 161] },
      { kind: 'GOBLIN', col: 157, row: 12 },
      { kind: 'NAZGUL_BAT', col: 156, row: 5, patrolCols: [148, 162] },
      { kind: 'RINGWRAITH', col: 160, row: 6, patrolCols: [152, 164] },
    ],
  };
}

function buildCirithUngolLevel(): LevelDefinition {
  const cols = 186;
  const g = createGrid(cols);

  // Dark Morgul chasm abyss & Shelob's pit
  fillRect(g, 44, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 44, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 96, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 96, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 136, 13, 18, 1, TileType.LAVA_TOP);
  fillRect(g, 136, 14, 18, 1, TileType.LAVA_FILL);

  // Obsidian stair-cliffs & Morgul tower ground
  fillRect(g, 0, 13, 44, 2, TileType.GROUND);
  fillRect(g, 54, 13, 42, 2, TileType.GROUND);
  fillRect(g, 108, 13, 28, 2, TileType.GROUND);
  fillRect(g, 132, 11, 4, 2, TileType.STONE_STEP);

  // Shelob's Tunnel Entrance (early)
  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_PHIAL; // Starlight against Shelob's gloom!
  g[9][12] = TileType.RUNE_BLADE; // Sting glows fiercely!
  g[9][14] = TileType.RUNE_CLOAK;
  g[9][16] = TileType.RUNE_POWER;
  g[5][16] = TileType.RUNE_RINGIL;
  g[9][18] = TileType.RUNE_ATHELAS;
  fillRect(g, 21, 9, 6, 1, TileType.BRICK);
  g[9][22] = TileType.RUNE_AEGLOS;
  g[9][24] = TileType.RUNE_MIRROR;
  g[5][24] = TileType.RUNE_STAR;
  g[9][33] = TileType.RUNE_BOW;
  g[9][37] = TileType.RUNE_MALLORN;
  g[5][37] = TileType.RUNE_BEORN;
  g[12][42] = TileType.BOUNCE_PAD;

  // Gorge Bridge 1 (44..53)
  fillRect(g, 46, 11, 4, 1, TileType.BRIDGE);
  fillRect(g, 51, 9, 2, 1, TileType.CRUMBLE_BRIDGE);

  // Webbed Cavern Crossings (mid)
  g[9][57] = TileType.RUNE_DURIN;
  g[9][59] = TileType.RUNE_HORN;
  g[9][61] = TileType.RUNE_ROCKET;
  g[9][63] = TileType.RUNE_SHADOWFAX;
  fillRect(g, 66, 9, 5, 1, TileType.STONE_STEP);
  g[9][67] = TileType.RUNE_NARSIL;
  g[9][69] = TileType.MULTI_COIN_BRICK;
  g[5][68] = TileType.RUNE_RING;
  placePipe(g, 74, 10, 12); // Secret pipe to Tower Treasure Cell!
  g[9][78] = TileType.RUNE_ENT;
  g[9][79] = TileType.RUNE_ENT;
  g[5][78] = TileType.RUNE_1UP;

  // Checkpoint at col 84
  g[9][87] = TileType.RUNE_EAGLE;
  g[9][89] = TileType.RUNE_MITHRIL;
  g[9][91] = TileType.RUNE_RADAGAST;
  g[5][91] = TileType.RUNE_NAUGLAMIR;
  g[9][93] = TileType.RUNE_PALANTIR;
  g[12][95] = TileType.BOUNCE_PAD;

  // Morgul Abyss 2 (96..107)
  fillRect(g, 99, 7, 5, 1, TileType.BRIDGE);

  // Watchtower Bastion & Witch-king Bridge Approach (late)
  g[9][111] = TileType.RUNE_STAFF;
  g[9][113] = TileType.RUNE_ROHAN;
  g[9][115] = TileType.RUNE_NARSIL;
  g[5][115] = TileType.RUNE_LUTHIEN;
  g[5][113] = TileType.RUNE_PHIAL;
  placePipe(g, 118, 10, 12);
  g[9][122] = TileType.RUNE_CLOAK;
  g[9][124] = TileType.RUNE_AEGLOS;
  g[5][125] = TileType.RUNE_ELENDIL;
  g[9][126] = TileType.RUNE_LEMBAS;
  g[5][124] = TileType.RUNE_MITHRIL;
  g[5][126] = TileType.RUNE_PALANTIR;
  g[9][128] = TileType.RUNE_ROHAN;
  g[5][128] = TileType.RUNE_PHIAL;
  g[5][129] = TileType.RUNE_SILMARIL;

  // Web snares, Morgul spikes & magma vents
  g[12][28] = TileType.WEB_SNARE;
  g[12][29] = TileType.WEB_SNARE;
  g[12][39] = TileType.SPIKE_TRAP;
  g[13][31] = TileType.VENT_BASE;
  g[12][71] = TileType.SPIKE_TRAP;
  g[13][81] = TileType.VENT_BASE;
  g[12][116] = TileType.SPIKE_TRAP;
  g[12][128] = TileType.SPIKE_TRAP;
  g[13][130] = TileType.VENT_BASE;

  // THE MORGUL BRIDGE OF CIRITH UNGOL (cols 136..153 at row 11) — Witch-king Awaits!
  fillRect(g, 136, 11, 18, 1, TileType.BOSS_BRIDGE);
  fillRect(g, 141, 6, 7, 1, TileType.STONE_STEP);
  g[10][155] = TileType.AXE_LEVER;
  fillRect(g, 154, 11, 32, 4, TileType.GROUND);

  // Cirith Ungol Watchtower Vault Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_PHIAL;
  sub[6][8] = TileType.RUNE_NARSIL;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_ROHAN;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 10,
    code: '1-11',
    name: 'Cirith Ungol',
    subtitle: 'Shelob’s Lair to Morgul Watchtower',
    biome: 'CIRITH_UNGOL',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 365,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 84 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 169 * TILE_SIZE,
    castleX: 177 * TILE_SIZE,
    goalKind: 'SHELOB_LAIR',
    isBossStage: true,
    bossName: 'Witch-king of Angmar',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 74, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 118 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 11, label: 'WARP 1-12' },
    ],
    platforms: [
      { col: 97, row: 11, widthCols: 3, endCol: 105, endRow: 10, speed: 82 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 24, row: 12, patrolCols: [21, 27], speed: 138 },
      { kind: 'FIRE_JET', col: 31, row: 13, cycleOffset: 0 },
      { kind: 'TRAP_SPIKE', col: 64, row: 12, cycleOffset: 0.6 },
      { kind: 'FIRE_JET', col: 81, row: 13, cycleOffset: 1.0 },
      { kind: 'SAW_BLADE', col: 90, row: 12, patrolCols: [86, 94], speed: 144 },
      { kind: 'TRAP_SPIKE', col: 114, row: 12, cycleOffset: 0.35 },
      { kind: 'TRAP_SPIKE', col: 123, row: 12, cycleOffset: 0.9 },
      { kind: 'FIRE_JET', col: 130, row: 13, cycleOffset: 0.45 },
    ],
    coins: [
      { col: 22, row: 7 }, { col: 23, row: 7 },
      { col: 47, row: 9 }, { col: 48, row: 9 },
      { col: 100, row: 5 }, { col: 101, row: 5 },
      { col: 143, row: 4 }, { col: 144, row: 4 }, { col: 145, row: 4 },
    ],
    enemies: [
      { kind: 'URUK', col: 17, row: 12 },
      { kind: 'ARCHER', col: 23, row: 8, patrolCols: [21, 26] },
      { kind: 'SPIDER', col: 28, row: 11 },
      { kind: 'GIANT_SPIDER', col: 30, row: 12, patrolCols: [25, 36] },
      { kind: 'URUK_BERSERKER', col: 32, row: 12, patrolCols: [27, 38] },
      { kind: 'CORSAIR', col: 36, row: 12, patrolCols: [32, 42] },
      { kind: 'LAVA_SPARK', col: 49, row: 13 },
      { kind: 'NAZGUL_BAT', col: 49, row: 6, patrolCols: [44, 53] },
      { kind: 'EASTERLING', col: 58, row: 12, patrolCols: [55, 64] },
      { kind: 'BOMBER_ORC', col: 62, row: 12, patrolCols: [56, 68] },
      { kind: 'ARCHER', col: 68, row: 8, patrolCols: [66, 70] },
      { kind: 'SPIDER', col: 74, row: 10 },
      { kind: 'WARG_RIDER', col: 78, row: 12, patrolCols: [72, 83] },
      { kind: 'GIANT_SPIDER', col: 80, row: 12, patrolCols: [75, 86] },
      { kind: 'CAVE_DRAKE', col: 82, row: 12, patrolCols: [76, 86] },
      { kind: 'TROLL', col: 88, row: 12, patrolCols: [84, 94] },
      { kind: 'BARROW_WIGHT', col: 90, row: 10, patrolCols: [84, 95] },
      { kind: 'RINGWRAITH', col: 91, row: 6, patrolCols: [83, 96] },
      { kind: 'LAVA_SPARK', col: 102, row: 13 },
      { kind: 'NAZGUL_BAT', col: 101, row: 5, patrolCols: [96, 107] },
      { kind: 'FELL_BEAST', col: 104, row: 4, patrolCols: [96, 108] },
      { kind: 'URUK_BERSERKER', col: 112, row: 12, patrolCols: [109, 117] },
      { kind: 'BOMBER_ORC', col: 115, row: 12, patrolCols: [110, 121] },
      { kind: 'SPIDER', col: 118, row: 10 },
      { kind: 'EASTERLING', col: 121, row: 12, patrolCols: [117, 127] },
      { kind: 'CORSAIR', col: 124, row: 12, patrolCols: [120, 130] },
      { kind: 'ARCHER', col: 123, row: 12, patrolCols: [120, 127] },
      { kind: 'OLOG_HAI', col: 126, row: 12, patrolCols: [120, 132] },
      { kind: 'CAVE_DRAKE', col: 127, row: 12, patrolCols: [122, 133] },
      { kind: 'TROLL', col: 129, row: 12, patrolCols: [124, 134] },
      { kind: 'WARG_RIDER', col: 131, row: 12, patrolCols: [125, 134] },
      { kind: 'FELL_BEAST', col: 132, row: 5, patrolCols: [123, 137] },
      { kind: 'RINGWRAITH', col: 134, row: 6, patrolCols: [124, 136] },
      { kind: 'LAVA_SPARK', col: 139, row: 13 },
      { kind: 'LAVA_SPARK', col: 150, row: 13 },
      { kind: 'WITCH_KING', col: 147, row: 8, patrolCols: [137, 152] },
    ],
  };
}

function buildMordorLevel(): LevelDefinition {
  const cols = 174;
  const g = createGrid(cols);

  // Fill bottom lava pool across gaps
  fillRect(g, 0, 13, cols, 1, TileType.LAVA_TOP);
  fillRect(g, 0, 14, cols, 1, TileType.LAVA_FILL);

  // Solid obsidian islands
  fillRect(g, 0, 13, 24, 2, TileType.GROUND);
  fillRect(g, 28, 13, 18, 2, TileType.GROUND);
  fillRect(g, 58, 13, 20, 2, TileType.GROUND);
  fillRect(g, 81, 13, 24, 2, TileType.GROUND);
  fillRect(g, 115, 13, 19, 2, TileType.GROUND);

  // Stepping stone bridges over lava
  fillRect(g, 24, 11, 3, 1, TileType.BRIDGE);
  fillRect(g, 48, 10, 4, 1, TileType.BRIDGE);
  fillRect(g, 53, 8, 4, 1, TileType.BRIDGE);

  // Opening power-up & blocks
  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_POWER;
  g[9][12] = TileType.RUNE_ATHELAS;
  g[9][14] = TileType.BRICK;
  g[9][15] = TileType.RUNE_BOMBADIL;
  g[5][15] = TileType.RUNE_THORIN_KEY;
  g[9][16] = TileType.RUNE_EAGLE; // Great Eagle Feather!
  g[9][17] = TileType.RUNE_EAGLE;
  g[9][19] = TileType.RUNE_BOW;
  g[5][19] = TileType.RUNE_RINGIL;
  g[9][21] = TileType.RUNE_CLOAK;
  g[12][23] = TileType.BOUNCE_PAD;

  // Obsidian wall obstacle
  g[8][31] = TileType.RUNE_MALLORN;
  fillRect(g, 33, 10, 2, 3, TileType.STONE_STEP);
  g[8][35] = TileType.RUNE_LEMBAS;
  g[8][37] = TileType.RUNE_STAR;
  g[8][39] = TileType.RUNE_POWER;
  g[5][39] = TileType.RUNE_MANWE;
  g[8][41] = TileType.RUNE_ROCKET;
  g[8][42] = TileType.RUNE_ROCKET;
  g[8][44] = TileType.RUNE_AEGLOS;

  // Mid-section obsidian battlements
  fillRect(g, 62, 9, 5, 1, TileType.STONE_STEP);
  g[9][63] = TileType.RUNE_DURIN;
  g[9][65] = TileType.RUNE_SHADOWFAX;
  g[5][62] = TileType.RUNE_BLADE;
  g[5][64] = TileType.RUNE_RING; // One Ring before the big push!
  g[5][66] = TileType.RUNE_HORN;
  g[9][68] = TileType.RUNE_NARSIL;
  g[5][68] = TileType.RUNE_NAUGLAMIR;
  placePipe(g, 72, 10, 12);

  // Checkpoint at col 83
  fillRect(g, 88, 9, 5, 1, TileType.BRICK);
  g[9][88] = TileType.RUNE_PHIAL;
  g[9][89] = TileType.RUNE_BOOMERANG;
  g[9][90] = TileType.MULTI_COIN_BRICK;
  g[5][90] = TileType.RUNE_1UP;
  g[9][91] = TileType.RUNE_PHIAL;
  g[9][92] = TileType.RUNE_FROST_ORB;
  g[9][94] = TileType.RUNE_PALANTIR;
  g[5][94] = TileType.RUNE_LUTHIEN;
  fillRect(g, 96, 8, 4, 1, TileType.CRUMBLE_BRIDGE);
  g[12][104] = TileType.BOUNCE_PAD;

  // Mount Doom Morgul-Spikes & Volcanic Magma Vent Fissures
  g[13][14] = TileType.VENT_BASE;
  g[12][20] = TileType.SPIKE_TRAP;
  g[12][61] = TileType.SPIKE_TRAP;
  g[13][68] = TileType.VENT_BASE;
  g[13][94] = TileType.VENT_BASE;
  g[12][102] = TileType.SPIKE_TRAP;
  g[12][117] = TileType.SPIKE_TRAP;
  g[13][125] = TileType.VENT_BASE;

  // Approach to Sammath Naur Bridge
  g[9][118] = TileType.RUNE_ROHAN;
  g[5][118] = TileType.RUNE_GROND;
  fillRect(g, 120, 9, 5, 1, TileType.STONE_STEP);
  g[9][120] = TileType.RUNE_BLADE;
  g[9][121] = TileType.RUNE_STAFF;
  g[5][121] = TileType.RUNE_BOW;
  g[9][122] = TileType.RUNE_BLADE; // Anduril Flame of the West!
  g[5][123] = TileType.RUNE_DURIN;
  g[9][124] = TileType.RUNE_MITHRIL;
  g[5][124] = TileType.RUNE_SILMARIL;
  g[9][126] = TileType.RUNE_MITHRIL; // Mithril Armor for the Sauron duel!
  g[5][126] = TileType.RUNE_LEMBAS;
  g[9][127] = TileType.RUNE_ENT; // Paired Ent-draught Surge!
  g[9][128] = TileType.RUNE_ENT; // Ent-draught Surge!
  g[5][128] = TileType.RUNE_NARSIL;
  fillRect(g, 130, 11, 4, 2, TileType.STONE_STEP);

  // THE BRIDGE OF MOUNT DOOM (cols 136..153 at row 11, over lava)
  fillRect(g, 136, 11, 18, 1, TileType.BOSS_BRIDGE);
  fillRect(g, 141, 6, 7, 1, TileType.STONE_STEP);
  // Glowing Elven Rune Lever / Axe at Crack of Doom
  g[10][155] = TileType.AXE_LEVER;
  fillRect(g, 154, 11, 13, 4, TileType.GROUND);
  // Sammath Naur Obsidian Far Wall beyond the Crack of Doom chasm (cols 167..171)
  fillRect(g, 172, 9, 2, 6, TileType.GROUND);

  return {
    id: 11,
    code: '1-12',
    name: 'Mount Doom',
    subtitle: 'Black Gate to the Crack of Doom',
    biome: 'MORDOR',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 380,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 83 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 164 * TILE_SIZE,
    castleX: 168 * TILE_SIZE,
    goalKind: 'MORDOR_RING',
    isBossStage: true,
    isFinalStage: false,
    bossName: 'Sauron · The Dark Lord',
    tiles: g,
    platforms: [
      { col: 106, row: 11, widthCols: 3, endCol: 112, endRow: 10, speed: 78 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 14, row: 13, cycleOffset: 0 },
      { kind: 'SAW_BLADE', col: 38, row: 12, patrolCols: [35, 43], speed: 144 },
      { kind: 'TRAP_SPIKE', col: 43, row: 12, cycleOffset: 0.7 },
      { kind: 'FIRE_JET', col: 68, row: 13, cycleOffset: 1.4 },
      { kind: 'TRAP_SPIKE', col: 86, row: 12, cycleOffset: 0.3 },
      { kind: 'FIRE_JET', col: 94, row: 13, cycleOffset: 0.95 },
      { kind: 'SAW_BLADE', col: 99, row: 12, patrolCols: [95, 102], speed: 148 },
      { kind: 'TRAP_SPIKE', col: 118, row: 12, cycleOffset: 1.15 },
      { kind: 'FIRE_JET', col: 125, row: 13, cycleOffset: 0.4 },
      { kind: 'TRAP_SPIKE', col: 131, row: 10, cycleOffset: 0.8 },
    ],
    coins: [
      { col: 25, row: 9 },
      { col: 49, row: 8 },
      { col: 50, row: 8 },
      { col: 54, row: 6 },
      { col: 55, row: 6 },
      { col: 97, row: 6 },
      { col: 98, row: 6 },
      { col: 143, row: 4 },
      { col: 144, row: 4 },
      { col: 145, row: 4 },
    ],
    enemies: [
      { kind: 'GOBLIN', col: 18, row: 12 },
      { kind: 'URUK', col: 20, row: 12 },
      { kind: 'LAVA_SPARK', col: 26, row: 13 },
      { kind: 'EASTERLING', col: 30, row: 12, patrolCols: [28, 35] },
      { kind: 'HARADRIM', col: 31, row: 12, patrolCols: [28, 32] },
      { kind: 'WARG_RIDER', col: 36, row: 12, patrolCols: [30, 44] },
      { kind: 'URUK', col: 38, row: 12 },
      { kind: 'ARCHER', col: 39, row: 12, patrolCols: [36, 42] },
      { kind: 'URUK_BERSERKER', col: 41, row: 12, patrolCols: [36, 45] },
      { kind: 'LAVA_SPARK', col: 47, row: 13 },
      { kind: 'LAVA_SPARK', col: 52, row: 13 },
      { kind: 'CORSAIR', col: 60, row: 12, patrolCols: [58, 66] },
      { kind: 'ARCHER', col: 64, row: 8, patrolCols: [62, 66] },
      { kind: 'BOMBER_ORC', col: 65, row: 12, patrolCols: [59, 71] },
      { kind: 'NAZGUL_BAT', col: 65, row: 6, patrolCols: [60, 71] },
      { kind: 'FELL_BEAST', col: 70, row: 4, patrolCols: [60, 76] },
      { kind: 'SPIDER', col: 72, row: 10 },
      { kind: 'CAVE_DRAKE', col: 75, row: 12, patrolCols: [69, 77] },
      { kind: 'LAVA_SPARK', col: 79, row: 13 },
      { kind: 'EASTERLING', col: 86, row: 12, patrolCols: [82, 92] },
      { kind: 'ARCHER', col: 90, row: 8, patrolCols: [88, 92] },
      { kind: 'OLOG_HAI', col: 89, row: 12, patrolCols: [83, 97] },
      { kind: 'TROLL', col: 92, row: 12, patrolCols: [85, 102] },
      { kind: 'BOMBER_ORC', col: 96, row: 12, patrolCols: [90, 102] },
      { kind: 'URUK', col: 100, row: 12 },
      { kind: 'NAZGUL_BAT', col: 109, row: 6, patrolCols: [104, 114] },
      { kind: 'FELL_BEAST', col: 112, row: 4, patrolCols: [105, 116] },
      { kind: 'URUK_BERSERKER', col: 118, row: 12, patrolCols: [115, 125] },
      { kind: 'HARADRIM', col: 120, row: 12, patrolCols: [115, 127] },
      { kind: 'ARCHER', col: 122, row: 8, patrolCols: [120, 124] },
      { kind: 'RINGWRAITH', col: 123, row: 6, patrolCols: [117, 130] },
      { kind: 'WARG_RIDER', col: 126, row: 12, patrolCols: [119, 131] },
      { kind: 'CAVE_DRAKE', col: 124, row: 12, patrolCols: [119, 130] },
      { kind: 'OLOG_HAI', col: 127, row: 12, patrolCols: [121, 132] },
      { kind: 'GOBLIN', col: 122, row: 12 },
      { kind: 'URUK', col: 129, row: 12 },
      { kind: 'LAVA_SPARK', col: 135, row: 13 },
      { kind: 'SAURON', col: 147, row: 8, patrolCols: [137, 152] },
    ],
  };
}

function buildDoriathLevel(): LevelDefinition {
  const cols = 188;
  const g = createGrid(cols);

  // Enchanted Sirion & Esgalduin silver-water crossings
  fillRect(g, 46, 13, 9, 1, TileType.LAVA_TOP);
  fillRect(g, 46, 14, 9, 1, TileType.LAVA_FILL);
  fillRect(g, 98, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 98, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 136, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 136, 14, 10, 1, TileType.LAVA_FILL);

  // Starlit beechwood glades of Neldoreth & Region
  fillRect(g, 0, 13, 46, 2, TileType.GROUND);
  fillRect(g, 55, 13, 43, 2, TileType.GROUND);
  fillRect(g, 110, 13, 26, 2, TileType.GROUND);
  fillRect(g, 146, 13, 17, 2, TileType.GROUND);

  // Early Girdle of Melian Entrance (cols 0..62)
  g[9][7] = TileType.RUNE_LUTHIEN;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_SILMARIL;
  g[9][13] = TileType.RUNE_RINGIL;
  g[9][15] = TileType.RUNE_POWER;
  g[9][17] = TileType.RUNE_ATHELAS;
  fillRect(g, 20, 9, 6, 1, TileType.BRICK);
  g[9][21] = TileType.RUNE_BOW;
  g[9][23] = TileType.RUNE_CLOAK;
  g[9][25] = TileType.RUNE_MIRROR;
  g[5][23] = TileType.RUNE_BEORN;
  g[9][33] = TileType.RUNE_STAR;
  g[9][37] = TileType.RUNE_NAUGLAMIR;
  g[12][43] = TileType.BOUNCE_PAD;

  // Esgalduin Crossing 1 (46..54)
  fillRect(g, 48, 11, 5, 1, TileType.BRIDGE);

  // Hidden Starlight Canopy & Werewolf March (mid: cols 63..124)
  g[9][58] = TileType.RUNE_DURIN;
  g[9][60] = TileType.RUNE_HORN;
  g[9][64] = TileType.RUNE_ROCKET;
  g[9][66] = TileType.RUNE_MALLORN;
  fillRect(g, 68, 9, 5, 1, TileType.STONE_STEP);
  g[9][69] = TileType.RUNE_BLADE;
  g[9][71] = TileType.MULTI_COIN_BRICK;
  g[5][70] = TileType.RUNE_RING;
  placePipe(g, 76, 10, 12); // Secret pipe to Thousand Caves Vault
  g[9][80] = TileType.RUNE_ENT;
  g[9][81] = TileType.RUNE_ENT;
  g[9][84] = TileType.RUNE_EAGLE;
  g[5][84] = TileType.RUNE_1UP;
  g[9][88] = TileType.RUNE_SHADOWFAX;
  g[9][92] = TileType.RUNE_AEGLOS;
  g[12][95] = TileType.BOUNCE_PAD;

  // Esgalduin Crossing 2 (98..109)
  fillRect(g, 100, 8, 5, 1, TileType.CRUMBLE_BRIDGE);

  // Checkpoint at col 112 + Gates of Menegroth
  g[9][115] = TileType.RUNE_MITHRIL;
  g[9][117] = TileType.RUNE_RADAGAST;
  g[9][119] = TileType.RUNE_NARSIL;
  g[5][117] = TileType.RUNE_PHIAL;
  g[9][122] = TileType.RUNE_STAFF;
  g[9][124] = TileType.RUNE_PALANTIR;
  g[12][134] = TileType.BOUNCE_PAD;

  // River Gorge 3 (136..145)
  fillRect(g, 138, 7, 5, 1, TileType.BRIDGE);

  // Menegroth Starlit Causeway (late: cols 125..187)
  g[9][127] = TileType.RUNE_ROHAN;
  g[9][130] = TileType.RUNE_LEMBAS;
  g[5][129] = TileType.RUNE_NAUGLAMIR;
  g[9][148] = TileType.RUNE_SILMARIL;
  g[9][150] = TileType.RUNE_RINGIL;
  g[5][149] = TileType.RUNE_ELENDIL;
  g[9][153] = TileType.RUNE_LUTHIEN;
  placePipe(g, 156, 10, 12);
  fillRect(g, 159, 8, 4, 1, TileType.BRIDGE);

  // Nan Dungortheb snares & thorns
  g[12][19] = TileType.WEB_SNARE;
  g[12][20] = TileType.WEB_SNARE;
  g[12][35] = TileType.SPIKE_TRAP;
  g[13][63] = TileType.VENT_BASE;
  g[12][74] = TileType.SPIKE_TRAP;
  g[12][126] = TileType.SPIKE_TRAP;
  g[13][147] = TileType.VENT_BASE;
  g[12][155] = TileType.SPIKE_TRAP;

  // Menegroth Bridge & Melian's Girdle Sanctum (row 12 GROUND for MELIAN_GIRDLE floorY = 12 * TILE_SIZE)
  placeStairAsc(g, 162, 12, 1);
  fillRect(g, 163, 12, 25, 3, TileType.GROUND);

  // Menegroth Thousand Caves Vault (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_SILMARIL;
  sub[6][8] = TileType.RUNE_NAUGLAMIR;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_LUTHIEN;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 16,
    code: '1-17',
    name: 'Doriath',
    subtitle: 'Girdle of Melian to Menegroth',
    biome: 'DORIATH',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 380,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 112 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 174 * TILE_SIZE,
    castleX: 180 * TILE_SIZE,
    goalKind: 'MELIAN_GIRDLE',
    isBossStage: false,
    bossName: 'Carcharoth’s Pack',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 76, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 156 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 18, label: 'WARP 1-19' },
    ],
    platforms: [
      { col: 100, row: 11, widthCols: 3, endCol: 108, endRow: 11, speed: 82 },
      { col: 137, row: 11, widthCols: 3, endCol: 143, endRow: 10, speed: 84 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 29, row: 12, patrolCols: [26, 33], speed: 142 },
      { kind: 'TRAP_SPIKE', col: 40, row: 12, cycleOffset: 0.3 },
      { kind: 'FIRE_JET', col: 63, row: 13, cycleOffset: 0.0 },
      { kind: 'SAW_BLADE', col: 79, row: 12, patrolCols: [78, 86], speed: 146 },
      { kind: 'TRAP_SPIKE', col: 90, row: 12, cycleOffset: 0.7 },
      { kind: 'SAW_BLADE', col: 120, row: 12, patrolCols: [116, 124], speed: 148 },
      { kind: 'TRAP_SPIKE', col: 131, row: 12, cycleOffset: 0.45 },
      { kind: 'FIRE_JET', col: 147, row: 13, cycleOffset: 0.85 },
      { kind: 'SAW_BLADE', col: 152, row: 12, patrolCols: [149, 155], speed: 150 },
      { kind: 'TRAP_SPIKE', col: 160, row: 12, cycleOffset: 1.1 },
    ],
    coins: [
      { col: 22, row: 7 }, { col: 24, row: 7 },
      { col: 49, row: 9 }, { col: 50, row: 9 },
      { col: 101, row: 6 }, { col: 102, row: 6 },
      { col: 139, row: 5 }, { col: 140, row: 5 },
      { col: 160, row: 6 }, { col: 161, row: 6 },
    ],
    enemies: [
      { kind: 'WEREWOLF', col: 18, row: 12, patrolCols: [14, 24] },
      { kind: 'HUORN', col: 20, row: 12, patrolCols: [15, 25] },
      { kind: 'ARCHER', col: 22, row: 8, patrolCols: [20, 25] },
      { kind: 'UNGOLIANT_SPAWN', col: 28, row: 12, patrolCols: [24, 34] },
      { kind: 'GIANT_SPIDER', col: 32, row: 12, patrolCols: [27, 38] },
      { kind: 'VAMPIRE_BAT', col: 36, row: 6, patrolCols: [30, 44] },
      { kind: 'URUK', col: 41, row: 12 },
      { kind: 'NAZGUL_BAT', col: 49, row: 6, patrolCols: [46, 54] },
      { kind: 'WEREWOLF', col: 59, row: 12, patrolCols: [56, 65] },
      { kind: 'BOMBER_ORC', col: 64, row: 12, patrolCols: [58, 70] },
      { kind: 'ARCHER', col: 70, row: 8, patrolCols: [68, 72] },
      { kind: 'SPIDER', col: 76, row: 10 },
      { kind: 'UNGOLIANT_SPAWN', col: 78, row: 12, patrolCols: [73, 85] },
      { kind: 'VAMPIRE_BAT', col: 84, row: 4, patrolCols: [77, 91] },
      { kind: 'TROLL', col: 89, row: 12, patrolCols: [83, 95] },
      { kind: 'STONE_TROLL', col: 91, row: 12, patrolCols: [85, 97] },
      { kind: 'WARG_RIDER', col: 93, row: 12, patrolCols: [87, 97] },
      { kind: 'RINGWRAITH', col: 95, row: 6, patrolCols: [87, 98] },
      { kind: 'VAMPIRE_BAT', col: 103, row: 5, patrolCols: [98, 109] },
      { kind: 'FELL_BEAST', col: 106, row: 4, patrolCols: [98, 110] },
      { kind: 'WEREWOLF', col: 116, row: 12, patrolCols: [112, 122] },
      { kind: 'BARROW_WIGHT', col: 118, row: 10, patrolCols: [113, 124] },
      { kind: 'URUK_BERSERKER', col: 120, row: 12, patrolCols: [114, 126] },
      { kind: 'UNGOLIANT_SPAWN', col: 124, row: 12, patrolCols: [118, 130] },
      { kind: 'CAVE_DRAKE', col: 128, row: 12, patrolCols: [122, 134] },
      { kind: 'VAMPIRE_BAT', col: 129, row: 4, patrolCols: [120, 135] },
      { kind: 'COLD_DRAKE', col: 132, row: 12, patrolCols: [125, 135] },
      { kind: 'FELL_BEAST', col: 140, row: 4, patrolCols: [136, 145] },
      { kind: 'WEREWOLF', col: 149, row: 12, patrolCols: [146, 155] },
      { kind: 'BOMBER_ORC', col: 151, row: 12, patrolCols: [147, 156] },
      { kind: 'SPIDER', col: 156, row: 10 },
      { kind: 'UNGOLIANT_SPAWN', col: 158, row: 12, patrolCols: [152, 162] },
      { kind: 'COLD_DRAKE', col: 160, row: 12, patrolCols: [153, 162] },
      { kind: 'TROLL', col: 161, row: 12, patrolCols: [155, 162] },
      { kind: 'RINGWRAITH', col: 159, row: 6, patrolCols: [150, 165] },
      { kind: 'VAMPIRE_BAT', col: 164, row: 5, patrolCols: [154, 168] },
      { kind: 'WEREWOLF', col: 166, row: 11, patrolCols: [163, 171] },
      { kind: 'EASTERLING', col: 168, row: 11, patrolCols: [163, 172] },
      { kind: 'CORSAIR', col: 170, row: 11, patrolCols: [164, 173] },
    ],
  };
}

function buildGondolinLevel(): LevelDefinition {
  const cols = 188;
  const g = createGrid(cols);

  // Dragon-fire & shattered marble aqueduct pits
  fillRect(g, 46, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 46, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 98, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 98, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 136, 13, 18, 1, TileType.LAVA_TOP);
  fillRect(g, 136, 14, 18, 1, TileType.LAVA_FILL);

  // Gleaming White Gondolin terraces
  fillRect(g, 0, 13, 46, 2, TileType.GROUND);
  fillRect(g, 56, 13, 42, 2, TileType.GROUND);
  fillRect(g, 110, 13, 26, 2, TileType.GROUND);
  fillRect(g, 132, 11, 4, 2, TileType.STONE_STEP);

  // Outer Gates & Square of the Fountain (early: 0..62)
  g[9][7] = TileType.RUNE_RINGIL;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_SILMARIL;
  g[9][13] = TileType.RUNE_POWER;
  g[9][15] = TileType.RUNE_ATHELAS;
  fillRect(g, 19, 9, 6, 1, TileType.STONE_STEP);
  g[9][20] = TileType.RUNE_BOMBADIL;
  g[9][22] = TileType.RUNE_CLOAK;
  g[9][24] = TileType.RUNE_THORIN_KEY;
  g[5][22] = TileType.RUNE_BOW;
  g[9][30] = TileType.RUNE_AEGLOS;
  g[9][34] = TileType.RUNE_STAR;
  g[9][38] = TileType.RUNE_MALLORN;
  g[12][44] = TileType.BOUNCE_PAD;

  // Aqueduct Chasm 1 (46..55)
  fillRect(g, 48, 11, 4, 1, TileType.BRIDGE);
  fillRect(g, 53, 9, 2, 1, TileType.CRUMBLE_BRIDGE);

  // Plaza of the Seven Names (mid: 63..124)
  g[9][59] = TileType.RUNE_DURIN;
  g[9][61] = TileType.RUNE_HORN;
  g[9][64] = TileType.RUNE_ROCKET;
  g[9][66] = TileType.RUNE_SHADOWFAX;
  fillRect(g, 68, 9, 5, 1, TileType.BRICK);
  g[9][69] = TileType.RUNE_BLADE;
  g[9][71] = TileType.MULTI_COIN_BRICK;
  g[5][70] = TileType.RUNE_RING;
  placePipe(g, 76, 10, 12);
  g[9][80] = TileType.RUNE_ENT;
  g[9][81] = TileType.RUNE_ENT;
  g[5][80] = TileType.RUNE_1UP;
  g[9][85] = TileType.RUNE_NAUGLAMIR;
  g[9][89] = TileType.RUNE_EAGLE;
  g[9][93] = TileType.RUNE_NARSIL;
  g[12][96] = TileType.BOUNCE_PAD;

  // Aqueduct Chasm 2 (98..109)
  fillRect(g, 101, 7, 5, 1, TileType.BRIDGE);

  // Checkpoint at col 112 + Tower of the King Approach
  g[9][115] = TileType.RUNE_MITHRIL;
  g[9][117] = TileType.RUNE_MANWE;
  g[9][119] = TileType.RUNE_PHIAL;
  g[5][117] = TileType.RUNE_LUTHIEN;
  g[9][121] = TileType.RUNE_STAFF;
  placePipe(g, 124, 10, 12);

  // Late Siege Battery before Gothmog's Bridge (126..134)
  g[9][127] = TileType.RUNE_PALANTIR;
  g[9][129] = TileType.RUNE_ROHAN;
  g[5][127] = TileType.RUNE_SILMARIL;
  g[5][129] = TileType.RUNE_RINGIL;
  g[9][131] = TileType.RUNE_LEMBAS;
  g[5][131] = TileType.RUNE_BOOMERANG;

  // Siege traps & dragon-fire vents
  g[13][17] = TileType.VENT_BASE;
  g[12][28] = TileType.SPIKE_TRAP;
  g[12][62] = TileType.SPIKE_TRAP;
  g[13][83] = TileType.VENT_BASE;
  g[12][114] = TileType.SPIKE_TRAP;
  g[12][122] = TileType.SPIKE_TRAP;
  g[13][126] = TileType.VENT_BASE;
  g[12][130] = TileType.SPIKE_TRAP;

  // BRIDGE OF THE KING'S SQUARE (cols 136..153 at row 11) — Gothmog Awaits!
  fillRect(g, 136, 11, 18, 1, TileType.BOSS_BRIDGE);
  fillRect(g, 141, 6, 7, 1, TileType.STONE_STEP);
  g[10][155] = TileType.AXE_LEVER;
  fillRect(g, 154, 11, 34, 4, TileType.GROUND);

  // Secret Way Vault Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_RINGIL;
  sub[6][8] = TileType.RUNE_FROST_ORB;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_SILMARIL;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 17,
    code: '1-18',
    name: 'Gondolin',
    subtitle: 'Seven Gates to the King’s Square',
    biome: 'GONDOLIN',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 380,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 112 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 170 * TILE_SIZE,
    castleX: 177 * TILE_SIZE,
    goalKind: 'GONDOLIN_FOUNTAIN',
    isBossStage: true,
    bossName: 'Gothmog · Lord of Balrogs',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 76, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 124 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 19, label: 'WARP 1-20' },
    ],
    platforms: [
      { col: 99, row: 11, widthCols: 3, endCol: 107, endRow: 10, speed: 84 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 17, row: 13, cycleOffset: 0.0 },
      { kind: 'SAW_BLADE', col: 27, row: 12, patrolCols: [25, 32], speed: 144 },
      { kind: 'TRAP_SPIKE', col: 41, row: 12, cycleOffset: 0.5 },
      { kind: 'SAW_BLADE', col: 65, row: 12, patrolCols: [62, 69], speed: 146 },
      { kind: 'FIRE_JET', col: 83, row: 13, cycleOffset: 0.9 },
      { kind: 'TRAP_SPIKE', col: 88, row: 12, cycleOffset: 0.2 },
      { kind: 'SAW_BLADE', col: 92, row: 12, patrolCols: [89, 95], speed: 148 },
      { kind: 'TRAP_SPIKE', col: 118, row: 12, cycleOffset: 0.7 },
      { kind: 'FIRE_JET', col: 126, row: 13, cycleOffset: 0.4 },
      { kind: 'TRAP_SPIKE', col: 129, row: 12, cycleOffset: 1.1 },
      { kind: 'TRAP_SPIKE', col: 133, row: 10, cycleOffset: 0.8 },
    ],
    coins: [
      { col: 21, row: 7 }, { col: 23, row: 7 },
      { col: 49, row: 9 }, { col: 50, row: 9 },
      { col: 102, row: 5 }, { col: 103, row: 5 },
      { col: 143, row: 4 }, { col: 144, row: 4 }, { col: 145, row: 4 },
    ],
    enemies: [
      { kind: 'URUK_BERSERKER', col: 18, row: 12, patrolCols: [14, 24] },
      { kind: 'ARCHER', col: 21, row: 8, patrolCols: [19, 24] },
      { kind: 'COLD_DRAKE', col: 28, row: 12, patrolCols: [24, 34] },
      { kind: 'WEREWOLF', col: 34, row: 12, patrolCols: [29, 40] },
      { kind: 'VAMPIRE_BAT', col: 37, row: 5, patrolCols: [31, 44] },
      { kind: 'LAVA_SPARK', col: 51, row: 13 },
      { kind: 'NAZGUL_BAT', col: 50, row: 6, patrolCols: [46, 55] },
      { kind: 'EASTERLING', col: 60, row: 12, patrolCols: [57, 65] },
      { kind: 'BOMBER_ORC', col: 65, row: 12, patrolCols: [59, 71] },
      { kind: 'ARCHER', col: 70, row: 8, patrolCols: [68, 72] },
      { kind: 'SPIDER', col: 76, row: 10 },
      { kind: 'WEREWOLF', col: 80, row: 12, patrolCols: [74, 86] },
      { kind: 'COLD_DRAKE', col: 85, row: 12, patrolCols: [79, 91] },
      { kind: 'UNGOLIANT_SPAWN', col: 89, row: 12, patrolCols: [83, 94] },
      { kind: 'TROLL', col: 93, row: 12, patrolCols: [87, 97] },
      { kind: 'SNOW_TROLL', col: 95, row: 12, patrolCols: [89, 97] },
      { kind: 'RINGWRAITH', col: 92, row: 6, patrolCols: [85, 97] },
      { kind: 'LAVA_SPARK', col: 103, row: 13 },
      { kind: 'VAMPIRE_BAT', col: 103, row: 5, patrolCols: [98, 109] },
      { kind: 'FELL_BEAST', col: 106, row: 4, patrolCols: [98, 110] },
      { kind: 'URUK_BERSERKER', col: 114, row: 12, patrolCols: [111, 120] },
      { kind: 'BOMBER_ORC', col: 118, row: 12, patrolCols: [112, 123] },
      { kind: 'WEREWOLF', col: 121, row: 12, patrolCols: [115, 125] },
      { kind: 'SPIDER', col: 124, row: 10 },
      { kind: 'COLD_DRAKE', col: 126, row: 12, patrolCols: [120, 131] },
      { kind: 'UNGOLIANT_SPAWN', col: 128, row: 12, patrolCols: [122, 132] },
      { kind: 'TROLL', col: 130, row: 12, patrolCols: [124, 133] },
      { kind: 'OLOG_HAI', col: 129, row: 12, patrolCols: [125, 131] },
      { kind: 'CAVE_DRAKE', col: 131, row: 12, patrolCols: [125, 134] },
      { kind: 'WARG_RIDER', col: 129, row: 12, patrolCols: [123, 134] },
      { kind: 'FELL_BEAST', col: 129, row: 4, patrolCols: [120, 135] },
      { kind: 'RINGWRAITH', col: 132, row: 6, patrolCols: [123, 135] },
      { kind: 'VAMPIRE_BAT', col: 134, row: 5, patrolCols: [126, 138] },
      { kind: 'CORSAIR', col: 120, row: 12, patrolCols: [114, 126] },
      { kind: 'EASTERLING', col: 123, row: 12, patrolCols: [117, 128] },
      { kind: 'LAVA_SPARK', col: 139, row: 13 },
      { kind: 'LAVA_SPARK', col: 150, row: 13 },
      { kind: 'GOTHMOG', col: 147, row: 7, patrolCols: [137, 152] },
    ],
  };
}

function buildBragollachLevel(): LevelDefinition {
  const cols = 190;
  const g = createGrid(cols);

  // Scorched Ard-galen chasms & rivers of sudden flame
  fillRect(g, 46, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 46, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 98, 13, 13, 1, TileType.LAVA_TOP);
  fillRect(g, 98, 14, 13, 1, TileType.LAVA_FILL);
  fillRect(g, 136, 13, 18, 1, TileType.LAVA_TOP);
  fillRect(g, 136, 14, 18, 1, TileType.LAVA_FILL);

  // Basalt ashland ridges
  fillRect(g, 0, 13, 46, 2, TileType.GROUND);
  fillRect(g, 56, 13, 42, 2, TileType.GROUND);
  fillRect(g, 111, 13, 25, 2, TileType.GROUND);
  fillRect(g, 132, 11, 4, 2, TileType.STONE_STEP);

  // Western Vanguard of Fingolfin (early: 0..62)
  g[9][7] = TileType.RUNE_SILMARIL;
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_RINGIL;
  g[9][13] = TileType.RUNE_POWER;
  g[9][15] = TileType.RUNE_ATHELAS;
  fillRect(g, 19, 9, 6, 1, TileType.BRICK);
  g[9][20] = TileType.RUNE_GROND;
  g[9][22] = TileType.RUNE_CLOAK;
  g[9][24] = TileType.RUNE_MIRROR;
  g[5][22] = TileType.RUNE_BOW;
  g[9][30] = TileType.RUNE_AEGLOS;
  g[9][34] = TileType.RUNE_STAR;
  g[9][38] = TileType.RUNE_MALLORN;
  g[12][44] = TileType.BOUNCE_PAD;

  // Fire River 1 (46..55)
  fillRect(g, 48, 11, 4, 1, TileType.BRIDGE);
  fillRect(g, 53, 9, 2, 1, TileType.CRUMBLE_BRIDGE);

  // Ard-galen Ash Plains (mid: 63..126)
  g[9][59] = TileType.RUNE_DURIN;
  g[9][61] = TileType.RUNE_HORN;
  g[9][64] = TileType.RUNE_ROCKET;
  g[9][66] = TileType.RUNE_SHADOWFAX;
  fillRect(g, 68, 9, 5, 1, TileType.STONE_STEP);
  g[9][69] = TileType.RUNE_BLADE;
  g[9][71] = TileType.MULTI_COIN_BRICK;
  g[5][70] = TileType.RUNE_RING;
  placePipe(g, 76, 10, 12);
  g[9][80] = TileType.RUNE_ENT;
  g[9][81] = TileType.RUNE_ENT;
  g[5][80] = TileType.RUNE_1UP;
  g[9][85] = TileType.RUNE_NAUGLAMIR;
  g[9][89] = TileType.RUNE_EAGLE;
  g[9][93] = TileType.RUNE_NARSIL;
  g[12][96] = TileType.BOUNCE_PAD;

  // Fire River 2 (98..110)
  fillRect(g, 102, 7, 5, 1, TileType.BRIDGE);

  // Checkpoint at col 113 + Hithlum Approach
  g[9][115] = TileType.RUNE_MITHRIL;
  g[9][117] = TileType.RUNE_BEORN;
  g[9][119] = TileType.RUNE_PHIAL;
  g[5][117] = TileType.RUNE_LUTHIEN;
  g[9][121] = TileType.RUNE_STAFF;
  placePipe(g, 125, 10, 12);

  // Late Assault on Anfauglith (127..135)
  g[9][128] = TileType.RUNE_PALANTIR;
  g[9][130] = TileType.RUNE_ROHAN;
  g[5][128] = TileType.RUNE_SILMARIL;
  g[5][130] = TileType.RUNE_RINGIL;
  g[9][132] = TileType.RUNE_LEMBAS;
  g[5][132] = TileType.RUNE_RADAGAST;

  // Spikes & sudden-flame vents
  g[13][17] = TileType.VENT_BASE;
  g[12][28] = TileType.SPIKE_TRAP;
  g[12][62] = TileType.SPIKE_TRAP;
  g[13][83] = TileType.VENT_BASE;
  g[12][114] = TileType.SPIKE_TRAP;
  g[12][123] = TileType.SPIKE_TRAP;
  g[13][127] = TileType.VENT_BASE;
  g[12][131] = TileType.SPIKE_TRAP;

  // FIELD OF BRAGOLLACH BRIDGE (cols 136..153 at row 11) — Glaurung Awaits!
  fillRect(g, 136, 11, 18, 1, TileType.BOSS_BRIDGE);
  fillRect(g, 141, 6, 7, 1, TileType.STONE_STEP);
  g[10][155] = TileType.AXE_LEVER;
  fillRect(g, 154, 11, 36, 4, TileType.GROUND);

  // Barad Eithel Armory Sub-Area (26 cols)
  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_SILMARIL;
  sub[6][8] = TileType.RUNE_RINGIL;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_LUTHIEN;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 18,
    code: '1-19',
    name: 'Dagor Bragollach',
    subtitle: 'Ard-galen to the Sudden Flame',
    biome: 'BRAGOLLACH',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 385,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 113 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 171 * TILE_SIZE,
    castleX: 178 * TILE_SIZE,
    goalKind: 'FINGOLFIN_DUEL',
    isBossStage: true,
    bossName: 'Glaurung · Father of Dragons',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 76, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 125 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 19, label: 'WARP 1-20' },
    ],
    platforms: [
      { col: 99, row: 11, widthCols: 3, endCol: 108, endRow: 10, speed: 86 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 17, row: 13, cycleOffset: 0.0 },
      { kind: 'SAW_BLADE', col: 27, row: 12, patrolCols: [24, 32], speed: 146 },
      { kind: 'TRAP_SPIKE', col: 36, row: 12, cycleOffset: 0.4 },
      { kind: 'TRAP_SPIKE', col: 42, row: 12, cycleOffset: 0.9 },
      { kind: 'SAW_BLADE', col: 65, row: 12, patrolCols: [61, 70], speed: 148 },
      { kind: 'FIRE_JET', col: 83, row: 13, cycleOffset: 0.7 },
      { kind: 'SAW_BLADE', col: 91, row: 12, patrolCols: [87, 95], speed: 150 },
      { kind: 'TRAP_SPIKE', col: 118, row: 12, cycleOffset: 0.3 },
      { kind: 'FIRE_JET', col: 127, row: 13, cycleOffset: 0.55 },
      { kind: 'SAW_BLADE', col: 129, row: 12, patrolCols: [127, 132], speed: 152 },
      { kind: 'TRAP_SPIKE', col: 133, row: 10, cycleOffset: 0.85 },
      { kind: 'TRAP_SPIKE', col: 135, row: 10, cycleOffset: 0.15 },
    ],
    coins: [
      { col: 21, row: 7 }, { col: 23, row: 7 },
      { col: 49, row: 9 }, { col: 50, row: 9 },
      { col: 103, row: 5 }, { col: 104, row: 5 },
      { col: 143, row: 4 }, { col: 144, row: 4 }, { col: 145, row: 4 },
    ],
    enemies: [
      { kind: 'WEREWOLF', col: 18, row: 12, patrolCols: [14, 24] },
      { kind: 'ARCHER', col: 21, row: 8, patrolCols: [19, 24] },
      { kind: 'COLD_DRAKE', col: 28, row: 12, patrolCols: [24, 34] },
      { kind: 'UNGOLIANT_SPAWN', col: 34, row: 12, patrolCols: [29, 40] },
      { kind: 'VAMPIRE_BAT', col: 38, row: 5, patrolCols: [31, 44] },
      { kind: 'LAVA_SPARK', col: 51, row: 13 },
      { kind: 'NAZGUL_BAT', col: 50, row: 6, patrolCols: [46, 55] },
      { kind: 'EASTERLING', col: 60, row: 12, patrolCols: [57, 65] },
      { kind: 'BOMBER_ORC', col: 65, row: 12, patrolCols: [59, 71] },
      { kind: 'ARCHER', col: 70, row: 8, patrolCols: [68, 72] },
      { kind: 'SPIDER', col: 76, row: 10 },
      { kind: 'COLD_DRAKE', col: 81, row: 12, patrolCols: [75, 87] },
      { kind: 'WEREWOLF', col: 85, row: 12, patrolCols: [79, 91] },
      { kind: 'UNGOLIANT_SPAWN', col: 89, row: 12, patrolCols: [83, 94] },
      { kind: 'TROLL', col: 93, row: 12, patrolCols: [87, 97] },
      { kind: 'RINGWRAITH', col: 92, row: 6, patrolCols: [85, 97] },
      { kind: 'LAVA_SPARK', col: 104, row: 13 },
      { kind: 'VAMPIRE_BAT', col: 103, row: 5, patrolCols: [98, 110] },
      { kind: 'FELL_BEAST', col: 107, row: 4, patrolCols: [98, 110] },
      { kind: 'URUK_BERSERKER', col: 115, row: 12, patrolCols: [112, 120] },
      { kind: 'BOMBER_ORC', col: 118, row: 12, patrolCols: [113, 123] },
      { kind: 'WEREWOLF', col: 121, row: 12, patrolCols: [116, 126] },
      { kind: 'CORSAIR', col: 122, row: 12, patrolCols: [117, 127] },
      { kind: 'EASTERLING', col: 124, row: 12, patrolCols: [119, 129] },
      { kind: 'SPIDER', col: 125, row: 10 },
      { kind: 'COLD_DRAKE', col: 127, row: 12, patrolCols: [121, 131] },
      { kind: 'UNGOLIANT_SPAWN', col: 129, row: 12, patrolCols: [123, 132] },
      { kind: 'TROLL', col: 131, row: 12, patrolCols: [125, 134] },
      { kind: 'OLOG_HAI', col: 128, row: 12, patrolCols: [127, 133] },
      { kind: 'HARADRIM', col: 123, row: 12, patrolCols: [118, 129] },
      { kind: 'CAVE_DRAKE', col: 132, row: 10, patrolCols: [130, 135] },
      { kind: 'WARG_RIDER', col: 129, row: 12, patrolCols: [124, 134] },
      { kind: 'FELL_BEAST', col: 129, row: 4, patrolCols: [120, 135] },
      { kind: 'RINGWRAITH', col: 132, row: 6, patrolCols: [123, 135] },
      { kind: 'VAMPIRE_BAT', col: 134, row: 5, patrolCols: [126, 138] },
      { kind: 'URUK', col: 120, row: 12 },
      { kind: 'LAVA_SPARK', col: 139, row: 13 },
      { kind: 'LAVA_SPARK', col: 150, row: 13 },
      { kind: 'GLAURUNG', col: 147, row: 8, patrolCols: [137, 152] },
    ],
  };
}

function buildWeathertopLevel(): LevelDefinition {
  const cols = 186;
  const g = createGrid(cols);

  fillRect(g, 42, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 42, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 92, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 92, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 130, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 130, 14, 10, 1, TileType.LAVA_FILL);

  fillRect(g, 0, 13, 42, 2, TileType.GROUND);
  fillRect(g, 52, 13, 40, 2, TileType.GROUND);
  fillRect(g, 104, 13, 26, 2, TileType.GROUND);
  fillRect(g, 140, 13, 46, 2, TileType.GROUND);

  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_PHIAL;
  g[9][12] = TileType.RUNE_POWER;
  g[9][14] = TileType.RUNE_ATHELAS;
  fillRect(g, 18, 9, 6, 1, TileType.STONE_STEP);
  g[9][19] = TileType.RUNE_BLADE;
  g[9][21] = TileType.RUNE_CLOAK;
  g[9][23] = TileType.RUNE_BOW;
  g[5][21] = TileType.RUNE_STAR;
  g[9][30] = TileType.RUNE_NARSIL;
  g[9][34] = TileType.RUNE_MALLORN;
  g[12][40] = TileType.BOUNCE_PAD;

  fillRect(g, 44, 11, 5, 1, TileType.BRIDGE);
  fillRect(g, 56, 9, 5, 1, TileType.BRICK);
  g[9][57] = TileType.RUNE_DURIN;
  g[9][59] = TileType.MULTI_COIN_BRICK;
  g[5][58] = TileType.RUNE_RING;
  g[9][64] = TileType.RUNE_ROCKET;
  g[9][67] = TileType.RUNE_SHADOWFAX;
  placePipe(g, 72, 10, 12);
  g[9][78] = TileType.RUNE_ENT;
  g[9][79] = TileType.RUNE_ENT;
  g[5][78] = TileType.RUNE_1UP;
  g[9][84] = TileType.RUNE_EAGLE;
  g[12][90] = TileType.BOUNCE_PAD;

  fillRect(g, 94, 8, 5, 1, TileType.CRUMBLE_BRIDGE);
  g[9][108] = TileType.RUNE_MITHRIL;
  g[9][110] = TileType.RUNE_HORN;
  g[5][110] = TileType.RUNE_NAUGLAMIR;
  g[9][114] = TileType.RUNE_STAFF;
  g[9][118] = TileType.RUNE_ROHAN;
  g[12][128] = TileType.BOUNCE_PAD;

  fillRect(g, 132, 7, 5, 1, TileType.BRIDGE);
  g[9][143] = TileType.RUNE_PALANTIR;
  g[9][146] = TileType.RUNE_SILMARIL;
  g[5][146] = TileType.RUNE_LUTHIEN;
  placePipe(g, 149, 10, 12);
  fillRect(g, 152, 8, 7, 1, TileType.STONE_STEP);
  g[8][154] = TileType.RUNE_RINGIL;
  g[8][156] = TileType.RUNE_AEGLOS;

  g[12][26] = TileType.SPIKE_TRAP;
  g[12][62] = TileType.SPIKE_TRAP;
  g[13][82] = TileType.VENT_BASE;
  g[12][116] = TileType.SPIKE_TRAP;
  g[12][147] = TileType.SPIKE_TRAP;

  placeStairAsc(g, 163, 12, 3);
  fillRect(g, 166, 10, 14, 3, TileType.STONE_STEP);

  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_BLADE;
  sub[6][8] = TileType.RUNE_PHIAL;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_NARSIL;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 12,
    code: '1-13',
    name: 'Weathertop',
    subtitle: 'Barrow-downs to Amon Sûl',
    biome: 'WEATHERTOP',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 365,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 106 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 171 * TILE_SIZE,
    castleX: 178 * TILE_SIZE,
    goalKind: 'WEATHERTOP_FLAME',
    isBossStage: false,
    bossName: 'Barrow-wights & Witch-king Raiders',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 72, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 149 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 14, label: 'WARP 1-15' },
    ],
    platforms: [
      { col: 95, row: 11, widthCols: 3, endCol: 101, endRow: 11, speed: 78 },
      { col: 131, row: 11, widthCols: 3, endCol: 137, endRow: 10, speed: 80 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 29, row: 12, patrolCols: [27, 33], speed: 134 },
      { kind: 'FIRE_JET', col: 82, row: 13, cycleOffset: 0.4 },
      { kind: 'TRAP_SPIKE', col: 112, row: 12, cycleOffset: 0.8 },
      { kind: 'SAW_BLADE', col: 121, row: 12, patrolCols: [117, 125], speed: 140 },
    ],
    coins: [
      { col: 20, row: 7 }, { col: 22, row: 7 },
      { col: 45, row: 9 }, { col: 46, row: 9 },
      { col: 96, row: 6 }, { col: 97, row: 6 },
      { col: 133, row: 5 }, { col: 134, row: 5 },
      { col: 154, row: 6 }, { col: 155, row: 6 },
    ],
    enemies: [
      { kind: 'BARROW_WIGHT', col: 18, row: 10, patrolCols: [14, 24] },
      { kind: 'ARCHER', col: 21, row: 8, patrolCols: [18, 23] },
      { kind: 'STONE_TROLL', col: 28, row: 12, patrolCols: [23, 34] },
      { kind: 'CREBAIN', col: 36, row: 6, patrolCols: [30, 41] },
      { kind: 'NAZGUL_BAT', col: 47, row: 6, patrolCols: [42, 51] },
      { kind: 'BARROW_WIGHT', col: 58, row: 10, patrolCols: [53, 64] },
      { kind: 'WARG_RIDER', col: 65, row: 12, patrolCols: [60, 71] },
      { kind: 'SPIDER', col: 72, row: 10 },
      { kind: 'TROLL', col: 77, row: 12, patrolCols: [73, 84] },
      { kind: 'RINGWRAITH', col: 86, row: 6, patrolCols: [79, 91] },
      { kind: 'FELL_BEAST', col: 98, row: 5, patrolCols: [92, 104] },
      { kind: 'BARROW_WIGHT', col: 111, row: 10, patrolCols: [106, 117] },
      { kind: 'URUK_BERSERKER', col: 115, row: 12, patrolCols: [109, 121] },
      { kind: 'STONE_TROLL', col: 123, row: 12, patrolCols: [117, 128] },
      { kind: 'CREBAIN', col: 135, row: 5, patrolCols: [130, 140] },
      { kind: 'BARROW_WIGHT', col: 144, row: 10, patrolCols: [140, 150] },
      { kind: 'SPIDER', col: 149, row: 10 },
      { kind: 'TROLL', col: 154, row: 12, patrolCols: [149, 160] },
      { kind: 'RINGWRAITH', col: 157, row: 6, patrolCols: [150, 162] },
      { kind: 'RINGWRAITH', col: 160, row: 6, patrolCols: [152, 163] },
    ],
  };
}

function buildLothlorienLevel(): LevelDefinition {
  const cols = 186;
  const g = createGrid(cols);

  fillRect(g, 40, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 40, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 88, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 88, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 128, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 128, 14, 10, 1, TileType.LAVA_FILL);

  fillRect(g, 0, 13, 40, 2, TileType.GROUND);
  fillRect(g, 50, 13, 38, 2, TileType.GROUND);
  fillRect(g, 100, 13, 28, 2, TileType.GROUND);
  fillRect(g, 138, 13, 48, 2, TileType.GROUND);

  g[9][6] = TileType.RUNE_MALLORN;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_PHIAL;
  g[9][12] = TileType.RUNE_MIRROR;
  g[9][14] = TileType.RUNE_CLOAK;
  fillRect(g, 18, 9, 6, 1, TileType.BRIDGE);
  g[9][20] = TileType.RUNE_BOW;
  g[9][22] = TileType.RUNE_SILMARIL;
  g[5][22] = TileType.RUNE_ELENDIL;
  g[9][30] = TileType.RUNE_STAR;
  g[12][38] = TileType.BOUNCE_PAD;

  fillRect(g, 42, 11, 5, 1, TileType.BRIDGE);
  fillRect(g, 54, 9, 6, 1, TileType.BRIDGE);
  g[9][56] = TileType.RUNE_LUTHIEN;
  g[9][58] = TileType.MULTI_COIN_BRICK;
  g[5][57] = TileType.RUNE_RING;
  g[9][64] = TileType.RUNE_RADAGAST;
  g[9][67] = TileType.RUNE_SHADOWFAX;
  placePipe(g, 72, 10, 12);
  g[9][77] = TileType.RUNE_ENT;
  g[9][78] = TileType.RUNE_ENT;
  g[5][77] = TileType.RUNE_1UP;
  g[9][82] = TileType.RUNE_EAGLE;
  g[12][86] = TileType.BOUNCE_PAD;

  fillRect(g, 90, 8, 5, 1, TileType.CRUMBLE_BRIDGE);
  g[9][104] = TileType.RUNE_MITHRIL;
  g[9][107] = TileType.RUNE_ATHELAS;
  g[9][110] = TileType.RUNE_STAFF;
  g[5][110] = TileType.RUNE_NAUGLAMIR;
  g[9][115] = TileType.RUNE_ROHAN;
  g[9][120] = TileType.RUNE_MANWE;
  g[12][126] = TileType.BOUNCE_PAD;

  fillRect(g, 130, 7, 5, 1, TileType.BRIDGE);
  g[9][141] = TileType.RUNE_NARSIL;
  g[9][144] = TileType.RUNE_PHIAL;
  g[5][144] = TileType.RUNE_RINGIL;
  placePipe(g, 148, 10, 12);
  fillRect(g, 152, 8, 7, 1, TileType.BRIDGE);
  g[8][154] = TileType.RUNE_AEGLOS;
  g[8][156] = TileType.RUNE_BEORN;

  g[12][25] = TileType.WEB_SNARE;
  g[12][61] = TileType.SPIKE_TRAP;
  g[12][113] = TileType.WEB_SNARE;
  g[12][146] = TileType.SPIKE_TRAP;

  placeStairAsc(g, 163, 12, 3);
  fillRect(g, 166, 10, 14, 3, TileType.STONE_STEP);

  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_MALLORN;
  sub[6][8] = TileType.RUNE_MIRROR;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_PHIAL;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 13,
    code: '1-14',
    name: 'Lothlórien',
    subtitle: 'Nimrodel to the Mirror of Galadriel',
    biome: 'LOTHLORIEN',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 365,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 102 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 171 * TILE_SIZE,
    castleX: 178 * TILE_SIZE,
    goalKind: 'MIRROR_FOUNTAIN',
    isBossStage: false,
    bossName: 'Moria Orc Pursuit Band',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 72, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 148 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 15, label: 'WARP 1-16' },
    ],
    platforms: [
      { col: 91, row: 11, widthCols: 3, endCol: 97, endRow: 11, speed: 76 },
      { col: 129, row: 11, widthCols: 3, endCol: 135, endRow: 10, speed: 80 },
    ],
    hazards: [
      { kind: 'SAW_BLADE', col: 29, row: 12, patrolCols: [26, 33], speed: 132 },
      { kind: 'TRAP_SPIKE', col: 78, row: 12, cycleOffset: 0.5 },
      { kind: 'TRAP_SPIKE', col: 118, row: 12, cycleOffset: 0.9 },
    ],
    coins: [
      { col: 19, row: 7 }, { col: 21, row: 7 },
      { col: 44, row: 9 }, { col: 45, row: 9 },
      { col: 92, row: 6 }, { col: 93, row: 6 },
      { col: 132, row: 5 }, { col: 133, row: 5 },
      { col: 153, row: 6 }, { col: 155, row: 6 },
    ],
    enemies: [
      { kind: 'HUORN', col: 17, row: 12, patrolCols: [13, 24] },
      { kind: 'ARCHER', col: 21, row: 8, patrolCols: [18, 23] },
      { kind: 'GIANT_SPIDER', col: 27, row: 12, patrolCols: [23, 33] },
      { kind: 'CREBAIN', col: 35, row: 5, patrolCols: [30, 40] },
      { kind: 'NAZGUL_BAT', col: 45, row: 6, patrolCols: [40, 49] },
      { kind: 'WARG_RIDER', col: 56, row: 12, patrolCols: [52, 62] },
      { kind: 'HUORN', col: 64, row: 12, patrolCols: [60, 70] },
      { kind: 'SPIDER', col: 72, row: 10 },
      { kind: 'STONE_TROLL', col: 76, row: 12, patrolCols: [72, 83] },
      { kind: 'WATCHER_TENTACLE', col: 92, row: 13 },
      { kind: 'FELL_BEAST', col: 95, row: 5, patrolCols: [89, 100] },
      { kind: 'URUK_BERSERKER', col: 107, row: 12, patrolCols: [103, 113] },
      { kind: 'TROLL', col: 115, row: 12, patrolCols: [110, 121] },
      { kind: 'CREBAIN', col: 120, row: 6, patrolCols: [114, 126] },
      { kind: 'NAZGUL_BAT', col: 132, row: 5, patrolCols: [128, 137] },
      { kind: 'GIANT_SPIDER', col: 142, row: 12, patrolCols: [138, 147] },
      { kind: 'SPIDER', col: 148, row: 10 },
      { kind: 'TROLL', col: 153, row: 12, patrolCols: [148, 159] },
      { kind: 'RINGWRAITH', col: 157, row: 6, patrolCols: [150, 162] },
      { kind: 'OLOG_HAI', col: 159, row: 12, patrolCols: [153, 162] },
    ],
  };
}

function buildEreborLevel(): LevelDefinition {
  const cols = 188;
  const g = createGrid(cols);

  fillRect(g, 44, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 44, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 94, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 94, 14, 12, 1, TileType.LAVA_FILL);
  fillRect(g, 132, 13, 11, 1, TileType.LAVA_TOP);
  fillRect(g, 132, 14, 11, 1, TileType.LAVA_FILL);

  fillRect(g, 0, 13, 44, 2, TileType.GROUND);
  fillRect(g, 54, 13, 40, 2, TileType.GROUND);
  fillRect(g, 106, 13, 26, 2, TileType.GROUND);
  fillRect(g, 143, 13, 45, 2, TileType.GROUND);

  fillRect(g, 16, 13, 9, 1, TileType.ICE_PLANK);
  fillRect(g, 60, 13, 8, 1, TileType.ICE_PLANK);

  g[9][6] = TileType.RUNE_THORIN_KEY;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_MITHRIL;
  g[9][12] = TileType.RUNE_DURIN;
  g[9][14] = TileType.RUNE_POWER;
  fillRect(g, 18, 9, 6, 1, TileType.STONE_STEP);
  g[9][19] = TileType.RUNE_BOOMERANG;
  g[9][21] = TileType.RUNE_FROST_ORB;
  g[9][23] = TileType.RUNE_NAUGLAMIR;
  g[5][21] = TileType.RUNE_STAR;
  g[9][32] = TileType.RUNE_BOW;
  g[12][42] = TileType.BOUNCE_PAD;

  fillRect(g, 46, 11, 5, 1, TileType.BRIDGE);
  fillRect(g, 58, 9, 6, 1, TileType.BRICK);
  g[9][59] = TileType.RUNE_ROCKET;
  g[9][61] = TileType.MULTI_COIN_BRICK;
  g[5][60] = TileType.RUNE_RING;
  g[9][66] = TileType.RUNE_BLADE;
  placePipe(g, 74, 10, 12);
  g[9][80] = TileType.RUNE_ENT;
  g[9][81] = TileType.RUNE_ENT;
  g[5][80] = TileType.RUNE_1UP;
  g[9][86] = TileType.RUNE_EAGLE;
  g[12][92] = TileType.BOUNCE_PAD;

  fillRect(g, 96, 8, 5, 1, TileType.CRUMBLE_BRIDGE);
  g[9][110] = TileType.RUNE_SILMARIL;
  g[9][113] = TileType.RUNE_GROND;
  g[5][113] = TileType.RUNE_SHADOWFAX;
  g[9][117] = TileType.RUNE_RINGIL;
  g[9][122] = TileType.RUNE_ROHAN;
  g[12][130] = TileType.BOUNCE_PAD;

  fillRect(g, 134, 7, 5, 1, TileType.BRIDGE);
  g[9][146] = TileType.RUNE_NARSIL;
  g[9][149] = TileType.RUNE_PALANTIR;
  g[5][149] = TileType.RUNE_PHIAL;
  placePipe(g, 152, 10, 12);
  fillRect(g, 155, 8, 7, 1, TileType.STONE_STEP);
  g[8][157] = TileType.RUNE_DURIN;
  g[8][159] = TileType.RUNE_BEORN;

  g[13][28] = TileType.VENT_BASE;
  g[12][37] = TileType.SPIKE_TRAP;
  g[13][70] = TileType.VENT_BASE;
  g[12][119] = TileType.SPIKE_TRAP;
  g[13][148] = TileType.VENT_BASE;

  placeStairAsc(g, 165, 12, 3);
  fillRect(g, 168, 10, 14, 3, TileType.STONE_STEP);

  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_THORIN_KEY;
  sub[6][8] = TileType.RUNE_MITHRIL;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_DURIN;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) {
    subAreaCoins.push({ col: c, row: 8 });
    subAreaCoins.push({ col: c, row: c === 6 || c === 8 || c === 10 || c === 12 ? 5 : 6 });
  }

  return {
    id: 14,
    code: '1-15',
    name: 'Erebor · Lonely Mountain',
    subtitle: 'Ravenhill to the Arkenstone Throne',
    biome: 'EREBOR',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 375,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 108 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 173 * TILE_SIZE,
    castleX: 180 * TILE_SIZE,
    goalKind: 'ARKENSTONE_THRONE',
    isBossStage: false,
    bossName: 'Azog & Smaug’s Drakes',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 74, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 152 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 16, label: 'WARP 1-17' },
    ],
    platforms: [
      { col: 96, row: 11, widthCols: 3, endCol: 103, endRow: 11, speed: 80 },
      { col: 133, row: 11, widthCols: 3, endCol: 140, endRow: 10, speed: 84 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 28, row: 13, cycleOffset: 0 },
      { kind: 'SAW_BLADE', col: 64, row: 12, patrolCols: [60, 68], speed: 140 },
      { kind: 'FIRE_JET', col: 70, row: 13, cycleOffset: 0.7 },
      { kind: 'TRAP_SPIKE', col: 114, row: 12, cycleOffset: 0.3 },
      { kind: 'FIRE_JET', col: 148, row: 13, cycleOffset: 1.0 },
    ],
    coins: [
      { col: 19, row: 7 }, { col: 21, row: 7 },
      { col: 47, row: 9 }, { col: 48, row: 9 },
      { col: 97, row: 6 }, { col: 98, row: 6 },
      { col: 135, row: 5 }, { col: 136, row: 5 },
      { col: 157, row: 6 }, { col: 158, row: 6 },
    ],
    enemies: [
      { kind: 'SNOW_TROLL', col: 18, row: 12, patrolCols: [13, 25] },
      { kind: 'ARCHER', col: 21, row: 8, patrolCols: [18, 23] },
      { kind: 'COLD_DRAKE', col: 29, row: 12, patrolCols: [25, 36] },
      { kind: 'GOBLIN', col: 36, row: 12 },
      { kind: 'LAVA_SPARK', col: 49, row: 13 },
      { kind: 'STONE_TROLL', col: 58, row: 12, patrolCols: [54, 65] },
      { kind: 'BOMBER_ORC', col: 65, row: 12, patrolCols: [59, 71] },
      { kind: 'SPIDER', col: 74, row: 10 },
      { kind: 'CAVE_DRAKE', col: 79, row: 12, patrolCols: [75, 86] },
      { kind: 'TROLL', col: 85, row: 12, patrolCols: [80, 91] },
      { kind: 'LAVA_SPARK', col: 99, row: 13 },
      { kind: 'FELL_BEAST', col: 101, row: 5, patrolCols: [94, 106] },
      { kind: 'SNOW_TROLL', col: 112, row: 12, patrolCols: [107, 118] },
      { kind: 'WARG_RIDER', col: 118, row: 12, patrolCols: [112, 124] },
      { kind: 'OLOG_HAI', col: 124, row: 12, patrolCols: [118, 130] },
      { kind: 'NAZGUL_BAT', col: 136, row: 5, patrolCols: [132, 142] },
      { kind: 'COLD_DRAKE', col: 146, row: 12, patrolCols: [143, 152] },
      { kind: 'SPIDER', col: 152, row: 10 },
      { kind: 'CAVE_DRAKE', col: 155, row: 12, patrolCols: [150, 161] },
      { kind: 'TROLL', col: 158, row: 12, patrolCols: [152, 163] },
      { kind: 'STONE_TROLL', col: 161, row: 12, patrolCols: [155, 164] },
      { kind: 'RINGWRAITH', col: 159, row: 6, patrolCols: [150, 164] },
    ],
  };
}

function buildBlackGateLevel(): LevelDefinition {
  const cols = 190;
  const g = createGrid(cols);

  fillRect(g, 44, 13, 10, 1, TileType.LAVA_TOP);
  fillRect(g, 44, 14, 10, 1, TileType.LAVA_FILL);
  fillRect(g, 96, 13, 13, 1, TileType.LAVA_TOP);
  fillRect(g, 96, 14, 13, 1, TileType.LAVA_FILL);
  fillRect(g, 134, 13, 12, 1, TileType.LAVA_TOP);
  fillRect(g, 134, 14, 12, 1, TileType.LAVA_FILL);

  fillRect(g, 0, 13, 44, 2, TileType.GROUND);
  fillRect(g, 54, 13, 42, 2, TileType.GROUND);
  fillRect(g, 109, 13, 25, 2, TileType.GROUND);
  fillRect(g, 146, 13, 44, 2, TileType.GROUND);

  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_NARSIL;
  g[9][12] = TileType.RUNE_MITHRIL;
  g[9][14] = TileType.RUNE_ROHAN;
  fillRect(g, 18, 9, 6, 1, TileType.STONE_STEP);
  g[9][19] = TileType.RUNE_GROND;
  g[9][21] = TileType.RUNE_SHADOWFAX;
  g[9][23] = TileType.RUNE_ATHELAS;
  g[5][21] = TileType.RUNE_BOW;
  g[9][32] = TileType.RUNE_STAR;
  g[12][42] = TileType.BOUNCE_PAD;

  fillRect(g, 46, 11, 5, 1, TileType.BRIDGE);
  fillRect(g, 58, 9, 6, 1, TileType.BRICK);
  g[9][59] = TileType.RUNE_DURIN;
  g[9][61] = TileType.MULTI_COIN_BRICK;
  g[5][60] = TileType.RUNE_RING;
  g[9][66] = TileType.RUNE_ROCKET;
  placePipe(g, 74, 10, 12);
  g[9][80] = TileType.RUNE_ENT;
  g[9][81] = TileType.RUNE_ENT;
  g[5][80] = TileType.RUNE_1UP;
  g[9][86] = TileType.RUNE_EAGLE;
  g[12][94] = TileType.BOUNCE_PAD;

  fillRect(g, 99, 7, 6, 1, TileType.BRIDGE);
  g[9][113] = TileType.RUNE_STAFF;
  g[9][116] = TileType.RUNE_HORN;
  g[5][116] = TileType.RUNE_PHIAL;
  g[9][120] = TileType.RUNE_RINGIL;
  g[9][125] = TileType.RUNE_BEORN;
  g[12][132] = TileType.BOUNCE_PAD;

  fillRect(g, 136, 7, 6, 1, TileType.BRIDGE);
  g[9][149] = TileType.RUNE_NARSIL;
  g[9][151] = TileType.RUNE_ROHAN;
  g[5][151] = TileType.RUNE_SILMARIL;
  placePipe(g, 154, 10, 12);
  fillRect(g, 158, 8, 7, 1, TileType.STONE_STEP);
  g[8][160] = TileType.RUNE_PALANTIR;
  g[8][162] = TileType.RUNE_ELENDIL;

  g[13][26] = TileType.VENT_BASE;
  g[12][37] = TileType.SPIKE_TRAP;
  g[13][69] = TileType.VENT_BASE;
  g[12][118] = TileType.SPIKE_TRAP;
  g[13][150] = TileType.VENT_BASE;

  placeStairAsc(g, 166, 12, 3);
  fillRect(g, 169, 10, 14, 3, TileType.STONE_STEP);

  const sub = createGrid(26);
  fillRect(sub, 0, 13, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 25, 0, 1, 13, TileType.STONE_STEP);
  fillRect(sub, 0, 0, 26, 2, TileType.STONE_STEP);
  fillRect(sub, 5, 10, 10, 3, TileType.BRICK);
  sub[6][6] = TileType.RUNE_NARSIL;
  sub[6][8] = TileType.RUNE_ROHAN;
  sub[6][10] = TileType.RUNE_1UP;
  sub[6][12] = TileType.RUNE_SILMARIL;
  placePipe(sub, 16, 10, 12);
  placePipe(sub, 21, 10, 12);

  const subAreaCoins: Array<{ col: number; row: number }> = [];
  for (let c = 6; c <= 14; c++) subAreaCoins.push({ col: c, row: 8 });

  return {
    id: 15,
    code: '1-16',
    name: 'The Black Gate',
    subtitle: 'Slag-hills to the Morannon',
    biome: 'BLACK_GATE',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 380,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 111 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 174 * TILE_SIZE,
    castleX: 181 * TILE_SIZE,
    goalKind: 'MORANNON_STAND',
    isBossStage: false,
    bossName: 'Olog-hai Chieftains & Haradrim',
    tiles: g,
    subAreaTiles: sub,
    subAreaCoins,
    pipeWarps: [
      { col: 74, row: 10, targetX: 2 * TILE_SIZE, targetY: 9 * TILE_SIZE, toSubArea: true, direction: 'DOWN' },
      { col: 16, row: 10, targetX: 154 * TILE_SIZE + 8, targetY: 8 * TILE_SIZE, toSubArea: false, direction: 'DOWN', label: 'EXIT' },
      { col: 21, row: 10, targetX: 3 * TILE_SIZE, targetY: 11 * TILE_SIZE, toSubArea: false, direction: 'DOWN', targetStageIndex: 16, label: 'WARP 1-17' },
    ],
    platforms: [
      { col: 97, row: 11, widthCols: 3, endCol: 105, endRow: 10, speed: 84 },
      { col: 135, row: 11, widthCols: 3, endCol: 143, endRow: 10, speed: 86 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 26, row: 13, cycleOffset: 0 },
      { kind: 'SAW_BLADE', col: 32, row: 12, patrolCols: [28, 36], speed: 146 },
      { kind: 'FIRE_JET', col: 69, row: 13, cycleOffset: 0.6 },
      { kind: 'SAW_BLADE', col: 88, row: 12, patrolCols: [84, 92], speed: 150 },
      { kind: 'TRAP_SPIKE', col: 122, row: 12, cycleOffset: 0.4 },
      { kind: 'FIRE_JET', col: 150, row: 13, cycleOffset: 0.9 },
    ],
    coins: [
      { col: 20, row: 7 }, { col: 22, row: 7 },
      { col: 47, row: 9 }, { col: 48, row: 9 },
      { col: 101, row: 5 }, { col: 102, row: 5 },
      { col: 138, row: 5 }, { col: 139, row: 5 },
      { col: 160, row: 6 }, { col: 161, row: 6 },
    ],
    enemies: [
      { kind: 'HARADRIM', col: 16, row: 12, patrolCols: [13, 24] },
      { kind: 'EASTERLING', col: 21, row: 12, patrolCols: [17, 26] },
      { kind: 'OLOG_HAI', col: 29, row: 12, patrolCols: [24, 36] },
      { kind: 'WARG_RIDER', col: 35, row: 12, patrolCols: [30, 42] },
      { kind: 'LAVA_SPARK', col: 49, row: 13 },
      { kind: 'NAZGUL_BAT', col: 48, row: 6, patrolCols: [44, 53] },
      { kind: 'URUK_BERSERKER', col: 58, row: 12, patrolCols: [54, 65] },
      { kind: 'BOMBER_ORC', col: 64, row: 12, patrolCols: [59, 71] },
      { kind: 'HARADRIM', col: 70, row: 12, patrolCols: [65, 76] },
      { kind: 'SPIDER', col: 74, row: 10 },
      { kind: 'OLOG_HAI', col: 80, row: 12, patrolCols: [75, 87] },
      { kind: 'TROLL', col: 86, row: 12, patrolCols: [81, 93] },
      { kind: 'RINGWRAITH', col: 91, row: 6, patrolCols: [83, 95] },
      { kind: 'LAVA_SPARK', col: 102, row: 13 },
      { kind: 'FELL_BEAST', col: 103, row: 4, patrolCols: [96, 108] },
      { kind: 'HARADRIM', col: 114, row: 12, patrolCols: [110, 120] },
      { kind: 'OLOG_HAI', col: 118, row: 12, patrolCols: [113, 125] },
      { kind: 'CAVE_DRAKE', col: 124, row: 12, patrolCols: [118, 130] },
      { kind: 'CREBAIN', col: 128, row: 5, patrolCols: [122, 134] },
      { kind: 'FELL_BEAST', col: 139, row: 4, patrolCols: [134, 145] },
      { kind: 'OLOG_HAI', col: 149, row: 12, patrolCols: [146, 155] },
      { kind: 'SPIDER', col: 154, row: 10 },
      { kind: 'HARADRIM', col: 156, row: 12, patrolCols: [150, 161] },
      { kind: 'TROLL', col: 160, row: 12, patrolCols: [155, 165] },
      { kind: 'OLOG_HAI', col: 162, row: 12, patrolCols: [156, 165] },
      { kind: 'RINGWRAITH', col: 161, row: 6, patrolCols: [152, 166] },
    ],
  };
}

function buildThangorodrimLevel(): LevelDefinition {
  const cols = 192;
  const g = createGrid(cols);

  // Dark Void-chasm & Angband magma seas
  fillRect(g, 0, 13, cols, 1, TileType.LAVA_TOP);
  fillRect(g, 0, 14, cols, 1, TileType.LAVA_FILL);

  // Iron-shod fortress islands of Angband
  fillRect(g, 0, 13, 30, 2, TileType.GROUND);
  fillRect(g, 38, 13, 28, 2, TileType.GROUND);
  fillRect(g, 76, 13, 28, 2, TileType.GROUND);
  fillRect(g, 114, 13, 20, 2, TileType.GROUND);
  fillRect(g, 132, 11, 4, 2, TileType.STONE_STEP);

  // Stepping sky-bridges over Angband fissures
  fillRect(g, 31, 11, 5, 1, TileType.BRIDGE);
  fillRect(g, 68, 10, 6, 1, TileType.CRUMBLE_BRIDGE);
  fillRect(g, 105, 8, 6, 1, TileType.BRIDGE);

  // Gates of Angband (early: 0..63)
  g[9][6] = TileType.RUNE_SILMARIL;
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_RINGIL;
  g[9][12] = TileType.RUNE_POWER;
  g[9][14] = TileType.RUNE_ATHELAS;
  fillRect(g, 17, 9, 6, 1, TileType.STONE_STEP);
  g[9][18] = TileType.RUNE_ELENDIL;
  g[9][20] = TileType.RUNE_CLOAK;
  g[9][22] = TileType.RUNE_BOMBADIL;
  g[5][20] = TileType.RUNE_BOW;
  g[9][25] = TileType.RUNE_AEGLOS;
  g[12][29] = TileType.BOUNCE_PAD;
  g[9][41] = TileType.RUNE_STAR;
  g[9][44] = TileType.RUNE_MALLORN;
  g[9][47] = TileType.RUNE_DURIN;
  g[9][50] = TileType.RUNE_HORN;
  g[9][53] = TileType.RUNE_ROCKET;
  g[9][56] = TileType.RUNE_SHADOWFAX;
  g[12][65] = TileType.BOUNCE_PAD;

  // Dungeons of Utumno & Vault Battlements (mid: 64..127)
  fillRect(g, 78, 9, 6, 1, TileType.BRICK);
  g[9][79] = TileType.RUNE_BLADE;
  g[9][81] = TileType.MULTI_COIN_BRICK;
  g[5][80] = TileType.RUNE_RING;
  g[9][83] = TileType.RUNE_NAUGLAMIR;
  g[5][83] = TileType.RUNE_1UP;
  g[9][88] = TileType.RUNE_ENT;
  g[9][89] = TileType.RUNE_ENT;
  g[9][92] = TileType.RUNE_EAGLE;
  g[9][95] = TileType.RUNE_NARSIL;
  g[9][98] = TileType.RUNE_MITHRIL;
  g[5][98] = TileType.RUNE_PHIAL;
  g[12][103] = TileType.BOUNCE_PAD;

  // Checkpoint at col 115 + Morgoth's Iron Steps (late: 115..135)
  g[9][116] = TileType.RUNE_THORIN_KEY;
  g[9][118] = TileType.RUNE_STAFF;
  g[5][118] = TileType.RUNE_LUTHIEN;
  g[9][120] = TileType.RUNE_PALANTIR;
  g[9][122] = TileType.RUNE_ROHAN;
  g[5][122] = TileType.RUNE_SILMARIL;
  g[9][125] = TileType.RUNE_RINGIL;
  g[5][125] = TileType.RUNE_MANWE;
  g[9][128] = TileType.RUNE_LEMBAS;
  g[5][128] = TileType.RUNE_MITHRIL;
  g[9][129] = TileType.RUNE_ATHELAS;
  g[5][129] = TileType.RUNE_ROHAN;
  g[9][130] = TileType.RUNE_SILMARIL;
  g[5][130] = TileType.RUNE_PHIAL;
  g[9][131] = TileType.RUNE_NARSIL;

  // Iron thorns, saw-grinders & Balrog magma vents
  g[13][15] = TileType.VENT_BASE;
  g[12][24] = TileType.SPIKE_TRAP;
  g[12][49] = TileType.SPIKE_TRAP;
  g[13][61] = TileType.VENT_BASE;
  g[12][86] = TileType.SPIKE_TRAP;
  g[13][94] = TileType.VENT_BASE;
  g[12][101] = TileType.SPIKE_TRAP;
  g[12][119] = TileType.SPIKE_TRAP;
  g[13][124] = TileType.VENT_BASE;
  g[12][129] = TileType.SPIKE_TRAP;

  // THRONE-BRIDGE OF THANGORODRIM (cols 136..153 at row 11) — Morgoth Awaits!
  fillRect(g, 136, 11, 18, 1, TileType.BOSS_BRIDGE);
  fillRect(g, 141, 6, 7, 1, TileType.STONE_STEP);
  g[10][155] = TileType.AXE_LEVER;
  fillRect(g, 154, 11, 38, 4, TileType.GROUND);

  return {
    id: 19,
    code: '1-20',
    name: 'Thangorodrim',
    subtitle: 'Gates of Angband to Morgoth’s Crown',
    biome: 'THANGORODRIM',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 400,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 115 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 173 * TILE_SIZE,
    castleX: 180 * TILE_SIZE,
    goalKind: 'SILMARIL_CROWN',
    isBossStage: true,
    isFinalStage: true,
    bossName: 'Morgoth Bauglir · Dark Enemy',
    tiles: g,
    platforms: [
      { col: 105, row: 11, widthCols: 3, endCol: 112, endRow: 10, speed: 88 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 15, row: 13, cycleOffset: 0.0 },
      { kind: 'SAW_BLADE', col: 25, row: 12, patrolCols: [22, 28], speed: 148 },
      { kind: 'TRAP_SPIKE', col: 42, row: 12, cycleOffset: 0.4 },
      { kind: 'SAW_BLADE', col: 54, row: 12, patrolCols: [51, 59], speed: 152 },
      { kind: 'FIRE_JET', col: 61, row: 13, cycleOffset: 0.8 },
      { kind: 'TRAP_SPIKE', col: 79, row: 12, cycleOffset: 0.25 },
      { kind: 'SAW_BLADE', col: 91, row: 12, patrolCols: [87, 94], speed: 154 },
      { kind: 'FIRE_JET', col: 94, row: 13, cycleOffset: 0.5 },
      { kind: 'TRAP_SPIKE', col: 99, row: 12, cycleOffset: 0.9 },
      { kind: 'FIRE_JET', col: 124, row: 13, cycleOffset: 0.35 },
      { kind: 'SAW_BLADE', col: 127, row: 12, patrolCols: [125, 130], speed: 156 },
      { kind: 'TRAP_SPIKE', col: 132, row: 10, cycleOffset: 0.7 },
      { kind: 'TRAP_SPIKE', col: 134, row: 10, cycleOffset: 1.15 },
    ],
    coins: [
      { col: 19, row: 7 }, { col: 21, row: 7 },
      { col: 32, row: 9 }, { col: 33, row: 9 },
      { col: 70, row: 8 }, { col: 71, row: 8 },
      { col: 107, row: 6 }, { col: 108, row: 6 },
      { col: 143, row: 4 }, { col: 144, row: 4 }, { col: 145, row: 4 },
    ],
    enemies: [
      { kind: 'WEREWOLF', col: 18, row: 12, patrolCols: [14, 24] },
      { kind: 'ARCHER', col: 20, row: 8, patrolCols: [17, 22] },
      { kind: 'UNGOLIANT_SPAWN', col: 26, row: 12, patrolCols: [22, 29] },
      { kind: 'VAMPIRE_BAT', col: 33, row: 6, patrolCols: [29, 38] },
      { kind: 'LAVA_SPARK', col: 35, row: 13 },
      { kind: 'COLD_DRAKE', col: 43, row: 12, patrolCols: [39, 49] },
      { kind: 'WEREWOLF', col: 48, row: 12, patrolCols: [43, 55] },
      { kind: 'BOMBER_ORC', col: 54, row: 12, patrolCols: [48, 60] },
      { kind: 'URUK_BERSERKER', col: 58, row: 12, patrolCols: [52, 64] },
      { kind: 'FELL_BEAST', col: 61, row: 4, patrolCols: [52, 66] },
      { kind: 'LAVA_SPARK', col: 71, row: 13 },
      { kind: 'NAZGUL_BAT', col: 71, row: 5, patrolCols: [66, 76] },
      { kind: 'ARCHER', col: 80, row: 8, patrolCols: [78, 83] },
      { kind: 'COLD_DRAKE', col: 84, row: 12, patrolCols: [78, 90] },
      { kind: 'UNGOLIANT_SPAWN', col: 88, row: 12, patrolCols: [82, 94] },
      { kind: 'TROLL', col: 92, row: 12, patrolCols: [86, 98] },
      { kind: 'STONE_TROLL', col: 94, row: 12, patrolCols: [88, 100] },
      { kind: 'WARG_RIDER', col: 96, row: 12, patrolCols: [90, 102] },
      { kind: 'RINGWRAITH', col: 97, row: 6, patrolCols: [89, 103] },
      { kind: 'VAMPIRE_BAT', col: 106, row: 5, patrolCols: [101, 113] },
      { kind: 'LAVA_SPARK', col: 109, row: 13 },
      { kind: 'FELL_BEAST', col: 110, row: 4, patrolCols: [102, 114] },
      { kind: 'WEREWOLF', col: 117, row: 12, patrolCols: [114, 123] },
      { kind: 'CORSAIR', col: 119, row: 12, patrolCols: [115, 125] },
      { kind: 'EASTERLING', col: 121, row: 12, patrolCols: [116, 127] },
      { kind: 'BOMBER_ORC', col: 123, row: 12, patrolCols: [118, 128] },
      { kind: 'COLD_DRAKE', col: 125, row: 12, patrolCols: [120, 130] },
      { kind: 'UNGOLIANT_SPAWN', col: 127, row: 12, patrolCols: [122, 132] },
      { kind: 'CAVE_DRAKE', col: 129, row: 12, patrolCols: [123, 133] },
      { kind: 'TROLL', col: 131, row: 12, patrolCols: [125, 133] },
      { kind: 'OLOG_HAI', col: 126, row: 12, patrolCols: [121, 133] },
      { kind: 'SNOW_TROLL', col: 128, row: 12, patrolCols: [123, 133] },
      { kind: 'URUK_BERSERKER', col: 128, row: 12, patrolCols: [122, 133] },
      { kind: 'WARG_RIDER', col: 130, row: 12, patrolCols: [124, 133] },
      { kind: 'URUK', col: 116, row: 12 },
      { kind: 'GOBLIN', col: 120, row: 12 },
      { kind: 'RINGWRAITH', col: 128, row: 6, patrolCols: [119, 135] },
      { kind: 'VAMPIRE_BAT', col: 131, row: 5, patrolCols: [122, 136] },
      { kind: 'FELL_BEAST', col: 133, row: 4, patrolCols: [123, 136] },
      { kind: 'LAVA_SPARK', col: 139, row: 13 },
      { kind: 'LAVA_SPARK', col: 150, row: 13 },
      { kind: 'MORGOTH', col: 147, row: 7, patrolCols: [137, 152] },
    ],
  };
}

export const ALL_POWERUP_RUNES: TileType[] = [
  TileType.RUNE_LEMBAS,
  TileType.RUNE_POWER,
  TileType.RUNE_STAR,
  TileType.RUNE_1UP,
  TileType.RUNE_ROCKET,
  TileType.RUNE_MITHRIL,
  TileType.RUNE_EAGLE,
  TileType.RUNE_BLADE,
  TileType.RUNE_ENT,
  TileType.RUNE_PHIAL,
  TileType.RUNE_RING,
  TileType.RUNE_STAFF,
  TileType.RUNE_HORN,
  TileType.RUNE_ATHELAS,
  TileType.RUNE_BOW,
  TileType.RUNE_DURIN,
  TileType.RUNE_SHADOWFAX,
  TileType.RUNE_MALLORN,
  TileType.RUNE_CLOAK,
  TileType.RUNE_AEGLOS,
  TileType.RUNE_NARSIL,
  TileType.RUNE_PALANTIR,
  TileType.RUNE_ROHAN,
  TileType.RUNE_SILMARIL,
  TileType.RUNE_RINGIL,
  TileType.RUNE_NAUGLAMIR,
  TileType.RUNE_LUTHIEN,
  TileType.RUNE_BOOMERANG,
  TileType.RUNE_FROST_ORB,
  TileType.RUNE_GROND,
  TileType.RUNE_MIRROR,
  TileType.RUNE_BEORN,
  TileType.RUNE_RADAGAST,
  TileType.RUNE_ELENDIL,
  TileType.RUNE_BOMBADIL,
  TileType.RUNE_THORIN_KEY,
  TileType.RUNE_MANWE,
];

const POWERUP_RUNE_SET = new Set<TileType>(ALL_POWERUP_RUNES);

function distributeAllPowerUpsEvenly(level: LevelDefinition): LevelDefinition {
  const g = level.tiles;
  const rows = g.length;
  const cols = level.widthCols;
  const third = cols / 3;
  const goalCol = Math.floor(level.goalX / TILE_SIZE);
  const spawnCol = Math.floor(level.spawnX / TILE_SIZE);
  const checkpointCol = Math.floor(level.checkpointX / TILE_SIZE);

  const blockedCells = new Set<string>();
  for (const c of level.coins) blockedCells.add(`${c.col},${c.row}`);
  for (const h of level.hazards ?? []) {
    blockedCells.add(`${h.col},${h.row}`);
    blockedCells.add(`${h.col},${Math.max(0, h.row - 1)}`);
  }
  for (const e of level.enemies) blockedCells.add(`${e.col},${e.row}`);
  for (const w of level.pipeWarps ?? []) blockedCells.add(`${w.col},${w.row}`);

  const bossCols = new Set<number>();
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const t = g[r][c] as TileType;
      if (
        t === TileType.BOSS_BRIDGE ||
        t === TileType.AXE_LEVER ||
        t === TileType.FLOODGATE_LEVER ||
        t === TileType.PIPE_TOP_L ||
        t === TileType.PIPE_TOP_R
      ) {
        bossCols.add(c);
      }
    }
  }

  const found = new Set<TileType>();
  const thirdCounts: [number, number, number] = [0, 0, 0];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = g[r][c] as TileType;
      if (POWERUP_RUNE_SET.has(t)) {
        found.add(t);
        const sIdx = c < third ? 0 : c < third * 2 ? 1 : 2;
        thirdCounts[sIdx]++;
      }
    }
  }

  const missing = ALL_POWERUP_RUNES.filter((r) => !found.has(r));

  const isStandableColumnBelow = (c: number, minRow: number): boolean => {
    for (let r = minRow; r < rows; r++) {
      const t = g[r][c] as TileType;
      if (
        t === TileType.GROUND ||
        t === TileType.STONE_STEP ||
        t === TileType.BRIDGE ||
        t === TileType.ICE_PLANK
      ) {
        return true;
      }
      if (t === TileType.LAVA_TOP || t === TileType.LAVA_FILL) {
        return false;
      }
    }
    return false;
  };

  const canPlaceRuneAt = (c: number, r: number, allowReplaceCoin: boolean): boolean => {
    if (c < 8 || c >= Math.min(cols - 5, goalCol - 2)) return false;
    if (Math.abs(c - spawnCol) <= 3 || Math.abs(c - checkpointCol) <= 2) return false;
    if (bossCols.has(c)) return false;
    if (r < 2 || r + 3 >= rows) return false;
    const cur = g[r][c] as TileType;
    if (cur !== TileType.EMPTY && !(allowReplaceCoin && cur === TileType.RUNE_COIN)) return false;
    if (g[r - 1][c] !== TileType.EMPTY) return false;
    if (g[r + 1][c] !== TileType.EMPTY || g[r + 2][c] !== TileType.EMPTY) return false;
    if (blockedCells.has(`${c},${r}`) || blockedCells.has(`${c},${r - 1}`) || blockedCells.has(`${c},${r + 1}`)) {
      return false;
    }
    return isStandableColumnBelow(c, r + 3);
  };

  const findSlotInThird = (section: 0 | 1 | 2): { c: number; r: number } | null => {
    const startCol = Math.max(8, Math.floor(section * third) + 2);
    const endCol = Math.min(cols - 6, goalCol - 2, Math.floor((section + 1) * third) - 2);
    if (endCol <= startCol) return null;

    const span = endCol - startCol + 1;
    const candidateRows = [9, 8, 5, 6];
    // Deterministic stride across the third so added runes spread cleanly instead of clumping
    for (const allowCoinReplace of [false, true]) {
      for (const r of candidateRows) {
        for (let offset = 0; offset < span; offset++) {
          const c = startCol + ((offset * 7 + section * 3 + r) % span);
          if (!canPlaceRuneAt(c, r, allowCoinReplace)) continue;
          const leftTile = g[r][c - 1] as TileType;
          const rightTile = g[r][c + 1] as TileType;
          if (POWERUP_RUNE_SET.has(leftTile) || POWERUP_RUNE_SET.has(rightTile)) continue;
          return { c, r };
        }
      }
      for (const r of candidateRows) {
        for (let c = startCol; c <= endCol; c++) {
          if (canPlaceRuneAt(c, r, allowCoinReplace)) return { c, r };
        }
      }
    }
    return null;
  };

  const placeInLeastPopulatedThird = (rune: TileType): boolean => {
    const order: Array<0 | 1 | 2> = [0, 1, 2];
    order.sort((a, b) => thirdCounts[a] - thirdCounts[b]);
    for (const sec of order) {
      const slot = findSlotInThird(sec);
      if (slot) {
        g[slot.r][slot.c] = rune;
        thirdCounts[sec]++;
        return true;
      }
    }
    return false;
  };

  for (const rune of missing) {
    placeInLeastPopulatedThird(rune);
  }

  // Also ensure every third has a minimum healthy share (~10+) by adding extra rotations if sparse
  const targetPerThird = 11;
  let rot = level.id * 5;
  for (const sec of [0, 1, 2] as const) {
    let guard = 0;
    while (thirdCounts[sec] < targetPerThird && guard < 15) {
      guard++;
      const slot = findSlotInThird(sec);
      if (!slot) break;
      g[slot.r][slot.c] = ALL_POWERUP_RUNES[rot % ALL_POWERUP_RUNES.length];
      thirdCounts[sec]++;
      rot += 3;
    }
  }

  return level;
}

export const LEVELS: LevelDefinition[] = [
  buildShireLevel(),
  buildMirkwoodLevel(),
  buildLaketownLevel(),
  buildMoriaLevel(),
  buildIsengardLevel(),
  buildRivendellLevel(),
  buildFangornLevel(),
  buildRohanLevel(),
  buildHelmsDeepLevel(),
  buildMinasTirithLevel(),
  buildCirithUngolLevel(),
  buildMordorLevel(),
  buildWeathertopLevel(),
  buildLothlorienLevel(),
  buildEreborLevel(),
  buildBlackGateLevel(),
  buildDoriathLevel(),
  buildGondolinLevel(),
  buildBragollachLevel(),
  buildThangorodrimLevel(),
].map(distributeAllPowerUpsEvenly);

