import { BiomeType, EnemyEntity, ItemEntity, Particle } from './types';

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function createItemCollectParticles(item: ItemEntity): Particle[] {
  const cx = item.x + item.width / 2;
  const cy = item.y + item.height / 2;
  const out: Particle[] = [];

  const addRing = (color: string, startR = 6, endR = 34, life = 0.34) => {
    out.push({
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: startR,
      endSize: endR,
      color,
      life,
      maxLife: life,
      gravity: 0,
      shape: 'RING',
      glow: true,
    });
  };

  const addBurst = (
    count: number,
    colors: readonly string[],
    opts: {
      shape?: Particle['shape'];
      minSpd?: number;
      maxSpd?: number;
      sizeMin?: number;
      sizeMax?: number;
      lifeMin?: number;
      lifeMax?: number;
      gravity?: number;
      drag?: number;
      glow?: boolean;
      upwardBias?: number;
    } = {}
  ) => {
    const {
      shape = 'SPARK',
      minSpd = 75,
      maxSpd = 190,
      sizeMin = 4,
      sizeMax = 7,
      lifeMin = 0.35,
      lifeMax = 0.65,
      gravity = 220,
      drag = 2.4,
      glow = true,
      upwardBias = -45,
    } = opts;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + randRange(-0.22, 0.22);
      const spd = randRange(minSpd, maxSpd);
      const life = randRange(lifeMin, lifeMax);
      out.push({
        x: cx + randRange(-4, 4),
        y: cy + randRange(-4, 4),
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd + upwardBias,
        size: randRange(sizeMin, sizeMax),
        endSize: 1,
        color: pick(colors),
        life,
        maxLife: life,
        gravity,
        drag,
        shape,
        glow,
        rotation: randRange(0, Math.PI * 2),
        spin: randRange(-9, 9),
      });
    }
  };

  switch (item.kind) {
    case 'LEMBAS':
      addRing('#4ade80', 6, 34, 0.32);
      addBurst(8, ['#4ade80', '#16a34a', '#86efac'], {
        shape: 'LEAF',
        minSpd: 65,
        maxSpd: 145,
        sizeMin: 5,
        sizeMax: 8,
        gravity: 160,
        drag: 3.0,
        glow: false,
      });
      addBurst(8, ['#fbbf24', '#fef08a'], {
        shape: 'STAR',
        minSpd: 90,
        maxSpd: 170,
        sizeMin: 4,
        sizeMax: 7,
        gravity: 90,
      });
      break;

    case 'FLAME_OF_ANOR':
      addRing('#fb923c', 6, 38, 0.36);
      addBurst(14, ['#f97316', '#fbbf24', '#fef08a'], {
        shape: 'EMBER',
        minSpd: 85,
        maxSpd: 205,
        sizeMin: 4,
        sizeMax: 7,
        gravity: -120,
        drag: 2.2,
      });
      addBurst(6, ['#fef08a', '#ffffff'], {
        shape: 'STAR',
        minSpd: 110,
        maxSpd: 185,
        sizeMin: 5,
        sizeMax: 8,
        gravity: 0,
      });
      break;

    case 'FIREWORK_ROCKET':
      addRing('#ef4444', 6, 42, 0.35);
      addRing('#fbbf24', 4, 28, 0.25);
      addBurst(16, ['#ef4444', '#f97316', '#fbbf24', '#fef08a', '#38bdf8'], {
        shape: 'SPARK',
        minSpd: 120,
        maxSpd: 245,
        sizeMin: 4,
        sizeMax: 7,
        gravity: 260,
        drag: 2.8,
        upwardBias: -65,
      });
      addBurst(6, ['#fef08a', '#ffffff'], {
        shape: 'STAR',
        minSpd: 85,
        maxSpd: 165,
        sizeMin: 5,
        sizeMax: 9,
        gravity: 0,
      });
      break;

    case 'MITHRIL_MAIL':
      addRing('#7dd3fc', 8, 38, 0.36);
      addBurst(12, ['#e2e8f0', '#cbd5e1', '#38bdf8', '#7dd3fc'], {
        shape: 'STAR',
        minSpd: 90,
        maxSpd: 195,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 110,
        drag: 2.5,
      });
      addBurst(8, ['#ffffff', '#38bdf8'], {
        shape: 'SPARK',
        minSpd: 110,
        maxSpd: 185,
        sizeMin: 3,
        sizeMax: 6,
        gravity: 220,
      });
      break;

    case 'ONE_RING':
      addRing('#fbbf24', 6, 44, 0.4);
      addRing('#fef08a', 4, 28, 0.28);
      addBurst(16, ['#fbbf24', '#fef08a', '#f59e0b'], {
        shape: 'STAR',
        minSpd: 110,
        maxSpd: 230,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 60,
        drag: 2.4,
      });
      break;

    case 'STAR_EARENDIL':
      addRing('#fde047', 6, 46, 0.42);
      addRing('#38bdf8', 4, 30, 0.3);
      addBurst(18, ['#fde047', '#34d399', '#38bdf8', '#fb923c', '#ffffff'], {
        shape: 'STAR',
        minSpd: 115,
        maxSpd: 250,
        sizeMin: 5,
        sizeMax: 9,
        gravity: 80,
        drag: 2.2,
      });
      break;

    case 'MIRUVOR_1UP':
      addRing('#4ade80', 6, 38, 0.36);
      addBurst(12, ['#4ade80', '#a7f3d0', '#fde047'], {
        shape: 'EMBER',
        minSpd: 75,
        maxSpd: 165,
        sizeMin: 4,
        sizeMax: 7,
        gravity: -150,
        drag: 2.0,
        upwardBias: -85,
      });
      addBurst(6, ['#fde047', '#ffffff'], {
        shape: 'STAR',
        minSpd: 90,
        maxSpd: 160,
        sizeMin: 5,
        sizeMax: 8,
        gravity: -40,
      });
      break;

    case 'FEATHER_GWAIHIR':
      addRing('#f59e0b', 6, 40, 0.35);
      addBurst(14, ['#fde68a', '#f59e0b', '#fef3c7', '#78350f'], {
        shape: 'LEAF',
        minSpd: 90,
        maxSpd: 210,
        sizeMin: 5,
        sizeMax: 8,
        gravity: 90,
        drag: 2.2,
        upwardBias: -95,
      });
      break;

    case 'STING_BLADE':
      addRing('#38bdf8', 6, 42, 0.34);
      addBurst(14, ['#7dd3fc', '#e0f2fe', '#38bdf8', '#ffffff'], {
        shape: 'SPARK',
        minSpd: 120,
        maxSpd: 245,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 110,
        drag: 2.8,
      });
      break;

    case 'ENT_DRAUGHT':
      addRing('#10b981', 8, 48, 0.4);
      addBurst(14, ['#10b981', '#84cc16', '#fde047'], {
        shape: 'LEAF',
        minSpd: 95,
        maxSpd: 205,
        sizeMin: 5,
        sizeMax: 9,
        gravity: 140,
        drag: 2.1,
      });
      break;

    case 'PHIAL_GALADRIEL':
      addRing('#e0f2fe', 8, 46, 0.42);
      addBurst(16, ['#e0f2fe', '#bae6fd', '#fde047', '#ffffff'], {
        shape: 'STAR',
        minSpd: 85,
        maxSpd: 215,
        sizeMin: 4,
        sizeMax: 8,
        gravity: -40,
        drag: 2.6,
      });
      break;

    case 'STAFF_WHITE':
      addRing('#f8fafc', 8, 52, 0.4);
      addRing('#fde047', 4, 34, 0.28);
      addBurst(16, ['#ffffff', '#e0f2fe', '#fde047', '#38bdf8'], {
        shape: 'STAR',
        minSpd: 105,
        maxSpd: 235,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: 30,
        drag: 2.5,
      });
      break;

    case 'HORN_GONDOR':
      addRing('#fbbf24', 10, 68, 0.46);
      addRing('#ef4444', 6, 44, 0.34);
      addBurst(18, ['#fbbf24', '#fef08a', '#f97316', '#ffffff'], {
        shape: 'SPARK',
        minSpd: 130,
        maxSpd: 270,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 120,
        drag: 2.2,
      });
      break;

    case 'ATHELAS_HERB':
      addRing('#34d399', 8, 44, 0.38);
      addBurst(14, ['#34d399', '#86efac', '#10b981', '#fde047'], {
        shape: 'LEAF',
        minSpd: 80,
        maxSpd: 185,
        sizeMin: 5,
        sizeMax: 8.5,
        gravity: 90,
        drag: 2.4,
      });
      break;

    case 'BOW_GALADHRIM':
      addRing('#fde047', 8, 44, 0.34);
      addBurst(14, ['#fde047', '#f59e0b', '#86efac', '#ffffff'], {
        shape: 'SPARK',
        minSpd: 115,
        maxSpd: 240,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 70,
        drag: 2.5,
      });
      break;

    case 'HAMMER_DURIN':
      addRing('#f97316', 8, 48, 0.38);
      addRing('#38bdf8', 4, 30, 0.28);
      addBurst(16, ['#94a3b8', '#e2e8f0', '#fb923c', '#38bdf8'], {
        shape: 'SQUARE',
        minSpd: 95,
        maxSpd: 225,
        sizeMin: 4.5,
        sizeMax: 8,
        gravity: 340,
        drag: 2.0,
      });
      break;

    case 'SHADOWFAX_GRACE':
      addRing('#f8fafc', 8, 52, 0.4);
      addBurst(16, ['#f8fafc', '#e0f2fe', '#bae6fd', '#cbd5e1'], {
        shape: 'STAR',
        minSpd: 120,
        maxSpd: 255,
        sizeMin: 4,
        sizeMax: 8,
        gravity: -30,
        drag: 2.2,
      });
      break;

    case 'GOLD_MALLORN':
      addRing('#fbbf24', 10, 62, 0.44);
      addBurst(16, ['#fbbf24', '#fef08a', '#f59e0b', '#ffffff'], {
        shape: 'LEAF',
        minSpd: 85,
        maxSpd: 215,
        sizeMin: 5,
        sizeMax: 8.5,
        gravity: 85,
        drag: 2.3,
      });
      break;

    case 'ELVEN_CLOAK':
      addRing('#34d399', 8, 48, 0.38);
      addBurst(14, ['#34d399', '#6ee7b7', '#a7f3d0', '#38bdf8'], {
        shape: 'LEAF',
        minSpd: 90,
        maxSpd: 210,
        sizeMin: 5,
        sizeMax: 8,
        gravity: 60,
        drag: 2.6,
      });
      break;

    case 'AEGLOS_SPEAR':
      addRing('#7dd3fc', 8, 48, 0.36);
      addBurst(16, ['#e0f2fe', '#7dd3fc', '#38bdf8', '#ffffff'], {
        shape: 'SPARK',
        minSpd: 120,
        maxSpd: 255,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 90,
        drag: 2.5,
      });
      break;

    case 'NARSIL_SHARD':
      addRing('#fde047', 10, 56, 0.4);
      addRing('#f97316', 6, 36, 0.28);
      addBurst(18, ['#fef08a', '#fde047', '#f59e0b', '#ffffff'], {
        shape: 'STAR',
        minSpd: 120,
        maxSpd: 260,
        sizeMin: 5,
        sizeMax: 9,
        gravity: 60,
        drag: 2.4,
      });
      break;

    case 'PALANTIR_ORB':
      addRing('#818cf8', 8, 54, 0.42);
      addBurst(16, ['#6366f1', '#a5b4fc', '#e0e7ff', '#38bdf8'], {
        shape: 'STAR',
        minSpd: 85,
        maxSpd: 215,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: -20,
        drag: 2.7,
      });
      break;

    case 'ROHAN_STANDARD':
      addRing('#f59e0b', 10, 66, 0.44);
      addRing('#4ade80', 6, 40, 0.3);
      addBurst(18, ['#fbbf24', '#fef08a', '#22c55e', '#ffffff'], {
        shape: 'SPARK',
        minSpd: 130,
        maxSpd: 270,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: 110,
        drag: 2.2,
      });
      break;

    case 'SILMARIL_JEWEL':
      addRing('#fef9c3', 10, 64, 0.44);
      addRing('#38bdf8', 6, 42, 0.32);
      addBurst(20, ['#ffffff', '#fef08a', '#bae6fd', '#fde047'], {
        shape: 'STAR',
        minSpd: 115,
        maxSpd: 265,
        sizeMin: 5,
        sizeMax: 9,
        gravity: 20,
        drag: 2.5,
      });
      break;

    case 'RINGIL_BLADE':
      addRing('#38bdf8', 8, 52, 0.38);
      addRing('#e0f2fe', 4, 34, 0.28);
      addBurst(16, ['#e0f2fe', '#7dd3fc', '#38bdf8', '#ffffff'], {
        shape: 'SPARK',
        minSpd: 120,
        maxSpd: 255,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 80,
        drag: 2.6,
      });
      break;

    case 'NAUGLAMIR_NECKLACE':
      addRing('#fbbf24', 10, 58, 0.42);
      addBurst(18, ['#fbbf24', '#fef08a', '#38bdf8', '#ffffff'], {
        shape: 'STAR',
        minSpd: 95,
        maxSpd: 230,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: 80,
        drag: 2.4,
      });
      break;

    case 'LUTHIEN_CLOAK':
      addRing('#818cf8', 8, 52, 0.42);
      addBurst(16, ['#a5b4fc', '#e0e7ff', '#38bdf8', '#c084fc'], {
        shape: 'LEAF',
        minSpd: 80,
        maxSpd: 195,
        sizeMin: 5,
        sizeMax: 8.5,
        gravity: 20,
        drag: 2.6,
      });
      break;

    case 'DWARVEN_HATCHET':
      addRing('#fb923c', 8, 48, 0.36);
      addBurst(15, ['#cbd5e1', '#f97316', '#fbbf24', '#e2e8f0'], {
        shape: 'SPARK',
        minSpd: 115,
        maxSpd: 250,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 160,
        drag: 2.4,
      });
      break;

    case 'MITHRIN_FROST_ORB':
      addRing('#38bdf8', 8, 52, 0.4);
      addBurst(16, ['#e0f2fe', '#7dd3fc', '#38bdf8', '#ffffff'], {
        shape: 'STAR',
        minSpd: 95,
        maxSpd: 225,
        sizeMin: 4,
        sizeMax: 8.5,
        gravity: 50,
        drag: 2.6,
      });
      break;

    case 'GROND_MACE':
      addRing('#ef4444', 10, 58, 0.4);
      addBurst(16, ['#dc2626', '#f97316', '#78716c', '#fbbf24'], {
        shape: 'SQUARE',
        minSpd: 110,
        maxSpd: 250,
        sizeMin: 5,
        sizeMax: 9,
        gravity: 360,
        drag: 1.9,
      });
      break;

    case 'MIRROR_GALADRIEL':
      addRing('#bae6fd', 8, 54, 0.42);
      addBurst(16, ['#ffffff', '#e0f2fe', '#7dd3fc', '#c7d2fe'], {
        shape: 'STAR',
        minSpd: 85,
        maxSpd: 210,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: -20,
        drag: 2.6,
      });
      break;

    case 'BEORNS_FURY':
      addRing('#b45309', 10, 60, 0.42);
      addBurst(18, ['#d97706', '#f59e0b', '#fbbf24', '#78350f'], {
        shape: 'SPARK',
        minSpd: 130,
        maxSpd: 270,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: 160,
        drag: 2.1,
      });
      break;

    case 'RADAGAST_FLOCK':
      addRing('#4ade80', 8, 50, 0.4);
      addBurst(16, ['#4ade80', '#fde047', '#38bdf8', '#a3e635'], {
        shape: 'LEAF',
        minSpd: 90,
        maxSpd: 215,
        sizeMin: 5,
        sizeMax: 8.5,
        gravity: 40,
        drag: 2.3,
        upwardBias: -75,
      });
      break;

    case 'ELENDIL_STARLIGHT':
      addRing('#60a5fa', 10, 58, 0.42);
      addBurst(18, ['#60a5fa', '#e0f2fe', '#fde047', '#ffffff'], {
        shape: 'STAR',
        minSpd: 110,
        maxSpd: 245,
        sizeMin: 4.5,
        sizeMax: 9,
        gravity: 20,
        drag: 2.5,
      });
      break;

    case 'BOMBADIL_SONG':
      addRing('#fde047', 10, 56, 0.42);
      addBurst(18, ['#fde047', '#38bdf8', '#4ade80', '#f97316'], {
        shape: 'STAR',
        minSpd: 95,
        maxSpd: 225,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: 50,
        drag: 2.3,
      });
      break;

    case 'KEY_OF_EREBOR':
      addRing('#fbbf24', 8, 54, 0.4);
      addBurst(18, ['#fbbf24', '#fef08a', '#f59e0b', '#cbd5e1'], {
        shape: 'STAR',
        minSpd: 105,
        maxSpd: 235,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: 110,
        drag: 2.4,
      });
      break;

    case 'WIND_OF_MANWE':
      addRing('#e0f2fe', 10, 62, 0.42);
      addBurst(18, ['#f8fafc', '#bae6fd', '#7dd3fc', '#fde047'], {
        shape: 'LEAF',
        minSpd: 120,
        maxSpd: 265,
        sizeMin: 4.5,
        sizeMax: 8.5,
        gravity: -60,
        drag: 2.0,
        upwardBias: -105,
      });
      break;
  }

  return out;
}

