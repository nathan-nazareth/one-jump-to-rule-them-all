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
  g[9][16] = TileType.RUNE_COIN;
  g[9][18] = TileType.RUNE_LEMBAS; // Dedicated Lembas Bread
  g[9][19] = TileType.RUNE_ATHELAS; // Fragrant Kingsfoil protective ward
  g[9][20] = TileType.BRICK;
  g[9][21] = TileType.RUNE_POWER; // Lembas Bread / Flame of Anor
  g[9][22] = TileType.BRICK;
  g[9][23] = TileType.RUNE_SPRING; // Spring Boots
  g[9][24] = TileType.BRICK;
  g[5][22] = TileType.RUNE_COIN;
  g[5][24] = TileType.RUNE_HORN; // Horn of Gondor rally blast

  // Pipes (Hobbit chimneys)
  placePipe(g, 28, 11, 12); // 2 tall
  g[9][30] = TileType.RUNE_BLADE; // Early Sting Blade!
  g[9][34] = TileType.RUNE_STAR; // Star of Earendil
  placePipe(g, 38, 10, 12); // 3 tall
  g[9][42] = TileType.RUNE_EAGLE; // Great Eagle Feather!
  g[9][44] = TileType.RUNE_LEMBAS; // Extra Lembas for size stacking!
  placePipe(g, 46, 9, 12);  // 4 tall
  placePipe(g, 57, 9, 12);  // 4 tall - SECRET PIPE DOWN TO HOBBIT CELLAR

  // Classic hidden 1-Up before first chasm
  g[8][64] = TileType.INVISIBLE_1UP;

  // Mid-section after chasm 1
  g[9][74] = TileType.RUNE_LEMBAS;
  g[9][76] = TileType.BRICK;
  g[9][77] = TileType.RUNE_BLADE; // Sting Elven Blade!
  g[9][78] = TileType.RUNE_ROCKET; // Gandalf's Firework Rocket
  g[9][79] = TileType.BRICK;

  // Elevated brick skyway
  fillRect(g, 80, 5, 6, 1, TileType.BRICK);
  fillRect(g, 86, 13, 1, 2, TileType.GROUND);

  // Multi-coin block & Ring section
  fillRect(g, 92, 9, 3, 1, TileType.BRICK);
  g[9][93] = TileType.RUNE_STAFF; // White Staff lightning powerup!
  g[9][95] = TileType.MULTI_COIN_BRICK;

  g[9][101] = TileType.BRICK;
  g[9][102] = TileType.BRICK;
  g[5][102] = TileType.RUNE_RING; // The One Ring!
  g[9][104] = TileType.RUNE_ENT; // Paired Ent-draught Giant Elixir!
  g[9][105] = TileType.RUNE_ENT; // Ent-draught Giant Elixir!
  g[5][106] = TileType.RUNE_SPRING; // Extra Spring Boots

  g[9][108] = TileType.RUNE_MAGNET; // Lothlorien Starlight Magnet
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

  // Shire Bramble Thorns (gentle introductory spikes in open meadow lanes)
  g[12][35] = TileType.SPIKE_TRAP;
  g[12][61] = TileType.SPIKE_TRAP;
  g[12][117] = TileType.SPIKE_TRAP;

  // Lobelia Sackville-Baggins Arena at Bag End Courtyard (cols 141..159)
  g[9][143] = TileType.RUNE_LEMBAS;
  fillRect(g, 144, 9, 5, 1, TileType.BRICK);
  g[9][146] = TileType.RUNE_POWER;
  g[9][148] = TileType.RUNE_ROCKET;
  g[5][146] = TileType.RUNE_BLADE;
  g[5][148] = TileType.RUNE_MITHRIL;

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
    if (c % 2 === 0) subAreaCoins.push({ col: c, row: 6 });
  }

  return {
    id: 0,
    code: '1-1',
    name: 'The Shire',
    subtitle: 'Bag End to Bucklebury Ferry',
    biome: 'SHIRE',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 330,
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
      { kind: 'ARCHER', col: 32, row: 12, patrolCols: [30, 34] },
      { kind: 'GOBLIN', col: 41, row: 12 },
      { kind: 'GOBLIN', col: 51, row: 12 },
      { kind: 'GOBLIN', col: 53, row: 12 },
      { kind: 'SPIDER', col: 46, row: 9 },
      { kind: 'WARG_RIDER', col: 62, row: 12, patrolCols: [59, 66] },
      { kind: 'ARCHER', col: 78, row: 12, patrolCols: [74, 83] },
      { kind: 'GOBLIN', col: 81, row: 4, patrolCols: [80, 85] },
      { kind: 'URUK', col: 96, row: 12 },
      { kind: 'BOMBER_ORC', col: 98, row: 12, patrolCols: [91, 102] },
      { kind: 'GOBLIN', col: 104, row: 12 },
      { kind: 'GOBLIN', col: 106, row: 12 },
      { kind: 'ARCHER', col: 112, row: 12, patrolCols: [108, 116] },
      { kind: 'SPIDER', col: 120, row: 10 },
      { kind: 'ARCHER', col: 138, row: 12, patrolCols: [134, 141] },
      { kind: 'LOBELIA', col: 151, row: 12, patrolCols: [141, 158] },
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
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][12] = TileType.BRICK;
  g[9][13] = TileType.RUNE_COIN;
  g[9][14] = TileType.RUNE_BLADE; // Sting glows blue near Spiders!
  g[9][16] = TileType.RUNE_ATHELAS;

  // Canopy boughs & Spring Boots showcase
  fillRect(g, 20, 9, 6, 1, TileType.BRIDGE);
  g[9][23] = TileType.RUNE_SPRING;
  g[5][23] = TileType.RUNE_SPRING;
  fillRect(g, 28, 6, 5, 1, TileType.BRIDGE);

  // Hollow spider-pipes & Star of Earendil
  placePipe(g, 33, 10, 12);
  g[9][40] = TileType.RUNE_STAR;

  // First Enchanted River crossing
  fillRect(g, 45, 11, 3, 1, TileType.BRIDGE);

  // Deep forest thickets
  g[9][53] = TileType.RUNE_LEMBAS;
  fillRect(g, 54, 9, 5, 1, TileType.BRICK);
  g[9][55] = TileType.RUNE_STAFF;
  g[9][56] = TileType.MULTI_COIN_BRICK;
  placePipe(g, 62, 10, 12); // Secret pipe to Thranduil's Barrel Vault!
  g[9][65] = TileType.RUNE_ROCKET;
  g[9][67] = TileType.RUNE_ROCKET;
  fillRect(g, 69, 6, 5, 1, TileType.BRIDGE);
  g[6][71] = TileType.RUNE_PHIAL; // Phial of Galadriel lights the dark woods!
  placePipe(g, 76, 9, 12);
  g[9][85] = TileType.RUNE_ENT; // Paired Ent-draught in Mirkwood!
  g[9][86] = TileType.RUNE_ENT;

  // Wide Enchanted River (94..103): high canopy bridge + moving log raft
  fillRect(g, 94, 7, 8, 1, TileType.BRIDGE);

  // Wood-elf outpost beyond river
  g[9][106] = TileType.RUNE_LEMBAS;
  g[5][106] = TileType.RUNE_HORN;
  fillRect(g, 107, 9, 4, 1, TileType.BRICK);
  g[9][108] = TileType.RUNE_MAGNET;
  g[5][108] = TileType.RUNE_MAGNET;
  g[9][110] = TileType.RUNE_BLADE;
  placePipe(g, 114, 10, 12);
  g[5][116] = TileType.RUNE_EAGLE;
  g[9][118] = TileType.RUNE_EAGLE;
  g[9][120] = TileType.RUNE_MITHRIL;
  g[9][122] = TileType.RUNE_MITHRIL;
  g[5][120] = TileType.RUNE_1UP;

  // Third river crossing
  fillRect(g, 135, 10, 4, 1, TileType.BRIDGE);

  // Mirkwood Sticky Spider-Web Snares & Blackwood Venom Thorns
  g[12][21] = TileType.WEB_SNARE;
  g[12][22] = TileType.WEB_SNARE;
  g[12][41] = TileType.SPIKE_TRAP;
  g[12][58] = TileType.WEB_SNARE;
  g[12][59] = TileType.WEB_SNARE;
  g[12][82] = TileType.SPIKE_TRAP;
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
    subtitle: 'Elf-path to Thranduil’s Halls',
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
    isBossStage: false,
    bossName: 'Giant Mirkwood Spider',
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
      { kind: 'GOBLIN', col: 24, row: 12 },
      { kind: 'SPIDER', col: 33, row: 10 },
      { kind: 'WARG_RIDER', col: 36, row: 12, patrolCols: [34, 42] },
      { kind: 'ARCHER', col: 30, row: 5, patrolCols: [28, 32] },
      { kind: 'GOBLIN', col: 52, row: 12 },
      { kind: 'BOMBER_ORC', col: 60, row: 12, patrolCols: [53, 61] },
      { kind: 'ARCHER', col: 66, row: 12, patrolCols: [64, 74] },
      { kind: 'URUK', col: 70, row: 12 },
      { kind: 'SPIDER', col: 76, row: 9 },
      { kind: 'ARCHER', col: 87, row: 12, patrolCols: [84, 92] },
      { kind: 'RINGWRAITH', col: 89, row: 7, patrolCols: [82, 93] },
      { kind: 'NAZGUL_BAT', col: 98, row: 6, patrolCols: [93, 103] },
      { kind: 'ARCHER', col: 108, row: 12, patrolCols: [105, 112] },
      { kind: 'TROLL', col: 121, row: 12, patrolCols: [117, 130] },
      { kind: 'ARCHER', col: 125, row: 12 },
      { kind: 'GIANT_SPIDER', col: 151, row: 12, patrolCols: [141, 159] },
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
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][12] = TileType.BRICK;
  g[9][13] = TileType.RUNE_COIN;
  g[9][15] = TileType.RUNE_ATHELAS;
  fillRect(g, 18, 9, 5, 1, TileType.BRICK);
  g[9][21] = TileType.RUNE_SPRING;
  g[9][23] = TileType.RUNE_SPRING;
  placePipe(g, 27, 10, 12);

  // Marketplace Pier 2 (42..72)
  g[9][47] = TileType.BRICK;
  g[9][48] = TileType.RUNE_STAR;
  g[9][49] = TileType.RUNE_EAGLE;
  g[5][49] = TileType.RUNE_HORN;
  g[9][51] = TileType.RUNE_EAGLE;
  fillRect(g, 55, 9, 6, 1, TileType.BRIDGE);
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
  g[9][93] = TileType.BRICK;
  g[9][94] = TileType.RUNE_MAGNET;
  g[9][95] = TileType.RUNE_STAFF;
  g[9][96] = TileType.RUNE_BLADE;
  fillRect(g, 99, 5, 4, 1, TileType.BRICK);
  g[5][100] = TileType.RUNE_RING;
  g[9][103] = TileType.RUNE_PHIAL;
  g[9][105] = TileType.RUNE_MITHRIL;
  g[9][107] = TileType.RUNE_MITHRIL;
  g[5][107] = TileType.RUNE_MAGNET;
  placePipe(g, 111, 10, 12);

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
  g[9][135] = TileType.RUNE_ENT; // Paired Ent-draught to smash the Master's pier!
  g[9][136] = TileType.RUNE_POWER;
  g[9][137] = TileType.RUNE_ENT; // Smash the Master's pier with Ent-draught!
  g[5][136] = TileType.RUNE_LEMBAS;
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
      { kind: 'GOBLIN', col: 45, row: 12 },
      { kind: 'BOMBER_ORC', col: 52, row: 12, patrolCols: [45, 62] },
      { kind: 'ALFRID', col: 56, row: 12, patrolCols: [50, 65] },
      { kind: 'ARCHER', col: 58, row: 8, patrolCols: [55, 60] },
      { kind: 'ARCHER', col: 63, row: 5, patrolCols: [62, 66] },
      { kind: 'NAZGUL_BAT', col: 79, row: 6, patrolCols: [74, 83] },
      { kind: 'ARCHER', col: 94, row: 12, patrolCols: [90, 99] },
      { kind: 'ALFRID', col: 97, row: 12, patrolCols: [91, 105] },
      { kind: 'WARG_RIDER', col: 100, row: 12, patrolCols: [90, 108] },
      { kind: 'URUK', col: 102, row: 12 },
      { kind: 'NAZGUL_BAT', col: 121, row: 5, patrolCols: [116, 127] },
      { kind: 'RINGWRAITH', col: 137, row: 6, patrolCols: [131, 143] },
      { kind: 'ALFRID', col: 139, row: 12, patrolCols: [133, 142] },
      { kind: 'ARCHER', col: 148, row: 7, patrolCols: [145, 153] },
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
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_POWER;
  g[9][11] = TileType.RUNE_COIN;
  g[9][12] = TileType.RUNE_SPRING;
  g[9][13] = TileType.RUNE_COIN;
  g[9][14] = TileType.RUNE_SPRING;
  g[9][15] = TileType.RUNE_ATHELAS;

  // Stepped Dwarven columns
  fillRect(g, 19, 11, 2, 2, TileType.STONE_STEP);
  fillRect(g, 23, 9, 2, 4, TileType.STONE_STEP);
  fillRect(g, 27, 11, 2, 2, TileType.STONE_STEP);

  // Brick corridor with upper route
  fillRect(g, 40, 9, 7, 1, TileType.BRICK);
  g[9][40] = TileType.RUNE_ENT; // Paired Ent-draught in Moria!
  g[9][41] = TileType.RUNE_PHIAL; // Light of Earendil in dark Moria!
  g[9][42] = TileType.RUNE_ENT;
  g[9][43] = TileType.MULTI_COIN_BRICK;
  g[9][45] = TileType.RUNE_STAR;
  g[9][46] = TileType.RUNE_PHIAL;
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
  g[9][87] = TileType.RUNE_STAFF;
  g[9][89] = TileType.RUNE_LEMBAS;

  // Brick fortress with Goblin Archers
  fillRect(g, 92, 9, 6, 1, TileType.STONE_STEP);
  fillRect(g, 94, 5, 4, 1, TileType.BRICK);
  g[5][95] = TileType.RUNE_RING; // One Ring in high alcove!

  placePipe(g, 102, 10, 12); // Secret pipe to Chamber of Mazarbul!

  // Post-platform stretch & East-gate approach
  fillRect(g, 121, 9, 4, 1, TileType.BRICK);
  g[9][121] = TileType.RUNE_BLADE;
  g[9][122] = TileType.RUNE_BLADE;
  g[5][123] = TileType.RUNE_MAGNET;
  g[9][124] = TileType.RUNE_MAGNET;
  g[9][125] = TileType.RUNE_LEMBAS;
  placePipe(g, 127, 10, 12); // Exit pipe from Chamber of Mazarbul!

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
      { kind: 'URUK', col: 31, row: 12 },
      { kind: 'ARCHER', col: 45, row: 4, patrolCols: [42, 46] },
      { kind: 'BOMBER_ORC', col: 42, row: 12, patrolCols: [38, 50] },
      { kind: 'GOBLIN', col: 44, row: 12 },
      { kind: 'URUK', col: 48, row: 12 },
      { kind: 'SPIDER', col: 52, row: 10 },
      { kind: 'SPIDER', col: 57, row: 9 },
      { kind: 'NAZGUL_BAT', col: 66, row: 7, patrolCols: [62, 72] },
      { kind: 'ARCHER', col: 80, row: 12, patrolCols: [76, 82] },
      { kind: 'TROLL', col: 88, row: 12, patrolCols: [84, 98] },
      { kind: 'ARCHER', col: 94, row: 8, patrolCols: [92, 97] },
      { kind: 'GOBLIN', col: 97, row: 12 },
      { kind: 'WARG_RIDER', col: 100, row: 12, patrolCols: [95, 105] },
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
  g[9][9] = TileType.RUNE_LEMBAS;
  g[9][11] = TileType.RUNE_POWER;
  g[9][12] = TileType.BRICK;
  g[9][13] = TileType.RUNE_COIN;
  g[9][14] = TileType.RUNE_ATHELAS;
  fillRect(g, 18, 10, 2, 3, TileType.STONE_STEP);
  fillRect(g, 25, 9, 6, 1, TileType.BRICK);
  g[9][26] = TileType.RUNE_ROCKET;
  g[9][28] = TileType.RUNE_ROCKET;
  placePipe(g, 35, 10, 12); // Secret pipe to Orthanc Vault!
  g[9][42] = TileType.RUNE_STAR;

  // Forge Pit 1 iron bridge
  fillRect(g, 51, 11, 6, 1, TileType.BRIDGE);

  // Uruk-hai Armory courtyard
  fillRect(g, 65, 9, 6, 1, TileType.STONE_STEP);
  g[9][65] = TileType.RUNE_ENT; // Paired Ent-draught to storm Isengard!
  g[9][66] = TileType.RUNE_ENT;
  g[9][67] = TileType.RUNE_HORN;
  g[9][68] = TileType.RUNE_SPRING;
  g[9][70] = TileType.RUNE_SPRING;
  g[9][74] = TileType.MULTI_COIN_BRICK;
  fillRect(g, 76, 5, 5, 1, TileType.BRICK);
  g[5][78] = TileType.RUNE_RING;

  // Checkpoint at col 88
  placePipe(g, 92, 10, 12);
  g[9][94] = TileType.RUNE_LEMBAS;
  g[9][96] = TileType.RUNE_MITHRIL;
  g[9][98] = TileType.RUNE_MITHRIL;
  g[5][96] = TileType.RUNE_1UP;

  // Forge Pit 2 (cols 104..116) crossed via foundry lift & high catwalk
  fillRect(g, 107, 7, 5, 1, TileType.BRIDGE);

  // Approach to Orthanc & Ent-dam Floodgate Gantry
  fillRect(g, 121, 9, 5, 1, TileType.BRICK);
  g[9][121] = TileType.RUNE_PHIAL;
  g[5][121] = TileType.RUNE_PHIAL;
  g[9][122] = TileType.RUNE_STAFF;
  g[9][123] = TileType.RUNE_MAGNET;
  g[5][123] = TileType.RUNE_MAGNET;
  g[9][125] = TileType.RUNE_BLADE;
  placePipe(g, 130, 10, 12);
  fillRect(g, 136, 9, 5, 1, TileType.BRIDGE);
  g[9][136] = TileType.RUNE_POWER;
  g[5][136] = TileType.RUNE_LEMBAS;
  g[8][139] = TileType.FLOODGATE_LEVER;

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
        targetStageIndex: 5,
        label: 'WARP 1-6',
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
      { kind: 'ARCHER', col: 28, row: 8, patrolCols: [25, 30] },
      { kind: 'GOBLIN', col: 28, row: 12 },
      { kind: 'WARG_RIDER', col: 32, row: 12, patrolCols: [25, 38] },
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
      { kind: 'LAVA_SPARK', col: 109, row: 13 },
      { kind: 'NAZGUL_BAT', col: 110, row: 5, patrolCols: [104, 115] },
      { kind: 'ARCHER', col: 123, row: 12, patrolCols: [119, 126] },
      { kind: 'URUK', col: 124, row: 12 },
      { kind: 'RINGWRAITH', col: 128, row: 6, patrolCols: [119, 134] },
      { kind: 'ARCHER', col: 133, row: 12 },
      { kind: 'ARCHER', col: 139, row: 8, patrolCols: [136, 140] },
      { kind: 'SARUMAN', col: 151, row: 12, patrolCols: [143, 158] },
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
  g[9][8] = TileType.RUNE_LEMBAS;
  g[9][10] = TileType.RUNE_POWER;
  g[9][12] = TileType.RUNE_ATHELAS;
  g[9][14] = TileType.BRICK;
  g[9][15] = TileType.RUNE_SPRING;
  g[5][15] = TileType.RUNE_SPRING;
  g[9][16] = TileType.RUNE_EAGLE; // Great Eagle Feather!
  g[9][17] = TileType.RUNE_EAGLE;

  // Obsidian wall obstacle
  fillRect(g, 33, 10, 2, 3, TileType.STONE_STEP);
  g[8][35] = TileType.RUNE_LEMBAS;
  g[8][37] = TileType.RUNE_STAR;
  g[8][39] = TileType.RUNE_POWER;
  g[8][41] = TileType.RUNE_ROCKET;
  g[8][42] = TileType.RUNE_ROCKET;

  // Mid-section obsidian battlements
  fillRect(g, 62, 9, 5, 1, TileType.STONE_STEP);
  g[5][62] = TileType.RUNE_BLADE;
  g[5][64] = TileType.RUNE_RING; // One Ring before the big push!
  g[5][66] = TileType.RUNE_HORN;
  placePipe(g, 72, 10, 12);

  // Checkpoint at col 83
  fillRect(g, 88, 9, 5, 1, TileType.BRICK);
  g[9][88] = TileType.RUNE_PHIAL;
  g[9][89] = TileType.RUNE_MAGNET;
  g[9][90] = TileType.MULTI_COIN_BRICK;
  g[9][91] = TileType.RUNE_PHIAL;
  g[9][92] = TileType.RUNE_MAGNET;
  fillRect(g, 96, 8, 4, 1, TileType.CRUMBLE_BRIDGE);

  // Mount Doom Morgul-Spikes & Volcanic Magma Vent Fissures
  g[13][14] = TileType.VENT_BASE;
  g[12][21] = TileType.SPIKE_TRAP;
  g[12][61] = TileType.SPIKE_TRAP;
  g[13][68] = TileType.VENT_BASE;
  g[13][94] = TileType.VENT_BASE;
  g[12][103] = TileType.SPIKE_TRAP;
  g[13][125] = TileType.VENT_BASE;

  // Approach to Sammath Naur Bridge
  fillRect(g, 120, 9, 5, 1, TileType.STONE_STEP);
  g[9][120] = TileType.RUNE_BLADE;
  g[9][121] = TileType.RUNE_STAFF;
  g[9][122] = TileType.RUNE_BLADE; // Anduril Flame of the West!
  g[9][124] = TileType.RUNE_MITHRIL;
  g[9][126] = TileType.RUNE_MITHRIL; // Mithril Armor for the Sauron duel!
  g[5][126] = TileType.RUNE_LEMBAS;
  g[9][127] = TileType.RUNE_ENT; // Paired Ent-draught Surge!
  g[9][128] = TileType.RUNE_ENT; // Ent-draught Surge!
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
    id: 5,
    code: '1-6',
    name: 'Mount Doom',
    subtitle: 'Black Gate to the Crack of Doom',
    biome: 'MORDOR',
    widthCols: cols,
    heightRows: GRID_ROWS,
    timeLimit: 370,
    spawnX: 3 * TILE_SIZE,
    spawnY: 11 * TILE_SIZE,
    checkpointX: 83 * TILE_SIZE,
    checkpointY: 11 * TILE_SIZE,
    goalX: 164 * TILE_SIZE,
    castleX: 168 * TILE_SIZE,
    goalKind: 'MORDOR_RING',
    isBossStage: true,
    isFinalStage: true,
    bossName: 'Sauron · The Dark Lord',
    tiles: g,
    platforms: [
      { col: 106, row: 11, widthCols: 3, endCol: 112, endRow: 10, speed: 78 },
    ],
    hazards: [
      { kind: 'FIRE_JET', col: 14, row: 13, cycleOffset: 0 },
      { kind: 'TRAP_SPIKE', col: 43, row: 12, cycleOffset: 0.7 },
      { kind: 'FIRE_JET', col: 68, row: 13, cycleOffset: 1.4 },
      { kind: 'TRAP_SPIKE', col: 86, row: 12, cycleOffset: 0.3 },
      { kind: 'FIRE_JET', col: 94, row: 13, cycleOffset: 0.95 },
      { kind: 'TRAP_SPIKE', col: 118, row: 12, cycleOffset: 1.15 },
      { kind: 'FIRE_JET', col: 125, row: 13, cycleOffset: 0.4 },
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
      { kind: 'LAVA_SPARK', col: 26, row: 13 },
      { kind: 'WARG_RIDER', col: 36, row: 12, patrolCols: [30, 44] },
      { kind: 'URUK', col: 38, row: 12 },
      { kind: 'ARCHER', col: 39, row: 12, patrolCols: [36, 42] },
      { kind: 'LAVA_SPARK', col: 47, row: 13 },
      { kind: 'LAVA_SPARK', col: 52, row: 13 },
      { kind: 'ARCHER', col: 64, row: 8, patrolCols: [62, 66] },
      { kind: 'BOMBER_ORC', col: 65, row: 12, patrolCols: [59, 71] },
      { kind: 'NAZGUL_BAT', col: 65, row: 6, patrolCols: [60, 71] },
      { kind: 'SPIDER', col: 72, row: 10 },
      { kind: 'LAVA_SPARK', col: 79, row: 13 },
      { kind: 'ARCHER', col: 90, row: 8, patrolCols: [88, 92] },
      { kind: 'TROLL', col: 92, row: 12, patrolCols: [85, 102] },
      { kind: 'URUK', col: 100, row: 12 },
      { kind: 'NAZGUL_BAT', col: 109, row: 6, patrolCols: [104, 114] },
      { kind: 'ARCHER', col: 122, row: 8, patrolCols: [120, 124] },
      { kind: 'RINGWRAITH', col: 123, row: 6, patrolCols: [117, 130] },
      { kind: 'GOBLIN', col: 122, row: 12 },
      { kind: 'LAVA_SPARK', col: 135, row: 13 },
      { kind: 'SAURON', col: 147, row: 8, patrolCols: [137, 152] },
    ],
  };
}

export const LEVELS: LevelDefinition[] = [
  buildShireLevel(),
  buildMirkwoodLevel(),
  buildLaketownLevel(),
  buildMoriaLevel(),
  buildIsengardLevel(),
  buildMordorLevel(),
];
