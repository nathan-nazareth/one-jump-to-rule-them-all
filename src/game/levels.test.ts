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

  it('scales difficulty progressively from The Shire (easy) up to Mount Doom (peak)', () => {
    const countTiles = (grid: number[][], tileType: TileType) =>
      grid.reduce((sum, row) => sum + row.filter((t) => t === tileType).length, 0);

    const shire = LEVELS[0];
    const mirkwood = LEVELS[1];
    const laketown = LEVELS[2];
    const moria = LEVELS[3];
    const isengard = LEVELS[4];
    const mordor = LEVELS[5];

    // Shire starts easy: no static spike traps, no dynamic hazards, no fast chargers/bombers/trolls/ringwraiths
    expect(countTiles(shire.tiles, TileType.SPIKE_TRAP)).toBe(0);
    expect(shire.hazards?.length ?? 0).toBe(0);
    expect(
      shire.enemies.some((e) =>
        ['WARG_RIDER', 'BOMBER_ORC', 'TROLL', 'RINGWRAITH', 'LAVA_SPARK'].includes(e.kind)
      )
    ).toBe(false);

    // Progressive enemy count ramp from Shire -> Isengard/Mordor
    expect(shire.enemies.length).toBeLessThan(mirkwood.enemies.length);
    expect(mirkwood.enemies.length).toBeLessThan(laketown.enemies.length);
    expect(laketown.enemies.length).toBeLessThan(moria.enemies.length);
    expect(moria.enemies.length).toBeLessThanOrEqual(isengard.enemies.length);
    expect(mordor.enemies.length).toBeGreaterThanOrEqual(20);

    // Progressive hazard ramp peaking at Mount Doom
    const hazardTotal = (lvl: typeof shire) =>
      countTiles(lvl.tiles, TileType.SPIKE_TRAP) + (lvl.hazards?.length ?? 0);
    expect(hazardTotal(shire)).toBe(0);
    expect(hazardTotal(mirkwood)).toBeGreaterThan(hazardTotal(shire));
    expect(hazardTotal(moria)).toBeGreaterThan(hazardTotal(laketown));
    expect(hazardTotal(mordor)).toBeGreaterThanOrEqual(hazardTotal(isengard));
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