export type DefeatMethod =
  | 'STOMP'
  | 'FIRE'
  | 'STAR'
  | 'ROCKET'
  | 'SHELL'
  | 'SLAM'
  | 'SLASH'
  | 'GIANT'
  | 'CRACK';

export function createEnemyDefeatParticles(
  e: EnemyEntity,
  method: DefeatMethod,
  dir = 1
): Particle[] {
  const cx = e.x + e.width / 2;
  const cy = e.y + e.height / 2;
  const out: Particle[] = [];

  if (
    (e.kind === 'BALROG' ||
      e.kind === 'MASTER' ||
      e.kind === 'SARUMAN' ||
      e.kind === 'LOBELIA' ||
      e.kind === 'NECROMANCER' ||
      e.kind === 'WITCH_KING' ||
      e.kind === 'SAURON' ||
      e.kind === 'GOTHMOG' ||
      e.kind === 'GLAURUNG' ||
      e.kind === 'MORGOTH') &&
    method !== 'CRACK'
  ) {
    // Massive boss eruption!
    const ringPrimary =
      e.kind === 'MASTER' || e.kind === 'LOBELIA'
        ? '#fbbf24'
        : e.kind === 'SARUMAN'
          ? '#38bdf8'
          : e.kind === 'NECROMANCER'
            ? '#9333ea'
            : e.kind === 'WITCH_KING'
              ? '#6366f1'
              : e.kind === 'SAURON' || e.kind === 'MORGOTH'
                ? '#dc2626'
                : e.kind === 'GLAURUNG'
                  ? '#84cc16'
                  : '#f97316';
    const ringSecondary =
      e.kind === 'MASTER' || e.kind === 'LOBELIA'
        ? '#fef08a'
        : e.kind === 'SARUMAN'
          ? '#f8fafc'
          : e.kind === 'NECROMANCER'
            ? '#ef4444'
            : e.kind === 'WITCH_KING' || e.kind === 'MORGOTH'
              ? '#c4b5fd'
              : e.kind === 'GLAURUNG'
                ? '#fbbf24'
                : '#fde047';
    out.push(
      {
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        size: 12,
        endSize: 78,
        color: ringPrimary,
        life: 0.48,
        maxLife: 0.48,
        gravity: 0,
        shape: 'RING',
        glow: true,
      },
      {
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        size: 8,
        endSize: 52,
        color: ringSecondary,
        life: 0.34,
        maxLife: 0.34,
        gravity: 0,
        shape: 'RING',
        glow: true,
      }
    );

    const bossPalette =
      e.kind === 'MASTER'
        ? ['#fbbf24', '#fef08a', '#991b1b', '#f5f5f4', '#f59e0b']
        : e.kind === 'LOBELIA'
          ? ['#fbbf24', '#e2e8f0', '#ec4899', '#94a3b8']
          : e.kind === 'NECROMANCER'
            ? ['#9333ea', '#4c1d95', '#ef4444', '#c084fc', '#18181b']
            : e.kind === 'SARUMAN'
              ? ['#f8fafc', '#cbd5e1', '#38bdf8', '#7dd3fc', '#1c1917']
              : e.kind === 'WITCH_KING'
                ? ['#6366f1', '#312e81', '#e2e8f0', '#a855f7', '#18181b']
                : e.kind === 'SAURON'
                  ? ['#dc2626', '#f97316', '#fbbf24', '#18181b', '#52525b']
                  : e.kind === 'GLAURUNG'
                    ? ['#65a30d', '#f97316', '#fbbf24', '#166534', '#fde047']
                    : e.kind === 'MORGOTH'
                      ? ['#fef08a', '#38bdf8', '#ef4444', '#18181b', '#ffffff']
                      : ['#f97316', '#fde047', '#dc2626', '#292524', '#57534e'];
    for (let i = 0; i < 34; i++) {
      const angle = randRange(0, Math.PI * 2);
      const spd = randRange(90, 290);
      const life = randRange(0.45, 0.9);
      const isChunk = i % 3 === 0;
      out.push({
        x: cx + randRange(-16, 16),
        y: cy + randRange(-24, 24),
        vx: Math.cos(angle) * spd + dir * 35,
        vy: Math.sin(angle) * spd - 90,
        size: isChunk ? randRange(5, 9) : randRange(4, 7),
        endSize: isChunk ? 3 : 1,
        color: pick(bossPalette),
        life,
        maxLife: life,
        gravity: isChunk ? 760 : 280,
        drag: isChunk ? 0.6 : 1.8,
        shape: isChunk ? 'SQUARE' : i % 2 === 0 ? 'EMBER' : 'STAR',
        glow: !isChunk,
        rotation: randRange(0, Math.PI * 2),
        spin: randRange(-10, 10),
      });
    }
    if (method === 'FIRE') {
      out.push(...createFireExplosionParticles(cx, cy, 1.85));
    }
    return out;
  }

  let palette: readonly string[];
  switch (e.kind) {
    case 'GOBLIN':
      palette = ['#65a30d', '#4d7c0f', '#78350f', '#d6d3d1'];
      break;
    case 'URUK':
    case 'URUK_SHELL':
      palette = ['#991b1b', '#475569', '#cbd5e1', '#f97316'];
      break;
    case 'ARCHER':
      palette = ['#4d7c0f', '#92400e', '#cbd5e1', '#facc15'];
      break;
    case 'NAZGUL_BAT':
      palette = ['#18181b', '#3f3f46', '#dc2626', '#ef4444'];
      break;
    case 'SPIDER':
      palette = ['#312e81', '#1e1b4b', '#ef4444', '#94a3b8'];
      break;
    case 'ALFRID':
      palette = ['#fbbf24', '#fef08a', '#292524', '#78350f'];
      break;
    case 'WARG_RIDER':
      palette = ['#78716c', '#44403c', '#991b1b', '#e2e8f0'];
      break;
    case 'BOMBER_ORC':
      palette = ['#f97316', '#fde047', '#dc2626', '#292524'];
      break;
    case 'TROLL':
      palette = ['#57534e', '#44403c', '#78716c', '#a8a29e'];
      break;
    case 'RINGWRAITH':
      palette = ['#09090b', '#3f3f46', '#7c3aed', '#ef4444'];
      break;
    case 'CORSAIR':
      palette = ['#0f172a', '#b91c1c', '#fbbf24', '#e2e8f0'];
      break;
    case 'EASTERLING':
      palette = ['#b45309', '#f59e0b', '#991b1b', '#fef08a'];
      break;
    case 'URUK_BERSERKER':
      palette = ['#dc2626', '#450a0a', '#94a3b8', '#f8fafc'];
      break;
    case 'FELL_BEAST':
      palette = ['#1e1b4b', '#334155', '#64748b', '#ef4444'];
      break;
    case 'CAVE_DRAKE':
      palette = ['#15803d', '#84cc16', '#f97316', '#fde047'];
      break;
    case 'WEREWOLF':
      palette = ['#475569', '#1e293b', '#ef4444', '#cbd5e1'];
      break;
    case 'VAMPIRE_BAT':
      palette = ['#312e81', '#18181b', '#f43f5e', '#c4b5fd'];
      break;
    case 'UNGOLIANT_SPAWN':
      palette = ['#1e1b4b', '#581c87', '#a855f7', '#ef4444'];
      break;
    case 'COLD_DRAKE':
      palette = ['#0284c7', '#7dd3fc', '#e0f2fe', '#94a3b8'];
      break;
    case 'GIANT_SPIDER':
      palette = ['#312e81', '#581c87', '#ef4444', '#94a3b8'];
      break;
    case 'STONE_TROLL':
      palette = ['#78716c', '#a8a29e', '#57534e', '#d6d3d1'];
      break;
    case 'OLOG_HAI':
      palette = ['#334155', '#475569', '#dc2626', '#94a3b8'];
      break;
    case 'SNOW_TROLL':
      palette = ['#e0f2fe', '#7dd3fc', '#cbd5e1', '#38bdf8'];
      break;
    case 'BARROW_WIGHT':
      palette = ['#5eead4', '#0f766e', '#e2e8f0', '#312e81'];
      break;
    case 'CREBAIN':
      palette = ['#18181b', '#27272a', '#52525b', '#71717a'];
      break;
    case 'HARADRIM':
      palette = ['#dc2626', '#fbbf24', '#7f1d1d', '#f59e0b'];
      break;
    case 'HUORN':
      palette = ['#3f6212', '#14532d', '#78350f', '#84cc16'];
      break;
    case 'WATCHER_TENTACLE':
      palette = ['#0f766e', '#1e3a8a', '#38bdf8', '#475569'];
      break;
    default:
      palette = ['#f97316', '#fde047', '#cbd5e1'];
      break;
  }

  // Shockwave ring color based on defeat method
  const ringColor =
    method === 'STAR'
      ? '#fde047'
      : method === 'FIRE' || method === 'ROCKET'
        ? '#f97316'
        : method === 'SLAM'
          ? '#38bdf8'
          : '#e2e8f0';

  if (method !== 'CRACK') {
    out.push({
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 5,
      endSize: method === 'STAR' || method === 'ROCKET' ? 32 : 24,
      color: ringColor,
      life: 0.26,
      maxLife: 0.26,
      gravity: 0,
      shape: 'RING',
      glow: method === 'STAR' || method === 'FIRE' || method === 'ROCKET',
    });
  }

  if (method === 'CRACK') {
    // Uruk shell crack sparks
    for (let i = 0; i < 8; i++) {
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = randRange(90, 175);
      const life = randRange(0.24, 0.42);
      out.push({
        x: cx + randRange(-8, 8),
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        size: randRange(3, 5),
        endSize: 1,
        color: i % 2 === 0 ? '#e2e8f0' : '#94a3b8',
        life,
        maxLife: life,
        gravity: 650,
        shape: 'SPARK',
        glow: true,
      });
    }
    return out;
  }

  if (method === 'STOMP') {
    // Side dust puffs + chunks
    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const life = randRange(0.28, 0.48);
      const isDust = i < 4;
      out.push({
        x: cx + side * randRange(2, 10),
        y: e.y + e.height - 6,
        vx: side * randRange(55, 145),
        vy: isDust ? randRange(-55, -15) : randRange(-170, -70),
        size: isDust ? randRange(5, 8) : randRange(3, 6),
        endSize: 1,
        color: isDust ? '#e7e5e4' : pick(palette),
        life,
        maxLife: life,
        gravity: isDust ? 120 : 720,
        drag: isDust ? 3.5 : 0.8,
        shape: isDust ? 'EMBER' : 'SQUARE',
        glow: false,
      });
    }
    return out;
  }

  if (method === 'FIRE') {
    out.push(...createFireExplosionParticles(cx, cy, 1.15));
    for (let i = 0; i < 8; i++) {
      const angle = randRange(0, Math.PI * 2);
      const spd = randRange(120, 260);
      const life = randRange(0.4, 0.72);
      out.push({
        x: cx + randRange(-6, 6),
        y: cy + randRange(-6, 6),
        vx: Math.cos(angle) * spd + dir * 55,
        vy: Math.sin(angle) * spd - 135,
        size: randRange(4.5, 7.5),
        endSize: 2,
        color: i % 2 === 0 ? pick(palette) : '#292524',
        life,
        maxLife: life,
        gravity: 680,
        drag: 1.1,
        shape: 'SQUARE',
        glow: false,
        rotation: randRange(0, Math.PI * 2),
        spin: randRange(-14, 14),
      });
    }
    return out;
  }

  // ROCKET / STAR / SHELL / SLAM / SLASH / GIANT high-energy burst
  const count = method === 'STAR' ? 16 : 13;
  const starColors = ['#fde047', '#34d399', '#38bdf8', '#fb923c', '#ffffff'];
  const fireColors = ['#f97316', '#fbbf24', '#fef08a', '#dc2626'];

  for (let i = 0; i < count; i++) {
    const angle = randRange(0, Math.PI * 2);
    const spd = randRange(95, 220);
    const life = randRange(0.32, 0.62);
    const useAccent = i % 2 === 0;
    let color = pick(palette);
    let shape: Particle['shape'] = 'SQUARE';
    let glow = false;

    if (method === 'STAR') {
      color = useAccent ? pick(starColors) : pick(palette);
      shape = useAccent ? 'STAR' : 'SPARK';
      glow = useAccent;
    } else if (method === 'ROCKET') {
      color = useAccent ? pick(fireColors) : pick(palette);
      shape = useAccent ? 'EMBER' : 'SPARK';
      glow = useAccent;
    } else {
      shape = useAccent ? 'SPARK' : 'SQUARE';
      glow = useAccent;
    }

    out.push({
      x: cx + randRange(-6, 6),
      y: cy + randRange(-6, 6),
      vx: Math.cos(angle) * spd + dir * 45,
      vy: Math.sin(angle) * spd - 95,
      size: randRange(3.5, 6.5),
      endSize: 1,
      color,
      life,
      maxLife: life,
      gravity: method === 'STAR' ? 380 : 620,
      drag: 1.5,
      shape,
      glow,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-10, 10),
    });
  }

  return out;
}

