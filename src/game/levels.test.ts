import {describe, expect, it} from 'vitest';
import {LEVELS, GRID_ROWS, TILE_SIZE} from './levels';
import {TileType} from './types';
import {isSolidTile, isOneWayBridge, cloneGrid} from './engine';

const VALID_TILES = new Set<number>(Object.values(TileType) as number[]);

function tileAt(levelIndex: number, col: number, row: number): number | undefined {
  return LEVELS[levelIndex].tiles[row]?.[col];
}

describe('LEVELS data integrity', () => {
  it('has a non-empty level list', () => {
    expect(LEVELS.length).toBeGreaterThan(0);
  });

  it('has unique ids and codes', () => {
    const ids = new Set<number>();
    const codes = new Set<string>();
    for (const level of LEVELS) {
      expect(ids.has(level.id), `duplicate id ${level.id}`).toBe(false);
      expect(codes.has(level.code), `duplicate code ${level.code}`).toBe(false);
      ids.add(level.id);
      codes.add(level.code);
    }
  });

  it('matches VIEW grid dimensions for every level', () => {
    for (const level of LEVELS) {
      expect(level.tiles.length, `${level.code} rows`).toBe(Math.max(GRID_ROWS, level.heightRows));
      expect(level.heightRows * TILE_SIZE).toBe(480);
      for (const [rowIndex, row] of level.tiles.entries()) {
        expect(row.length, `${level.code} row ${rowIndex} width`).toBe(level.widthCols);
      }
    }
  });

  it('contains only valid tile values', () => {
    for (const level of LEVELS) {
      for (const [rowIndex, row] of level.tiles.entries()) {
        for (const [colIndex, tile] of row.entries()) {
          expect(VALID_TILES.has(tile), `${level.code} tile(${colIndex},${rowIndex})=${tile}`).toBe(true);
        }
      }
    }
  });

  it('spawns on a non-solid tile inside bounds', () => {
    for (const level of LEVELS) {
      expect(level.spawnX, level.code).toBeGreaterThanOrEqual(0);
      expect(level.spawnX).toBeLessThan(level.widthCols * TILE_SIZE);
      expect(level.spawnY).toBeGreaterThanOrEqual(0);
      const spawnCol = Math.floor(level.spawnX / TILE_SIZE);
      const spawnRow = Math.floor(level.spawnY / TILE_SIZE);
      const spawnTile = tileAt(LEVELS.indexOf(level), spawnCol, spawnRow);
      expect(spawnTile, `${level.code} spawn tile`).not.toBeUndefined();
      expect(isSolidTile(spawnTile as TileType), `${level.code} spawns inside solid tile`).toBe(false);
    }
  });

  it('has goal and castle columns inside bounds', () => {
    for (const level of LEVELS) {
      expect(level.goalX).toBeGreaterThan(0);
      expect(level.goalX).toBeLessThan(level.widthCols * TILE_SIZE);
      expect(level.castleX).toBeGreaterThan(0);
      expect(level.castleX).toBeLessThanOrEqual(level.widthCols * TILE_SIZE);
    }
  });

  it('has a checkpoint inside bounds on a non-solid tile', () => {
    for (const level of LEVELS) {
      const col = Math.floor(level.checkpointX / TILE_SIZE);
      const row = Math.floor(level.checkpointY / TILE_SIZE);
      expect(col).toBeGreaterThanOrEqual(0);
      expect(row).toBeGreaterThanOrEqual(0);
      const tile = tileAt(LEVELS.indexOf(level), col, row);
      expect(tile, `${level.code} checkpoint tile`).not.toBeUndefined();
      expect(isSolidTile(tile as TileType), `${level.code} checkpoint inside solid tile`).toBe(false);
    }
  });

  it('places all coins on distinct in-boss positions', () => {
    for (const level of LEVELS) {
      const seen = new Set<string>();
      for (const coin of level.coins) {
        expect(coin.col, `${level.code} coin col`).toBeGreaterThanOrEqual(0);
        expect(coin.col).toBeLessThan(level.widthCols);
        expect(coin.row).toBeGreaterThanOrEqual(0);
        expect(coin.row).toBeLessThan(level.tiles.length);
        const key = `${coin.col},${coin.row}`;
        expect(seen.has(key), `${level.code} duplicate coin at ${key}`).toBe(false);
        seen.add(key);
      }
    }
  });

  it('never stacks a coin on a solid tile', () => {
    for (const level of LEVELS) {
      for (const coin of level.coins) {
        const tile = level.tiles[coin.row][coin.col];
        expect(isSolidTile(tile), `${level.code} coin unreachable at ${coin.col},${coin.row}`).toBe(false);
      }
    }
  });

  it('places all enemies inside bounds with valid patrol ranges', () => {
    for (const level of LEVELS) {
      for (const enemy of level.enemies) {
        expect(enemy.col, `${level.code} enemy col`).toBeGreaterThanOrEqual(0);
        expect(enemy.col).toBeLessThan(level.widthCols);
        expect(enemy.row).toBeGreaterThanOrEqual(0);
        expect(enemy.row).toBeLessThan(level.tiles.length);
        if (enemy.patrolCols) {
          const [minCol, maxCol] = enemy.patrolCols;
          expect(minCol).toBeLessThanOrEqual(maxCol);
          expect(minCol).toBeGreaterThanOrEqual(0);
          expect(maxCol).toBeLessThan(level.widthCols);
        }
      }
    }
  });

  it('places hazards and platforms inside bounds', () => {
    for (const level of LEVELS) {
      for (const hazard of level.hazards ?? []) {
        expect(hazard.col).toBeGreaterThanOrEqual(0);
        expect(hazard.col).toBeLessThan(level.widthCols);
        expect(hazard.row).toBeGreaterThanOrEqual(0);
        expect(hazard.row).toBeLessThan(level.tiles.length);
        expect(hazard.speed === undefined || hazard.speed > 0, `${level.code} hazard speed`).toBe(true);
      }
      for (const platform of level.platforms ?? []) {
        expect(platform.widthCols).toBeGreaterThan(0);
        expect(platform.col).toBeGreaterThanOrEqual(0);
        expect(platform.col + platform.widthCols).toBeLessThanOrEqual(level.widthCols);
        expect(platform.endCol).toBeGreaterThanOrEqual(0);
        expect(platform.endCol + platform.widthCols).toBeLessThanOrEqual(level.widthCols);
        expect(platform.row).toBeGreaterThanOrEqual(0);
        expect(platform.row).toBeLessThan(level.tiles.length);
        expect(platform.endRow).toBeGreaterThanOrEqual(0);
        expect(platform.endRow).toBeLessThan(level.tiles.length);
        expect(platform.speed).toBeGreaterThan(0);
      }
    }
  });

  it('places pipe warps and sub-area coins inside bounds', () => {
    for (const level of LEVELS) {
      for (const warp of level.pipeWarps ?? []) {
        expect(warp.col).toBeGreaterThanOrEqual(0);
        expect(warp.col).toBeLessThan(level.widthCols);
        expect(warp.row).toBeGreaterThanOrEqual(0);
        expect(warp.row).toBeLessThan(level.tiles.length);
        expect(warp.targetX).toBeGreaterThanOrEqual(0);
        expect(warp.targetY).toBeGreaterThanOrEqual(0);
        if (warp.targetStageIndex !== undefined) {
          expect(warp.targetStageIndex, `${level.code} warp target stage`).toBeGreaterThanOrEqual(0);
          expect(warp.targetStageIndex).toBeLessThan(LEVELS.length);
        }
      }
      if (level.subAreaTiles && level.subAreaCoins) {
        const subWidth = level.subAreaTiles[0].length;
        const subHeight = level.subAreaTiles.length;
        for (const coin of level.subAreaCoins) {
          expect(coin.col, `${level.code} subArea coin col`).toBeGreaterThanOrEqual(0);
          expect(coin.col).toBeLessThan(subWidth);
          expect(coin.row).toBeGreaterThanOrEqual(0);
          expect(coin.row).toBeLessThan(subHeight);
          const subTile = level.subAreaTiles[coin.row][coin.col] as TileType;
          expect(
            isSolidTile(subTile),
            `${level.code} subArea coin trapped inside solid tile at ${coin.col},${coin.row}`
          ).toBe(false);
        }
      }
      for (const enemy of level.enemies) {
        const tile = level.tiles[enemy.row][enemy.col] as TileType;
        if (!['SPIDER', 'UNGOLIANT_SPAWN', 'GIANT_SPIDER'].includes(enemy.kind)) {
          expect(
            isSolidTile(tile),
            `${level.code} enemy ${enemy.kind} inside solid tile at ${enemy.col},${enemy.row}`
          ).toBe(false);
        }
        if (enemy.kind === 'ARCHER') {
          const below = level.tiles[enemy.row + 1]?.[enemy.col] as TileType | undefined;
          expect(
            below !== undefined && (isSolidTile(below) || isOneWayBridge(below)),
            `${level.code} archer floating without ground at ${enemy.col},${enemy.row}`
          ).toBe(true);
        }
      }
    }
  });

  it('has positive time limits everywhere', () => {
    for (const level of LEVELS) {
      expect(level.timeLimit, level.code).toBeGreaterThan(0);
    }
  });

  it('marks boss stages with a boss name and exactly one final stage', () => {
    const finalStages = LEVELS.filter((level) => level.isFinalStage);
    expect(finalStages.length).toBeLessThanOrEqual(1);
    for (const level of LEVELS) {
      if (level.isBossStage) {
        expect(level.bossName, `${level.code} missing bossName`).toBeTruthy();
      }
    }
  });

  it('has landing ground under spawn and near the goal', () => {
    for (const level of LEVELS) {
      // Spawn: some column within ±1 of the spawn column must have solid
      // ground within a few rows below the spawn point, or the player
      // spawns into an immediate fall.
      const spawnCol = Math.floor(level.spawnX / TILE_SIZE);
      const spawnRow = Math.floor(level.spawnY / TILE_SIZE);
      let spawnGround = false;
      for (let c = Math.max(0, spawnCol - 1); c <= spawnCol + 1; c++) {
        for (let r = spawnRow; r < Math.min(level.tiles.length, spawnRow + 7); r++) {
          const tile = level.tiles[r][c] as TileType;
          if (isSolidTile(tile) || isOneWayBridge(tile)) {
            spawnGround = true;
          }
        }
      }
      expect(spawnGround, `${level.code} spawn has landing ground`).toBe(true);

      // Goal: near goalX there must be a standable spot — solid ground with
      // headroom — or the stage cannot be completed.
      const goalCol = Math.floor(level.goalX / TILE_SIZE);
      let goalStand = false;
      for (let c = Math.max(0, goalCol - 3); c <= Math.min(level.widthCols - 1, goalCol + 3); c++) {
        for (let r = 1; r < level.tiles.length; r++) {
          const ground = level.tiles[r][c] as TileType;
          const above = level.tiles[r - 1][c] as TileType;
          const above2 = level.tiles[Math.max(0, r - 2)][c] as TileType;
          if (
            (isSolidTile(ground) || isOneWayBridge(ground)) &&
            !isSolidTile(above) &&
            !isSolidTile(above2)
          ) {
            goalStand = true;
          }
        }
      }
      expect(goalStand, `${level.code} goal area is standable`).toBe(true);
    }
  });

  it('has rectangular sub area grids of valid tiles when present', () => {
    for (const level of LEVELS) {
      if (level.subAreaTiles) {
        expect(level.subAreaTiles.length, `${level.code} subArea rows`).toBeGreaterThan(0);
        const width = level.subAreaTiles[0].length;
        expect(width, `${level.code} subArea width`).toBeGreaterThan(0);
        for (const [rowIndex, row] of level.subAreaTiles.entries()) {
          expect(row.length, `${level.code} subArea row ${rowIndex}`).toBe(width);
          for (const tile of row) {
            expect(VALID_TILES.has(tile), `${level.code} subArea tile value ${tile}`).toBe(true);
          }
        }
        expect(level.subAreaCoins, `${level.code} subArea without coins`).toBeTruthy();
      }
    }
  });

  it('scales difficulty progressively from The Shire (easy) up to Thangorodrim (peak) across all 20 realms', () => {
    const countTiles = (grid: number[][], tileType: TileType) =>
      grid.reduce((sum, row) => sum + row.filter((t) => t === tileType).length, 0);

    expect(LEVELS.length).toBe(20);
    const shire = LEVELS[0];
    const mirkwood = LEVELS[1];
    const laketown = LEVELS[2];
    const moria = LEVELS[3];
    const isengard = LEVELS[4];
    const rivendell = LEVELS[5];
    const fangorn = LEVELS[6];
    const rohan = LEVELS[7];
    const helmsDeep = LEVELS[8];
    const minasTirith = LEVELS[9];
    const cirithUngol = LEVELS[10];
    const mordor = LEVELS[11];
    const weathertop = LEVELS[12];
    const lothlorien = LEVELS[13];
    const erebor = LEVELS[14];
    const blackGate = LEVELS[15];
    const doriath = LEVELS[16];
    const gondolin = LEVELS[17];
    const bragollach = LEVELS[18];
    const thangorodrim = LEVELS[19];

    expect(mordor.isFinalStage).toBe(false);
    expect(thangorodrim.isFinalStage).toBe(true);
    expect(mirkwood.isBossStage).toBe(true);
    expect(mirkwood.enemies.filter((e) => e.kind === 'GIANT_SPIDER').length).toBeGreaterThanOrEqual(6);
    expect(mirkwood.enemies.some((e) => e.kind === 'NECROMANCER')).toBe(true);
    expect(gondolin.enemies.some((e) => e.kind === 'GOTHMOG')).toBe(true);
    expect(bragollach.enemies.some((e) => e.kind === 'GLAURUNG')).toBe(true);
    expect(thangorodrim.enemies.some((e) => e.kind === 'MORGOTH')).toBe(true);

    // Shire starts easy: no static spike traps, no dynamic hazards, no fast chargers/bombers/trolls/ringwraiths/elites
    expect(countTiles(shire.tiles, TileType.SPIKE_TRAP)).toBe(0);
    expect(shire.hazards?.length ?? 0).toBe(0);
    expect(
      shire.enemies.some((e) =>
        [
          'WARG_RIDER',
          'BOMBER_ORC',
          'TROLL',
          'STONE_TROLL',
          'OLOG_HAI',
          'SNOW_TROLL',
          'RINGWRAITH',
          'NECROMANCER',
          'LAVA_SPARK',
          'CORSAIR',
          'EASTERLING',
          'URUK_BERSERKER',
          'FELL_BEAST',
          'CAVE_DRAKE',
          'WEREWOLF',
          'VAMPIRE_BAT',
          'UNGOLIANT_SPAWN',
          'COLD_DRAKE',
        ].includes(e.kind)
      )
    ).toBe(false);

    // Progressive enemy count ramp from Shire -> Mordor, bonus Third Age realms, and First Age peak
    expect(shire.enemies.length).toBeLessThan(mirkwood.enemies.length);
    expect(mirkwood.enemies.length).toBeLessThan(laketown.enemies.length);
    expect(laketown.enemies.length).toBeLessThan(moria.enemies.length);
    expect(moria.enemies.length).toBeLessThanOrEqual(isengard.enemies.length);
    expect(rivendell.enemies.length).toBeGreaterThanOrEqual(isengard.enemies.length);
    expect(fangorn.enemies.length).toBeGreaterThanOrEqual(rivendell.enemies.length);
    expect(rohan.enemies.length).toBeGreaterThanOrEqual(fangorn.enemies.length);
    expect(helmsDeep.enemies.length).toBeGreaterThanOrEqual(rohan.enemies.length);
    expect(minasTirith.enemies.length).toBeGreaterThanOrEqual(helmsDeep.enemies.length);
    expect(cirithUngol.enemies.length).toBeGreaterThanOrEqual(minasTirith.enemies.length);
    expect(mordor.enemies.length).toBeGreaterThanOrEqual(cirithUngol.enemies.length);
    expect(mordor.enemies.length).toBeGreaterThanOrEqual(30);
    expect(weathertop.enemies.length).toBeGreaterThanOrEqual(20);
    expect(lothlorien.enemies.length).toBeGreaterThanOrEqual(20);
    expect(erebor.enemies.length).toBeGreaterThanOrEqual(lothlorien.enemies.length);
    expect(blackGate.enemies.length).toBeGreaterThanOrEqual(erebor.enemies.length);
    expect(doriath.enemies.length).toBeGreaterThanOrEqual(mordor.enemies.length);
    expect(gondolin.enemies.length).toBeGreaterThanOrEqual(mordor.enemies.length);
    expect(bragollach.enemies.length).toBeGreaterThanOrEqual(gondolin.enemies.length);
    expect(thangorodrim.enemies.length).toBeGreaterThanOrEqual(bragollach.enemies.length);

    // Progressive hazard ramp peaking at Thangorodrim
    const hazardTotal = (lvl: typeof shire) =>
      countTiles(lvl.tiles, TileType.SPIKE_TRAP) + (lvl.hazards?.length ?? 0);
    expect(hazardTotal(shire)).toBe(0);
    expect(hazardTotal(mirkwood)).toBeGreaterThan(hazardTotal(shire));
    expect(hazardTotal(moria)).toBeGreaterThan(hazardTotal(laketown));
    expect(hazardTotal(rivendell)).toBeGreaterThanOrEqual(hazardTotal(isengard));
    expect(hazardTotal(fangorn)).toBeGreaterThanOrEqual(hazardTotal(rivendell));
    expect(hazardTotal(rohan)).toBeGreaterThanOrEqual(hazardTotal(fangorn));
    expect(hazardTotal(helmsDeep)).toBeGreaterThanOrEqual(hazardTotal(rohan));
    expect(hazardTotal(minasTirith)).toBeGreaterThanOrEqual(hazardTotal(helmsDeep));
    expect(hazardTotal(cirithUngol)).toBeGreaterThanOrEqual(hazardTotal(minasTirith));
    expect(hazardTotal(mordor)).toBeGreaterThanOrEqual(hazardTotal(cirithUngol));
    expect(hazardTotal(weathertop)).toBeGreaterThan(0);
    expect(hazardTotal(lothlorien)).toBeGreaterThan(0);
    expect(hazardTotal(erebor)).toBeGreaterThanOrEqual(hazardTotal(lothlorien));
    expect(hazardTotal(blackGate)).toBeGreaterThanOrEqual(hazardTotal(erebor));
    expect(doriath.hazards?.length ?? 0).toBeGreaterThan(0);
    expect(hazardTotal(doriath)).toBeGreaterThanOrEqual(hazardTotal(mordor));
    expect(hazardTotal(gondolin)).toBeGreaterThanOrEqual(hazardTotal(doriath));
    expect(hazardTotal(bragollach)).toBeGreaterThanOrEqual(hazardTotal(gondolin));
    expect(hazardTotal(thangorodrim)).toBeGreaterThanOrEqual(hazardTotal(bragollach));
  });

  it('distributes all 37 power-up rune blocks evenly across early, mid, and late sections of every realm', () => {
    const ALL_POWERUP_RUNES: TileType[] = [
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

    for (const level of LEVELS) {
      const found = new Set<TileType>();
      let earlyCount = 0;
      let midCount = 0;
      let lateCount = 0;
      const third = level.widthCols / 3;

      for (let r = 0; r < level.tiles.length; r++) {
        for (let c = 0; c < level.widthCols; c++) {
          const t = level.tiles[r][c] as TileType;
          if (ALL_POWERUP_RUNES.includes(t)) {
            found.add(t);
            if (c < third) earlyCount++;
            else if (c < third * 2) midCount++;
            else lateCount++;
          }
        }
      }

      for (const rune of ALL_POWERUP_RUNES) {
        expect(found.has(rune), `${level.code} missing power-up rune ${rune}`).toBe(true);
      }
      expect(earlyCount, `${level.code} early section power-ups`).toBeGreaterThanOrEqual(8);
      expect(midCount, `${level.code} mid section power-ups`).toBeGreaterThanOrEqual(8);
      expect(lateCount, `${level.code} late section power-ups`).toBeGreaterThanOrEqual(8);
    }
  });
});

describe('grid helpers', () => {
  it('cloneGrid deep-copies rows', () => {
    const grid = [
      [1, 2],
      [3, 4],
    ];
    const copy = cloneGrid(grid);
    copy[0][0] = 99;
    expect(grid[0][0]).toBe(1);
    expect(copy[0][0]).toBe(99);
  });

  it('classifies solid tiles correctly', () => {
    expect(isSolidTile(TileType.GROUND)).toBe(true);
    expect(isSolidTile(TileType.BRICK)).toBe(true);
    expect(isSolidTile(TileType.USED_BLOCK)).toBe(true);
    expect(isSolidTile(TileType.EMPTY)).toBe(false);
    expect(isSolidTile(TileType.BRIDGE)).toBe(false);
  });

  it('classifies one-way bridges', () => {
    expect(isOneWayBridge(TileType.BRIDGE)).toBe(true);
    expect(isOneWayBridge(TileType.CRUMBLE_BRIDGE)).toBe(true);
    expect(isOneWayBridge(TileType.GROUND)).toBe(false);
    expect(isOneWayBridge(TileType.EMPTY)).toBe(false);
  });
});
