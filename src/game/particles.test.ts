import {describe, expect, it} from 'vitest';
import {
  createAmbientParticle,
  createBouncePadParticles,
  createCoinCollectParticles,
  createEnemyDefeatParticles,
  createFireExplosionParticles,
  createFireworkBurst,
  createItemCollectParticles,
  createRockBreakParticles,
  type DefeatMethod,
} from './particles';
import type {BiomeType, EnemyEntity, ItemEntity, Particle} from './types';

const BIOMES: BiomeType[] = [
  'SHIRE',
  'MIRKWOOD',
  'LAKETOWN',
  'MORIA',
  'ISENGARD',
  'RIVENDELL',
  'FANGORN',
  'ROHAN',
  'HELMS_DEEP',
  'MINAS_TIRITH',
  'CIRITH_UNGOL',
  'MORDOR',
  'WEATHERTOP',
  'LOTHLORIEN',
  'EREBOR',
  'BLACK_GATE',
  'DORIATH',
  'GONDOLIN',
  'BRAGOLLACH',
  'THANGORODRIM',
];

function makeEnemy(): EnemyEntity {
  return {
    id: 1,
    kind: 'GOBLIN',
    x: 100,
    y: 200,
    vx: 0,
    vy: 0,
    width: 24,
    height: 24,
    facing: 1,
    alive: true,
    squished: false,
    squishTimer: 0,
    shellMoving: false,
    onGround: true,
    animTime: 0,
    homeX: 100,
    homeY: 200,
    actionTimer: 0,
    hp: 1,
    maxHp: 1,
  };
}

function makeItem(kind: ItemEntity['kind']): ItemEntity {
  return {
    id: 1,
    kind,
    x: 50,
    y: 60,
    vx: 0,
    vy: 0,
    width: 24,
    height: 24,
    emergeY: 40,
    emerging: false,
    onGround: true,
    animTime: 0,
  };
}

const ITEM_KINDS = [
  'LEMBAS',
  'FLAME_OF_ANOR',
  'ONE_RING',
  'MIRUVOR_1UP',
  'FIREWORK_ROCKET',
  'MITHRIL_MAIL',
  'STAR_EARENDIL',
  'FEATHER_GWAIHIR',
  'STING_BLADE',
  'ENT_DRAUGHT',
  'PHIAL_GALADRIEL',
  'STAFF_WHITE',
  'HORN_GONDOR',
  'ATHELAS_HERB',
  'BOW_GALADHRIM',
  'HAMMER_DURIN',
  'SHADOWFAX_GRACE',
  'GOLD_MALLORN',
  'ELVEN_CLOAK',
  'AEGLOS_SPEAR',
  'NARSIL_SHARD',
  'PALANTIR_ORB',
  'ROHAN_STANDARD',
  'SILMARIL_JEWEL',
  'RINGIL_BLADE',
  'NAUGLAMIR_NECKLACE',
  'LUTHIEN_CLOAK',
  'DWARVEN_HATCHET',
  'MITHRIN_FROST_ORB',
  'GROND_MACE',
  'MIRROR_GALADRIEL',
  'BEORNS_FURY',
  'RADAGAST_FLOCK',
  'ELENDIL_STARLIGHT',
  'BOMBADIL_SONG',
  'KEY_OF_EREBOR',
  'WIND_OF_MANWE',
] as const;

const NEW_ENEMY_KINDS = [
  'WARG_RIDER',
  'BOMBER_ORC',
  'TROLL',
  'RINGWRAITH',
  'CORSAIR',
  'EASTERLING',
  'URUK_BERSERKER',
  'FELL_BEAST',
  'CAVE_DRAKE',
  'WITCH_KING',
  'WEREWOLF',
  'VAMPIRE_BAT',
  'UNGOLIANT_SPAWN',
  'COLD_DRAKE',
  'NECROMANCER',
  'STONE_TROLL',
  'OLOG_HAI',
  'SNOW_TROLL',
  'BARROW_WIGHT',
  'CREBAIN',
  'HARADRIM',
  'HUORN',
  'WATCHER_TENTACLE',
  'GOTHMOG',
  'GLAURUNG',
  'MORGOTH',
] as const;

function expectFiniteParticles(particles: readonly Particle[], label: string) {
  expect(particles.length, `${label} count`).toBeGreaterThan(0);
  for (const p of particles) {
    expect(Number.isFinite(p.x), `${label} x`).toBe(true);
    expect(Number.isFinite(p.y), `${label} y`).toBe(true);
    expect(Number.isFinite(p.vx), `${label} vx`).toBe(true);
    expect(Number.isFinite(p.vy), `${label} vy`).toBe(true);
    expect(p.life, `${label} life`).toBeGreaterThan(0);
    expect(p.maxLife, `${label} maxLife`).toBeGreaterThan(0);
    expect(p.life).toBeLessThanOrEqual(p.maxLife + 1e-9);
    expect(p.size, `${label} size`).toBeGreaterThan(0);
    expect(p.endSize, `${label} endSize`).toBeGreaterThanOrEqual(0);
    expect(p.color, `${label} color`).toMatch(/^#[0-9a-fA-F]{3,8}$/);
    expect(p.shape === undefined || p.shape.length > 0, `${label} shape`).toBe(true);
  }
}

describe('particle factories', () => {
  const defeatMethods: DefeatMethod[] = ['STOMP', 'FIRE', 'STAR', 'ROCKET', 'SHELL', 'SLAM', 'SLASH', 'GIANT', 'CRACK'];

  it('creates valid enemy defeat particles for every defeat method', () => {
    for (const method of defeatMethods) {
      expectFiniteParticles(createEnemyDefeatParticles(makeEnemy(), method), `defeat ${method}`);
      expectFiniteParticles(createEnemyDefeatParticles(makeEnemy(), method, -1), `defeat ${method} flipped`);
    }
    for (const kind of NEW_ENEMY_KINDS) {
      const enemy = {...makeEnemy(), kind};
      expectFiniteParticles(createEnemyDefeatParticles(enemy, 'STOMP'), `defeat ${kind}`);
    }
  });

  it('creates valid collect particles for every item kind', () => {
    for (const kind of ITEM_KINDS) {
      expectFiniteParticles(createItemCollectParticles(makeItem(kind)), `item ${kind}`);
    }
  });

  it('creates valid coin collect particles', () => {
    expectFiniteParticles(createCoinCollectParticles(10, 20, false, false), 'coin');
    expectFiniteParticles(createCoinCollectParticles(10, 20, true, true), 'mithril magnetized');
  });

  it('creates one valid ambient particle per biome', () => {
    for (const biome of BIOMES) {
      const particle = createAmbientParticle(biome, 0, 800, 480);
      expectFiniteParticles([particle], `ambient ${biome}`);
    }
  });

  it('creates valid firework and rock break bursts', () => {
    expectFiniteParticles(createFireworkBurst(400, 240), 'firework');
    for (const biome of BIOMES) {
      expectFiniteParticles(createRockBreakParticles(100, 100, biome), `rock ${biome}`);
    }
  });

  it('creates valid fire explosions and bounce pad bursts', () => {
    expectFiniteParticles(createFireExplosionParticles(50, 50), 'fire x1');
    expectFiniteParticles(createFireExplosionParticles(50, 50, 2.5), 'fire x2.5');
    expectFiniteParticles(createBouncePadParticles(120, 300), 'bounce pad');
  });
});