export function createCoinCollectParticles(
  x: number,
  y: number,
  isMithril: boolean,
  magnetized: boolean
): Particle[] {
  const out: Particle[] = [];
  const colors = isMithril
    ? ['#7dd3fc', '#e0f2fe', '#38bdf8']
    : ['#fbbf24', '#fef08a', '#f59e0b'];
  const count = magnetized ? 9 : 7;

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + randRange(-0.2, 0.2);
    const spd = randRange(55, 130);
    const life = randRange(0.24, 0.44);
    out.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 35,
      size: randRange(3, 5.5),
      endSize: 1,
      color: pick(colors),
      life,
      maxLife: life,
      gravity: 140,
      drag: 2.5,
      shape: i % 2 === 0 ? 'STAR' : 'SPARK',
      glow: true,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-8, 8),
    });
  }

  return out;
}

export function createAmbientParticle(
  biome: BiomeType,
  cameraX: number,
  viewWidth: number,
  viewHeight: number
): Particle {
  const x = cameraX + randRange(10, viewWidth - 10);
  if (biome === 'MORDOR' || biome === 'MORIA' || biome === 'ISENGARD') {
    const colors =
      biome === 'MORDOR'
        ? ['#f97316', '#fbbf24', '#ef4444']
        : biome === 'ISENGARD'
          ? ['#fb923c', '#94a3b8', '#cbd5e1']
          : ['#38bdf8', '#fb923c', '#94a3b8'];
    const life = randRange(1.4, 2.4);
    return {
      x,
      y: viewHeight - randRange(8, 56),
      vx: randRange(-18, 22),
      vy: -randRange(26, 58),
      size: randRange(2.5, 4.5),
      endSize: 1,
      color: pick(colors),
      life,
      maxLife: life,
      gravity: -10,
      drag: 0.4,
      shape: 'EMBER',
      glow: biome === 'MORDOR',
    };
  }

  if (biome === 'LAKETOWN') {
    const life = randRange(2.0, 3.4);
    return {
      x,
      y: randRange(8, 36),
      vx: randRange(-28, -8),
      vy: randRange(28, 54),
      size: randRange(2.5, 4.5),
      endSize: 1.5,
      color: pick(['#e0f2fe', '#f8fafc', '#bae6fd']),
      life,
      maxLife: life,
      gravity: 0,
      drag: 0.1,
      shape: 'EMBER',
      glow: false,
    };
  }

  if (biome === 'MIRKWOOD') {
    const life = randRange(1.8, 3.0);
    return {
      x,
      y: randRange(40, viewHeight - 90),
      vx: randRange(-14, 14),
      vy: randRange(-18, 12),
      size: randRange(2.5, 4.5),
      endSize: 1,
      color: pick(['#34d399', '#a855f7', '#6ee7b7']),
      life,
      maxLife: life,
      gravity: 0,
      drag: 0.5,
      shape: 'EMBER',
      glow: true,
    };
  }

  if (biome === 'HELMS_DEEP') {
    const life = randRange(0.55, 1.05);
    return {
      x,
      y: randRange(4, 48),
      vx: randRange(-55, -25),
      vy: randRange(210, 320),
      size: randRange(2, 3.5),
      endSize: 1.5,
      color: pick(['#93c5fd', '#cbd5e1', '#60a5fa']),
      life,
      maxLife: life,
      gravity: 40,
      drag: 0.05,
      shape: 'SPARK',
      glow: false,
    };
  }

  if (biome === 'MINAS_TIRITH') {
    const life = randRange(1.9, 3.1);
    return {
      x,
      y: randRange(18, viewHeight - 100),
      vx: randRange(12, 38),
      vy: randRange(8, 28),
      size: randRange(3, 5.5),
      endSize: 1.2,
      color: pick(['#f8fafc', '#fef08a', '#bae6fd']),
      life,
      maxLife: life,
      gravity: 8,
      drag: 0.4,
      shape: 'LEAF',
      glow: true,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-5, 5),
    };
  }

  if (biome === 'RIVENDELL') {
    const life = randRange(2.0, 3.4);
    return {
      x,
      y: randRange(16, 90),
      vx: randRange(10, 28),
      vy: randRange(16, 36),
      size: randRange(4, 6.5),
      endSize: 1.5,
      color: pick(['#fbbf24', '#f97316', '#fef08a', '#38bdf8']),
      life,
      maxLife: life,
      gravity: 6,
      drag: 0.5,
      shape: 'LEAF',
      glow: false,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-4, 4),
    };
  }

  if (biome === 'FANGORN') {
    const life = randRange(2.0, 3.2);
    return {
      x,
      y: randRange(26, viewHeight - 90),
      vx: randRange(-14, 16),
      vy: randRange(10, 26),
      size: randRange(3.5, 6),
      endSize: 1.2,
      color: pick(['#4ade80', '#16a34a', '#a3e635', '#fde047']),
      life,
      maxLife: life,
      gravity: 5,
      drag: 0.5,
      shape: Math.random() < 0.5 ? 'LEAF' : 'EMBER',
      glow: true,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-4, 4),
    };
  }

  if (biome === 'ROHAN') {
    const life = randRange(1.4, 2.4);
    return {
      x,
      y: randRange(30, viewHeight - 80),
      vx: randRange(-55, -24),
      vy: randRange(-6, 14),
      size: randRange(3, 5.5),
      endSize: 1,
      color: pick(['#fde047', '#facc15', '#bef264', '#fef9c3']),
      life,
      maxLife: life,
      gravity: 4,
      drag: 0.25,
      shape: 'LEAF',
      glow: false,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-6, 6),
    };
  }

  if (biome === 'CIRITH_UNGOL') {
    const life = randRange(1.5, 2.6);
    return {
      x,
      y: randRange(20, viewHeight - 80),
      vx: randRange(-12, 12),
      vy: randRange(-20, 12),
      size: randRange(2.5, 4.5),
      endSize: 1,
      color: pick(['#a855f7', '#6ee7b7', '#c084fc']),
      life,
      maxLife: life,
      gravity: -4,
      drag: 0.6,
      shape: 'EMBER',
      glow: true,
    };
  }

  if (biome === 'DORIATH') {
    const life = randRange(2.0, 3.2);
    return {
      x,
      y: randRange(18, viewHeight - 85),
      vx: randRange(-14, 14),
      vy: randRange(-16, 18),
      size: randRange(3, 5.5),
      endSize: 1.2,
      color: pick(['#a5b4fc', '#e0e7ff', '#67e8f9', '#818cf8']),
      life,
      maxLife: life,
      gravity: -2,
      drag: 0.5,
      shape: Math.random() < 0.45 ? 'STAR' : 'EMBER',
      glow: true,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-4, 4),
    };
  }

  if (biome === 'GONDOLIN') {
    const life = randRange(1.8, 3.0);
    return {
      x,
      y: randRange(14, 100),
      vx: randRange(-16, 18),
      vy: randRange(16, 36),
      size: randRange(3, 5.5),
      endSize: 1.2,
      color: pick(['#ffffff', '#bae6fd', '#fde047', '#f8fafc']),
      life,
      maxLife: life,
      gravity: 6,
      drag: 0.45,
      shape: Math.random() < 0.45 ? 'STAR' : 'SPARK',
      glow: true,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-5, 5),
    };
  }

  if (biome === 'BRAGOLLACH' || biome === 'THANGORODRIM' || biome === 'BLACK_GATE') {
    const life = randRange(1.2, 2.2);
    return {
      x,
      y: viewHeight - randRange(8, 70),
      vx: randRange(-26, 22),
      vy: -randRange(32, 68),
      size: randRange(2.5, 5),
      endSize: 1,
      color:
        biome === 'THANGORODRIM'
          ? pick(['#ef4444', '#dc2626', '#fbbf24', '#94a3b8'])
          : biome === 'BLACK_GATE'
            ? pick(['#dc2626', '#78716c', '#f97316', '#a8a29e'])
            : pick(['#f97316', '#fbbf24', '#ef4444', '#fef08a']),
      life,
      maxLife: life,
      gravity: -14,
      drag: 0.35,
      shape: 'EMBER',
      glow: true,
    };
  }

  if (biome === 'WEATHERTOP') {
    const life = randRange(1.8, 3.0);
    return {
      x,
      y: randRange(24, viewHeight - 90),
      vx: randRange(-36, -12),
      vy: randRange(-12, 16),
      size: randRange(3, 5.5),
      endSize: 1.5,
      color: pick(['#94a3b8', '#cbd5e1', '#5eead4', '#e2e8f0']),
      life,
      maxLife: life,
      gravity: 0,
      drag: 0.5,
      shape: 'EMBER',
      glow: true,
    };
  }

  if (biome === 'LOTHLORIEN') {
    const life = randRange(2.2, 3.6);
    return {
      x,
      y: randRange(14, 95),
      vx: randRange(-12, 18),
      vy: randRange(14, 34),
      size: randRange(4.5, 7),
      endSize: 1.5,
      color: pick(['#fbbf24', '#fde047', '#fef08a', '#f59e0b']),
      life,
      maxLife: life,
      gravity: 4,
      drag: 0.5,
      shape: Math.random() < 0.7 ? 'LEAF' : 'STAR',
      glow: true,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-4, 4),
    };
  }

  if (biome === 'EREBOR') {
    const life = randRange(1.4, 2.4);
    return {
      x,
      y: viewHeight - randRange(8, 70),
      vx: randRange(-18, 18),
      vy: -randRange(24, 54),
      size: randRange(2.5, 4.5),
      endSize: 1,
      color: pick(['#fbbf24', '#fde047', '#f97316', '#38bdf8']),
      life,
      maxLife: life,
      gravity: -8,
      drag: 0.4,
      shape: Math.random() < 0.35 ? 'STAR' : 'EMBER',
      glow: true,
    };
  }

  // SHIRE: drifting golden pollen & green leaves
  const life = randRange(2.0, 3.2);
  const isLeaf = Math.random() < 0.38;
  return {
    x,
    y: randRange(16, 80),
    vx: randRange(-16, 20),
    vy: randRange(18, 42),
    size: isLeaf ? randRange(4.5, 6.5) : randRange(2.5, 4),
    endSize: 1.5,
    color: isLeaf ? pick(['#4ade80', '#22c55e']) : pick(['#fde047', '#fef08a']),
    life,
    maxLife: life,
    gravity: 6,
    drag: 0.4,
    shape: isLeaf ? 'LEAF' : 'EMBER',
    glow: !isLeaf,
    rotation: randRange(0, Math.PI * 2),
    spin: randRange(-4, 4),
  };
}

export function createFireworkBurst(x: number, y: number): Particle[] {
  const palette = pick([
    ['#fde047', '#fbbf24', '#ffffff'],
    ['#34d399', '#6ee7b7', '#fef08a'],
    ['#38bdf8', '#bae6fd', '#ffffff'],
    ['#f97316', '#fb923c', '#fde047'],
  ] as const);

  const out: Particle[] = [
    {
      x,
      y,
      vx: 0,
      vy: 0,
      size: 6,
      endSize: 54,
      color: palette[0],
      life: 0.4,
      maxLife: 0.4,
      gravity: 0,
      shape: 'RING',
      glow: true,
    },
  ];

  for (let i = 0; i < 20; i++) {
    const angle = (Math.PI * 2 * i) / 20 + randRange(-0.12, 0.12);
    const spd = randRange(75, 195);
    const life = randRange(0.5, 0.85);
    out.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      size: randRange(4, 7),
      endSize: 1,
      color: pick(palette),
      life,
      maxLife: life,
      gravity: 190,
      drag: 2.2,
      shape: i % 2 === 0 ? 'STAR' : 'SPARK',
      glow: true,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-8, 8),
    });
  }

  return out;
}

export function createRockBreakParticles(
  cx: number,
  cy: number,
  biome: BiomeType
): Particle[] {
  const palette: readonly string[] =
    biome === 'MORIA' || biome === 'DORIATH' || biome === 'WEATHERTOP'
      ? ['#64748b', '#475569', '#94a3b8']
      : biome === 'MORDOR' || biome === 'BRAGOLLACH' || biome === 'THANGORODRIM' || biome === 'BLACK_GATE'
        ? ['#57534e', '#44403c', '#292524']
        : biome === 'ISENGARD'
          ? ['#3f3f46', '#52525b', '#27272a']
          : biome === 'HELMS_DEEP'
            ? ['#334155', '#475569', '#1e293b']
            : biome === 'MINAS_TIRITH' || biome === 'RIVENDELL' || biome === 'GONDOLIN'
              ? ['#f1f5f9', '#e2e8f0', '#cbd5e1']
              : biome === 'LOTHLORIEN'
                ? ['#eab308', '#facc15', '#a16207']
                : biome === 'EREBOR'
                  ? ['#475569', '#fbbf24', '#94a3b8']
                  : biome === 'FANGORN' || biome === 'MIRKWOOD'
                    ? ['#57534e', '#44403c', '#78716c']
                    : biome === 'CIRITH_UNGOL'
                      ? ['#334155', '#1e1b4b', '#4c1d95']
                      : biome === 'LAKETOWN' || biome === 'ROHAN'
                        ? ['#92400e', '#78350f', '#b45309']
                        : ['#b45309', '#92400e', '#d97706'];

  const out: Particle[] = [
    {
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 6,
      endSize: 34,
      color: palette[2],
      life: 0.24,
      maxLife: 0.24,
      gravity: 0,
      shape: 'RING',
      glow: false,
    },
  ];

  // Exploding stone chunks that fly outward, tumble, shrink, and disappear within 1s
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * 2 * i) / 10 + randRange(-0.22, 0.22);
    const spd = randRange(115, 250);
    const life = randRange(0.65, 0.98);
    out.push({
      x: cx + randRange(-6, 6),
      y: cy + randRange(-6, 6),
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - randRange(75, 145),
      size: randRange(6, 10.5),
      endSize: 0.5,
      color: palette[i % palette.length],
      life,
      maxLife: life,
      gravity: 700,
      drag: 1.25,
      shape: 'SQUARE',
      glow: false,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-14, 14),
    });
  }

  // Smaller crumbling gravel & dust pebbles
  for (let i = 0; i < 7; i++) {
    const angle = randRange(0, Math.PI * 2);
    const spd = randRange(65, 165);
    const life = randRange(0.45, 0.85);
    out.push({
      x: cx + randRange(-8, 8),
      y: cy + randRange(-8, 8),
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 65,
      size: randRange(3, 5.5),
      endSize: 0,
      color: i % 2 === 0 ? pick(palette) : '#d6d3d1',
      life,
      maxLife: life,
      gravity: 480,
      drag: 1.8,
      shape: i % 3 === 0 ? 'EMBER' : 'SQUARE',
      glow: false,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-12, 12),
    });
  }

  return out;
}

export function createWaterSplashParticles(cx: number, cy: number): Particle[] {
  const out: Particle[] = [
    {
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 6,
      endSize: 42,
      color: '#bae6fd',
      life: 0.36,
      maxLife: 0.36,
      gravity: 0,
      shape: 'RING',
      glow: false,
    },
  ];
  const waterColors = ['#38bdf8', '#0ea5e9', '#bae6fd', '#e0f2fe', '#ffffff'];
  for (let i = 0; i < 18; i++) {
    const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
    const spd = randRange(125, 290);
    const life = randRange(0.42, 0.78);
    out.push({
      x: cx + randRange(-10, 10),
      y: cy + randRange(-4, 4),
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 35,
      size: randRange(4, 7.5),
      endSize: 1.5,
      color: pick(waterColors),
      life,
      maxLife: life,
      gravity: 780,
      drag: 0.8,
      shape: i % 2 === 0 ? 'EMBER' : 'SPARK',
      glow: false,
    });
  }
  return out;
}

export function createFireExplosionParticles(
  cx: number,
  cy: number,
  scale = 1
): Particle[] {
  const out: Particle[] = [
    {
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 8 * scale,
      endSize: 64 * scale,
      color: '#ef4444',
      life: 0.42,
      maxLife: 0.42,
      gravity: 0,
      shape: 'RING',
      glow: true,
    },
    {
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 5 * scale,
      endSize: 44 * scale,
      color: '#fbbf24',
      life: 0.3,
      maxLife: 0.3,
      gravity: 0,
      shape: 'RING',
      glow: true,
    },
    {
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 4 * scale,
      endSize: 28 * scale,
      color: '#ffffff',
      life: 0.18,
      maxLife: 0.18,
      gravity: 0,
      shape: 'RING',
      glow: true,
    },
  ];

  // Blazing fireball core & rising smoke clouds
  const fireColors = ['#fef08a', '#fbbf24', '#f97316', '#dc2626', '#ef4444'];
  const coreCount = Math.round(18 * Math.max(1, scale));
  for (let i = 0; i < coreCount; i++) {
    const angle = randRange(0, Math.PI * 2);
    const spd = randRange(45, 225) * scale;
    const life = randRange(0.35, 0.72);
    const isSmoke = i % 4 === 0;
    out.push({
      x: cx + randRange(-8, 8) * scale,
      y: cy + randRange(-8, 8) * scale,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - (isSmoke ? 75 : 35),
      size: (isSmoke ? randRange(9, 14) : randRange(7, 13)) * scale,
      endSize: isSmoke ? 16 * scale : 2,
      color: isSmoke ? pick(['#292524', '#44403c', '#1c1917']) : pick(fireColors),
      life,
      maxLife: life,
      gravity: isSmoke ? -110 : 120,
      drag: isSmoke ? 2.4 : 2.9,
      shape: 'EMBER',
      glow: !isSmoke,
    });
  }

  // High-velocity fiery sparks & scorched blast shrapnel
  const sparkCount = Math.round(14 * Math.max(1, scale));
  for (let i = 0; i < sparkCount; i++) {
    const angle = (Math.PI * 2 * i) / sparkCount + randRange(-0.2, 0.2);
    const spd = randRange(150, 340) * Math.min(1.4, scale);
    const life = randRange(0.32, 0.65);
    const isDebris = i % 3 === 0;
    out.push({
      x: cx,
      y: cy,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 85,
      size: isDebris ? randRange(4.5, 7.5) * Math.min(1.3, scale) : randRange(4, 7),
      endSize: isDebris ? 2 : 1,
      color: isDebris ? '#1c1917' : pick(['#fef08a', '#fb923c', '#f97316', '#ffffff']),
      life,
      maxLife: life,
      gravity: isDebris ? 740 : 420,
      drag: isDebris ? 0.9 : 1.7,
      shape: isDebris ? 'SQUARE' : 'SPARK',
      glow: !isDebris,
      rotation: randRange(0, Math.PI * 2),
      spin: randRange(-14, 14),
    });
  }

  return out;
}

export function createBouncePadParticles(cx: number, cy: number): Particle[] {
  const out: Particle[] = [
    {
      x: cx,
      y: cy,
      vx: 0,
      vy: 0,
      size: 6,
      endSize: 42,
      color: '#34d399',
      life: 0.3,
      maxLife: 0.3,
      gravity: 0,
      shape: 'RING',
      glow: true,
    },
  ];
  for (let i = 0; i < 12; i++) {
    const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
    const spd = randRange(120, 240);
    const life = randRange(0.28, 0.52);
    out.push({
      x: cx + randRange(-10, 10),
      y: cy,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      size: randRange(4, 7),
      endSize: 1,
      color: pick(['#34d399', '#fde047', '#fef08a', '#6ee7b7']),
      life,
      maxLife: life,
      gravity: 360,
      drag: 1.8,
      shape: i % 2 === 0 ? 'STAR' : 'SPARK',
      glow: true,
    });
  }
  return out;
}
