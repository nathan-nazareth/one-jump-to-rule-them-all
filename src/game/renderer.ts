import { ALL_POWERUP_RUNES, GRID_ROWS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from './levels';
import {
  BiomeType,
  BumpingTile,
  Checkpoint,
  CoinEntity,
  EnemyEntity,
  FloatingText,
  HazardEntity,
  HeroId,
  ItemEntity,
  ItemKind,
  LevelDefinition,
  MovingPlatform,
  Particle,
  PlayerState,
  ProjectileEntity,
  TileType,
  WeatherType,
} from './types';

export interface RenderContextState {
  level: LevelDefinition;
  tiles?: number[][];
  inSubArea: boolean;
  hero: HeroId;
  cameraX: number;
  time: number;
  player: PlayerState;
  enemies: EnemyEntity[];
  hazards: HazardEntity[];
  items: ItemEntity[];
  coins: CoinEntity[];
  projectiles: ProjectileEntity[];
  platforms: MovingPlatform[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  bumpingTiles: BumpingTile[];
  crumbleShakeTiles: Set<string>;
  floodWaveX: number | null;
  dragonShadowX: number | null;
  pipeWarpLabels: Array<{ x: number; y: number; label: string }>;
  pipeHints: Array<{ x: number; y: number; standingOn: boolean }>;
  nearbyEnemy: boolean;
  stageBannerAlpha: number;
  checkpoint: Checkpoint;
  goalBannerY: number;
  beaconLit: boolean;
  goalSequenceActive: boolean;
  goalSequenceTimer: number;
  blackArrowPos: { x: number; y: number; angle: number } | null;
  smaugStruck: boolean;
  shakeX: number;
  shakeY: number;
  damageFlash: number;
  weather: WeatherType;
  showRunePreview?: boolean;
}

function drawParallaxBackground(
  ctx: CanvasRenderingContext2D,
  biome: BiomeType,
  inSubArea: boolean,
  camX: number,
  t: number,
  dragonShadowX: number | null,
  smaugStruck: boolean,
  goalSequenceTimer: number
): void {
  if (inSubArea) {
    // Cozy subterranean Hobbit Cellar / Moria Vault
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    grad.addColorStop(0, '#1c1512');
    grad.addColorStop(1, '#2c2018');
    ctx.fillStyle = grad;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Timber beams & wine/ale barrels in background
    ctx.fillStyle = '#3b281c';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 180 - camX * 0.2) % (VIEW_WIDTH + 180)) - 40;
      ctx.fillRect(bx, 64, 24, VIEW_HEIGHT - 128);
      // Hanging lantern
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(bx + 8, 96, 8, 12);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.beginPath();
      ctx.arc(bx + 12, 102, 34 + Math.sin(t * 5 + i) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3b281c';
    }
    return;
  }

  if (biome === 'SHIRE') {
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.65, '#bae6fd');
    sky.addColorStop(1, '#fef3c7');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Warm sun
    ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
    ctx.beginPath();
    ctx.arc(640, 88, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(640, 88, 28, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds & pipe smoke rings
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 210 - camX * 0.12 + t * 8) % (VIEW_WIDTH + 220)) - 110;
      const cy = 54 + (i % 3) * 38;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.fillRect(cx, cy, 68, 18);
      ctx.fillRect(cx + 12, cy - 10, 42, 12);
      ctx.fillRect(cx + 22, cy - 16, 22, 8);
    }

    // Distant Misty Mountains
    ctx.fillStyle = '#64748b';
    for (let i = -1; i < 6; i++) {
      const mx = i * 220 - ((camX * 0.18) % 220);
      ctx.beginPath();
      ctx.moveTo(mx, 360);
      ctx.lineTo(mx + 110, 185);
      ctx.lineTo(mx + 220, 360);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(mx + 82, 230);
      ctx.lineTo(mx + 110, 185);
      ctx.lineTo(mx + 138, 230);
      ctx.lineTo(mx + 120, 222);
      ctx.lineTo(mx + 102, 234);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#64748b';
    }

    // Rolling Shire green hills with Hobbit holes
    for (let i = -1; i < 5; i++) {
      const hx = i * 280 - ((camX * 0.35) % 280);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(hx + 140, 440, 175, Math.PI, 0);
      ctx.fill();

      // Hobbit-hole round door on hill
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(hx + 140, 376, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#eab308' : '#16a34a';
      ctx.beginPath();
      ctx.arc(hx + 140, 376, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(hx + 138, 375, 4, 4);

      // Chimney puff
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(hx + 162, 326, 8, 16);
    }

    // Foreground bright hills with stone hedgerows & wildflowers
    ctx.fillStyle = '#22c55e';
    for (let i = -1; i < 6; i++) {
      const fx = i * 200 - ((camX * 0.5) % 200);
      ctx.beginPath();
      ctx.arc(fx + 100, 445, 95, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f8fafc';
      ctx.fillRect(fx + 66, 384, 4, 4);
      ctx.fillRect(fx + 124, 378, 4, 4);
      ctx.fillStyle = '#22c55e';
    }
  } else if (biome === 'WEATHERTOP') {
    // Brooding twilight & mist over the Weather Hills & Barrow-downs
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.48, '#334155');
    sky.addColorStop(0.82, '#64748b');
    sky.addColorStop(1, '#94a3b8');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Pale crescent moon & drifting storm clouds
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.beginPath();
    ctx.arc(620, 78, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(628, 74, 17, 0, Math.PI * 2);
    ctx.fill();

    // Distant Watchtower Ruin of Amon Sul with faint warning beacon ember
    const sulX = 480 - camX * 0.08;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(sulX - 190, 430);
    ctx.lineTo(sulX - 55, 130);
    ctx.lineTo(sulX + 55, 130);
    ctx.lineTo(sulX + 190, 430);
    ctx.closePath();
    ctx.fill();
    // Broken crown pillars of Amon Sul
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sulX - 42, 86, 14, 46);
    ctx.fillRect(sulX - 10, 96, 12, 36);
    ctx.fillRect(sulX + 26, 82, 16, 50);
    const brazier = 0.4 + 0.3 * Math.sin(t * 6);
    ctx.fillStyle = `rgba(251, 146, 60, ${brazier})`;
    ctx.beginPath();
    ctx.arc(sulX, 118, 12, 0, Math.PI * 2);
    ctx.fill();

    // Misty Barrow-mounds & ancient standing stones
    for (let i = -1; i < 6; i++) {
      const bx = i * 230 - ((camX * 0.24) % 230);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(bx + 110, 440, 130, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx + 102, 272, 16, 48);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(bx + 108, 286, 4, 8);
    }

    // Low creeping Barrow-down mist ribbons
    ctx.fillStyle = 'rgba(203, 213, 225, 0.16)';
    for (let i = 0; i < 5; i++) {
      const mx = ((i * 210 - t * 18 - camX * 0.35) % (VIEW_WIDTH + 220) + VIEW_WIDTH + 220) % (VIEW_WIDTH + 220) - 120;
      ctx.fillRect(mx, 315 + (i % 2) * 32, 180, 14);
    }
  } else if (biome === 'LOTHLORIEN') {
    // Ethereal silver-and-gold dusk under the Mallorn canopy of Caras Galadhon
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.45, '#1e3a5f');
    sky.addColorStop(0.8, '#b45309');
    sky.addColorStop(1, '#fde047');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Twinkling Elven stars above canopy
    for (let s = 0; s < 18; s++) {
      const sx = ((s * 67 - camX * 0.05) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const sy = 18 + ((s * 29) % 110);
      ctx.fillStyle = `rgba(224, 242, 254, ${0.4 + 0.5 * Math.sin(t * 2.8 + s)})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Monumental silver-barked Mallorn trees, high Elven flets & warm golden lanterns
    for (let i = -1; i < 5; i++) {
      const tx = i * 240 - ((camX * 0.22) % 240);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx + 44, 0, 34, VIEW_HEIGHT);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(tx + 48, 0, 9, VIEW_HEIGHT);
      // High wooden Elven flet platform
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx + 18, 138, 86, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(tx + 24, 126, 6, 10);
      ctx.fillRect(tx + 92, 126, 6, 10);
      // Luminous golden Mallorn canopy
      ctx.fillStyle = 'rgba(234, 179, 8, 0.86)';
      ctx.beginPath();
      ctx.arc(tx + 61, 48, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
      ctx.beginPath();
      ctx.arc(tx + 61, 40, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting golden Mallorn leaves
    ctx.fillStyle = 'rgba(253, 224, 71, 0.78)';
    for (let i = 0; i < 18; i++) {
      const lx = ((i * 71 + Math.sin(t + i) * 24 - camX * 0.36) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ly = ((i * 41 + t * 24) % 390 + 390) % 390;
      ctx.fillRect(lx, ly, 4, 3);
    }
  } else if (biome === 'EREBOR') {
    // Grand Hall of Thror under the Lonely Mountain · Gold, Forges & Basalt Pillars
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    bg.addColorStop(0, '#090d16');
    bg.addColorStop(0.5, '#1e293b');
    bg.addColorStop(1, '#451a03');
    ctx.fillStyle = bg;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Distant gleaming treasure hoard & glowing Arkenstone reflection
    for (let i = -1; i < 5; i++) {
      const gx = i * 250 - ((camX * 0.14) % 250);
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(gx + 125, 440, 110, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(gx + 96, 354, 16, 8);
      ctx.fillRect(gx + 132, 344, 20, 10);
    }

    // Monumental Dwarven faceted pillars with hanging forge braziers
    for (let i = -1; i < 6; i++) {
      const px = i * 200 - ((camX * 0.28) % 200);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 28, 0, 42, VIEW_HEIGHT);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 34, 0, 12, VIEW_HEIGHT);
      // Gilded geometric Dwarven frieze
      ctx.fillStyle = '#d97706';
      ctx.fillRect(px + 24, 64, 50, 10);
      ctx.fillRect(px + 24, 326, 50, 10);
      // Hanging flaming forge sconce
      const flicker = 14 + Math.sin(t * 10 + i) * 3;
      ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
      ctx.beginPath();
      ctx.arc(px + 49, 175, flicker + 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(px + 45, 169, 8, 12);
    }

    // Floating golden dust & forge sparks
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 67 + Math.sin(t * 2 + i) * 14 - camX * 0.38) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const sy = ((VIEW_HEIGHT - ((t * 32 + i * 31) % VIEW_HEIGHT)) + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }
  } else if (biome === 'BLACK_GATE') {
    // The Morannon · Towers of the Teeth & Ash-Choked Slag-Hills
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#09090b');
    sky.addColorStop(0.5, '#291513');
    sky.addColorStop(0.84, '#7c2d12');
    sky.addColorStop(1, '#c2410c');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Colossal twin Towers of the Teeth framing the Iron Morannon Arch
    const gateX = 500 - camX * 0.08;
    ctx.fillStyle = '#09090b';
    ctx.fillRect(gateX - 150, 62, 52, 378);
    ctx.fillRect(gateX + 98, 62, 52, 378);
    // Jagged iron crown spikes on the Teeth
    for (const tx of [gateX - 150, gateX + 98]) {
      for (let s = 0; s < 52; s += 14) {
        ctx.fillRect(tx + s, 40, 8, 24);
      }
    }
    // Cross-iron Morannon Gatehouse & fiery Gorgoroth slit
    ctx.fillStyle = '#18181b';
    ctx.fillRect(gateX - 98, 210, 196, 230);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(gateX - 124, 118, 12, 16);
    ctx.fillRect(gateX + 114, 118, 12, 16);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(gateX - 42, 300, 84, 140);

    // Jagged ash-heaps & Mordor banner pikes
    ctx.fillStyle = '#1c1917';
    for (let i = -1; i < 6; i++) {
      const hx = i * 210 - ((camX * 0.28) % 210);
      ctx.beginPath();
      ctx.moveTo(hx, 440);
      ctx.lineTo(hx + 70, 290);
      ctx.lineTo(hx + 145, 315);
      ctx.lineTo(hx + 220, 440);
      ctx.closePath();
      ctx.fill();
    }

    // Battle-ash & glowing Mordor embers
    for (let i = 0; i < 24; i++) {
      const ex = ((i * 59 + Math.sin(t * 2 + i) * 18 - camX * 0.42) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ey = ((VIEW_HEIGHT - ((t * 44 + i * 33) % VIEW_HEIGHT)) + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillStyle = i % 3 === 0 ? '#ef4444' : i % 2 === 0 ? '#fb923c' : '#a8a29e';
      ctx.fillRect(ex, ey, 3, 2.5);
    }
  } else if (biome === 'MIRKWOOD') {
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    bg.addColorStop(0, '#041210');
    bg.addColorStop(0.55, '#0b2922');
    bg.addColorStop(1, '#133d31');
    ctx.fillStyle = bg;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Distant crooked ancient tree silhouettes & canopy mist
    for (let i = -1; i < 6; i++) {
      const tx = i * 190 - ((camX * 0.2) % 190);
      ctx.fillStyle = '#071d18';
      ctx.fillRect(tx + 35, 30, 32, VIEW_HEIGHT - 30);
      ctx.fillRect(tx + 10, 90, 82, 16);
      ctx.fillRect(tx + 95, 130, 68, 12);
      // Canopy leaves
      ctx.fillStyle = '#0f362b';
      ctx.beginPath();
      ctx.arc(tx + 51, 52, 64, 0, Math.PI * 2);
      ctx.fill();
    }

    // Closer gnarled Mirkwood trunks & spiderwebs
    for (let i = -1; i < 4; i++) {
      const tx = i * 280 - ((camX * 0.42) % 280);
      ctx.fillStyle = '#051512';
      ctx.fillRect(tx + 90, 0, 40, VIEW_HEIGHT);
      // Hanging spiderwebs between branches
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tx + 130, 80);
      ctx.quadraticCurveTo(tx + 185, 135, tx + 240, 75);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx + 130, 125);
      ctx.quadraticCurveTo(tx + 178, 165, tx + 220, 120);
      ctx.stroke();
    }

    // Drifting Wood-elf lantern motes
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 83 + Math.sin(t * 1.4 + i) * 20 - camX * 0.32) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const fy = (i * 53 + Math.cos(t * 2 + i) * 18) % 360;
      ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#34d399';
      ctx.fillRect(fx, fy, 3, 3);
    }
  } else if (biome === 'LAKETOWN') {
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    bg.addColorStop(0, '#0b1526');
    bg.addColorStop(0.55, '#1e3a5f');
    bg.addColorStop(1, '#334155');
    ctx.fillStyle = bg;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Distant Lonely Mountain (Erebor) towering beyond Long Lake
    const ereborX = 620 - camX * 0.06;
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(ereborX - 180, 410);
    ctx.lineTo(ereborX - 30, 95);
    ctx.lineTo(ereborX + 18, 125);
    ctx.lineTo(ereborX + 65, 105);
    ctx.lineTo(ereborX + 190, 410);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(ereborX - 66, 175);
    ctx.lineTo(ereborX - 30, 95);
    ctx.lineTo(ereborX + 4, 165);
    ctx.closePath();
    ctx.fill();

    // Crooked stilted timber Lake-town roofs & lantern windows
    for (let i = -1; i < 6; i++) {
      const hx = i * 195 - ((camX * 0.26) % 195);
      // Timber pilings in lake
      ctx.fillStyle = '#292524';
      ctx.fillRect(hx + 22, 330, 10, 120);
      ctx.fillRect(hx + 108, 330, 10, 120);
      // House body
      ctx.fillStyle = i % 2 === 0 ? '#3f2e21' : '#332924';
      ctx.fillRect(hx + 16, 240, 108, 95);
      // Steep gabled roof
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(hx + 8, 240);
      ctx.lineTo(hx + 70, 185);
      ctx.lineTo(hx + 132, 240);
      ctx.closePath();
      ctx.fill();
      // Warm glowing amber tavern windows
      const flicker = 0.72 + 0.2 * Math.sin(t * 5 + i * 2);
      ctx.fillStyle = `rgba(251, 191, 36, ${flicker})`;
      ctx.fillRect(hx + 34, 266, 16, 18);
      ctx.fillRect(hx + 86, 266, 16, 18);
      ctx.fillRect(hx + 62, 212, 14, 14);
    }

    // Gentle Long Lake winter mist / snow specks
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    for (let i = 0; i < 20; i++) {
      const sx = ((i * 67 + Math.sin(t + i) * 14 - camX * 0.35) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const sy = ((t * 28 + i * 41) % VIEW_HEIGHT + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Smaug's sweeping dragon shadow & fiery underglow flyby (or stricken plunge!)
    if (dragonShadowX !== null) {
      const fallT = smaugStruck ? Math.max(0, goalSequenceTimer - 0.85) : 0;
      const dx = dragonShadowX;
      const dy = 78 + Math.sin(t * 4.5) * 8 + fallT * 175;
      const flap = smaugStruck ? Math.sin(t * 24) * 18 : Math.sin(t * 9) * 14;
      if (dy < VIEW_HEIGHT + 40) {
        ctx.save();
        ctx.globalAlpha = smaugStruck ? Math.max(0, 1 - fallT * 0.55) : 1;
        if (smaugStruck) {
          ctx.translate(dx, dy);
          ctx.rotate(Math.min(0.85, fallT * 0.7));
          ctx.translate(-dx, -dy);
        }
        // Fiery orange underbelly aura
        const aura = ctx.createRadialGradient(dx, dy + 6, 4, dx, dy + 6, 70);
        aura.addColorStop(0, smaugStruck ? 'rgba(254, 240, 138, 0.7)' : 'rgba(249, 115, 22, 0.42)');
        aura.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(dx, dy + 6, 70, 0, Math.PI * 2);
        ctx.fill();

        // Sweeping dark dragon silhouette
        ctx.fillStyle = 'rgba(9, 9, 11, 0.82)';
        ctx.beginPath();
        ctx.moveTo(dx - 38, dy + 2);
        ctx.lineTo(dx - 16, dy - 7);
        ctx.lineTo(dx + 14, dy - 26 - flap);
        ctx.lineTo(dx + 22, dy - 4);
        ctx.lineTo(dx + 68, dy + 6 + Math.sin(t * 7) * 5);
        ctx.lineTo(dx + 16, dy + 10);
        ctx.lineTo(dx + 26, dy + 28 + flap * 0.6);
        ctx.lineTo(dx - 12, dy + 9);
        ctx.closePath();
        ctx.fill();

        // Glowing golden dragon eye & throat ember
        ctx.fillStyle = '#fde047';
        ctx.fillRect(dx - 31, dy - 1, 4, 3);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(dx - 20, dy + 1, 10, 3);
        ctx.restore();
      }
    }
  } else if (biome === 'MORIA') {
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    bg.addColorStop(0, '#090d1a');
    bg.addColorStop(0.5, '#111827');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Distant Dwarven arches & pillars
    for (let i = -1; i < 6; i++) {
      const px = i * 190 - ((camX * 0.22) % 190);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(px + 20, 50, 36, VIEW_HEIGHT - 50);
      ctx.fillStyle = '#334155';
      ctx.fillRect(px + 14, 50, 48, 18);
      ctx.fillRect(px + 14, 370, 48, 46);
      // Glowing cyan Mithril rune on pillar
      const pulse = 0.45 + 0.35 * Math.sin(t * 3 + i);
      ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.fillRect(px + 34, 175, 8, 16);
      ctx.fillRect(px + 30, 181, 16, 4);
    }

    // Closer carved columns
    for (let i = -1; i < 4; i++) {
      const px = i * 310 - ((camX * 0.45) % 310);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px + 60, 0, 28, VIEW_HEIGHT);
    }

    // Floating cavern dust motes
    ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
    for (let i = 0; i < 18; i++) {
      const mx = ((i * 73 + t * 12 - camX * 0.3) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const my = (i * 47 + Math.sin(t + i) * 14) % 390;
      ctx.fillRect(mx, my, 2, 2);
    }
  } else if (biome === 'ISENGARD') {
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    bg.addColorStop(0, '#09090b');
    bg.addColorStop(0.5, '#1c1917');
    bg.addColorStop(1, '#292524');
    ctx.fillStyle = bg;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Towering black obsidian spire of Orthanc!
    const orthancX = 520 - camX * 0.08;
    ctx.fillStyle = '#020617';
    ctx.fillRect(orthancX - 24, 95, 48, 345);
    ctx.beginPath();
    ctx.moveTo(orthancX - 38, 440);
    ctx.lineTo(orthancX - 24, 95);
    ctx.lineTo(orthancX + 24, 95);
    ctx.lineTo(orthancX + 38, 440);
    ctx.closePath();
    ctx.fill();
    // 4-pronged Orthanc crown
    ctx.fillRect(orthancX - 26, 48, 8, 50);
    ctx.fillRect(orthancX + 18, 48, 8, 50);
    ctx.fillRect(orthancX - 10, 62, 6, 36);
    ctx.fillRect(orthancX + 4, 62, 6, 36);
    // White-blue Palantir glint atop Orthanc
    ctx.fillStyle = `rgba(125, 211, 252, ${0.45 + 0.35 * Math.sin(t * 4)})`;
    ctx.fillRect(orthancX - 3, 72, 6, 8);

    // Outer Ring of Isengard & smoking industrial Uruk-hai forge pits
    for (let i = -1; i < 6; i++) {
      const fx = i * 210 - ((camX * 0.25) % 210);
      // Forge chimney silhouette
      ctx.fillStyle = '#18181b';
      ctx.fillRect(fx + 40, 260, 28, 170);
      // Glowing forge slit
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(fx + 48, 330, 12, 18);
      // Rising smoke plume
      ctx.fillStyle = 'rgba(113, 113, 122, 0.24)';
      ctx.beginPath();
      ctx.arc(fx + 54 + Math.sin(t * 2 + i) * 6, 236 - ((t * 18 + i * 19) % 55), 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting forge sparks
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 61 + Math.sin(t * 2 + i) * 14 - camX * 0.38) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const sy = ((VIEW_HEIGHT - ((t * 36 + i * 29) % VIEW_HEIGHT)) + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillStyle = i % 2 === 0 ? '#fb923c' : '#94a3b8';
      ctx.fillRect(sx, sy, 2, 3);
    }
  } else if (biome === 'HELMS_DEEP') {
    const lightning = Math.sin(t * 2.15) > 0.945 || Math.sin(t * 4.7) > 0.975;
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, lightning ? '#1e293b' : '#060913');
    sky.addColorStop(0.55, lightning ? '#334155' : '#0f172a');
    sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Towering Hornburg Citadel & Deep Cliffs
    const hornX = 540 - camX * 0.08;
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(hornX - 240, 440);
    ctx.lineTo(hornX - 110, 145);
    ctx.lineTo(hornX + 120, 130);
    ctx.lineTo(hornX + 260, 440);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(hornX - 44, 92, 88, 348);
    ctx.fillRect(hornX - 18, 48, 36, 48);
    // Battlements
    for (let k = -44; k < 44; k += 16) {
      ctx.fillRect(hornX + k, 82, 10, 12);
    }
    // Glowing golden Hornburg slit windows
    ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.fillRect(hornX - 24, 125, 8, 16);
    ctx.fillRect(hornX + 16, 125, 8, 16);
    ctx.fillRect(hornX - 4, 66, 8, 18);

    // Distant Deeping Wall & torchlight parapets
    for (let i = -1; i < 6; i++) {
      const wx = i * 200 - ((camX * 0.24) % 200);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx, 285, 202, 160);
      ctx.fillStyle = '#1e293b';
      for (let b = 0; b < 200; b += 25) {
        ctx.fillRect(wx + b, 272, 14, 14);
      }
      ctx.fillStyle = Math.floor(t * 9 + i) % 2 === 0 ? '#f97316' : '#fde047';
      ctx.fillRect(wx + 92, 268, 6, 8);
    }

    // Slanted storm rain streaks
    ctx.strokeStyle = lightning ? 'rgba(186, 230, 253, 0.42)' : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 28; i++) {
      const rx = ((i * 53 - t * 90 - camX * 0.4) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ry = ((i * 39 + t * 420) % VIEW_HEIGHT + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 14);
      ctx.stroke();
    }
  } else if (biome === 'MINAS_TIRITH') {
    // Dramatic Dawn / Golden Twilight over the Seven Tiers of the White City
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.45, '#312e81');
    sky.addColorStop(0.78, '#b45309');
    sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Towering Mount Mindolluin peak behind the citadel
    const peakX = 480 - camX * 0.06;
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(peakX - 260, 440);
    ctx.lineTo(peakX - 20, 74);
    ctx.lineTo(peakX + 240, 440);
    ctx.closePath();
    ctx.fill();

    // Seven-tiered gleaming White City Citadel silhouette
    const cityX = 480 - camX * 0.1;
    for (let tier = 0; tier < 5; tier++) {
      const tw = 210 - tier * 34;
      const th = 36;
      const ty = 340 - tier * 36;
      ctx.fillStyle = tier % 2 === 0 ? '#e2e8f0' : '#cbd5e1';
      ctx.fillRect(cityX - tw / 2, ty, tw, th + 20);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cityX - tw / 2, ty, tw, 4);
    }
    // High Spire of Ecthelion
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cityX - 12, 82, 24, 92);
    ctx.beginPath();
    ctx.moveTo(cityX - 14, 82);
    ctx.lineTo(cityX, 46);
    ctx.lineTo(cityX + 14, 82);
    ctx.closePath();
    ctx.fill();

    // Distant Pelennor Signal Beacon Tower on Mindolluin ridge
    const beaconX = 185 - camX * 0.09;
    ctx.fillStyle = '#334155';
    ctx.fillRect(beaconX - 14, 240, 28, 190);
    const flameR = 12 + Math.sin(t * 9) * 3;
    ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
    ctx.beginPath();
    ctx.arc(beaconX, 232, flameR + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(beaconX, 232, flameR * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Golden twilight sun motes
    ctx.fillStyle = 'rgba(254, 240, 138, 0.52)';
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 71 + t * 14 - camX * 0.3) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const my = (i * 49 + Math.sin(t * 1.5 + i) * 16) % 360;
      ctx.fillRect(mx, my, 2.5, 2.5);
    }
  } else if (biome === 'MORDOR') {
    // MORDOR
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#180909');
    sky.addColorStop(0.5, '#450a0a');
    sky.addColorStop(0.85, '#9a3412');
    sky.addColorStop(1, '#ea580c');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Distant Mount Doom Volcano (slow parallax)
    const doomX = 560 - camX * 0.08;
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(doomX - 180, 420);
    ctx.lineTo(doomX - 36, 120);
    ctx.lineTo(doomX + 36, 120);
    ctx.lineTo(doomX + 180, 420);
    ctx.closePath();
    ctx.fill();
    // Glowing crater & lava streams
    ctx.fillStyle = '#f97316';
    ctx.fillRect(doomX - 28, 120, 56, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(doomX - 14, 118, 28, 6);

    // Barad-dur & Eye of Sauron
    const towerX = 220 - camX * 0.05;
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(towerX - 18, 130, 36, 290);
    ctx.beginPath();
    ctx.moveTo(towerX - 22, 130);
    ctx.lineTo(towerX - 10, 82);
    ctx.lineTo(towerX - 4, 130);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(towerX + 22, 130);
    ctx.lineTo(towerX + 10, 82);
    ctx.lineTo(towerX + 4, 130);
    ctx.fill();
    // Fiery Eye
    const eyeGlow = 0.75 + 0.25 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(249, 115, 22, ${eyeGlow})`;
    ctx.beginPath();
    ctx.ellipse(towerX, 96, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(towerX - 5, 93, 10, 6);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(towerX - 1, 91, 2, 10);

    // Jagged Ephel Duath mountain silhouettes
    ctx.fillStyle = '#291513';
    for (let i = -1; i < 6; i++) {
      const rx = i * 200 - ((camX * 0.28) % 200);
      ctx.beginPath();
      ctx.moveTo(rx, 420);
      ctx.lineTo(rx + 60, 260);
      ctx.lineTo(rx + 115, 310);
      ctx.lineTo(rx + 165, 235);
      ctx.lineTo(rx + 220, 420);
      ctx.closePath();
      ctx.fill();
    }

    // Rising ash embers
    for (let i = 0; i < 24; i++) {
      const ex = ((i * 59 + Math.sin(t * 2 + i) * 18 - camX * 0.4) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ey = ((VIEW_HEIGHT - ((t * 42 + i * 37) % VIEW_HEIGHT)) + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillStyle = i % 2 === 0 ? '#fb923c' : '#fde047';
      ctx.fillRect(ex, ey, 3, 3);
    }
  } else if (biome === 'RIVENDELL') {
    // Sunlit-twilight valley of Imladris with waterfalls & Elven arches
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.45, '#4338ca');
    sky.addColorStop(0.8, '#f59e0b');
    sky.addColorStop(1, '#fde68a');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Towering valley cliffs & cascading waterfalls
    for (let i = -1; i < 5; i++) {
      const cx = i * 260 - ((camX * 0.16) % 260);
      ctx.fillStyle = '#312e81';
      ctx.fillRect(cx + 15, 110, 120, 330);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(cx + 35, 95, 70, 345);
      // Silvery waterfall ribbon down cliff face
      const shimmer = 0.55 + 0.25 * Math.sin(t * 7 + i);
      ctx.fillStyle = `rgba(186, 230, 253, ${shimmer})`;
      ctx.fillRect(cx + 58, 120, 16, 320);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(cx + 62, 120 + ((t * 90) % 26), 6, 18);
    }
    // Delicate Elven golden arches
    for (let i = -1; i < 6; i++) {
      const ax = i * 200 - ((camX * 0.34) % 200);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(ax + 40, 210, 12, 210);
      ctx.fillRect(ax + 130, 210, 12, 210);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ax + 91, 225, 45, Math.PI, 0);
      ctx.stroke();
    }
    // Autumnal golden Imladris leaves
    ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
    for (let i = 0; i < 16; i++) {
      const lx = ((i * 79 + t * 22 - camX * 0.4) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ly = ((i * 43 + t * 26) % 380 + 380) % 380;
      ctx.fillRect(lx, ly, 4, 3);
    }
  } else if (biome === 'FANGORN') {
    // Deep ancient misty forest of the Ents
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#052e16');
    sky.addColorStop(0.55, '#14532d');
    sky.addColorStop(1, '#365314');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Sunbeams piercing ancient forest canopy
    ctx.fillStyle = 'rgba(190, 242, 100, 0.08)';
    for (let i = 0; i < 4; i++) {
      const sx = ((i * 250 - camX * 0.14) % (VIEW_WIDTH + 250)) - 60;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 65, 0);
      ctx.lineTo(sx + 150, VIEW_HEIGHT);
      ctx.lineTo(sx + 40, VIEW_HEIGHT);
      ctx.closePath();
      ctx.fill();
    }
    // Colossal Ent-tall ancient tree trunks
    for (let i = -1; i < 5; i++) {
      const tx = i * 220 - ((camX * 0.28) % 220);
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(tx + 40, 0, 44, VIEW_HEIGHT);
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(tx + 44, 0, 10, VIEW_HEIGHT);
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.arc(tx + 62, 55, 68, 0, Math.PI * 2);
      ctx.fill();
    }
    // Floating forest spores
    ctx.fillStyle = 'rgba(190, 242, 100, 0.65)';
    for (let i = 0; i < 18; i++) {
      const mx = ((i * 67 + Math.sin(t + i) * 16 - camX * 0.35) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const my = (i * 51 + Math.cos(t * 1.4 + i) * 15) % 390;
      ctx.fillRect(mx, my, 3, 3);
    }
  } else if (biome === 'ROHAN') {
    // Sweeping sunlit skies & golden Riddermark plains
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(0.55, '#7dd3fc');
    sky.addColorStop(1, '#fef08a');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Golden Hall of Meduseld on distant hill
    const hallX = 560 - camX * 0.08;
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.arc(hallX, 420, 175, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(hallX - 58, 210, 116, 48);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(hallX - 68, 210);
    ctx.lineTo(hallX, 165);
    ctx.lineTo(hallX + 68, 210);
    ctx.closePath();
    ctx.fill();

    // Rolling golden-green Riddermark steppes & fluttering horse standards
    for (let i = -1; i < 6; i++) {
      const hx = i * 210 - ((camX * 0.32) % 210);
      ctx.fillStyle = '#65a30d';
      ctx.beginPath();
      ctx.arc(hx + 105, 445, 130, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.fillRect(hx + 88, 290, 4, 40);
      ctx.fillRect(hx + 92, 292, 18, 10);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(hx + 96, 294, 8, 5);
    }
  } else if (biome === 'CIRITH_UNGOL') {
    // Haunted obsidian cliffs & Minas Morgul spectral green beam
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#090514');
    sky.addColorStop(0.55, '#1e1b4b');
    sky.addColorStop(1, '#312e81');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Distant Minas Morgul emerald sky-beam
    const beamX = 240 - camX * 0.06;
    const beamPulse = 0.22 + 0.1 * Math.sin(t * 3.5);
    ctx.fillStyle = `rgba(52, 211, 153, ${beamPulse})`;
    ctx.fillRect(beamX - 18, 0, 36, VIEW_HEIGHT);
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(beamX - 24, 210, 48, 230);

    // Jagged obsidian spider-crags
    ctx.fillStyle = '#0f172a';
    for (let i = -1; i < 6; i++) {
      const cx = i * 200 - ((camX * 0.28) % 200);
      ctx.beginPath();
      ctx.moveTo(cx, 440);
      ctx.lineTo(cx + 85, 165);
      ctx.lineTo(cx + 150, 260);
      ctx.lineTo(cx + 210, 440);
      ctx.closePath();
      ctx.fill();
    }
    // Eerie green Morgul motes
    ctx.fillStyle = 'rgba(110, 231, 183, 0.52)';
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 71 + Math.sin(t * 1.5 + i) * 14 - camX * 0.35) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const my = (i * 47 + t * 18) % 390;
      ctx.fillRect(mx, my, 2.5, 2.5);
    }
  } else if (biome === 'DORIATH') {
    // Enchanted Starlit Forest of Doriath & Girdle of Melian
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#090d24');
    sky.addColorStop(0.55, '#132a3e');
    sky.addColorStop(1, '#114242');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Silver Starlight Veil of Melian
    for (let s = 0; s < 22; s++) {
      const sx = ((s * 61 - camX * 0.08) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const sy = 24 + ((s * 37) % 150);
      const tw = 0.45 + 0.5 * Math.sin(t * 3 + s);
      ctx.fillStyle = `rgba(224, 242, 254, ${tw})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Ancient silver-barked Beech Pillars of Menegroth
    for (let i = -1; i < 5; i++) {
      const tx = i * 240 - ((camX * 0.22) % 240);
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx + 36, 10, 34, VIEW_HEIGHT - 10);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(tx + 40, 10, 8, VIEW_HEIGHT - 10);
      // Glowing Menegroth cavern lanterns
      ctx.fillStyle = 'rgba(94, 234, 212, 0.25)';
      ctx.beginPath();
      ctx.arc(tx + 53, 180 + (i % 2) * 40, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#99f6e4';
      ctx.fillRect(tx + 50, 176 + (i % 2) * 40, 6, 8);
    }

    // Floating Silver-Teal Motes
    ctx.fillStyle = 'rgba(167, 243, 208, 0.6)';
    for (let i = 0; i < 16; i++) {
      const mx = ((i * 77 + Math.sin(t * 1.3 + i) * 18 - camX * 0.34) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const my = (i * 49 + Math.cos(t * 1.6 + i) * 14) % 380;
      ctx.fillRect(mx, my, 2.5, 2.5);
    }
  } else if (biome === 'GONDOLIN') {
    // Siege of the Hidden White City · Gondolin in Starlight & Dragon-fire
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#0f0a24');
    sky.addColorStop(0.45, '#3b175c');
    sky.addColorStop(0.78, '#9a3412');
    sky.addColorStop(1, '#ea580c');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Encircling Mountains (Crissaegrim)
    ctx.fillStyle = '#1e1b4b';
    for (let i = -1; i < 5; i++) {
      const mx = i * 260 - ((camX * 0.12) % 260);
      ctx.beginPath();
      ctx.moveTo(mx, 440);
      ctx.lineTo(mx + 130, 120);
      ctx.lineTo(mx + 270, 440);
      ctx.closePath();
      ctx.fill();
    }

    // Gleaming White Towers of Gondolin & King's Spire
    for (let i = -1; i < 5; i++) {
      const cx = i * 240 - ((camX * 0.24) % 240);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(cx + 80, 160, 26, 260);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(cx + 76, 160);
      ctx.lineTo(cx + 93, 122);
      ctx.lineTo(cx + 110, 160);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(cx + 88, 210, 10, 16);
    }

    // Rising siege embers
    for (let i = 0; i < 20; i++) {
      const ex = ((i * 59 + Math.sin(t * 2.2 + i) * 16 - camX * 0.36) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ey = ((VIEW_HEIGHT - ((t * 48 + i * 31) % VIEW_HEIGHT)) + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#fb923c';
      ctx.fillRect(ex, ey, 2.5, 2.5);
    }
  } else if (biome === 'BRAGOLLACH') {
    // Dagor Bragollach · Plain of Ard-galen Aflame
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, '#140505');
    sky.addColorStop(0.45, '#450a0a');
    sky.addColorStop(0.8, '#9a3412');
    sky.addColorStop(1, '#f97316');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Distant three smoking peaks of Thangorodrim on the northern horizon
    const thX = 480 - camX * 0.06;
    ctx.fillStyle = '#1c1917';
    for (const [ox, peakY] of [
      [-120, 130],
      [0, 88],
      [125, 136],
    ]) {
      ctx.beginPath();
      ctx.moveTo(thX + ox - 110, 440);
      ctx.lineTo(thX + ox, peakY);
      ctx.lineTo(thX + ox + 110, 440);
      ctx.closePath();
      ctx.fill();
    }

    // Blazing firestorm ridges
    ctx.fillStyle = '#29100e';
    for (let i = -1; i < 6; i++) {
      const hx = i * 210 - ((camX * 0.28) % 210);
      ctx.beginPath();
      ctx.moveTo(hx, 440);
      ctx.lineTo(hx + 70, 260);
      ctx.lineTo(hx + 150, 290);
      ctx.lineTo(hx + 220, 440);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting golden battle-embers
    for (let i = 0; i < 24; i++) {
      const ex = ((i * 53 + Math.sin(t * 2.5 + i) * 20 - camX * 0.42) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ey = ((VIEW_HEIGHT - ((t * 54 + i * 33) % VIEW_HEIGHT)) + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#f97316';
      ctx.fillRect(ex, ey, 3, 2);
    }
  } else if (biome === 'THANGORODRIM') {
    // Thangorodrim · Iron Citadels of Angband
    const flash = Math.sin(t * 3.1) > 0.96;
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sky.addColorStop(0, flash ? '#3b0764' : '#050208');
    sky.addColorStop(0.5, '#1e081c');
    sky.addColorStop(0.82, '#450a0a');
    sky.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = sky;
    ctx.fillRect(-24, -24, VIEW_WIDTH + 48, VIEW_HEIGHT + 48);

    // Towering Iron Bastions & 3 Volcanic Cones of Thangorodrim
    const citX = 500 - camX * 0.08;
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(citX - 240, 440);
    ctx.lineTo(citX - 110, 96);
    ctx.lineTo(citX - 20, 190);
    ctx.lineTo(citX + 10, 62);
    ctx.lineTo(citX + 70, 178);
    ctx.lineTo(citX + 140, 108);
    ctx.lineTo(citX + 250, 440);
    ctx.closePath();
    ctx.fill();

    // Glowing red Angband gates & vents
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(citX - 116, 98, 12, 8);
    ctx.fillRect(citX + 4, 64, 14, 10);
    ctx.fillRect(citX + 134, 110, 12, 8);

    // Jagged obsidian iron wall battlements
    ctx.fillStyle = '#18181b';
    for (let i = -1; i < 6; i++) {
      const wx = i * 200 - ((camX * 0.26) % 200);
      ctx.fillRect(wx, 290, 204, 150);
      for (let b = 0; b < 200; b += 26) {
        ctx.fillRect(wx + b, 272, 12, 18);
      }
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(wx + 94, 310, 8, 18);
      ctx.fillStyle = '#18181b';
    }

    // Volcanic Silmaril-violet & crimson embers
    for (let i = 0; i < 24; i++) {
      const ex = ((i * 63 + Math.sin(t * 2 + i) * 16 - camX * 0.4) % VIEW_WIDTH + VIEW_WIDTH) % VIEW_WIDTH;
      const ey = ((VIEW_HEIGHT - ((t * 46 + i * 35) % VIEW_HEIGHT)) + VIEW_HEIGHT) % VIEW_HEIGHT;
      ctx.fillStyle = i % 3 === 0 ? '#c084fc' : i % 2 === 0 ? '#ef4444' : '#fde047';
      ctx.fillRect(ex, ey, 3, 3);
    }
  }
}

const POWERUP_RUNE_SET = new Set<TileType>(ALL_POWERUP_RUNES);

const RUNE_PREVIEW_ITEM_MAP: Partial<Record<TileType, ItemKind>> = {
  [TileType.RUNE_POWER]: 'FLAME_OF_ANOR',
  [TileType.RUNE_LEMBAS]: 'LEMBAS',
  [TileType.RUNE_RING]: 'ONE_RING',
  [TileType.RUNE_1UP]: 'MIRUVOR_1UP',
  [TileType.RUNE_ROCKET]: 'FIREWORK_ROCKET',
  [TileType.RUNE_MITHRIL]: 'MITHRIL_MAIL',
  [TileType.RUNE_STAR]: 'STAR_EARENDIL',
  [TileType.RUNE_EAGLE]: 'FEATHER_GWAIHIR',
  [TileType.RUNE_BLADE]: 'STING_BLADE',
  [TileType.RUNE_ENT]: 'ENT_DRAUGHT',
  [TileType.RUNE_PHIAL]: 'PHIAL_GALADRIEL',
  [TileType.RUNE_STAFF]: 'STAFF_WHITE',
  [TileType.RUNE_HORN]: 'HORN_GONDOR',
  [TileType.RUNE_ATHELAS]: 'ATHELAS_HERB',
  [TileType.RUNE_BOW]: 'BOW_GALADHRIM',
  [TileType.RUNE_DURIN]: 'HAMMER_DURIN',
  [TileType.RUNE_SHADOWFAX]: 'SHADOWFAX_GRACE',
  [TileType.RUNE_MALLORN]: 'GOLD_MALLORN',
  [TileType.RUNE_CLOAK]: 'ELVEN_CLOAK',
  [TileType.RUNE_AEGLOS]: 'AEGLOS_SPEAR',
  [TileType.RUNE_NARSIL]: 'NARSIL_SHARD',
  [TileType.RUNE_PALANTIR]: 'PALANTIR_ORB',
  [TileType.RUNE_ROHAN]: 'ROHAN_STANDARD',
  [TileType.RUNE_SILMARIL]: 'SILMARIL_JEWEL',
  [TileType.RUNE_RINGIL]: 'RINGIL_BLADE',
  [TileType.RUNE_NAUGLAMIR]: 'NAUGLAMIR_NECKLACE',
  [TileType.RUNE_LUTHIEN]: 'LUTHIEN_CLOAK',
  [TileType.RUNE_BOOMERANG]: 'DWARVEN_HATCHET',
  [TileType.RUNE_FROST_ORB]: 'MITHRIN_FROST_ORB',
  [TileType.RUNE_GROND]: 'GROND_MACE',
  [TileType.RUNE_MIRROR]: 'MIRROR_GALADRIEL',
  [TileType.RUNE_BEORN]: 'BEORNS_FURY',
  [TileType.RUNE_RADAGAST]: 'RADAGAST_FLOCK',
  [TileType.RUNE_ELENDIL]: 'ELENDIL_STARLIGHT',
  [TileType.RUNE_BOMBADIL]: 'BOMBADIL_SONG',
  [TileType.RUNE_THORIN_KEY]: 'KEY_OF_EREBOR',
  [TileType.RUNE_MANWE]: 'WIND_OF_MANWE',
};

export function isMysteryRuneTile(tile: TileType): boolean {
  return tile === TileType.RUNE_COIN || POWERUP_RUNE_SET.has(tile);
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  tile: TileType,
  x: number,
  y: number,
  biome: BiomeType,
  inSubArea: boolean,
  t: number,
  showRunePreview = false
): void {
  const S = TILE_SIZE;

  if (tile === TileType.GROUND) {
    if (inSubArea || biome === 'MORIA') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, y, S, 5);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y + 15, S, 2);
      ctx.fillRect(x + 15, y, 2, 16);
      ctx.fillRect(x + 6, y + 16, 2, 16);
      // Mithril fleck
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x + 22, y + 20, 3, 3);
    } else if (biome === 'MIRKWOOD') {
      ctx.fillStyle = '#2c1e16';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#3f2e22';
      ctx.fillRect(x + 5, y + 14, 8, 6);
      ctx.fillRect(x + 18, y + 20, 9, 6);
      ctx.fillStyle = '#0f5132';
      ctx.fillRect(x, y, S, 8);
      ctx.fillStyle = '#198754';
      ctx.fillRect(x, y, S, 3);
    } else if (biome === 'LAKETOWN') {
      // Frosted wooden dock planks & pilings
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#7c5844';
      ctx.fillRect(x, y + 3, S, 6);
      ctx.fillStyle = '#292524';
      ctx.fillRect(x, y + 10, S, 2);
      ctx.fillRect(x + 15, y, 2, S);
      // Frost trim
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x, y, S, 3);
    } else if (biome === 'ISENGARD') {
      // Riveted dark basalt & iron floor
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(x, y, S, 5);
      ctx.fillStyle = '#27272a';
      ctx.fillRect(x + 4, y + 9, 10, 10);
      ctx.fillRect(x + 18, y + 18, 10, 10);
      ctx.fillStyle = '#71717a';
      ctx.fillRect(x + 4, y + 4, 3, 3);
      ctx.fillRect(x + 24, y + 4, 3, 3);
    } else if (biome === 'HELMS_DEEP') {
      // Rain-slicked dark fortress Hornburg slate stone
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, y, S, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y + 15, S, 2);
      ctx.fillRect(x + 15, y, 2, 16);
      ctx.fillRect(x + 6, y + 16, 2, 16);
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(x + 4, y + 1, 8, 2);
    } else if (biome === 'MINAS_TIRITH') {
      // Glistening Ivory Marble & Gold Trim of Gondor
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, S, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x, y + 15, S, 2);
      ctx.fillRect(x + 15, y, 2, 16);
      ctx.fillRect(x + 6, y + 16, 2, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + 2, y + 6, S - 4, 2);
    } else if (biome === 'RIVENDELL') {
      // Sunlit moss & carved white-gold Imladris stonework
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x + 3, y + 12, 10, 6);
      ctx.fillRect(x + 17, y + 20, 10, 6);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(x, y, S, 7);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(x, y + 7, S, 2);
    } else if (biome === 'FANGORN') {
      // Deep emerald forest humus & living root bark
      ctx.fillStyle = '#3f2e21';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(x, y, S, 8);
      ctx.fillStyle = '#65a30d';
      ctx.fillRect(x, y, S, 3);
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(x + 6, y + 14, 7, 7);
      ctx.fillRect(x + 19, y + 19, 8, 7);
    } else if (biome === 'ROHAN') {
      // Sunlit amber-green Riddermark steppe turf
      ctx.fillStyle = '#713f12';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#854d0e';
      ctx.fillRect(x + 4, y + 13, 8, 6);
      ctx.fillRect(x + 18, y + 20, 8, 6);
      ctx.fillStyle = '#65a30d';
      ctx.fillRect(x, y, S, 7);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(x, y, S, 2.5);
    } else if (biome === 'CIRITH_UNGOL') {
      // Web-draped obsidian & green-veined Shelob chasm stone
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#312e81';
      ctx.fillRect(x, y, S, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 5, y + 10, 10, 8);
      ctx.fillRect(x + 18, y + 19, 9, 8);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(x + 14, y + 15, 3, 2);
    } else if (biome === 'DORIATH') {
      // Mossy silver-veined Menegroth marble & teal moss
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#334155';
      ctx.fillRect(x + 4, y + 12, 9, 7);
      ctx.fillRect(x + 18, y + 20, 9, 6);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(x, y, S, 7);
      ctx.fillStyle = '#5eead4';
      ctx.fillRect(x, y, S, 2.5);
    } else if (biome === 'GONDOLIN') {
      // Gleaming Hidden-City white marble & gold inlay
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, y, S, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x, y + 15, S, 2);
      ctx.fillRect(x + 15, y, 2, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + 4, y + 6, S - 8, 2);
    } else if (biome === 'BRAGOLLACH') {
      // Scorched Ard-galen ash turf & glowing crack
      ctx.fillStyle = '#291513';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#57534e';
      ctx.fillRect(x, y, S, 5);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(x + 5, y + 11, 10, 8);
      ctx.fillRect(x + 18, y + 19, 9, 8);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x + 13, y + 14, 5, 2.5);
    } else if (biome === 'THANGORODRIM') {
      // Angband dark iron-basalt plate with crimson rivet glow
      ctx.fillStyle = '#09090b';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#27272a';
      ctx.fillRect(x, y, S, 5);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x + 4, y + 9, 10, 10);
      ctx.fillRect(x + 18, y + 18, 10, 10);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(x + 5, y + 5, 3, 2);
      ctx.fillRect(x + 24, y + 5, 3, 2);
    } else if (biome === 'WEATHERTOP') {
      // Misty Barrow-downs turf & weathered pale limestone
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x + 4, y + 12, 10, 7);
      ctx.fillRect(x + 18, y + 20, 9, 7);
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(x, y, S, 7);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x, y, S, 2.5);
    } else if (biome === 'LOTHLORIEN') {
      // Silver-gold Caras Galadhon turf & glowing Mallorn moss
      ctx.fillStyle = '#3f2e21';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 5, y + 13, 8, 6);
      ctx.fillRect(x + 18, y + 20, 9, 6);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(x, y, S, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x, y, S, 3);
    } else if (biome === 'EREBOR') {
      // Polished Khazad basalt & gilded gold seam
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, y, S, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y + 15, S, 2);
      ctx.fillRect(x + 15, y, 2, 16);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + 3, y + 6, S - 6, 2);
      ctx.fillRect(x + 21, y + 20, 4, 3);
    } else if (biome === 'BLACK_GATE') {
      // Scorched slag-hill iron basalt & crimson ember veins
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(x, y, S, 4);
      ctx.fillStyle = '#27272a';
      ctx.fillRect(x + 4, y + 10, 10, 8);
      ctx.fillRect(x + 18, y + 19, 10, 8);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x + 13, y + 15, 5, 2);
    } else if (biome === 'MORDOR') {
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(x, y, S, 4);
      ctx.fillStyle = '#292524';
      ctx.fillRect(x + 4, y + 8, 12, 10);
      ctx.fillRect(x + 18, y + 18, 10, 10);
      // Lava crack
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(x + 14, y + 14, 4, 2);
    } else {
      // SHIRE lush grass & rich soil
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x + 4, y + 12, 6, 6);
      ctx.fillRect(x + 18, y + 20, 8, 6);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x, y, S, 8);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x, y, S, 3);
    }
    return;
  }

  if (tile === TileType.BRICK || tile === TileType.MULTI_COIN_BRICK) {
    const base =
      biome === 'MORDOR' || biome === 'BRAGOLLACH' || biome === 'BLACK_GATE'
        ? '#44403c'
        : biome === 'MORIA' || biome === 'DORIATH' || biome === 'WEATHERTOP' || biome === 'EREBOR'
          ? '#475569'
          : biome === 'HELMS_DEEP'
            ? '#334155'
            : biome === 'MINAS_TIRITH' || biome === 'GONDOLIN'
              ? '#e2e8f0'
              : biome === 'RIVENDELL'
                ? '#64748b'
                : biome === 'FANGORN'
                  ? '#4d7c0f'
                  : biome === 'ROHAN' || biome === 'LOTHLORIEN'
                    ? '#a16207'
                    : biome === 'CIRITH_UNGOL'
                      ? '#312e81'
                      : biome === 'ISENGARD' || biome === 'THANGORODRIM'
                        ? '#27272a'
                        : biome === 'LAKETOWN'
                          ? '#7c4a2d'
                          : biome === 'MIRKWOOD'
                            ? '#365314'
                            : '#b45309';
    const mortar =
      biome === 'MORDOR' || biome === 'BRAGOLLACH' || biome === 'BLACK_GATE'
        ? '#1c1917'
        : biome === 'MORIA' ||
            biome === 'HELMS_DEEP' ||
            biome === 'CIRITH_UNGOL' ||
            biome === 'DORIATH' ||
            biome === 'WEATHERTOP' ||
            biome === 'EREBOR'
          ? '#0f172a'
          : biome === 'MINAS_TIRITH' || biome === 'RIVENDELL' || biome === 'GONDOLIN'
            ? '#94a3b8'
            : biome === 'ISENGARD' || biome === 'THANGORODRIM'
              ? '#09090b'
              : '#451a03';
    const hi =
      biome === 'MORDOR' || biome === 'BRAGOLLACH'
        ? '#78716c'
        : biome === 'BLACK_GATE'
          ? '#ef4444'
          : biome === 'MORIA' || biome === 'HELMS_DEEP'
            ? '#64748b'
            : biome === 'WEATHERTOP'
              ? '#94a3b8'
              : biome === 'EREBOR'
                ? '#fbbf24'
                : biome === 'DORIATH'
                  ? '#5eead4'
                  : biome === 'MINAS_TIRITH' || biome === 'GONDOLIN'
                    ? '#ffffff'
                    : biome === 'RIVENDELL'
                      ? '#fde68a'
                      : biome === 'FANGORN'
                        ? '#84cc16'
                        : biome === 'ROHAN' || biome === 'LOTHLORIEN'
                          ? '#fde047'
                          : biome === 'CIRITH_UNGOL' || biome === 'THANGORODRIM'
                            ? '#a855f7'
                            : biome === 'ISENGARD'
                              ? '#52525b'
                              : biome === 'LAKETOWN'
                                ? '#b45309'
                                : biome === 'MIRKWOOD'
                                  ? '#4d7c0f'
                                  : '#d97706';

    ctx.fillStyle = base;
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = hi;
    ctx.fillRect(x, y, S, 3);
    ctx.fillStyle = mortar;
    ctx.fillRect(x, y + 15, S, 2);
    ctx.fillRect(x, y + 30, S, 2);
    ctx.fillRect(x + 15, y, 2, 16);
    ctx.fillRect(x + 7, y + 16, 2, 16);
    ctx.fillRect(x + 23, y + 16, 2, 16);
    if (tile === TileType.MULTI_COIN_BRICK) {
      // Subtle golden treasure mark so keen-eyed adventurers spot 7-coin bricks
      ctx.fillStyle = Math.floor(t * 5) % 2 === 0 ? '#fbbf24' : '#fde047';
      ctx.fillRect(x + 13, y + 5, 6, 7);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x + 15, y + 7, 2, 3);
    }
    return;
  }

  if (isMysteryRuneTile(tile)) {
    // Mystery "?" rune chest; optionally shows a preview icon inside when the Settings toggle is enabled
    const shimmer = Math.floor((t * 4) % 3);
    const border = '#92400e';
    const face = shimmer === 0 ? '#f59e0b' : shimmer === 1 ? '#fbbf24' : '#fcd34d';

    ctx.fillStyle = border;
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = face;
    ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
    ctx.fillStyle = showRunePreview ? 'rgba(15, 23, 42, 0.72)' : 'rgba(120, 53, 15, 0.22)';
    ctx.fillRect(x + 4, y + 4, S - 8, S - 8);
    // Corner rivets
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(x + 3, y + 3, 2, 2);
    ctx.fillRect(x + S - 5, y + 3, 2, 2);
    ctx.fillRect(x + 3, y + S - 5, 2, 2);
    ctx.fillRect(x + S - 5, y + S - 5, 2, 2);

    const previewItem = RUNE_PREVIEW_ITEM_MAP[tile];
    if (showRunePreview && previewItem) {
      drawItemArt(ctx, previewItem, x + 5, y + 5, S - 10, t);
    } else if (showRunePreview && tile === TileType.RUNE_COIN) {
      const cw = Math.max(4, Math.abs(Math.cos(t * 4)) * 12);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x + S / 2 - cw / 2, y + 8, cw, 16);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + S / 2 - cw / 4, y + 10, cw / 2, 12);
    } else {
      // Classic mystery "?" emblem
      const bobY = Math.round(Math.sin(t * 5) * 0.8);
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#78350f';
      ctx.fillText('?', x + S / 2 + 1, y + S / 2 + 2 + bobY);
      ctx.fillStyle = '#fffbeb';
      ctx.fillText('?', x + S / 2, y + S / 2 + 1 + bobY);
      ctx.textBaseline = 'alphabetic';
    }
    return;
  }

  if (tile === TileType.BOUNCE_PAD) {
    const pulse = Math.sin(t * 7) * 1.5;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 2, y + S - 9, S - 4, 9);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 8, y + S - 15 + pulse * 0.4, 5, 7);
    ctx.fillRect(x + S - 13, y + S - 15 + pulse * 0.4, 5, 7);
    ctx.fillStyle = '#059669';
    ctx.fillRect(x + 1, y + S - 21 + pulse, S - 2, 7);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillRect(x + 3, y + S - 20 + pulse, S - 6, 3);
    return;
  }

  if (tile === TileType.USED_BLOCK) {
    ctx.fillStyle = '#57534e';
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = '#292524';
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, S - 2, S - 2);
    ctx.fillRect(x + 5, y + 5, 3, 3);
    ctx.fillRect(x + S - 8, y + 5, 3, 3);
    ctx.fillRect(x + 5, y + S - 8, 3, 3);
    ctx.fillRect(x + S - 8, y + S - 8, 3, 3);
    return;
  }

  if (tile === TileType.STONE_STEP) {
    const base =
      biome === 'MORDOR' || biome === 'BRAGOLLACH' || biome === 'BLACK_GATE'
        ? '#292524'
        : biome === 'ISENGARD' || biome === 'THANGORODRIM'
          ? '#18181b'
          : biome === 'MORIA' ||
              biome === 'HELMS_DEEP' ||
              biome === 'CIRITH_UNGOL' ||
              biome === 'DORIATH' ||
              biome === 'WEATHERTOP' ||
              biome === 'EREBOR'
            ? '#334155'
            : biome === 'MINAS_TIRITH' || biome === 'RIVENDELL' || biome === 'GONDOLIN'
              ? '#e2e8f0'
              : biome === 'LAKETOWN' || biome === 'ROHAN' || biome === 'LOTHLORIEN'
                ? '#5c4033'
                : biome === 'MIRKWOOD' || biome === 'FANGORN'
                  ? '#1e3a2f'
                  : '#78716c';
    const hi =
      biome === 'MORDOR' || biome === 'BRAGOLLACH'
        ? '#57534e'
        : biome === 'BLACK_GATE'
          ? '#dc2626'
          : biome === 'ISENGARD'
            ? '#52525b'
            : biome === 'THANGORODRIM'
              ? '#a855f7'
              : biome === 'EREBOR'
                ? '#fbbf24'
                : biome === 'WEATHERTOP'
                  ? '#94a3b8'
                  : biome === 'MORIA' || biome === 'HELMS_DEEP'
                    ? '#64748b'
                    : biome === 'DORIATH'
                      ? '#5eead4'
                      : biome === 'MINAS_TIRITH' || biome === 'RIVENDELL' || biome === 'GONDOLIN'
                        ? '#ffffff'
                        : biome === 'CIRITH_UNGOL'
                          ? '#6366f1'
                          : biome === 'LOTHLORIEN'
                            ? '#fde047'
                            : biome === 'LAKETOWN' || biome === 'ROHAN'
                              ? '#a16207'
                              : biome === 'MIRKWOOD' || biome === 'FANGORN'
                                ? '#346751'
                                : '#a8a29e';
    ctx.fillStyle = base;
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = hi;
    ctx.fillRect(x, y, S, 4);
    ctx.fillRect(x, y, 4, S);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(x, y + S - 3, S, 3);
    ctx.fillRect(x + S - 3, y, 3, S);
    return;
  }

  if (
    tile === TileType.PIPE_TOP_L ||
    tile === TileType.PIPE_TOP_R ||
    tile === TileType.PIPE_BODY_L ||
    tile === TileType.PIPE_BODY_R
  ) {
    const main =
      biome === 'SHIRE' || biome === 'ROHAN'
        ? '#15803d'
        : biome === 'MIRKWOOD' || biome === 'FANGORN' || biome === 'DORIATH'
          ? '#065f46'
          : biome === 'LAKETOWN'
            ? '#6b4423'
            : biome === 'LOTHLORIEN'
              ? '#a16207'
              : biome === 'MORIA' || biome === 'HELMS_DEEP' || biome === 'WEATHERTOP' || biome === 'EREBOR'
                ? '#475569'
                : biome === 'MINAS_TIRITH' || biome === 'RIVENDELL' || biome === 'GONDOLIN'
                  ? '#cbd5e1'
                  : biome === 'CIRITH_UNGOL'
                    ? '#312e81'
                    : biome === 'ISENGARD' || biome === 'THANGORODRIM' || biome === 'BLACK_GATE'
                      ? '#27272a'
                      : '#44403c';
    const light =
      biome === 'SHIRE' || biome === 'ROHAN'
        ? '#4ade80'
        : biome === 'MIRKWOOD' || biome === 'FANGORN' || biome === 'DORIATH'
          ? '#34d399'
          : biome === 'LOTHLORIEN' || biome === 'EREBOR'
            ? '#fde047'
            : biome === 'LAKETOWN'
              ? '#a16207'
              : biome === 'MORIA' || biome === 'HELMS_DEEP' || biome === 'WEATHERTOP'
                ? '#94a3b8'
                : biome === 'MINAS_TIRITH' || biome === 'RIVENDELL' || biome === 'GONDOLIN'
                  ? '#ffffff'
                  : biome === 'CIRITH_UNGOL' || biome === 'THANGORODRIM'
                    ? '#818cf8'
                    : biome === 'BLACK_GATE'
                      ? '#f87171'
                      : biome === 'ISENGARD'
                        ? '#71717a'
                        : '#78716c';
    const dark = biome === 'SHIRE' || biome === 'MIRKWOOD' || biome === 'FANGORN' ? '#052e16' : '#0f172a';
    const isTop = tile === TileType.PIPE_TOP_L || tile === TileType.PIPE_TOP_R;
    const isLeft = tile === TileType.PIPE_TOP_L || tile === TileType.PIPE_BODY_L;

    if (isTop) {
      ctx.fillStyle = main;
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = dark;
      ctx.fillRect(x, y, S, 2);
      ctx.fillRect(x, y + S - 3, S, 3);
      if (isLeft) {
        ctx.fillStyle = light;
        ctx.fillRect(x + 4, y + 3, 8, S - 6);
        ctx.fillStyle = dark;
        ctx.fillRect(x, y, 2, S);
      } else {
        ctx.fillStyle = dark;
        ctx.fillRect(x + S - 4, y, 4, S);
      }
    } else {
      const pad = 3;
      ctx.fillStyle = main;
      ctx.fillRect(isLeft ? x + pad : x, y, S - pad, S);
      if (isLeft) {
        ctx.fillStyle = light;
        ctx.fillRect(x + pad + 4, y, 7, S);
        ctx.fillStyle = dark;
        ctx.fillRect(x + pad, y, 2, S);
      } else {
        ctx.fillStyle = dark;
        ctx.fillRect(x + S - pad - 3, y, 3, S);
      }
    }
    return;
  }

  if (tile === TileType.BRIDGE || tile === TileType.BOSS_BRIDGE) {
    ctx.fillStyle =
      tile === TileType.BOSS_BRIDGE
        ? '#7f1d1d'
        : biome === 'ISENGARD'
          ? '#3f3f46'
          : '#78350f';
    ctx.fillRect(x, y, S, 12);
    ctx.fillStyle =
      tile === TileType.BOSS_BRIDGE
        ? '#f97316'
        : biome === 'ISENGARD'
          ? '#71717a'
          : '#d97706';
    ctx.fillRect(x + 2, y + 2, S - 4, 4);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(x + 15, y, 2, 12);
    return;
  }

  if (tile === TileType.CRUMBLE_BRIDGE) {
    // Fractured unstable plank or stone slab
    ctx.fillStyle = biome === 'MORIA' || biome === 'CIRITH_UNGOL' ? '#475569' : '#713f12';
    ctx.fillRect(x + 1, y, S - 2, 14);
    ctx.fillStyle = biome === 'MORIA' || biome === 'CIRITH_UNGOL' ? '#94a3b8' : '#ca8a04';
    ctx.fillRect(x + 2, y + 2, S - 4, 4);
    // Deep warning cracks
    ctx.fillStyle = '#09090b';
    ctx.fillRect(x + 9, y, 2, 10);
    ctx.fillRect(x + 11, y + 7, 4, 2);
    ctx.fillRect(x + 22, y + 3, 2, 11);
    return;
  }

  if (tile === TileType.FLOODGATE_LEVER) {
    const bob = Math.sin(t * 5) * 2;
    // Iron sluice stand
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(x + 10, y + 18, 12, 14);
    // Lever arm & glowing Ent-dam water crystal
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 14, y + 6 + bob, 4, 14);
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(x + 16, y + 6 + bob, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(x + 13, y + 3 + bob, 6, 4);
    return;
  }

  if (tile === TileType.LAVA_TOP) {
    const wave = Math.sin(t * 6 + x * 0.08) * 3;
    if (
      biome === 'SHIRE' ||
      biome === 'RIVENDELL' ||
      biome === 'ROHAN' ||
      biome === 'DORIATH' ||
      biome === 'GONDOLIN' ||
      biome === 'WEATHERTOP' ||
      biome === 'LOTHLORIEN'
    ) {
      // Sparkling River / Silverlode / Fountain water
      ctx.fillStyle =
        biome === 'DORIATH'
          ? '#0f766e'
          : biome === 'LOTHLORIEN'
            ? '#0284c7'
            : biome === 'WEATHERTOP'
              ? '#1e3a5f'
              : '#0369a1';
      ctx.fillRect(x, y + 6, S, S - 6);
      ctx.fillStyle =
        biome === 'DORIATH'
          ? '#2dd4bf'
          : biome === 'LOTHLORIEN'
            ? '#7dd3fc'
            : biome === 'WEATHERTOP'
              ? '#64748b'
              : '#38bdf8';
      ctx.fillRect(x, y + 4 + wave, S, 7);
      ctx.fillStyle = biome === 'LOTHLORIEN' ? '#fef9c3' : '#e0f2fe';
      ctx.fillRect(x + 4, y + 4 + wave, 14, 3);
    } else if (biome === 'LAKETOWN') {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(x, y + 6, S, S - 6);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x, y + 4 + wave, S, 8);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(x + 4, y + 4 + wave, 12, 3);
    } else if (biome === 'MIRKWOOD' || biome === 'FANGORN') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x, y + 6, S, S - 6);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(x, y + 4 + wave, S, 8);
      ctx.fillStyle = '#5eead4';
      ctx.fillRect(x + 5, y + 4 + wave, 10, 2);
    } else if (biome === 'CIRITH_UNGOL') {
      // Glowing emerald Morgul Mire
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(x, y + 6, S, S - 6);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(x, y + 4 + wave, S, 8);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(x + 4, y + 4 + wave, 12, 3);
    } else {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x, y + 6, S, S - 6);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x, y + 4 + wave, S, 8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x + 4, y + 4 + wave, 12, 3);
    }
    return;
  }

  if (tile === TileType.LAVA_FILL) {
    if (
      biome === 'SHIRE' ||
      biome === 'RIVENDELL' ||
      biome === 'ROHAN' ||
      biome === 'DORIATH' ||
      biome === 'GONDOLIN' ||
      biome === 'WEATHERTOP' ||
      biome === 'LOTHLORIEN'
    ) {
      ctx.fillStyle =
        biome === 'DORIATH'
          ? '#115e59'
          : biome === 'WEATHERTOP'
            ? '#0f172a'
            : '#075985';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle =
        biome === 'DORIATH'
          ? '#2dd4bf'
          : biome === 'LOTHLORIEN'
            ? '#fde047'
            : '#0ea5e9';
      ctx.fillRect(x + 6, y + 12, 12, 3);
    } else if (biome === 'LAKETOWN') {
      ctx.fillStyle = '#082f49';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(x + 6, y + 12, 10, 3);
    } else if (biome === 'MIRKWOOD' || biome === 'FANGORN') {
      ctx.fillStyle = '#020617';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#134e4a';
      ctx.fillRect(x + 8, y + 12, 8, 3);
    } else if (biome === 'CIRITH_UNGOL') {
      ctx.fillStyle = '#022c22';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#059669';
      ctx.fillRect(x + 8, y + 10, 8, 4);
    } else {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(x, y, S, S);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x + 8, y + 10, 8, 4);
    }
    return;
  }

  if (tile === TileType.AXE_LEVER) {
    const bob = Math.sin(t * 6) * 3;
    // Glowing Elven Rune Lever / Axe
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 14, y + 10 + bob, 4, 20);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 6 + bob);
    ctx.lineTo(x + 28, y + 2 + bob);
    ctx.lineTo(x + 28, y + 18 + bob);
    ctx.lineTo(x + 16, y + 14 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 20, y + 8 + bob, 4, 4);
    return;
  }

  if (tile === TileType.GOAL_POLE) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 14, y, 4, S);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x + 17, y, 2, S);
    return;
  }

  if (tile === TileType.GOAL_TOP) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 14, y + 12, 4, S - 12);
    // Golden White-Tree finial orb
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x + 16, y + 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 13, y + 6, 4, 4);
    return;
  }

  if (tile === TileType.CASTLE_STONE) {
    ctx.fillStyle =
      biome === 'MORDOR' || biome === 'BRAGOLLACH' || biome === 'BLACK_GATE'
        ? '#292524'
        : biome === 'CIRITH_UNGOL' || biome === 'THANGORODRIM'
          ? '#1e1b4b'
          : biome === 'GONDOLIN' || biome === 'LOTHLORIEN'
            ? '#cbd5e1'
            : biome === 'EREBOR'
              ? '#334155'
              : biome === 'DORIATH'
                ? '#334155'
                : biome === 'WEATHERTOP'
                  ? '#475569'
                  : '#475569';
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle =
      biome === 'MORDOR' || biome === 'BRAGOLLACH' || biome === 'BLACK_GATE'
        ? '#44403c'
        : biome === 'CIRITH_UNGOL' || biome === 'THANGORODRIM'
          ? '#6b21a8'
          : biome === 'GONDOLIN'
            ? '#f8fafc'
            : biome === 'LOTHLORIEN'
              ? '#fef08a'
              : biome === 'EREBOR'
                ? '#d97706'
                : biome === 'DORIATH'
                  ? '#5eead4'
                  : biome === 'WEATHERTOP'
                    ? '#94a3b8'
                    : '#64748b';
    ctx.fillRect(x + 2, y + 2, 12, 12);
    ctx.fillRect(x + 18, y + 16, 12, 12);
    return;
  }

  if (tile === TileType.ICE_PLANK) {
    // Slippery frosted black-ice Lake-town dock plank
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x, y, S, 7);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(x, y, S, 3);
    // Diagonal ice sheen & timber grain underneath
    ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.fillRect(x + 5, y + 4, 9, 2);
    ctx.fillRect(x + 19, y + 4, 8, 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 2, y + 11, S - 4, 16);
    // Tiny hanging icicles
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(x + 6, y + 27, 3, 5);
    ctx.fillRect(x + 16, y + 27, 2, 4);
    ctx.fillRect(x + 24, y + 27, 3, 5);
    return;
  }

  if (tile === TileType.VENT_BASE) {
    // Iron Foundry Grate (Isengard/Erebor) or Cracked Magma Fissure (Mordor/Black Gate)
    const magmaFissure = biome === 'MORDOR' || biome === 'BLACK_GATE' || biome === 'BRAGOLLACH';
    ctx.fillStyle = magmaFissure ? '#1c1917' : biome === 'EREBOR' ? '#0f172a' : '#18181b';
    ctx.fillRect(x, y, S, S);
    ctx.fillStyle = magmaFissure ? '#44403c' : biome === 'EREBOR' ? '#d97706' : '#52525b';
    ctx.fillRect(x, y, S, 5);
    // Slotted grate bars with glowing core below
    ctx.fillStyle = biome === 'EREBOR' ? '#f59e0b' : '#ea580c';
    ctx.fillRect(x + 4, y + 4, S - 8, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 8, y + 5, S - 16, 3);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(x + 6, y + 2, 3, 12);
    ctx.fillRect(x + 15, y + 2, 3, 12);
    ctx.fillRect(x + 23, y + 2, 3, 12);
    return;
  }

  if (tile === TileType.WEB_SNARE) {
    // Sticky Mirkwood spiderweb snare
    const sway = Math.sin(t * 3 + x * 0.05) * 1.5;
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 4);
    ctx.lineTo(x + S - 2, y + S - 2);
    ctx.moveTo(x + S - 2, y + 4);
    ctx.lineTo(x + 2, y + S - 2);
    ctx.moveTo(x + 16, y + 2);
    ctx.lineTo(x + 16 + sway, y + S);
    ctx.moveTo(x + 2, y + 18 + sway);
    ctx.lineTo(x + S - 2, y + 18 - sway);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
    ctx.beginPath();
    ctx.arc(x + 16, y + 18, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (tile === TileType.SPIKE_TRAP) {
    // Biome-unique static spikes/thorns/caltrops
    const primary =
      biome === 'SHIRE' || biome === 'FANGORN' || biome === 'DORIATH' || biome === 'LOTHLORIEN'
        ? '#15803d'
        : biome === 'MIRKWOOD' || biome === 'CIRITH_UNGOL' || biome === 'THANGORODRIM'
          ? '#4c1d95'
          : biome === 'LAKETOWN' || biome === 'ROHAN'
            ? '#78350f'
            : biome === 'MORIA' ||
                biome === 'RIVENDELL' ||
                biome === 'GONDOLIN' ||
                biome === 'WEATHERTOP' ||
                biome === 'EREBOR'
              ? '#475569'
              : biome === 'ISENGARD' || biome === 'BLACK_GATE'
                ? '#3f3f46'
                : '#292524';
    const tip =
      biome === 'SHIRE' || biome === 'FANGORN'
        ? '#86efac'
        : biome === 'LOTHLORIEN'
          ? '#fde047'
          : biome === 'DORIATH'
            ? '#5eead4'
            : biome === 'MIRKWOOD' || biome === 'CIRITH_UNGOL'
              ? '#a3e635'
              : biome === 'THANGORODRIM'
                ? '#c084fc'
                : biome === 'LAKETOWN' || biome === 'ROHAN'
                  ? '#cbd5e1'
                  : biome === 'EREBOR'
                    ? '#fbbf24'
                    : biome === 'MORIA' || biome === 'RIVENDELL' || biome === 'GONDOLIN' || biome === 'WEATHERTOP'
                      ? '#38bdf8'
                      : biome === 'ISENGARD'
                        ? '#e2e8f0'
                        : '#f97316';
    const base = biome === 'SHIRE' || biome === 'FANGORN' ? '#14532d' : '#09090b';

    // Base strip
    ctx.fillStyle = base;
    ctx.fillRect(x + 2, y + S - 5, S - 4, 5);

    // Three jagged spikes/thorns across tile
    for (let k = 0; k < 3; k++) {
      const sx = x + 3 + k * 9;
      const peakY = y + (k === 1 ? 11 : 14);
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(sx, y + S - 4);
      ctx.lineTo(sx + 4.5, peakY);
      ctx.lineTo(sx + 9, y + S - 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = tip;
      ctx.beginPath();
      ctx.moveTo(sx + 2.5, peakY + 5);
      ctx.lineTo(sx + 4.5, peakY);
      ctx.lineTo(sx + 6.5, peakY + 5);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }
}

function drawHazard(
  ctx: CanvasRenderingContext2D,
  h: HazardEntity,
  biome: BiomeType,
  t: number
): void {
  if (h.kind === 'TRAP_SPIKE') {
    const slotY = h.y + h.height;
    // Recessed mechanical slot
    ctx.fillStyle = '#09090b';
    ctx.fillRect(h.x + 2, slotY - 4, h.width - 4, 5);
    ctx.fillStyle = h.warning
      ? Math.floor(t * 20) % 2 === 0
        ? '#fbbf24'
        : '#ef4444'
      : h.activeFactor > 0.5
        ? '#f97316'
        : biome === 'MORIA'
          ? '#38bdf8'
          : '#dc2626';
    ctx.fillRect(h.x + 4, slotY - 3, h.width - 8, 2);

    if (h.activeFactor > 0.05) {
      const bladeH = Math.round(24 * h.activeFactor);
      const jitter = h.warning ? Math.sin(t * 60) * 1.5 : 0;
      for (let k = 0; k < 3; k++) {
        const bx = h.x + 4 + k * 9 + jitter;
        ctx.fillStyle = biome === 'MORIA' ? '#94a3b8' : '#292524';
        ctx.beginPath();
        ctx.moveTo(bx, slotY - 2);
        ctx.lineTo(bx + 4, slotY - 2 - bladeH);
        ctx.lineTo(bx + 8, slotY - 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = biome === 'MORIA' ? '#e0f2fe' : '#f97316';
        ctx.beginPath();
        ctx.moveTo(bx + 2, slotY - 2 - bladeH * 0.65);
        ctx.lineTo(bx + 4, slotY - 2 - bladeH);
        ctx.lineTo(bx + 6, slotY - 2 - bladeH * 0.65);
        ctx.closePath();
        ctx.fill();
      }
    }
    return;
  }

  if (h.kind === 'FIRE_JET') {
    const baseX = h.x + h.width / 2;
    const baseY = h.y;
    if (h.warning) {
      // Warning embers & hissing pre-eruption glow
      const pulse = 8 + Math.sin(t * 28) * 3;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
      ctx.beginPath();
      ctx.arc(baseX, baseY - 4, pulse, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(baseX - 6, baseY - 10 - Math.abs(Math.sin(t * 20)) * 6, 4, 4);
      ctx.fillRect(baseX + 2, baseY - 8 - Math.abs(Math.cos(t * 22)) * 6, 4, 4);
    } else if (h.activeFactor > 0.2) {
      const jetH = 74 * h.activeFactor + Math.sin(t * 36) * 5;
      const outerColor = biome === 'MORDOR' ? 'rgba(220, 38, 38, 0.85)' : 'rgba(234, 88, 12, 0.85)';
      ctx.fillStyle = outerColor;
      ctx.beginPath();
      ctx.moveTo(baseX - 13, baseY);
      ctx.lineTo(baseX - 6, baseY - jetH);
      ctx.lineTo(baseX, baseY - jetH - 10);
      ctx.lineTo(baseX + 6, baseY - jetH);
      ctx.lineTo(baseX + 13, baseY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(baseX - 8, baseY);
      ctx.lineTo(baseX, baseY - jetH * 0.86);
      ctx.lineTo(baseX + 8, baseY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(baseX - 3, baseY - jetH * 0.55, 6, jetH * 0.55);
    }
    return;
  }

  if (h.kind === 'SAW_BLADE') {
    // Iron guide track rail along floor
    if (h.patrolMin !== undefined && h.patrolMax !== undefined) {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(h.patrolMin, h.y + h.height - 5, h.patrolMax - h.patrolMin + h.width, 4);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(h.patrolMin, h.y + h.height - 4, h.patrolMax - h.patrolMin + h.width, 1.5);
    }

    const cx = h.x + h.width / 2;
    const cy = h.y + h.height / 2;
    const r = h.width / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 14 * (h.vx >= 0 ? 1 : -1));
    // Jagged saw teeth
    ctx.fillStyle = '#cbd5e1';
    for (let k = 0; k < 8; k++) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 4);
      ctx.beginPath();
      ctx.moveTo(-4, -r + 5);
      ctx.lineTo(0, -r - 2);
      ctx.lineTo(4, -r + 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Iron wheel body
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Glowing forge axle
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  p: PlayerState,
  t: number,
  hero: HeroId,
  nearbyEnemy: boolean,
  closestEnemyDist = 999
): void {
  if (p.exploded) {
    return;
  }
  if (p.invulnTimer > 0 && Math.floor(t * 20) % 2 === 0 && p.ringTimer <= 0) {
    return; // Classic Mario hurt blink
  }

  const isBig = p.form !== 'HALFLING';
  const isIstari = p.form === 'ISTARI';
  const isWhiteWizard = p.form === 'WIZARD_WHITE';
  const isRocket = p.form === 'ROCKET';
  const isMithril = p.form === 'MITHRIL';
  const isEagle = p.form === 'EAGLE';
  const isBlade = p.form === 'BLADE';
  const isBow = p.form === 'BOW';
  const isHammer = p.form === 'HAMMER';
  const isSpear = p.form === 'SPEAR';
  const isNarsil = p.form === 'NARSIL';
  const isSilmaril = p.form === 'SILMARIL';
  const isRingil = p.form === 'RINGIL';
  const isBoomerang = p.form === 'BOOMERANG';
  const isFrostOrb = p.form === 'FROST_ORB';
  const isGrond = p.form === 'GROND';
  const hasRing = p.ringTimer > 0;
  const hasStarEarendil = p.starEarendilTimer > 0;
  const isGiant = p.giantTimer > 0;
  const hasPhial = p.phialTimer > 0;
  const hasHorn = p.hornTimer > 0;
  const hasShadowfax = p.shadowfaxTimer > 0;
  const hasCloak = p.cloakTimer > 0;
  const hasPalantir = p.palantirTimer > 0;
  const hasRohan = p.rohanTimer > 0;
  const hasNauglamir = p.nauglamirTimer > 0;
  const hasLuthien = p.luthienTimer > 0;
  const hasMirror = p.mirrorTimer > 0;
  const hasBeorn = p.beornTimer > 0;
  const hasRadagast = p.radagastTimer > 0;
  const hasElendil = p.elendilTimer > 0;
  const hasBombadil = p.bombadilTimer > 0;
  const hasErebor = p.ereborTimer > 0;
  const hasManwe = p.manweTimer > 0;
  const hasFever = p.feverTimer > 0;

  ctx.save();

  // Clip player cleanly inside pipe rim when descending a secret pipe
  if (p.enteringPipe && p.pipeStartY !== undefined) {
    ctx.beginPath();
    ctx.rect(p.x - 40, p.pipeStartY - 120, p.width + 80, 120);
    ctx.clip();
  }

  if (hasRing) {
    // Classic Mario Starman rapid palette cycling glow
    const starColors = ['#fbbf24', '#34d399', '#38bdf8', '#f97316', '#fef08a'];
    const glowColor = starColors[Math.floor(t * 16) % starColors.length];
    ctx.globalAlpha = Math.floor(t * 24) % 2 === 0 ? 0.95 : 0.72;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 14;
  } else if (hasStarEarendil) {
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 15;
  } else if (hero === 'LUTHIEN') {
    const attacking = p.slashTimer > 0 || p.throwAnimTimer > 0;
    const revealFactor = attacking
      ? 1
      : closestEnemyDist <= 85
        ? 1
        : closestEnemyDist >= 135
          ? 0
          : (135 - closestEnemyDist) / 50;
    ctx.globalAlpha = 0.24 + revealFactor * 0.7;
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = hasLuthien ? 12 : 6;
  } else if (hasLuthien) {
    ctx.globalAlpha = 0.84;
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 12;
  } else if (hasCloak) {
    ctx.globalAlpha = 0.76;
    ctx.shadowColor = '#6ee7b7';
    ctx.shadowBlur = 10;
  } else if (hasPhial || isSilmaril) {
    ctx.shadowColor = isSilmaril ? '#e0f2fe' : '#bae6fd';
    ctx.shadowBlur = isSilmaril ? 15 : 12;
  }

  const cx = p.x + p.width / 2;
  const bottom = p.y + p.height;
  const baseH = isBig ? 46 : 28;
  const sizeScale = p.height / baseH;
  const widthBias =
    hero === 'GIMLI'
      ? 1.18
      : hero === 'THORIN'
        ? 1.12
        : hero === 'ARAGORN' ||
            hero === 'GANDALF' ||
            hero === 'BOROMIR' ||
            hero === 'FEANOR' ||
            hero === 'FINGOLFIN' ||
            hero === 'TURIN' ||
            hero === 'BOMBADIL'
          ? 1.07
          : hero === 'ELROND' || hero === 'GLORFINDEL' || hero === 'FARAMIR' || hero === 'BARD'
            ? 1.04
            : hero === 'GALADRIEL' || hero === 'EOWYN' || hero === 'LUTHIEN'
              ? 0.99
              : 1;

  ctx.translate(cx, bottom);
  ctx.scale(p.facing * widthBias * sizeScale, sizeScale);

  const w = 24;
  const h = p.crouching && isBig ? baseH * 0.72 : baseH;
  const walking = Math.abs(p.vx) > 15 && p.onGround;
  const stride = walking ? Math.sin(p.animTime * 18) * 4.5 : !p.onGround ? 3 : 0;
  const armSwing = p.throwAnimTimer > 0 ? 5 : walking ? Math.cos(p.animTime * 18) * 3 : 0;
  const ink = 'rgba(15, 23, 42, 0.78)';

  // Stacked Lembas / Ent vitality aura
  if (p.sizeBonus >= 2 || p.giantStacks >= 2) {
    const giantAura = ctx.createRadialGradient(0, -h / 2, 4, 0, -h / 2, 44);
    giantAura.addColorStop(
      0,
      p.giantStacks >= 2 ? 'rgba(132, 204, 22, 0.28)' : 'rgba(74, 222, 128, 0.24)'
    );
    giantAura.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = giantAura;
    ctx.beginPath();
    ctx.arc(0, -h / 2, 44, 0, Math.PI * 2);
    ctx.fill();
  }

  // Phial of Galadriel radial aura
  if (hasPhial) {
    const aura = ctx.createRadialGradient(0, -h / 2, 6, 0, -h / 2, 95);
    aura.addColorStop(0, 'rgba(224, 242, 254, 0.36)');
    aura.addColorStop(0.55, 'rgba(56, 189, 248, 0.14)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -h / 2, 95, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boots / Footwear
  if (hero === 'BOMBADIL') {
    // Iconic bright yellow boots of Tom Bombadil!
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-9 + stride, -7, 8, 7);
    ctx.fillRect(2 - stride, -7, 9, 7);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-8 + stride, -7, 6, 2);
    ctx.fillRect(3 - stride, -7, 6, 2);
  } else if (isMithril || hero === 'GIMLI' || hero === 'FINGOLFIN' || hero === 'THORIN') {
    ctx.fillStyle =
      hero === 'GIMLI'
        ? '#292524'
        : hero === 'THORIN'
          ? '#1e293b'
          : hero === 'FINGOLFIN'
            ? '#1e3a8a'
            : '#64748b';
    ctx.fillRect(-9 + stride, -6, 8, 6);
    ctx.fillRect(2 - stride, -6, 8, 6);
    ctx.fillStyle = hero === 'GIMLI' || hero === 'THORIN' ? '#fbbf24' : '#e2e8f0';
    ctx.fillRect(-3 + stride, -4, 3, 4);
    ctx.fillRect(7 - stride, -4, 3, 4);
  } else if (
    hero === 'LEGOLAS' ||
    hero === 'LUTHIEN' ||
    hero === 'EARENDIL' ||
    hero === 'ELROND' ||
    hero === 'GLORFINDEL'
  ) {
    ctx.fillStyle =
      hero === 'LUTHIEN'
        ? '#3b0764'
        : hero === 'EARENDIL' || hero === 'GLORFINDEL'
          ? '#e2e8f0'
          : '#064e3b';
    ctx.fillRect(-9 + stride, -6, 7, 6);
    ctx.fillRect(2 - stride, -6, 8, 6);
    ctx.fillStyle =
      hero === 'EARENDIL'
        ? '#7dd3fc'
        : hero === 'GLORFINDEL'
          ? '#fbbf24'
          : hero === 'LUTHIEN'
            ? '#c084fc'
            : '#10b981';
    ctx.fillRect(-9 + stride, -7, 6, 2);
    ctx.fillRect(2 - stride, -7, 6, 2);
  } else if (
    hero === 'ARAGORN' ||
    hero === 'BOROMIR' ||
    hero === 'FEANOR' ||
    hero === 'TURIN' ||
    hero === 'FARAMIR' ||
    hero === 'BARD'
  ) {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-9 + stride, -7, 8, 7);
    ctx.fillRect(2 - stride, -7, 8, 7);
    ctx.fillStyle =
      hero === 'FEANOR'
        ? '#fbbf24'
        : hero === 'BOROMIR' || hero === 'FARAMIR'
          ? '#94a3b8'
          : '#57534e';
    ctx.fillRect(-9 + stride, -8, 7, 2);
    ctx.fillRect(2 - stride, -8, 7, 2);
  } else if (hero === 'EOWYN') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-9 + stride, -7, 7, 7);
    ctx.fillRect(2 - stride, -7, 7, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-9 + stride, -8, 7, 2);
    ctx.fillRect(2 - stride, -8, 7, 2);
  } else if (hero === 'GANDALF' || hero === 'GALADRIEL') {
    ctx.fillStyle = isWhiteWizard || hero === 'GALADRIEL' ? '#e2e8f0' : '#334155';
    ctx.fillRect(-8 + stride, -5, 7, 5);
    ctx.fillRect(2 - stride, -5, 7, 5);
  } else {
    // Bare furry Hobbit feet (Frodo, Samwise, Merry, Pippin)
    ctx.fillStyle = '#e6b893';
    ctx.fillRect(-9 + stride, -5, 8, 5);
    ctx.fillRect(2 - stride, -5, 8, 5);
    ctx.fillStyle = hero === 'SAM' || hero === 'MERRY' ? '#a16207' : '#5c3317';
    ctx.fillRect(-8 + stride, -5, 5, 2);
    ctx.fillRect(3 - stride, -5, 5, 2);
  }

  // Trousers / Robe Hem
  ctx.fillStyle =
    isWhiteWizard || hero === 'GALADRIEL' || hero === 'EARENDIL' || hero === 'GLORFINDEL'
      ? '#f8fafc'
      : isSilmaril
        ? '#bae6fd'
        : isRingil
          ? '#1e3a8a'
          : isMithril
            ? '#475569'
            : isEagle
              ? '#78350f'
              : hero === 'BOMBADIL'
                ? '#0284c7'
                : hero === 'ELROND'
                  ? '#065f46'
                  : hero === 'THORIN'
                    ? '#1e3a8a'
                    : hero === 'GANDALF'
                      ? '#64748b'
                      : hero === 'FEANOR'
                        ? '#7f1d1d'
                        : hero === 'FINGOLFIN'
                          ? '#1e40af'
                          : hero === 'LUTHIEN'
                            ? '#312e81'
                            : hero === 'TURIN' || hero === 'ARAGORN' || hero === 'BARD'
                              ? '#292524'
                              : hero === 'BOROMIR' || hero === 'LEGOLAS' || hero === 'FARAMIR'
                                ? '#1e293b'
                                : hero === 'EOWYN'
                                  ? '#14532d'
                                  : hero === 'PIPPIN'
                                    ? '#0f172a'
                                    : hero === 'MERRY'
                                      ? '#365314'
                                      : hero === 'GIMLI'
                                        ? '#451a03'
                                        : hero === 'SAM'
                                          ? '#713f12'
                                          : '#78350f';
  const legsY = -h * 0.36;
  const legsH =
    hero === 'GANDALF' || hero === 'GALADRIEL' || hero === 'LUTHIEN' || hero === 'ELROND'
      ? h * 0.31
      : h * 0.27;
  ctx.fillRect(-8, legsY, 16, legsH);
  if (hero !== 'GANDALF' && hero !== 'GALADRIEL' && hero !== 'LUTHIEN' && hero !== 'ELROND') {
    ctx.fillStyle = ink;
    ctx.fillRect(-1, legsY + 2, 2, legsH - 2);
  }

  // Back Gear: Gwaihir Great Wings OR Rocket Pack OR Hero Cloak/Gear
  const cloakWave = walking || !p.onGround ? Math.sin(t * 14) * 3 : 0;
  if (isEagle) {
    const wingSpread = !p.onGround ? Math.sin(t * 22) * 7 - 6 : 2;
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(-6, -h * 0.62);
    ctx.lineTo(-26, -h * 0.88 + wingSpread);
    ctx.lineTo(-21, -h * 0.4 + wingSpread * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-21, -h * 0.72 + wingSpread * 0.5, 9, 3);
  } else if (isRocket) {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-16, -h * 0.72, 8, 22);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-16, -h * 0.76, 8, 5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-15, -h * 0.62, 6, 3);
    if (p.rocketTimer > 0) {
      const jet = 12 + Math.sin(t * 40) * 6;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-16, -h * 0.45);
      ctx.lineTo(-16 - jet, -h * 0.36);
      ctx.lineTo(-16, -h * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-18 - jet * 0.4, -h * 0.39, jet * 0.5, 5);
    } else if (p.rocketCooldown <= 0) {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-14, -h * 0.79, 4, 3);
    }
  } else {
    // Cloak silhouette
    ctx.fillStyle = hasLuthien
      ? '#4c1d95'
      : hasCloak
        ? '#10b981'
        : isWhiteWizard || hero === 'GALADRIEL' || hero === 'EARENDIL'
          ? '#e2e8f0'
          : isSilmaril
            ? '#7dd3fc'
            : isRingil || hero === 'FINGOLFIN'
              ? '#1d4ed8'
              : isMithril
                ? '#64748b'
                : isBlade || isNarsil
                  ? '#0f172a'
                  : isSpear
                    ? '#0369a1'
                    : hero === 'THORIN'
                      ? '#1e3a8a'
                      : hero === 'ELROND'
                        ? '#065f46'
                        : hero === 'GLORFINDEL'
                          ? '#fef08a'
                          : hero === 'FARAMIR'
                            ? '#365314'
                            : hero === 'BARD'
                              ? '#334155'
                              : hero === 'BOMBADIL'
                                ? '#0369a1'
                                : hero === 'FEANOR'
                                  ? '#991b1b'
                                  : hero === 'LUTHIEN'
                                    ? '#1e1b4b'
                                    : hero === 'TURIN'
                                      ? '#09090b'
                                      : isIstari && hero === 'HOBBIT'
                                        ? '#15803d'
                                        : hero === 'GANDALF'
                                          ? '#475569'
                                          : hero === 'ARAGORN' || hero === 'PIPPIN'
                                            ? '#1c1917'
                                            : hero === 'BOROMIR'
                                              ? '#7f1d1d'
                                              : hero === 'EOWYN' || hero === 'MERRY'
                                                ? '#15803d'
                                                : hero === 'GIMLI'
                                                  ? '#44403c'
                                                  : hero === 'LEGOLAS'
                                                    ? '#065f46'
                                                    : '#166534';
    ctx.beginPath();
    ctx.moveTo(-8, -h * 0.66);
    ctx.lineTo(-15 - cloakWave, -h * 0.2);
    ctx.lineTo(-8, -h * 0.24);
    ctx.closePath();
    ctx.fill();

    if (hero === 'LEGOLAS' || hero === 'FARAMIR' || hero === 'BARD') {
      // Quiver & Longbow (with Black Arrow for Bard!)
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-14, -h * 0.75, 5, 13);
      ctx.fillStyle = hero === 'BARD' ? '#09090b' : '#f8fafc';
      ctx.fillRect(-15, -h * 0.81, 2, 6);
      ctx.fillStyle = hero === 'BARD' ? '#38bdf8' : hero === 'FARAMIR' ? '#84cc16' : '#34d399';
      ctx.fillRect(-12, -h * 0.8, 2, 5);
      ctx.strokeStyle = hero === 'BARD' ? '#92400e' : '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-6, -h * 0.55, 13, Math.PI * 0.68, Math.PI * 1.32);
      ctx.stroke();
    } else if (hero === 'THORIN') {
      // Iconic carved Oaken Shield strapped on back + Orcrist scabbard
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-16, -h * 0.62, 6, 16);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-15, -h * 0.58, 2, 8);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(-13, -h * 0.82, 3, 12);
    } else if (hero === 'GIMLI') {
      // Double-headed Dwarven Battleaxe across back
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, -h * 0.8);
      ctx.lineTo(-3, -h * 0.35);
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-18, -h * 0.84, 7, 7);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-15, -h * 0.81, 3, 3);
    } else if (hero === 'ARAGORN' || hero === 'GLORFINDEL' || hero === 'ELROND') {
      // Elven / Anduril longsword scabbard across back
      ctx.fillStyle = hero === 'GLORFINDEL' ? '#d97706' : '#44403c';
      ctx.fillRect(-14, -h * 0.8, 3, 14);
      ctx.fillStyle = hero === 'GLORFINDEL' ? '#fef08a' : '#cbd5e1';
      ctx.fillRect(-15, -h * 0.83, 6, 2);
      ctx.fillStyle = hero === 'ELROND' ? '#38bdf8' : '#fbbf24';
      ctx.fillRect(-14, -h * 0.86, 3, 3);
    } else if (hero === 'BOROMIR') {
      // Round Gondorian steel shield & Horn of Gondor on back
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(-13, -h * 0.5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-15, -h * 0.52, 4, 4);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-15, -h * 0.7, 5, 6);
    } else if (hero === 'EOWYN') {
      // Green & Gold Rider shield on back
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(-13, -h * 0.5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (hero === 'SAM') {
      // Traveller's backpack + coiled Elven rope + cast-iron frying pan!
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-16, -h * 0.66, 7, 14);
      ctx.fillStyle = '#d6d3d1'; // Coiled rope
      ctx.fillRect(-16, -h * 0.7, 6, 4);
      ctx.fillStyle = '#1c1917'; // Cast-iron frying pan
      ctx.beginPath();
      ctx.arc(-15, -h * 0.52, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#57534e';
      ctx.fillRect(-16, -h * 0.58, 2, 5);
    }
  }

  // Torso / Tunic / Robes
  ctx.fillStyle = isGiant
    ? '#4d7c0f'
    : isWhiteWizard || hero === 'GALADRIEL' || hero === 'EARENDIL' || hero === 'GLORFINDEL'
      ? '#ffffff'
      : isSilmaril
        ? '#bae6fd'
        : isRingil
          ? '#1e40af'
          : isMithril
            ? '#cbd5e1'
            : isRocket
              ? '#b91c1c'
              : isGrond
                ? '#27272a'
                : isFrostOrb
                  ? '#0e7490'
                  : isBoomerang
                    ? '#b45309'
                    : isEagle
                      ? '#fef3c7'
                      : isBlade || isNarsil
                        ? '#1e3a8a'
                        : isSpear
                          ? '#0284c7'
                          : hero === 'THORIN'
                            ? '#1e3a8a'
                            : hero === 'ELROND'
                              ? '#047857'
                              : hero === 'FARAMIR'
                                ? '#3f6212'
                                : hero === 'BARD'
                                  ? '#334155'
                                  : hero === 'BOMBADIL'
                                    ? '#0284c7'
                                    : hero === 'FEANOR'
                                      ? '#991b1b'
                                      : hero === 'FINGOLFIN'
                                        ? '#1d4ed8'
                                        : hero === 'LUTHIEN'
                                          ? '#4338ca'
                                          : hero === 'TURIN'
                                            ? '#18181b'
                                            : hero === 'GANDALF'
                                              ? '#64748b'
                                              : hero === 'ARAGORN'
                                                ? '#292524'
                                                : hero === 'BOROMIR'
                                                  ? '#1e293b'
                                                  : hero === 'EOWYN'
                                                    ? '#166534'
                                                    : hero === 'PIPPIN'
                                                      ? '#0f172a'
                                                      : hero === 'MERRY'
                                                        ? '#15803d'
                                                        : hero === 'GIMLI'
                                                          ? '#7f1d1d'
                                                          : hero === 'LEGOLAS'
                                                            ? '#047857'
                                                            : hero === 'SAM'
                                                              ? '#166534'
                                                              : isBig
                                                                ? '#047857'
                                                                : '#15803d';
  const torsoTop = -h * 0.68;
  const torsoH =
    hero === 'GANDALF' || hero === 'GALADRIEL' || hero === 'LUTHIEN' || hero === 'ELROND'
      ? h * 0.42
      : h * 0.36;
  ctx.fillRect(-10, torsoTop, 20, torsoH);

  // Subtle dark border on torso for crisp readability
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(-10, torsoTop, 20, torsoH);

  // Waistcoat / Sash / Leather Armor / Robe Trim
  ctx.fillStyle =
    isWhiteWizard || isNarsil || hero === 'FEANOR' || hero === 'GLORFINDEL'
      ? '#fde047'
      : isSilmaril || hero === 'EARENDIL'
        ? '#38bdf8'
        : isRingil || hero === 'FINGOLFIN'
          ? '#93c5fd'
          : isMithril
            ? '#38bdf8'
            : isFrostOrb
              ? '#67e8f9'
              : isGrond
                ? '#f97316'
                : isBoomerang
                  ? '#fbbf24'
                  : isSpear
                    ? '#bae6fd'
                    : isRocket
                      ? '#fbbf24'
                      : isEagle
                        ? '#d97706'
                        : isBlade
                          ? '#7dd3fc'
                          : hero === 'THORIN'
                            ? '#cbd5e1'
                            : hero === 'ELROND'
                              ? '#eab308'
                              : hero === 'FARAMIR'
                                ? '#65a30d'
                                : hero === 'BARD'
                                  ? '#78350f'
                                  : hero === 'BOMBADIL'
                                    ? '#fbbf24'
                                    : hero === 'LUTHIEN'
                                      ? '#c084fc'
                                      : hero === 'TURIN'
                                        ? '#71717a'
                                        : hero === 'GALADRIEL'
                                          ? '#e2e8f0'
                                          : hero === 'GANDALF'
                                            ? '#94a3b8'
                                            : hero === 'ARAGORN'
                                              ? '#3f6212'
                                              : hero === 'BOROMIR'
                                                ? '#94a3b8'
                                                : hero === 'EOWYN' || hero === 'MERRY'
                                                  ? '#eab308'
                                                  : hero === 'PIPPIN'
                                                    ? '#cbd5e1'
                                                    : hero === 'GIMLI'
                                                      ? '#d97706'
                                                      : hero === 'LEGOLAS'
                                                        ? '#fde047'
                                                        : hero === 'SAM'
                                                          ? '#b45309'
                                                          : '#991b1b';
  ctx.fillRect(-6, -h * 0.64, 12, h * 0.28);

  // Nauglamir Dwarven Gold Necklace + Sapphire Collar
  if (hasNauglamir) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-8, torsoTop + 1, 16, 3.5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-2, torsoTop + 2, 4, 4);
  }

  // Hero-specific chest details: Elven Brooch, Ring Chain, Scale Belt, Ranger Baldric, First Age Sigils
  if (hero === 'HOBBIT') {
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-4, torsoTop, 8, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-1, torsoTop + 5, 3, 3);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(-7, torsoTop + 2, 3, 3);
  } else if (hero === 'FEANOR') {
    // Eight-pointed Silver Star of Feanor on crimson cuirass
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-1, torsoTop + 3, 2, 8);
    ctx.fillRect(-4, torsoTop + 6, 8, 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-2, torsoTop + 5, 4, 4);
  } else if (hero === 'FINGOLFIN') {
    // Silver Star of the House of Fingolfin & royal azure belt
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-2, torsoTop + 3, 4, 7);
    ctx.fillRect(-5, torsoTop + 5, 10, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-1, torsoTop + 5, 2, 2);
  } else if (hero === 'LUTHIEN') {
    // Twilight silver crescent & star-necklace
    ctx.fillStyle = '#e0e7ff';
    ctx.fillRect(-2, torsoTop + 3, 4, 4);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(-8, torsoTop + h * 0.16, 16, 2);
  } else if (hero === 'TURIN') {
    // Crimson Gondolin-scarf / Dor-lomin iron chest clasp
    ctx.fillStyle = '#52525b';
    ctx.fillRect(-9, torsoTop + 2, 18, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-2, torsoTop + 5, 4, 6);
  } else if (hero === 'EARENDIL') {
    // Gleaming Silver Mariner Emblem & Silmaril light-threads
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-8, torsoTop + 2, 16, 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-3, torsoTop + 5, 6, 6);
  } else if (hero === 'SAM' || hero === 'MERRY') {
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-4, torsoTop, 8, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, torsoTop + 5, 2, 2);
    ctx.fillRect(0, torsoTop + 9, 2, 2);
  } else if (hero === 'PIPPIN' || hero === 'BOROMIR') {
    // Silver White Tree of Gondor chest emblem
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-2, torsoTop + 3, 4, 8);
    ctx.fillRect(-5, torsoTop + 5, 10, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-1, torsoTop + 1, 2, 2);
  } else if (hero === 'EOWYN') {
    // Golden Rohan shieldmaiden belt & cuirass glint
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-8, torsoTop + 2, 16, 2);
    ctx.fillRect(-3, torsoTop + 6, 6, 4);
  } else if (hero === 'GALADRIEL') {
    // Nenya starlight brooch & silver-gold sash
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(-2, torsoTop + 4, 4, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-9, torsoTop + h * 0.18, 18, 2);
  } else if (hero === 'LEGOLAS') {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, torsoTop + 1);
    ctx.lineTo(7, torsoTop + h * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-6, torsoTop + 2, 3, 3);
  } else if (hero === 'GIMLI') {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-11, torsoTop, 5, 6);
    ctx.fillRect(6, torsoTop, 5, 6);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-10, torsoTop + h * 0.24, 20, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-2, torsoTop + h * 0.24, 4, 4);
  } else if (hero === 'ARAGORN') {
    ctx.strokeStyle = '#57534e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-9, torsoTop + 1);
    ctx.lineTo(8, torsoTop + h * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.fillRect(-7, torsoTop + 2, 3, 3);
  } else if (hero === 'THORIN') {
    // Fur shoulder mantle & Dwarven King gold-runed belt
    ctx.fillStyle = '#475569';
    ctx.fillRect(-11, torsoTop, 22, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-10, torsoTop + h * 0.23, 20, 4);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(-2, torsoTop + 6, 4, 4);
  } else if (hero === 'ELROND') {
    // Vilya sapphire chest clasp & silver Imladris trim
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-2, torsoTop + 3, 4, 4);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-9, torsoTop + h * 0.19, 18, 2.5);
  } else if (hero === 'GLORFINDEL') {
    // Golden Balrog-Slayer solar sunburst sigil on white-gold armor
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-2, torsoTop + 2, 4, 8);
    ctx.fillRect(-5, torsoTop + 4, 10, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, torsoTop + 5, 2, 2);
  } else if (hero === 'FARAMIR') {
    // Ithilien Ranger baldric & Gondor silver-star clasp
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, torsoTop + 1);
    ctx.lineTo(8, torsoTop + h * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-2, torsoTop + 4, 4, 4);
  } else if (hero === 'BARD') {
    // Lake-town archer leather quiver strap & silver Dale buckle
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, torsoTop + 1);
    ctx.lineTo(7, torsoTop + h * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-2, torsoTop + h * 0.22, 4, 4);
  } else if (hero === 'BOMBADIL') {
    // Gold-buttoned blue coat & leafy green sash
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-10, torsoTop + h * 0.22, 20, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, torsoTop + 4, 2.5, 2.5);
    ctx.fillRect(0, torsoTop + 9, 2.5, 2.5);
  } else if (hero === 'GANDALF') {
    ctx.fillStyle = isWhiteWizard ? '#fde047' : '#38bdf8';
    ctx.fillRect(-10, torsoTop + h * 0.2, 20, 3);
  }

  // Head
  const headY = -h + 4;
  const skinColor =
    hero === 'SAM' || hero === 'PIPPIN' || hero === 'BOMBADIL'
      ? '#f6cdb0'
      : hero === 'LEGOLAS' ||
          hero === 'GALADRIEL' ||
          hero === 'EOWYN' ||
          hero === 'LUTHIEN' ||
          hero === 'EARENDIL' ||
          hero === 'ELROND' ||
          hero === 'GLORFINDEL'
        ? '#fce7d6'
        : '#f3c69f';
  ctx.fillStyle = skinColor;
  ctx.fillRect(-8, headY, 16, 15);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(-8, headY, 16, 15);

  if (hero === 'SAM' || hero === 'PIPPIN' || hero === 'BOMBADIL') {
    ctx.fillStyle = hero === 'BOMBADIL' ? 'rgba(239, 68, 68, 0.34)' : 'rgba(244, 63, 94, 0.28)';
    ctx.fillRect(0, headY + 9, 4, 3);
  }

  // Pointed Elven Ear for Elves
  if (
    hero === 'LEGOLAS' ||
    hero === 'GALADRIEL' ||
    hero === 'FEANOR' ||
    hero === 'FINGOLFIN' ||
    hero === 'LUTHIEN' ||
    hero === 'EARENDIL' ||
    hero === 'ELROND' ||
    hero === 'GLORFINDEL'
  ) {
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    ctx.moveTo(-4, headY + 5);
    ctx.lineTo(-11, headY + 3);
    ctx.lineTo(-5, headY + 9);
    ctx.closePath();
    ctx.fill();
  }

  // Facial Hair
  if (hero === 'GIMLI') {
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(-8, headY + 9, 17, 11);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(-6, headY + 12, 13, 9);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(-2, headY + 18, 2, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-5, headY + 18, 3, 2.5);
    ctx.fillRect(2, headY + 18, 3, 2.5);
  } else if (hero === 'THORIN') {
    // Silver-streaked raven beard of Thorin Oakenshield with gold bead clasps
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, headY + 9, 16, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-6, headY + 12, 3, 6);
    ctx.fillRect(3, headY + 12, 3, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-5, headY + 17, 3, 2);
    ctx.fillRect(2, headY + 17, 3, 2);
  } else if (hero === 'BOMBADIL') {
    // Jolly full chestnut-brown beard
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-8, headY + 9, 16, 11);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-5, headY + 12, 12, 7);
  } else if (hero === 'ARAGORN' || hero === 'BOROMIR' || hero === 'FARAMIR' || hero === 'BARD') {
    ctx.fillStyle = hero === 'BOROMIR' || hero === 'FARAMIR' ? '#78350f' : '#292524';
    ctx.fillRect(-3, headY + 10, 11, 5);
    ctx.fillRect(2, headY + 9, 6, 2);
  } else if (hero === 'GANDALF') {
    ctx.fillStyle = isWhiteWizard ? '#ffffff' : '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-7, headY + 9);
    ctx.lineTo(9, headY + 9);
    ctx.lineTo(6, headY + 23);
    ctx.lineTo(-2, headY + 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(1, headY + 9, 7, 2);
  }

  // Headgear / Hero Hair
  if (isWhiteWizard || hero === 'GANDALF') {
    const hatColor = isWhiteWizard ? '#f8fafc' : '#475569';
    const hatTrim = isWhiteWizard ? '#fde047' : '#94a3b8';
    ctx.fillStyle = isWhiteWizard ? '#ffffff' : '#cbd5e1';
    ctx.fillRect(-10, headY + 1, 4, 12);
    ctx.fillStyle = hatColor;
    ctx.fillRect(-13, headY - 2, 26, 4);
    ctx.beginPath();
    ctx.moveTo(-9, headY - 2);
    ctx.lineTo(-5, headY - 19);
    ctx.lineTo(0, headY - 16);
    ctx.lineTo(9, headY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hatTrim;
    ctx.fillRect(-8, headY - 4, 16, 2);
  } else if (isMithril) {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-9, headY - 4, 18, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-11, headY - 6, 4, 7);
    ctx.fillRect(7, headY - 6, 4, 7);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-2, headY - 2, 4, 4);
  } else if (isEagle) {
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-9, headY - 3, 18, 5);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-10, headY - 10, 4, 8);
    ctx.fillRect(2, headY - 7, 5, 4);
  } else if (isBlade && hero !== 'ARAGORN') {
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-9, headY - 3, 18, 5);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(-2, headY - 3, 4, 4);
  } else if (isRocket) {
    ctx.fillStyle =
      hero === 'LEGOLAS' || hero === 'EOWYN' || hero === 'GALADRIEL' || hero === 'EARENDIL'
        ? '#fde047'
        : hero === 'SAM'
          ? '#a16207'
          : '#451a03';
    ctx.fillRect(-9, headY - 3, 18, 6);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-8, headY, 16, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(1, headY - 1, 5, 4);
  } else if (hero === 'FEANOR') {
    // Raven-black Noldor locks & golden-crimson feathered circlet with smith's gem
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-9, headY - 3, 18, 6);
    ctx.fillRect(-11, headY, 4, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-9, headY - 2, 18, 2.5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-9, headY - 8, 4, 6);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(1, headY - 4, 3, 3);
  } else if (hero === 'FINGOLFIN') {
    // High-King of the Noldor silver-blue winged helm & dark hair
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-10, headY, 4, 13);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-9, headY - 5, 18, 8);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-9, headY - 1, 18, 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-10, headY - 10, 4, 6);
    ctx.fillRect(6, headY - 10, 4, 6);
  } else if (hero === 'LUTHIEN') {
    // Flowing dark Elven hair crowned with twilight flowers & glowing starlight gem
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, headY - 3, 20, 6);
    ctx.fillRect(-12, headY, 6, 18);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(-9, headY - 4, 18, 2.5);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-1, headY - 6, 3, 3);
  } else if (hero === 'TURIN') {
    // Dragon-helm of Dor-lomin (dark steel + golden Glaurung crest)
    ctx.fillStyle = '#27272a';
    ctx.fillRect(-9, headY - 5, 18, 9);
    ctx.fillRect(-10, headY + 1, 5, 10);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-4, headY - 9, 9, 4);
    ctx.fillRect(3, headY - 11, 5, 3);
  } else if (hero === 'EARENDIL') {
    // Silver mariner crown with blazing Silmaril star-jewel on brow
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-9, headY - 2, 18, 5);
    ctx.fillRect(-11, headY, 4, 14);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-9, headY - 5, 18, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, headY - 7, 4, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-9, headY - 9, 3, 5);
  } else if (hero === 'LEGOLAS') {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-9, headY - 3, 18, 6);
    ctx.fillRect(-11, headY, 5, 16);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-10, headY + 2, 2, 13);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-8, headY - 1, 16, 2);
  } else if (hero === 'GALADRIEL') {
    // Luminous silver-gold cascading locks + Nenya starlight crown
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-10, headY - 3, 20, 6);
    ctx.fillRect(-12, headY, 6, 19);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-11, headY + 2, 3, 16);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-9, headY - 5, 18, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-1, headY - 7, 3, 3);
  } else if (hero === 'EOWYN') {
    // Golden Rohan shieldmaiden locks + brass horse-crested helm
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-11, headY, 5, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-9, headY - 4, 18, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-9, headY + 1, 18, 2);
    ctx.fillRect(-4, headY - 8, 8, 4);
  } else if (hero === 'BOROMIR') {
    // Shoulder-length chestnut hair & Gondorian headband
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-9, headY - 4, 18, 6);
    ctx.fillRect(-10, headY, 4, 13);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-8, headY - 2, 16, 2);
  } else if (hero === 'GIMLI') {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-9, headY - 5, 18, 8);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-9, headY + 1, 18, 2.5);
    ctx.fillRect(5, headY + 1, 3, 5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-11, headY - 9, 3, 7);
    ctx.fillRect(8, headY - 9, 3, 7);
  } else if (hero === 'ARAGORN') {
    ctx.fillStyle = '#292524';
    ctx.fillRect(-9, headY - 4, 18, 6);
    ctx.fillRect(-10, headY, 4, 12);
    ctx.fillRect(4, headY - 1, 4, 3);
  } else if (hero === 'SAM') {
    ctx.fillStyle = '#a16207';
    ctx.fillRect(-9, headY - 4, 18, 6);
    ctx.fillRect(-10, headY, 4, 9);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-7, headY - 5, 5, 3);
    ctx.fillRect(0, headY - 5, 6, 3);
  } else if (hero === 'MERRY') {
    // Warm golden-brown Hobbit curls
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-9, headY - 4, 18, 6);
    ctx.fillRect(-10, headY, 4, 9);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-6, headY - 5, 12, 3);
  } else if (hero === 'PIPPIN') {
    // Tousled auburn-chestnut curls & Citadel brim
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(-9, headY - 4, 18, 6);
    ctx.fillRect(-10, headY, 4, 9);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(-7, headY - 5, 13, 3);
  } else if (hero === 'THORIN') {
    // Raven-black silver-streaked hair & golden Oakenshield Dwarven crown
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-9, headY - 3, 18, 6);
    ctx.fillRect(-11, headY, 4, 13);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-10, headY + 4, 2, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-9, headY - 5, 18, 3);
    ctx.fillRect(-4, headY - 8, 3, 3);
    ctx.fillRect(2, headY - 8, 3, 3);
  } else if (hero === 'ELROND') {
    // Dark braided Lord of Rivendell locks & silver Vilya crown
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-9, headY - 3, 18, 6);
    ctx.fillRect(-11, headY, 4, 15);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-9, headY - 5, 18, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, headY - 6, 4, 4);
  } else if (hero === 'GLORFINDEL') {
    // Radiant golden hair & white-gold winged circlet of the Golden Flower
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-10, headY - 3, 20, 6);
    ctx.fillRect(-12, headY, 5, 17);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-9, headY - 5, 18, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-10, headY - 9, 4, 5);
    ctx.fillRect(0, headY - 7, 4, 3);
  } else if (hero === 'FARAMIR') {
    // Ithilien Ranger moss hood & chestnut locks
    ctx.fillStyle = '#365314';
    ctx.fillRect(-10, headY - 5, 20, 8);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-9, headY, 15, 4);
  } else if (hero === 'BARD') {
    // Weatherworn Dale bowman locks & leather brow-strap
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-9, headY - 4, 18, 6);
    ctx.fillRect(-10, headY, 4, 11);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-8, headY - 1, 16, 2);
  } else if (hero === 'BOMBADIL') {
    // Old battered wide-brimmed hat with tall blue swan-feather!
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-13, headY - 2, 26, 4);
    ctx.fillRect(-8, headY - 11, 16, 9);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-11, headY - 14, 4, 12);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(-10, headY - 14, 2, 6);
  } else {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-9, headY - 4, 18, 6);
    ctx.fillRect(-10, headY, 4, 9);
    ctx.fillStyle = '#5c3317';
    ctx.fillRect(-7, headY - 5, 5, 3);
    ctx.fillRect(-1, headY - 5, 6, 3);
    ctx.fillRect(5, headY - 2, 3, 4);
  }

  // Expressive Eye with bright highlight speck
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, headY + 5, 4, 4);
  ctx.fillStyle =
    hero === 'LEGOLAS' ||
    hero === 'HOBBIT' ||
    hero === 'GALADRIEL' ||
    hero === 'EOWYN' ||
    hero === 'FINGOLFIN' ||
    hero === 'LUTHIEN' ||
    hero === 'EARENDIL' ||
    hero === 'ELROND' ||
    hero === 'GLORFINDEL' ||
    hero === 'THORIN'
      ? '#0284c7'
      : hero === 'ARAGORN' || hero === 'BOROMIR' || hero === 'TURIN' || hero === 'FARAMIR' || hero === 'BARD'
        ? '#334155'
        : hero === 'FEANOR'
          ? '#ea580c'
          : hero === 'GANDALF'
            ? '#0369a1'
            : '#1c1917';
  ctx.fillRect(4, headY + 5, 2, 4);
  ctx.fillStyle =
    hero === 'GANDALF'
      ? '#f8fafc'
      : hero === 'GIMLI'
        ? '#9a3412'
        : hero === 'LEGOLAS' ||
            hero === 'GALADRIEL' ||
            hero === 'EOWYN' ||
            hero === 'EARENDIL' ||
            hero === 'GLORFINDEL'
          ? '#ca8a04'
          : '#292524';
  ctx.fillRect(1, headY + 3, 6, hero === 'GANDALF' ? 2.5 : 1.5);

  // Front Arm + Held Weapon / Staff / Bow / Axe / Pan / Spear / Narsil / Ringil / Silmaril
  ctx.fillStyle =
    isWhiteWizard || hero === 'GALADRIEL' || hero === 'EARENDIL' || hero === 'GLORFINDEL'
      ? '#f8fafc'
      : isMithril
        ? '#cbd5e1'
        : hero === 'GANDALF'
          ? '#64748b'
          : hero === 'ELROND'
            ? '#047857'
            : hero === 'BOMBADIL'
              ? '#0284c7'
              : hero === 'SAM'
                ? '#fef3c7'
                : skinColor;
  const armX = 2 + armSwing;
  ctx.fillRect(armX, -h * 0.58, 7, 5);
  if (isWhiteWizard) {
    ctx.save();
    ctx.shadowColor = '#fef08a';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(armX + 6, -h - 4, 4, h + 2);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(armX + 8, -h - 6, 5.5 + Math.sin(t * 9) * 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(armX + 6, -h - 8, 4, 4);
    ctx.restore();
  } else if (isSilmaril) {
    // Blazing Hovering Silmaril Diamond Crystal in hand!
    ctx.save();
    ctx.shadowColor = '#7dd3fc';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(armX + 10, -h * 0.72);
    ctx.lineTo(armX + 17, -h * 0.6);
    ctx.lineTo(armX + 10, -h * 0.48);
    ctx.lineTo(armX + 3, -h * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(armX + 8, -h * 0.63, 4, 6);
    ctx.restore();
  } else if (isRingil) {
    // Gleaming Ice-Forged High-King Longsword Ringil!
    ctx.save();
    ctx.shadowColor = '#60a5fa';
    ctx.shadowBlur = 14;
    const rExtra = Math.max(0, p.ringilLevel - 1) * 7;
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(armX + 4, -h * 0.66, 4, 12);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(armX + 7, -h * 0.61, 24 + rExtra, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(armX + 20 + rExtra, -h * 0.6, 10, 3);
    ctx.restore();
    if (p.slashTimer > 0) {
      const arcR = 38 + Math.max(0, p.ringilLevel - 1) * 10;
      ctx.save();
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(10, -h * 0.5, arcR, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(12, -h * 0.5, arcR - 5, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      ctx.restore();
    }
  } else if (isNarsil) {
    // Blazing Gold-White Reforged Narsil / Anduril Longsword!
    ctx.save();
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 14;
    const nExtra = Math.max(0, p.narsilLevel - 1) * 7;
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(armX + 4, -h * 0.65, 4, 11);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(armX + 7, -h * 0.61, 22 + nExtra, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(armX + 20 + nExtra, -h * 0.6, 8, 3);
    ctx.restore();
    if (p.slashTimer > 0) {
      const arcR = 36 + Math.max(0, p.narsilLevel - 1) * 10;
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(10, -h * 0.5, arcR, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(12, -h * 0.5, arcR - 5, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      ctx.restore();
    }
  } else if (isSpear) {
    // Gleaming High-King Frost Spear Aeglos!
    ctx.save();
    ctx.shadowColor = '#7dd3fc';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(armX - 4, -h * 0.58, 28, 3);
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(armX + 22, -h * 0.58 - 4);
    ctx.lineTo(armX + 34, -h * 0.58 + 1.5);
    ctx.lineTo(armX + 22, -h * 0.58 + 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (isBlade) {
    const swordGlow = nearbyEnemy || p.slashTimer > 0 || hero === 'ARAGORN';
    ctx.save();
    if (swordGlow) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
    }
    const bladeExtra = (hero === 'ARAGORN' ? 5 : 0) + Math.max(0, p.bladeLevel - 1) * 7;
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(armX + 5, -h * 0.62, 3, 9);
    ctx.fillStyle = swordGlow ? '#7dd3fc' : '#e2e8f0';
    ctx.fillRect(armX + 7, -h * 0.6, 16 + bladeExtra, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(armX + 19 + bladeExtra, -h * 0.59, 6, 2);
    ctx.restore();

    if (p.slashTimer > 0) {
      const arcR = 28 + (hero === 'ARAGORN' ? 8 : 0) + Math.max(0, p.bladeLevel - 1) * 10;
      ctx.save();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 4 + Math.max(0, p.bladeLevel - 1);
      ctx.beginPath();
      ctx.arc(8, -h * 0.5, arcR, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(10, -h * 0.5, arcR - 4, -Math.PI * 0.35, Math.PI * 0.35);
      ctx.stroke();
      ctx.restore();
    }
  } else if (isBow) {
    ctx.save();
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 7;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(armX + 4, -h * 0.55, 11, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(armX + 5, -h * 0.55 - 10);
    ctx.lineTo(armX + 5, -h * 0.55 + 10);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.fillRect(armX + 4, -h * 0.56, 13, 2.5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(armX + 15, -h * 0.575, 4, 5);
    ctx.restore();
  } else if (isHammer) {
    ctx.save();
    ctx.shadowColor = '#fb923c';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(armX + 5, -h * 0.72, 3.5, 16);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(armX + 2, -h * 0.82, 12, 9);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(armX + 6, -h * 0.8, 4, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(armX + 12, -h * 0.8, 2, 5);
    ctx.restore();
  } else if (isBoomerang) {
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 7;
    ctx.fillStyle = '#92400e';
    ctx.fillRect(armX + 5, -h * 0.66, 3.5, 11);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(armX + 6, -h * 0.72, 9, 6);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(armX + 13, -h * 0.72, 2.5, 6);
    ctx.restore();
  } else if (isFrostOrb) {
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(armX + 9, -h * 0.58, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(armX + 7, -h * 0.6, 3, 3);
    ctx.restore();
  } else if (isGrond) {
    ctx.save();
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#27272a';
    ctx.fillRect(armX + 5, -h * 0.76, 4, 18);
    ctx.fillStyle = '#52525b';
    ctx.fillRect(armX + 1, -h * 0.86, 15, 11);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(armX + 12, -h * 0.83, 4, 5);
    ctx.restore();
  } else if (hero === 'GANDALF') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(armX + 6, -h + 2, 3.5, h - 4);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(armX + 5, -h + 1, 5.5, 4);
    ctx.fillStyle = isIstari ? '#fde047' : '#bae6fd';
    ctx.beginPath();
    ctx.arc(armX + 7.5, -h - 1, 3.5 + Math.sin(t * 7) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (
    (hero === 'GALADRIEL' || hero === 'LUTHIEN' || hero === 'EARENDIL' || hero === 'BOMBADIL') &&
    (isIstari || p.throwAnimTimer > 0)
  ) {
    ctx.fillStyle = hero === 'LUTHIEN' ? '#d8b4fe' : hero === 'BOMBADIL' ? '#fde047' : '#e0f2fe';
    ctx.beginPath();
    ctx.arc(armX + 9, -h * 0.58, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (
    (hero === 'ARAGORN' ||
      hero === 'BOROMIR' ||
      hero === 'EOWYN' ||
      hero === 'MERRY' ||
      hero === 'PIPPIN' ||
      hero === 'FEANOR' ||
      hero === 'FINGOLFIN' ||
      hero === 'TURIN' ||
      hero === 'ELROND' ||
      hero === 'GLORFINDEL' ||
      hero === 'THORIN') &&
    (isIstari || p.throwAnimTimer > 0)
  ) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(armX + 5, -h * 0.62, 3, 8);
    ctx.fillStyle =
      hero === 'TURIN'
        ? '#09090b'
        : hero === 'GLORFINDEL'
          ? '#fde047'
          : hero === 'THORIN' || hero === 'ELROND'
            ? '#7dd3fc'
            : hero === 'FINGOLFIN'
              ? '#93c5fd'
              : hero === 'FEANOR'
                ? '#f97316'
                : hero === 'MERRY'
                  ? '#7dd3fc'
                  : '#e0f2fe';
    ctx.fillRect(armX + 7, -h * 0.6, hero === 'BOROMIR' || hero === 'TURIN' ? 19 : 15, 3.5);
  } else if ((hero === 'LEGOLAS' || hero === 'FARAMIR' || hero === 'BARD') && (isIstari || p.throwAnimTimer > 0)) {
    ctx.strokeStyle = hero === 'BARD' ? '#78350f' : '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(armX + 4, -h * 0.55, 10, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(armX + 5, -h * 0.55 - 9);
    ctx.lineTo(armX + 5, -h * 0.55 + 9);
    ctx.stroke();
  } else if (hero === 'GIMLI' && (isIstari || p.throwAnimTimer > 0)) {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(armX + 5, -h * 0.72, 3, 14);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(armX + 7, -h * 0.74, 7, 7);
  } else if (hero === 'SAM' && (isIstari || p.throwAnimTimer > 0)) {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(armX + 5, -h * 0.59, 6, 3);
    ctx.beginPath();
    ctx.arc(armX + 13, -h * 0.58, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (hero === 'HOBBIT') {
    const stingActive = isIstari || p.throwAnimTimer > 0;
    const stingGlow = nearbyEnemy || stingActive;
    ctx.save();
    if (stingGlow) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = stingActive ? 9 : 6;
    }
    if (stingActive) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(armX + 5, -h * 0.61, 2.5, 7);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(armX + 7, -h * 0.59, 14, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(armX + 16, -h * 0.585, 5, 1.8);
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(armX + 4, -h * 0.54, 2, 5);
      ctx.fillStyle = stingGlow ? '#7dd3fc' : '#cbd5e1';
      ctx.fillRect(armX + 6, -h * 0.52, 9, 2.5);
    }
    ctx.restore();
  } else if (isIstari) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(armX + 5, -h * 0.6, 4, 4);
  }

  // Wall-slide brace friction glint
  if (p.wallSlideDir !== 0 && !p.onGround) {
    ctx.fillStyle = '#fde047';
    const braceX = p.wallSlideDir === p.facing ? 10 : -13;
    ctx.fillRect(braceX, -h * 0.62, 3, 7);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillRect(braceX, -h * 0.42, 2, 4);
  }

  // Eagle Flap Counter Dots when airborne
  if (isEagle && !p.onGround) {
    const maxFlaps = Math.max(3, p.maxEagleFlaps || 3);
    const startX = -((maxFlaps - 1) * 6 + 4) / 2;
    for (let f = 0; f < maxFlaps; f++) {
      ctx.fillStyle = f < p.eagleFlaps ? '#fde047' : 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(startX + f * 6, -h - 10, 4, 4);
    }
  }

  // Mithril Armor Ward shield ring (glows brighter & adds orbiting Mithril motes with Moria mastery!)
  if (isMithril && p.armorHits > 0) {
    const mastery = Math.max(0, p.mithrilMastery || 0);
    const ringAlpha = Math.min(0.95, 0.7 + mastery * 0.015);
    ctx.strokeStyle = `rgba(125, 211, 252, ${ringAlpha})`;
    ctx.lineWidth = 2 + Math.min(2, mastery * 0.08);
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.72 + Math.min(5, mastery * 0.2), 0, Math.PI * 2);
    ctx.stroke();
    if (mastery > 0) {
      const moteCount = Math.min(5, 1 + Math.floor(mastery / 5));
      for (let m = 0; m < moteCount; m++) {
        const ang = t * 4.5 + (m * Math.PI * 2) / moteCount;
        const mx = Math.cos(ang) * (w * 0.85);
        const my = -h / 2 + Math.sin(ang) * (h * 0.45);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
      }
    }
  }

  // Horn of Gondor golden rally ring
  if (hasHorn) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.94 + Math.sin(t * 10) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rohan Standard blazing gold aura
  if (hasRohan) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 1.12 + Math.sin(t * 14) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Palantir Seeing Stone orbiting lightning orb
  if (hasPalantir) {
    const px = Math.cos(t * 4.5) * 21;
    const py = -h - 8 + Math.sin(t * 4.5) * 4;
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a5b4fc';
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grace of Shadowfax silvery gale wind aura
  if (hasShadowfax) {
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 1.04 + Math.cos(t * 14) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-19, -h * 0.3, 8, 2);
    ctx.fillRect(-22, -h * 0.52, 10, 2);
  }

  // Athelas Kingsfoil Ward emerald orbiting leaves
  if (p.athelasWard > 0) {
    for (let k = 0; k < p.athelasWard; k++) {
      const ang = -t * 3.8 + (k * Math.PI * 2) / p.athelasWard;
      const lx = Math.cos(ang) * 18;
      const ly = -h / 2 + Math.sin(ang) * 13;
      ctx.fillStyle = '#34d399';
      ctx.fillRect(lx - 2.5, ly - 2.5, 5, 5);
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(lx - 1, ly - 1, 2, 2);
    }
  }

  // Boromir Gondorian Round Shield (blocks up to shieldCharges projectiles)
  if (hero === 'BOROMIR' && p.shieldCharges > 0) {
    ctx.save();
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(8, -h * 0.48, 8.5, -Math.PI * 0.65, Math.PI * 0.65);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(9.5, -h * 0.48, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fëanor / Fingolfin Noldorin Melee Sword-Guard sheen
  if ((hero === 'FEANOR' || hero === 'FINGOLFIN') && p.meleeGuard > 0) {
    ctx.strokeStyle =
      hero === 'FINGOLFIN' ? 'rgba(125, 211, 252, 0.72)' : 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -h * 0.5, w * 0.82, -0.9, 0.9);
    ctx.stroke();
  }

  // Luthien Twilight Song aura ring
  if (hasLuthien) {
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 1.15 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Phial / Silmaril orbiting motes
  if (hasPhial || isSilmaril) {
    for (let m = 0; m < 3; m++) {
      const ang = t * 5 + (m * Math.PI * 2) / 3;
      const mx = Math.cos(ang) * 20;
      const my = -h / 2 + Math.sin(ang) * 16;
      ctx.fillStyle = isSilmaril ? '#ffffff' : '#e0f2fe';
      ctx.fillRect(mx - 2, my - 2, 4, 4);
    }
  }

  // Mirror of Galadriel reflective ward dome
  if (hasMirror) {
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.96 + Math.sin(t * 10) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Beorn's Fury amber beast-maul aura
  if (hasBeorn) {
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.92 + Math.sin(t * 15) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radagast's Flock swirling brown thrushes
  if (hasRadagast) {
    for (let b = 0; b < 3; b++) {
      const ang = t * 5.2 + (b * Math.PI * 2) / 3;
      const bx = Math.cos(ang) * 26;
      const by = -h * 0.72 + Math.sin(ang * 2) * 6;
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bx - 3, by - 1.5, 6, 3);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(bx + 2, by - 1, 2, 2);
    }
  }

  // Star of Elendil orbiting white-gold comets
  if (hasElendil) {
    for (let k = 0; k < 3; k++) {
      const ang = -t * 6.5 + (k * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 28;
      const sy = -h / 2 + Math.sin(ang) * 20;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
    }
  }

  // Tom Bombadil's Song cheerful floating notes
  if (hasBombadil) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    const noteY = -h - 8 + Math.sin(t * 9) * 3;
    ctx.fillRect(-5, noteY, 3, 6);
    ctx.fillRect(4, noteY - 3, 3, 6);
  }

  // Wind of Manwë gale wisps
  if (hasManwe) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
    ctx.fillRect(-14 + Math.sin(t * 16) * 4, 0, 12, 2);
    ctx.fillRect(3 - Math.sin(t * 16) * 4, -3, 12, 2);
  }

  // Key of Erebor treasure shimmer
  if (hasErebor) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.84, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Fever Rush pulsing pink-gold aura
  if (hasFever) {
    ctx.strokeStyle = Math.floor(t * 18) % 2 === 0 ? '#f472b6' : '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 1.18 + Math.sin(t * 20) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Starman / One Ring halo
  if (hasRing) {
    const starColors = ['#fbbf24', '#34d399', '#38bdf8', '#f97316', '#fef08a'];
    ctx.strokeStyle = starColors[Math.floor(t * 16) % starColors.length];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.88 + Math.sin(t * 14) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Star of Eärendil shimmering golden Starfall halo
  if (hasStarEarendil) {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -h / 2, w * 0.96 + Math.cos(t * 10) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    const starAng = t * 4.5;
    for (let s = 0; s < 2; s++) {
      const sx = Math.cos(starAng + s * Math.PI) * (w * 0.96);
      const sy = -h / 2 + Math.sin(starAng + s * Math.PI) * (h * 0.55);
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
    }
  }

  ctx.restore();


}

function drawEnemy(ctx: CanvasRenderingContext2D, e: EnemyEntity, t: number): void {
  if (!e.alive) return;

  ctx.save();
  const cx = e.x + e.width / 2;

  if (e.kind === 'GOBLIN') {
    if (e.squished) {
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(e.x, e.y + e.height - 8, e.width, 8);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(e.x + 6, e.y + e.height - 6, 4, 2);
      ctx.fillRect(e.x + e.width - 10, e.y + e.height - 6, 4, 2);
      ctx.restore();
      return;
    }
    const bob = Math.sin(e.animTime * 12) * 2;
    // Pointed goblin ears
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(e.x - 3, e.y + 4, 5, 5);
    ctx.fillRect(e.x + e.width - 2, e.y + 4, 5, 5);
    // Head & body
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(e.x + 2, e.y + 2, e.width - 4, e.height - 10);
    // Tattered tunic
    ctx.fillStyle = '#451a03';
    ctx.fillRect(e.x + 4, e.y + 16, e.width - 8, 8);
    // Fierce yellow eyes
    ctx.fillStyle = '#facc15';
    ctx.fillRect(e.x + 6, e.y + 8, 5, 4);
    ctx.fillRect(e.x + e.width - 11, e.y + 8, 5, 4);
    // Feet
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(e.x + 3, e.y + e.height - 6 + bob, 8, 6);
    ctx.fillRect(e.x + e.width - 11, e.y + e.height - 6 - bob, 8, 6);
  } else if (e.kind === 'URUK') {
    const bob = Math.sin(e.animTime * 10) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Iron boots
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-10, -7 + bob, 8, 7);
    ctx.fillRect(2, -7 - bob, 8, 7);
    // Armored torso & spiked shield shell
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-11, -28, 22, 22);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-13, -30, 10, 22); // Back iron shield
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-15, -24, 3, 4); // Shield spike
    // Horned helm & face
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-8, -38, 16, 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-10, -40, 20, 4);
    ctx.fillRect(-10, -44, 3, 5);
    ctx.fillRect(7, -44, 3, 5);
    // Angry eye
    ctx.fillStyle = '#f97316';
    ctx.fillRect(3, -34, 4, 3);
  } else if (e.kind === 'URUK_SHELL') {
    const spin = e.shellMoving ? Math.floor(t * 20) % 4 : 0;
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx, e.y + e.height - 11, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(e.x + 2, e.y + e.height - 11, e.width - 4, 11);
    // White Hand of Saruman emblem / iron bands
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(e.x + 6 + spin * 2, e.y + e.height - 16, 6, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(e.x + 4, e.y + e.height - 4, e.width - 8, 3);
  } else if (e.kind === 'SPIDER') {
    const legWiggle = Math.sin(t * 14) * 3;
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(cx, e.y + 16, 12, 0, Math.PI * 2);
    ctx.fill();
    // 6 visible spider legs
    ctx.strokeStyle = '#312e81';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 8, e.y + 14 + i * 4);
      ctx.lineTo(cx - 17, e.y + 10 + i * 6 + legWiggle);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 8, e.y + 14 + i * 4);
      ctx.lineTo(cx + 17, e.y + 10 + i * 6 - legWiggle);
      ctx.stroke();
    }
    // Glowing red spider eyes
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 6, e.y + 14, 4, 4);
    ctx.fillRect(cx + 2, e.y + 14, 4, 4);
  } else if (e.kind === 'ARCHER') {
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(-10, -34, 20, 26);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-9, -8, 7, 8);
    ctx.fillRect(2, -8, 7, 8);
    // Hood
    ctx.fillStyle = '#292524';
    ctx.fillRect(-11, -36, 22, 12);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(3, -30, 4, 3);
    // Held battle-axe (wooden haft + curved silver axe head)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(7, -30, 3, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(9, -31);
    ctx.lineTo(17, -34);
    ctx.lineTo(17, -21);
    ctx.lineTo(9, -24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(10, -29, 3, 4);
  } else if (e.kind === 'NAZGUL_BAT') {
    const flap = Math.sin(t * 16) * 8;
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(cx, e.y + 12);
    ctx.lineTo(cx - 22, e.y + 4 + flap);
    ctx.lineTo(cx - 10, e.y + 18);
    ctx.lineTo(cx + 10, e.y + 18);
    ctx.lineTo(cx + 22, e.y + 4 + flap);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - 5, e.y + 10, 3, 3);
    ctx.fillRect(cx + 2, e.y + 10, 3, 3);
  } else if (e.kind === 'LAVA_SPARK') {
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(cx, e.y + e.height / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, e.y + e.height / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'BALROG') {
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    const pulse = Math.sin(t * 10) * 3;
    // Shadowy demon wings
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.lineTo(-42, -78 + pulse);
    ctx.lineTo(-34, -28);
    ctx.closePath();
    ctx.fill();

    // Muscular shadow-and-fire torso
    ctx.fillStyle = '#292524';
    ctx.fillRect(-20, -58, 40, 46);
    // Magma chest cracks
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-10, -48, 20, 6);
    ctx.fillRect(-6, -36, 12, 14);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-4, -46, 8, 4);

    // Legs
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(-18, -14, 13, 14);
    ctx.fillRect(5, -14, 13, 14);

    // Horned head & fiery mane
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(-16, -78, 32, 22);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-12, -72, 24, 16);
    // Curved horns
    ctx.fillStyle = '#57534e';
    ctx.fillRect(-20, -82, 8, 8);
    ctx.fillRect(12, -82, 8, 8);
    ctx.fillRect(-22, -88, 5, 7);
    ctx.fillRect(17, -88, 5, 7);
    // Blazing eyes
    ctx.fillStyle = '#fde047';
    ctx.fillRect(2, -68, 7, 5);
    // Flame blade
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(18, -42, 18, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(22, -41, 14, 2);

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-24, -84, 48, 84);
    }
  } else if (e.kind === 'ALFRID') {
    // Alfrid Lickspittle (Lake-town sycophant clutching looted gold!)
    const bob = Math.sin(e.animTime * 14) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Boots
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-9, -6 + bob, 6, 6);
    ctx.fillRect(3, -6 - bob, 6, 6);
    // Bulging gold loot sack on back
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-15, -27, 9, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-13, -24, 5, 5);
    // Ragged grimy coat & tunic
    ctx.fillStyle = '#292524';
    ctx.fillRect(-9, -26, 18, 21);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-4, -24, 9, 14);
    // Pale face, greasy hair & iconic bushy UNIBROW
    ctx.fillStyle = '#e7c6a5';
    ctx.fillRect(-7, -36, 14, 11);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-8, -38, 16, 4); // Greasy dark hair
    ctx.fillRect(-5, -33, 12, 3); // Thick unibrow!
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(2, -30, 3, 2); // Sneering eye
  } else if (e.kind === 'MASTER') {
    // The Master of Lake-town (Stephen Fry movie version!)
    const bob = Math.sin(e.animTime * 8) * 1.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Boots
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-14, -7 + bob, 10, 7);
    ctx.fillRect(4, -7 - bob, 10, 7);
    // Portly burgundy velvet coat
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-20, -42, 40, 36);
    // Plush fur trim down coat & thick fur collar
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(-6, -40, 12, 34);
    ctx.fillRect(-22, -45, 44, 7);
    // Heavy gold chain of office!
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-14, -36, 28, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-5, -33, 10, 6);
    // Puffy pale face & wispy curls
    ctx.fillStyle = '#f1d2b6';
    ctx.fillRect(-11, -56, 22, 13);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(-14, -56, 4, 8);
    // Tall Master's velvet & fur cap
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-11, -67, 22, 11);
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(-13, -59, 26, 4);
    // Eyes & gold-headed cane
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(3, -52, 4, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(18, -32, 4, 24);
    ctx.fillRect(16, -34, 8, 4);

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-24, -70, 48, 70);
    }
    // Mini Boss HP bar
    if (e.hp < 4) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-18, -76, 36, 5);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-17, -75, Math.max(0, (34 * e.hp) / 4), 3);
    }
  } else if (e.kind === 'SARUMAN') {
    // Saruman the White (Orthanc Wizard!)
    const bob = Math.sin(e.animTime * 7) * 1;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Flowing gleaming white robes
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-13, -38 + bob, 26, 38);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-9, -36 + bob, 18, 34);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-15, -34 + bob, 5, 28); // Shoulder mantle
    // Head & long silver beard/hair
    ctx.fillStyle = '#f3d6be';
    ctx.fillRect(-8, -50 + bob, 16, 13);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-11, -54 + bob, 22, 6); // White crown hair
    ctx.fillRect(-11, -48 + bob, 4, 16); // Side hair
    ctx.fillRect(-5, -39 + bob, 11, 14); // Long beard
    // Piercing eyes
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(2, -46 + bob, 4, 3);
    // Black jagged Staff of Orthanc & glowing orb
    ctx.fillStyle = '#09090b';
    ctx.fillRect(13, -52 + bob, 4, 52);
    ctx.fillRect(10, -56 + bob, 3, 6);
    ctx.fillRect(17, -56 + bob, 3, 6);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(13, -55 + bob, 4, 4);

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-18, -60, 40, 60);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-16, -64, 32, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-15, -63, Math.max(0, (30 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'LOBELIA') {
    // Lobelia Sackville-Baggins (Bag End rival with silver umbrella & stolen spoons!)
    const bob = Math.sin(e.animTime * 11) * 1.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-9, -6 + bob, 7, 6);
    ctx.fillRect(2, -6 - bob, 7, 6);
    // Plum velvet Shire dress & apron
    ctx.fillStyle = '#6b21a8';
    ctx.fillRect(-12, -26, 24, 21);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-5, -24, 12, 16);
    // Face & stern scowl
    ctx.fillStyle = '#f3c69f';
    ctx.fillRect(-8, -36, 16, 11);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(2, -32, 3, 3);
    // Frilled Shire bonnet
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-10, -41, 20, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-8, -38, 16, 2);
    // Brandished umbrella / silver spoon
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(10, -32, 4, 22);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(8, -36, 8, 5);

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-16, -44, 32, 44);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-16, -50, 32, 5);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(-15, -49, Math.max(0, (30 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'GIANT_SPIDER') {
    // Giant Mirkwood Spider (Shelob / Attercop brood!)
    const scuttle = Math.sin(e.animTime * 16) * 4;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // 4 pairs of articulated chitinous legs
    ctx.strokeStyle = '#312e81';
    ctx.lineWidth = 3.5;
    for (let k = 0; k < 4; k++) {
      const lx = -16 + k * 10;
      const swing = (k % 2 === 0 ? 1 : -1) * scuttle;
      ctx.beginPath();
      ctx.moveTo(lx, -18);
      ctx.lineTo(lx - 8, -28 + swing);
      ctx.lineTo(lx - 13, -2 + swing * 0.5);
      ctx.stroke();
    }
    // Bulging venomous abdomen & carapace
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-8, -20, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(11, -15, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Venom markings
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(-14, -26, 10, 4);
    // Glowing crimson cluster eyes & fangs
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(14, -20, 4, 4);
    ctx.fillRect(19, -18, 3, 3);
    ctx.fillRect(15, -14, 3, 3);
    ctx.fillStyle = '#bef264';
    ctx.fillRect(21, -10, 4, 5);

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-26, -38, 52, 38);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-20, -44, 40, 5);
      ctx.fillStyle = '#a3e635';
      ctx.fillRect(-19, -43, Math.max(0, (38 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'SAURON') {
    // Sauron · The Dark Lord of Mordor!
    const pulse = Math.sin(t * 8) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Shadowy black iron cloak
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(-10, -56);
    ctx.lineTo(-30, -4);
    ctx.lineTo(-14, 0);
    ctx.closePath();
    ctx.fill();
    // Dark spiked iron plate torso
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-18, -56, 36, 44);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(-21, -56, 8, 12); // Shoulder pauldrons
    ctx.fillRect(13, -56, 8, 12);
    // Molten Eye chest sigil
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-6, -44, 12, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-2, -43, 4, 6);
    // Greaves
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(-15, -14, 11, 14);
    ctx.fillRect(4, -14, 11, 14);
    // Iconic Iron Crown Helm with 4 tall jagged spires
    ctx.fillStyle = '#292524';
    ctx.fillRect(-11, -74, 22, 20);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(-11, -86, 4, 12);
    ctx.fillRect(-4, -90, 4, 16);
    ctx.fillRect(2, -88, 4, 14);
    ctx.fillRect(8, -84, 4, 10);
    // Fiery Eye visor slit
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(-2, -67, 10, 4);
    // Great Black Spiked Mace
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(16, -48 + pulse, 5, 34);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(13, -58 + pulse, 11, 12);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(17, -54 + pulse, 3, 4);

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-24, -88, 48, 88);
    }
  } else if (e.kind === 'WARG_RIDER') {
    const gallop = Math.sin(e.animTime * 18) * 3;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Snarling Warg beast body & four legs
    ctx.fillStyle = '#44403c';
    ctx.fillRect(-16, -20, 30, 13);
    ctx.fillStyle = '#292524';
    ctx.fillRect(-15, -8 + gallop, 6, 8);
    ctx.fillRect(-3, -8 - gallop, 6, 8);
    ctx.fillRect(8, -8 + gallop, 6, 8);
    // Bushy wolf tail & snarling snout
    ctx.fillStyle = '#57534e';
    ctx.fillRect(-21, -18, 6, 5);
    ctx.fillRect(12, -23, 11, 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(17, -21, 3, 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(18, -15, 3, 3);
    // Goblin rider crouched on back
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(-6, -34, 12, 14);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-8, -28, 14, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(2, -31, 3, 2);
  } else if (e.kind === 'BOMBER_ORC') {
    const bob = Math.sin(e.animTime * 12) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Orc legs & crimson tunic
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-9, -7 + bob, 6, 7);
    ctx.fillRect(3, -7 - bob, 6, 7);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(-10, -28, 20, 21);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(-7, -38, 14, 11);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(2, -34, 4, 3);
    // Huge strapped blasting powder keg on back with sputtering fuse!
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-16, -34, 11, 18);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-16, -29, 11, 3);
    ctx.fillRect(-16, -22, 11, 3);
    ctx.fillStyle = Math.floor(t * 16) % 2 === 0 ? '#fde047' : '#f97316';
    ctx.beginPath();
    ctx.arc(-11, -38, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'TROLL') {
    const stomp = Math.sin(e.animTime * 8) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Heavy stone-grey Cave Troll legs & broad armored torso
    ctx.fillStyle = '#334155';
    ctx.fillRect(-14, -12 + stomp, 10, 12);
    ctx.fillRect(4, -12 - stomp, 10, 12);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-18, -42, 36, 31);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-16, -36, 32, 10); // Iron chest strap
    // Brute Troll head & fierce orange eyes
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-12, -52, 24, 13);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(3, -48, 5, 3);
    // Massive spiked stone club
    ctx.fillStyle = '#78350f';
    ctx.fillRect(14, -34, 5, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(12, -46, 10, 14);

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-20, -54, 42, 54);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-14, -60, 28, 5);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(-13, -59, Math.max(0, (26 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'RINGWRAITH') {
    const floatY = Math.sin(t * 6) * 2;
    ctx.translate(cx, e.y + e.height + floatY);
    ctx.scale(e.facing, 1);
    // Tattered shadow Nazgul robes & hollow black cowl
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(10, -36);
    ctx.lineTo(14, 0);
    ctx.lineTo(5, -4);
    ctx.lineTo(0, 0);
    ctx.lineTo(-7, -5);
    ctx.lineTo(-15, 0);
    ctx.closePath();
    ctx.fill();
    // Spectral dark crown & glowing crimson gaze
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(-9, -44, 18, 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(2, -39, 4, 2.5);
    // Morgul-blade held forward
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(9, -24, 13, 3);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(17, -24, 5, 2);
  } else if (e.kind === 'CORSAIR') {
    const bob = Math.sin(e.animTime * 14) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-9, -7 + bob, 7, 7);
    ctx.fillRect(2, -7 - bob, 7, 7);
    // Dark umber pirate tunic & crimson sash
    ctx.fillStyle = '#3f2e21';
    ctx.fillRect(-10, -28, 20, 21);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-10, -14, 20, 4);
    ctx.fillStyle = '#d6a57a';
    ctx.fillRect(-7, -38, 14, 11);
    // Crimson corsair headscarf & curved cutlass
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-9, -40, 18, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(3, -34, 3, 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(8, -26, 13, 3);
    ctx.fillRect(18, -29, 4, 4);
  } else if (e.kind === 'EASTERLING') {
    const bob = Math.sin(e.animTime * 10) * 1.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Brass greaves & crimson lamellar scale armor
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-10, -8 + bob, 8, 8);
    ctx.fillRect(2, -8 - bob, 8, 8);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-12, -31, 24, 23);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-10, -28, 20, 4);
    ctx.fillRect(-10, -20, 20, 4);
    // Tall gilded Rhun winged helm
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-9, -44, 18, 14);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, -39, 8, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-11, -48, 4, 7);
    ctx.fillRect(7, -48, 4, 7);
    // Crescent Easterling halberd
    ctx.fillStyle = '#78350f';
    ctx.fillRect(11, -40, 3, 34);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(12, -42, 9, 10);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-14, -52, 28, 4);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-13, -51, Math.max(0, (26 * e.hp) / e.maxHp), 2.5);
    }
  } else if (e.kind === 'URUK_BERSERKER') {
    const stride = Math.sin(e.animTime * 16) * 2.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-11, -8 + stride, 8, 8);
    ctx.fillRect(3, -8 - stride, 8, 8);
    // Bare scarred chest with painted White Hand of Saruman
    ctx.fillStyle = '#57534e';
    ctx.fillRect(-13, -32, 26, 24);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-6, -27, 8, 9);
    // Tight iron berserker helm crest & twin serrated cleavers
    ctx.fillStyle = '#292524';
    ctx.fillRect(-9, -44, 18, 13);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-10, -47, 20, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(2, -39, 5, 3);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(11, -34, 10, 16);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-14, -53, 28, 4);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(-13, -52, Math.max(0, (26 * e.hp) / e.maxHp), 2.5);
    }
  } else if (e.kind === 'FELL_BEAST') {
    const flap = Math.sin(t * 14) * 11;
    ctx.translate(cx, e.y + e.height / 2);
    ctx.scale(e.facing, 1);
    // Winged obsidian Fell Beast dragonet
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(-26, -24 + flap);
    ctx.lineTo(-4, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(-18, -6, 28, 12);
    // Serpentine neck & screeching horned skull
    ctx.fillRect(8, -14, 12, 10);
    ctx.fillRect(16, -18, 10, 8);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(20, -16, 4, 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, -22, 4, 5);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-16, -28, 32, 4);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(-15, -27, Math.max(0, (30 * e.hp) / e.maxHp), 2.5);
    }
  } else if (e.kind === 'CAVE_DRAKE') {
    const stomp = Math.sin(e.animTime * 11) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Armored crimson-slate Cave Drake
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(-20, -24, 34, 18);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-17, -7 + stomp, 8, 7);
    ctx.fillRect(4, -7 - stomp, 8, 7);
    // Spiked dorsal ridge & fiery belly glow
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-12, -10, 18, 4);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(10, -32, 14, 13);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(17, -28, 4, 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-16, -29, 4, 5);
    ctx.fillRect(-6, -29, 4, 5);
    ctx.fillRect(4, -29, 4, 5);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-18, -39, 36, 4);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-17, -38, Math.max(0, (34 * e.hp) / e.maxHp), 2.5);
    }
  } else if (e.kind === 'WITCH_KING') {
    // Witch-king of Angmar · Lord of the Nazgul!
    const floatY = Math.sin(t * 5) * 3;
    ctx.translate(cx, e.y + e.height + floatY);
    ctx.scale(e.facing, 1);
    // Sweeping Nazgul shadow robes
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(-16, -54);
    ctx.lineTo(14, -54);
    ctx.lineTo(22, 0);
    ctx.lineTo(8, -5);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-22, -4);
    ctx.closePath();
    ctx.fill();
    // Dark chest armor & spectral violet core
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(-12, -52, 24, 30);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-4, -44, 8, 8);
    // Tall 5-spired Iron Crown of Angmar over void face
    ctx.fillStyle = '#475569';
    ctx.fillRect(-11, -72, 22, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-11, -84, 3, 12);
    ctx.fillRect(-5, -88, 3, 16);
    ctx.fillRect(0, -86, 3, 14);
    ctx.fillRect(5, -88, 3, 16);
    ctx.fillRect(10, -84, 3, 12);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-7, -64, 15, 11);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(1, -61, 5, 3);
    // Massive spiked iron flail & Morgul blade
    ctx.fillStyle = '#64748b';
    ctx.fillRect(14, -42, 14, 4);
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(28, -28 + Math.sin(t * 9) * 4, 8, 0, Math.PI * 2);
    ctx.fill();

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-24, -84, 48, 84);
    }
  } else if (e.kind === 'WEREWOLF') {
    // Draugluin's Fell Werewolf · Swift Four-Legged Shadow Predator
    const run = Math.sin(e.animTime * 22) * 3.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-16, -22, 30, 14);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(-14, -9 + run, 6, 9);
    ctx.fillRect(-2, -9 - run, 6, 9);
    ctx.fillRect(8, -9 + run, 6, 9);
    // Pointed wolf ears & bristling ridge
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(-19, -20, 6, 4);
    ctx.fillRect(8, -31, 5, 7);
    ctx.fillRect(10, -25, 13, 12);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(16, -22, 4, 3);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(18, -16, 4, 3);
  } else if (e.kind === 'VAMPIRE_BAT') {
    // Thuringwethil's Dread Vampire Bat
    const flap = Math.sin(t * 18) * 10;
    ctx.translate(cx, e.y + e.height / 2);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-24, -14 + flap);
    ctx.lineTo(-10, 8);
    ctx.lineTo(10, 8);
    ctx.lineTo(24, -14 + flap);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-6, -9, 12, 16);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(-4, -5, 3, 3);
    ctx.fillRect(2, -5, 3, 3);
  } else if (e.kind === 'UNGOLIANT_SPAWN') {
    // Nan Dungortheb Brood Spider · Obsidian & Venom Violet
    const leg = Math.sin(t * 16) * 3.5;
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.arc(cx, e.y + 17, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#581c87';
    ctx.lineWidth = 3;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(cx - 8, e.y + 15 + k * 4);
      ctx.lineTo(cx - 19, e.y + 10 + k * 6 + leg);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 8, e.y + 15 + k * 4);
      ctx.lineTo(cx + 19, e.y + 10 + k * 6 - leg);
      ctx.stroke();
    }
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(cx - 5, e.y + 10, 10, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 6, e.y + 16, 4, 4);
    ctx.fillRect(cx + 2, e.y + 16, 4, 4);
  } else if (e.kind === 'COLD_DRAKE') {
    // Northern Frost-Wyrm
    const stomp = Math.sin(e.animTime * 10) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(-20, -25, 34, 18);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-17, -7 + stomp, 8, 7);
    ctx.fillRect(4, -7 - stomp, 8, 7);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(-14, -12, 20, 4);
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(10, -33, 14, 13);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(18, -29, 4, 3);
    ctx.fillRect(-16, -30, 4, 5);
    ctx.fillRect(-6, -30, 4, 5);
    ctx.fillRect(4, -30, 4, 5);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-18, -40, 36, 4);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(-17, -39, Math.max(0, (34 * e.hp) / e.maxHp), 2.5);
    }
  } else if (e.kind === 'GOTHMOG') {
    // Gothmog · Lord of Balrogs (Boss!)
    const pulse = Math.sin(t * 11) * 3;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(-10, -60);
    ctx.lineTo(-46, -84 + pulse);
    ctx.lineTo(-36, -28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#292524';
    ctx.fillRect(-22, -62, 44, 48);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-12, -52, 24, 8);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-6, -42, 12, 16);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-18, -14, 13, 14);
    ctx.fillRect(5, -14, 13, 14);
    // Massive crowned flame horns
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(-16, -82, 32, 22);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-12, -76, 24, 16);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-22, -92, 6, 12);
    ctx.fillRect(16, -92, 6, 12);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(2, -71, 7, 5);
    // Gothmog's Great Black Axe
    ctx.fillStyle = '#57534e';
    ctx.fillRect(18, -56, 5, 42);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(22, -56, 12, 18);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(26, -50, 6, 6);
    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-26, -88, 52, 88);
    }
  } else if (e.kind === 'GLAURUNG') {
    // Glaurung · Father of Dragons (Wingless Golden-Bronze Great Wyrm!)
    const stomp = Math.sin(e.animTime * 9) * 2.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Heavy armored serpentine wyrm body & tail
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-34, -22, 20, 14);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-20, -44, 42, 30);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-14, -24, 28, 8);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-18, -14 + stomp, 10, 14);
    ctx.fillRect(6, -14 - stomp, 10, 14);
    // Horned dragon head & blazing hypnotic golden eyes
    ctx.fillStyle = '#b45309';
    ctx.fillRect(12, -54, 22, 20);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(22, -46, 14, 12);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(20, -50, 6, 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(26, -38, 10, 4);
    // Dorsal bronze spines & horns
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(8, -62, 5, 9);
    ctx.fillRect(-14, -50, 5, 6);
    ctx.fillRect(-2, -50, 5, 6);
    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-26, -64, 62, 64);
    }
  } else if (e.kind === 'MORGOTH') {
    // Morgoth Bauglir · First Dark Lord wearing the Iron Crown of Three Silmarils!
    const pulse = Math.sin(t * 7) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Towering Shadow Cloak
    ctx.fillStyle = '#030306';
    ctx.beginPath();
    ctx.moveTo(-14, -64);
    ctx.lineTo(-34, -4);
    ctx.lineTo(-16, 0);
    ctx.closePath();
    ctx.fill();
    // Colossal Obsidian Iron Armor
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-20, -64, 40, 48);
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(-24, -64, 10, 14);
    ctx.fillRect(14, -64, 10, 14);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(-6, -50, 12, 10);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-17, -16, 12, 16);
    ctx.fillRect(5, -16, 12, 16);
    // Iron Crown set with the THREE BLAZING SILMARILS!
    ctx.fillStyle = '#27272a';
    ctx.fillRect(-12, -84, 24, 22);
    ctx.fillStyle = '#52525b';
    ctx.fillRect(-13, -96, 4, 14);
    ctx.fillRect(-2, -100, 4, 18);
    ctx.fillRect(9, -96, 4, 14);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-8, -86, 4, 4);
    ctx.fillRect(-1, -88, 4, 4);
    ctx.fillRect(6, -86, 4, 4);
    // Baleful crimson eyes
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(0, -76, 9, 4);
    // Grond · Hammer of the Underworld
    ctx.fillStyle = '#52525b';
    ctx.fillRect(18, -56 + pulse, 5, 42);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(12, -68 + pulse, 18, 13);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(16, -64 + pulse, 10, 5);
    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-26, -96, 56, 96);
    }
  } else if (e.kind === 'NECROMANCER') {
    // The Necromancer of Dol Guldur · Spectral Wraith-Lord of Mirkwood!
    const floatY = Math.sin(t * 4.5) * 4;
    const pulse = Math.sin(t * 9) * 2.5;
    ctx.translate(cx, e.y + e.height + floatY);
    ctx.scale(e.facing, 1);

    // Aura of dark sorcery & spectral violet mist
    ctx.fillStyle = e.phaseTwo ? 'rgba(168, 85, 247, 0.24)' : 'rgba(88, 28, 135, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, -34, 24 + pulse, 36 + pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tattered Shadow Mantle & Abyssal Robes
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(-14, -56);
    ctx.lineTo(14, -56);
    ctx.lineTo(22, -4);
    ctx.lineTo(11, 2);
    ctx.lineTo(3, -6);
    ctx.lineTo(-5, 3);
    ctx.lineTo(-14, -5);
    ctx.lineTo(-22, 0);
    ctx.closePath();
    ctx.fill();

    // Dark Sorcerer Breastplate & Glowing Eye-Signet
    ctx.fillStyle = '#2e1065';
    ctx.fillRect(-12, -52, 24, 30);
    ctx.fillStyle = e.phaseTwo ? '#ef4444' : '#a855f7';
    ctx.fillRect(-5, -42, 10, 6);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-1.5, -42, 3, 6);

    // Hooded Void Cowl & Jagged Dark Crown
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(-11, -72, 22, 20);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-11, -78, 3, 7);
    ctx.fillRect(-4, -81, 3, 10);
    ctx.fillRect(3, -81, 3, 10);
    ctx.fillRect(9, -77, 3, 6);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-7, -66, 15, 13);
    // Piercing fiery/violet Wraith Eyes
    ctx.fillStyle = e.phaseTwo ? '#ef4444' : '#c084fc';
    ctx.fillRect(1, -61, 6, 3);

    // Gnarled Black Sorcerer's Staff with Floating Necrotic Flame
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(15, -54, 4, 52);
    ctx.fillStyle = '#6b21a8';
    ctx.beginPath();
    ctx.arc(17, -60, 7 + pulse * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = e.phaseTwo ? '#f97316' : '#e879f9';
    ctx.beginPath();
    ctx.arc(17, -60, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-24, -82, 48, 84);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-20, -90, 40, 5);
      ctx.fillStyle = e.phaseTwo ? '#ef4444' : '#c084fc';
      ctx.fillRect(-19, -89, Math.max(0, (38 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'STONE_TROLL') {
    // Crag-dwelling Mountain Stone Troll with massive granite boulder-maul
    const stomp = Math.sin(e.animTime * 7.5) * 2.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(-15, -13 + stomp, 11, 13);
    ctx.fillRect(4, -13 - stomp, 11, 13);
    // Craggy mossy boulder hide
    ctx.fillStyle = '#78716c';
    ctx.fillRect(-19, -44, 38, 32);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(-15, -39, 12, 10);
    ctx.fillRect(3, -34, 12, 12);
    ctx.fillStyle = '#4d7c0f'; // Lichen moss shoulder patch
    ctx.fillRect(-17, -44, 12, 5);
    // Heavy flat-browed stone head & glowing amber eyes
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(-12, -55, 24, 13);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(-13, -55, 26, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(3, -50, 5, 3);
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(5, -45, 3, 3); // Tusks
    // Huge Rough-Hewn Granite Club
    ctx.fillStyle = '#57534e';
    ctx.fillRect(15, -36, 6, 18);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(12, -50, 13, 16);
    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-21, -56, 44, 56);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-16, -62, 32, 5);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(-15, -61, Math.max(0, (30 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'OLOG_HAI') {
    // Sauron's Armored War-Troll of Mordor (Black steel plate + spiked tower shield/mace)
    const stomp = Math.sin(e.animTime * 9) * 2.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-16, -13 + stomp, 12, 13);
    ctx.fillRect(4, -13 - stomp, 12, 13);
    // Heavy black plate cuirass over slate hide
    ctx.fillStyle = '#27272a';
    ctx.fillRect(-21, -48, 42, 36);
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(-23, -49, 12, 12);
    ctx.fillRect(11, -49, 12, 12);
    // Crimson Eye war-paint
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-6, -38, 12, 8);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(-2, -37, 4, 6);
    // Spiked Mordor war-helm
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-13, -60, 26, 14);
    ctx.fillStyle = '#71717a';
    ctx.fillRect(-3, -66, 5, 7);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(2, -55, 6, 3);
    // Great Iron Hammer
    ctx.fillStyle = '#52525b';
    ctx.fillRect(17, -42, 5, 24);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(13, -54, 14, 14);
    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-24, -62, 48, 62);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-18, -69, 36, 5);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-17, -68, Math.max(0, (34 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'SNOW_TROLL') {
    // Frost-maned Snow-Troll of the Forodwaith & Misty Mountains
    const stomp = Math.sin(e.animTime * 9.5) * 2.5;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-15, -13 + stomp, 11, 13);
    ctx.fillRect(4, -13 - stomp, 11, 13);
    // Pale frost-fur & ice-blue carapace
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-19, -44, 38, 32);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-16, -45, 32, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-12, -32, 24, 6);
    // Horned frost troll skull & icy cyan eyes
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(-12, -55, 24, 13);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(-14, -61, 5, 8);
    ctx.fillRect(9, -61, 5, 8);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(3, -50, 5, 3);
    // Jagged Glacial Ice-Club
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(15, -44, 9, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(17, -48, 5, 10);
    if (e.hitFlashTimer && e.hitFlashTimer > 0 && Math.floor(t * 32) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-21, -60, 44, 60);
    }
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-16, -66, 32, 5);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(-15, -65, Math.max(0, (30 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'BARROW_WIGHT') {
    // Pale Ancient Barrow-Wight of Tyrn Gorthad · Cold Spectral Chill
    const floatY = Math.sin(t * 5.5 + e.id) * 3;
    ctx.translate(cx, e.y + e.height + floatY);
    ctx.scale(e.facing, 1);
    // Cold ghost-mist halo
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, -22, 18, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Burial shroud & pale tarnished gold-trimmed mail
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-11, -36);
    ctx.lineTo(10, -36);
    ctx.lineTo(14, 0);
    ctx.lineTo(4, -5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-9, -32, 18, 16);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(-8, -26, 16, 3);
    // Pale skull visage, tarnished royal circlet & freezing cyan eyes
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-7, -45, 14, 11);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-8, -46, 16, 3);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(1, -41, 4, 3);
    // Ancient Barrow-blade
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(10, -26, 12, 3);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-13, -52, 26, 4);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(-12, -51, Math.max(0, (24 * e.hp) / e.maxHp), 2.5);
    }
  } else if (e.kind === 'CREBAIN') {
    // Swift black Dunland Crebain spy-crow
    const flap = Math.sin(t * 24 + e.id) * 9;
    ctx.translate(cx, e.y + e.height / 2);
    ctx.scale(e.facing, 1);
    // Swept raven wings
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(-16, -12 + flap);
    ctx.lineTo(-2, 5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.lineTo(12, -11 + flap * 0.9);
    ctx.lineTo(5, 5);
    ctx.closePath();
    ctx.fill();
    // Sleek feathered body, beak & sharp yellow eye
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(9, -2, 7, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(5, -3, 2.5, 2.5);
  } else if (e.kind === 'HARADRIM') {
    // Southron Haradrim Assassin · Crimson-Gold Garb & Serpent Banner-Helm
    const bob = Math.sin(e.animTime * 15) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-9, -7 + bob, 7, 7);
    ctx.fillRect(2, -7 - bob, 7, 7);
    // Crimson tunic & braided brass scales
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-10, -29, 20, 22);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-9, -22, 18, 4);
    ctx.fillRect(-9, -14, 18, 3);
    // Masked face & tall turbaned bronze helm
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-7, -38, 14, 10);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-9, -43, 18, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(2, -35, 4, 2.5);
    // Blowpipe / Poisoned Scimitar
    ctx.fillStyle = '#78350f';
    ctx.fillRect(8, -26, 14, 3);
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(19, -26, 4, 3);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-14, -49, 28, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-13, -48, Math.max(0, (26 * e.hp) / e.maxHp), 2.5);
    }
  } else if (e.kind === 'HUORN') {
    // Dark Twisted Huorn Tree-Spirit · Living gnarled bark & glowing amber eyes
    const sway = Math.sin(e.animTime * 6) * 2;
    ctx.translate(cx, e.y + e.height);
    ctx.scale(e.facing, 1);
    // Gripping root-feet
    ctx.fillStyle = '#291d14';
    ctx.fillRect(-16, -10 + sway, 10, 10);
    ctx.fillRect(6, -10 - sway, 10, 10);
    // Knotted Ancient Bark Trunk
    ctx.fillStyle = '#3f2e21';
    ctx.fillRect(-14, -46, 28, 38);
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(-8, -42, 7, 28);
    ctx.fillRect(3, -38, 6, 22);
    // Reaching thorny bough-arms
    ctx.strokeStyle = '#3f2e21';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -34);
    ctx.lineTo(22, -44 + sway);
    ctx.moveTo(-10, -30);
    ctx.lineTo(-22, -40 - sway);
    ctx.stroke();
    // Dark autumnal canopy & glowing amber eyes
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(0, -50, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(-8, -46, 10, 0, Math.PI * 2);
    ctx.arc(8, -46, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(1, -36, 4, 3);
    ctx.fillRect(7, -36, 4, 3);
    if (e.hp < e.maxHp) {
      ctx.scale(e.facing, 1);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-15, -72, 30, 5);
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(-14, -71, Math.max(0, (28 * e.hp) / e.maxHp), 3);
    }
  } else if (e.kind === 'WATCHER_TENTACLE') {
    // Tentacle of the Watcher in the Water · Pale-green abyssal Kraken limb
    const writhe = Math.sin(t * 7 + e.id) * 5;
    ctx.translate(cx, e.y + e.height);
    // Main curving tentacle stalk rising from the dark water
    ctx.strokeStyle = '#115e59';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(writhe * 1.4, -e.height * 0.5, -writhe * 0.7, -e.height + 6);
    ctx.stroke();
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.quadraticCurveTo(writhe * 1.4, -e.height * 0.5, -writhe * 0.7, -e.height + 7);
    ctx.stroke();
    // Glowing pale suckers along inner curve
    ctx.fillStyle = '#99f6e4';
    for (let s = 1; s <= 4; s++) {
      const ratio = s / 5;
      const sx = writhe * (1 - ratio * 1.5) * 0.8 + 4;
      const sy = -e.height * ratio;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (e.hp < e.maxHp) {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-13, -e.height - 10, 26, 4);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(-12, -e.height - 9, Math.max(0, (24 * e.hp) / e.maxHp), 2.5);
    }
  }

  ctx.restore();

  // Frozen crystalline ice block encasing stunned/kickable enemies
  if (!e.squished && e.frozenTimer && e.frozenTimer > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(103, 232, 249, 0.45)';
    ctx.fillRect(e.x - 2, e.y - 2, e.width + 4, e.height + 4);
    ctx.strokeStyle = '#cffafe';
    ctx.lineWidth = 2;
    ctx.strokeRect(e.x - 2, e.y - 2, e.width + 4, e.height + 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(e.x + 2, e.y + 2, e.width * 0.35, 3);
    ctx.restore();
  }

  // Status overlays in world coordinates above enemy (sleep Zzz, Galadriel terror !, cornered anger)
  if (!e.squished && (e.asleep || e.fleeing || e.cornered)) {
    ctx.save();
    ctx.textAlign = 'center';
    if (e.asleep) {
      const floatOff = Math.sin(t * 3 + e.id) * 3;
      ctx.fillStyle = 'rgba(192, 132, 252, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, e.y + e.height * 0.5, e.width * 0.65, e.height * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#e9d5ff';
      ctx.fillText('z', cx - 6, e.y - 4 + floatOff);
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = '#c084fc';
      ctx.fillText('Z', cx + 4, e.y - 12 - floatOff * 0.7);
    } else if (e.fleeing) {
      const jitter = Math.sin(t * 28 + e.id) * 1.5;
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.fillText('!', cx + jitter, e.y - 8);
    } else if (e.cornered) {
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.fillText('!!', cx, e.y - 8);
    }
    ctx.restore();
  }
}

function drawItemArt(
  ctx: CanvasRenderingContext2D,
  kind: ItemKind,
  destX: number,
  destY: number,
  size: number,
  t: number
): void {
  const S = 28;
  const x = 0;
  const y = 0;
  ctx.save();
  ctx.translate(destX, destY);
  if (size !== S) {
    const scale = size / S;
    ctx.scale(scale, scale);
  }

  if (kind === 'LEMBAS') {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x + 2, y + 8, S - 4, S - 10);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 5, y + 4, S - 10, S - 10);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x + 7, y + 10, S - 14, 4);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(x + 2, y + 16, S - 4, 4);
  } else if (kind === 'FLAME_OF_ANOR') {
    const glow = Math.sin(t * 10) * 2;
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(x + 12, y + 16, 4, 12);
    ctx.fillRect(x + 6, y + 20, 16, 4);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(x + S / 2, y + 10, 9 + glow * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x + S / 2, y + 10, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'ONE_RING') {
    const cx = x + S / 2;
    const cy = y + S / 2;
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 1, cy - 1, 9, -Math.PI * 0.8, -Math.PI * 0.1);
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'MIRUVOR_1UP') {
    ctx.fillStyle = '#10b981';
    ctx.fillRect(x + 5, y + 10, S - 10, S - 12);
    ctx.fillStyle = '#a7f3d0';
    ctx.fillRect(x + 9, y + 4, S - 18, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 10, y + 2, S - 20, 3);
  } else if (kind === 'FIREWORK_ROCKET') {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x + 9, y + 9, 10, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(x + 7, y + 9);
    ctx.lineTo(x + 14, y + 1);
    ctx.lineTo(x + 21, y + 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 10, y + 14, 8, 3);
    ctx.fillStyle = Math.floor(t * 15) % 2 === 0 ? '#f97316' : '#fde047';
    ctx.fillRect(x + 11, y + 23, 6, 4);
  } else if (kind === 'MITHRIL_MAIL') {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x + 4, y + 6, S - 8, S - 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 6, y + 8, S - 12, S - 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 11, y + 11, 6, 6);
  } else if (kind === 'STAR_EARENDIL') {
    const cx = x + S / 2;
    const cy = y + S / 2;
    const outerR = 13;
    const innerR = 6;
    const starPalette = ['#fde047', '#fef08a', '#fbbf24', '#ffffff'];
    ctx.save();
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 10;
    ctx.fillStyle = starPalette[Math.floor(t * 14) % starPalette.length];
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(cx - 4, cy - 3, 2, 5);
    ctx.fillRect(cx + 2, cy - 3, 2, 5);
  } else if (kind === 'FEATHER_GWAIHIR') {
    const floatY = Math.sin(t * 6) * 2;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x + 12, y + 6 + floatY, 4, 18);
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.ellipse(x + 15, y + 12 + floatY, 7, 10, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 13, y + 4 + floatY, 5, 5);
  } else if (kind === 'STING_BLADE') {
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 12, y + 20, 4, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 8, y + 18, 12, 3);
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 2);
    ctx.lineTo(x + 19, y + 18);
    ctx.lineTo(x + 9, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (kind === 'ENT_DRAUGHT') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 6, y + 8, 16, 16);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x + 8, y + 22, 12, 4);
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(x + 7, y + 4, 14, 7);
    ctx.fillStyle = '#bef264';
    ctx.fillRect(x + 10, y + 2, 8, 4);
  } else if (kind === 'PHIAL_GALADRIEL') {
    const cx = x + S / 2;
    const cy = y + S / 2;
    ctx.save();
    ctx.shadowColor = '#e0f2fe';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(cx, y + 3);
    ctx.lineTo(x + S - 5, cy + 2);
    ctx.lineTo(cx, y + S - 3);
    ctx.lineTo(x + 5, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy + 1, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'STAFF_WHITE') {
    ctx.save();
    ctx.shadowColor = '#fef08a';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 12, y + 7, 4, S - 9);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(x + S / 2, y + 7, 6 + Math.sin(t * 8) * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 12, y + 5, 4, 4);
    ctx.restore();
  } else if (kind === 'HORN_GONDOR') {
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 22);
    ctx.quadraticCurveTo(x + 14, y + 22, x + 23, y + 6);
    ctx.lineTo(x + 25, y + 15);
    ctx.quadraticCurveTo(x + 16, y + 26, x + 5, y + 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x + 19, y + 6, 6, 9);
    ctx.fillRect(x + 4, y + 21, 4, 4);
    ctx.restore();
  } else if (kind === 'ATHELAS_HERB') {
    ctx.save();
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#059669';
    ctx.fillRect(x + 13, y + 14, 3, 12);
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.ellipse(x + 9, y + 13, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 19, y + 13, 6, 4, 0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 14, y + 7, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(x + 13, y + 4, 3, 3);
    ctx.restore();
  } else if (kind === 'BOW_GALADHRIM') {
    ctx.save();
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 11, y + 14, 10, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 13, y + 4);
    ctx.lineTo(x + 13, y + 24);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.fillRect(x + 5, y + 13, 16, 2.5);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(x + 21, y + 10);
    ctx.lineTo(x + 26, y + 14);
    ctx.lineTo(x + 21, y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (kind === 'HAMMER_DURIN') {
    ctx.save();
    ctx.shadowColor = '#fb923c';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 12, y + 12, 4, 14);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 4, y + 3, 20, 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 6, y + 4, 16, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 12, y + 6, 4, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 12, y + 23, 4, 3);
    ctx.restore();
  } else if (kind === 'SHADOWFAX_GRACE') {
    ctx.save();
    ctx.shadowColor = '#e0f2fe';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 23);
    ctx.lineTo(x + 9, y + 11);
    ctx.lineTo(x + 15, y + 4);
    ctx.lineTo(x + 23, y + 8);
    ctx.lineTo(x + 19, y + 13);
    ctx.lineTo(x + 18, y + 23);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 4, y + 13, 6, 2);
    ctx.fillRect(x + 3, y + 18, 7, 2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 17, y + 7, 2, 2);
    ctx.restore();
  } else if (kind === 'GOLD_MALLORN') {
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 12, y + 15, 4, 11);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(x + 9, y + 13, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 19, y + 13, 6, 4, 0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 14, y + 7, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(x + 13, y + 4, 3, 4);
    ctx.restore();
  } else if (kind === 'ELVEN_CLOAK') {
    ctx.save();
    ctx.shadowColor = '#34d399';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 4);
    ctx.lineTo(x + 18, y + 4);
    ctx.lineTo(x + 24, y + 25);
    ctx.lineTo(x + 4, y + 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(x + 11, y + 6);
    ctx.lineTo(x + 17, y + 6);
    ctx.lineTo(x + 20, y + 23);
    ctx.lineTo(x + 8, y + 23);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 11, y + 5, 6, 4);
    ctx.restore();
  } else if (kind === 'AEGLOS_SPEAR') {
    ctx.save();
    ctx.shadowColor = '#7dd3fc';
    ctx.shadowBlur = 9;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 24);
    ctx.lineTo(x + 20, y + 9);
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(x + 16, y + 6);
    ctx.lineTo(x + 25, y + 3);
    ctx.lineTo(x + 22, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 21, y + 5, 3, 3);
    ctx.restore();
  } else if (kind === 'NARSIL_SHARD') {
    ctx.save();
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 12, y + 20, 4, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 6, y + 17, 16, 3);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 2);
    ctx.lineTo(x + 19, y + 17);
    ctx.lineTo(x + 9, y + 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x + 13, y + 9, 2, 6);
    ctx.restore();
  } else if (kind === 'PALANTIR_ORB') {
    const cx = x + S / 2;
    const cy = y + S / 2;
    ctx.save();
    ctx.shadowColor = '#818cf8';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6366f1';
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e0e7ff';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 7, y + 22, 14, 4);
    ctx.restore();
  } else if (kind === 'ROHAN_STANDARD') {
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 6, y + 3, 3, 23);
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 4);
    ctx.lineTo(x + 25, y + 9);
    ctx.lineTo(x + 9, y + 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 6, y + 2, 3, 3);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 12, y + 8, 6, 4);
    ctx.restore();
  } else if (kind === 'SILMARIL_JEWEL') {
    const cx = x + S / 2;
    const cy = y + S / 2;
    ctx.save();
    ctx.shadowColor = '#7dd3fc';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx, y + 2);
    ctx.lineTo(x + S - 3, cy);
    ctx.lineTo(cx, y + S - 2);
    ctx.lineTo(x + 3, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, y + 6);
    ctx.lineTo(x + S - 7, cy);
    ctx.lineTo(cx, y + S - 6);
    ctx.lineTo(x + 7, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (kind === 'RINGIL_BLADE') {
    ctx.save();
    ctx.shadowColor = '#60a5fa';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(x + 12, y + 20, 4, 6);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(x + 6, y + 17, 16, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 2);
    ctx.lineTo(x + 19, y + 17);
    ctx.lineTo(x + 9, y + 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 13, y + 7, 2, 8);
    ctx.restore();
  } else if (kind === 'NAUGLAMIR_NECKLACE') {
    const cx = x + S / 2;
    const cy = y + S / 2;
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 9;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 9, 0.25, Math.PI - 0.25);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, cy + 7, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1.5, cy + 5.5, 2.5, 2.5);
    ctx.restore();
  } else if (kind === 'LUTHIEN_CLOAK') {
    ctx.save();
    ctx.shadowColor = '#c084fc';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 4);
    ctx.lineTo(x + 18, y + 4);
    ctx.lineTo(x + 24, y + 25);
    ctx.lineTo(x + 4, y + 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(x + 11, y + 5, 6, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(x + 10, y + 13, 2, 2);
    ctx.fillRect(x + 16, y + 18, 2, 2);
    ctx.fillRect(x + 13, y + 21, 2, 2);
    ctx.restore();
  } else if (kind === 'DWARVEN_HATCHET') {
    // Curved returning Dwarven boomerang-hatchet
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x + 7, y + 16, 13, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(x + 16, y + 12, 9, -Math.PI * 0.75, Math.PI * 0.25);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 17, y + 5, 4, 8);
    ctx.restore();
  } else if (kind === 'MITHRIN_FROST_ORB') {
    // Crystalline Frost Orb of Mithrim
    const cx = x + S / 2;
    const cy = y + S / 2;
    ctx.save();
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 11;
    ctx.fillStyle = '#0891b2';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 4, cy - 1, 8, 2);
    ctx.fillRect(cx - 1, cy - 4, 2, 8);
    ctx.restore();
  } else if (kind === 'GROND_MACE') {
    // Wolf-headed siege mace Grond
    ctx.save();
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#27272a';
    ctx.fillRect(x + 12, y + 12, 4, 14);
    ctx.fillStyle = '#52525b';
    ctx.fillRect(x + 5, y + 3, 18, 11);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x + 9, y + 6, 4, 4);
    ctx.fillRect(x + 16, y + 6, 4, 4);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(x + 12, y + 2, 4, 3);
    ctx.restore();
  } else if (kind === 'MIRROR_GALADRIEL') {
    // Silver Mirror basin of Lothlórien
    ctx.save();
    ctx.shadowColor = '#e0f2fe';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x + 10, y + 13, 8, 11);
    ctx.fillRect(x + 6, y + 22, 16, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(x + 14, y + 10, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(x + 14, y + 9.5, 8, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 11, y + 8, 3, 2);
    ctx.restore();
  } else if (kind === 'BEORNS_FURY') {
    // Bear-skin claw emblem of Beorn
    ctx.save();
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(x + 14, y + 15, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 7, y + 4, 3, 9);
    ctx.fillRect(x + 12.5, y + 2, 3, 10);
    ctx.fillRect(x + 18, y + 4, 3, 9);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x + 10, y + 14, 8, 5);
    ctx.restore();
  } else if (kind === 'RADAGAST_FLOCK') {
    // Rhosgobel bird-feather charm
    ctx.save();
    ctx.shadowColor = '#a3e635';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(x + 13, y + 15, 8, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(x + 19, y + 9, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 22, y + 8, 4, 2.5);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(x + 5, y + 16, 5, 3);
    ctx.restore();
  } else if (kind === 'ELENDIL_STARLIGHT') {
    // Elendilmir seven-rayed North star gem
    const cx = x + S / 2;
    const cy = y + S / 2;
    ctx.save();
    ctx.shadowColor = '#fef08a';
    ctx.shadowBlur = 11;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - 8, cy + 4, 16, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 2, y + 3, 4, 20);
    ctx.fillRect(x + 4, cy - 2, 20, 4);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'BOMBADIL_SONG') {
    // Bright blue swan-feather & golden note
    ctx.save();
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 9;
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(x + 10, y + 13, 5, 10, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 17, y + 6, 3, 13);
    ctx.fillRect(x + 17, y + 6, 7, 3);
    ctx.beginPath();
    ctx.arc(x + 17, y + 20, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'KEY_OF_EREBOR') {
    // Ornate golden & silver Key of Erebor
    ctx.save();
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 9;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 14, y + 8, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + 12.5, y + 13, 3, 12);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 15.5, y + 19, 5, 2.5);
    ctx.fillRect(x + 15.5, y + 23, 4, 2.5);
    ctx.restore();
  } else if (kind === 'WIND_OF_MANWE') {
    // Sapphire gale crest of Manwë
    ctx.save();
    ctx.shadowColor = '#7dd3fc';
    ctx.shadowBlur = 10;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 14, y + 13, 8, Math.PI * 0.2, Math.PI * 1.7);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 14, y + 15, 5, Math.PI * 0.9, Math.PI * 2.3);
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 12, y + 12, 4, 4);
    ctx.restore();
  }

  ctx.restore();
}

function drawItem(ctx: CanvasRenderingContext2D, item: ItemEntity, t: number): void {
  drawItemArt(ctx, item.kind, item.x, item.y, item.width, t);
}

export function renderGame(ctx: CanvasRenderingContext2D, state: RenderContextState): void {
  const { level, inSubArea, cameraX, time } = state;
  const activeGrid = state.tiles ?? (inSubArea && level.subAreaTiles ? level.subAreaTiles : level.tiles);

  ctx.save();
  ctx.translate(state.shakeX, state.shakeY);

  // 1. Parallax Background
  drawParallaxBackground(
    ctx,
    level.biome,
    inSubArea,
    cameraX,
    time,
    state.dragonShadowX,
    state.smaugStruck,
    state.goalSequenceTimer
  );

  // 2. Visible Tile Range
  const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 1);
  const endCol = Math.min(activeGrid[0].length - 1, Math.ceil((cameraX + VIEW_WIDTH) / TILE_SIZE) + 1);

  ctx.save();
  ctx.translate(-Math.floor(cameraX), 0);

  // Draw Waystone Checkpoint (Main area only)
  if (!inSubArea) {
    const cpX = state.checkpoint.x;
    const cpY = state.checkpoint.y;
    ctx.fillStyle = '#475569';
    ctx.fillRect(cpX + 8, cpY - 12, 16, 44);
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(cpX + 6, cpY - 12);
    ctx.lineTo(cpX + 16, cpY - 26);
    ctx.lineTo(cpX + 26, cpY - 12);
    ctx.closePath();
    ctx.fill();
    // Elven rune glow
    ctx.fillStyle = state.checkpoint.activated ? '#38bdf8' : '#1e293b';
    ctx.fillRect(cpX + 13, cpY - 6, 6, 14);
    if (state.checkpoint.activated) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(cpX + 16, cpY, 24 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw Tiles
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const tile = activeGrid[r][c] as TileType;
      if (tile === TileType.EMPTY) continue;
      const bump = state.bumpingTiles.find((b) => b.col === c && b.row === r);
      const offsetY = bump ? bump.offsetY : 0;
      const jitterX = state.crumbleShakeTiles.has(`${c},${r}`) ? Math.sin(time * 75) * 2.5 : 0;
      drawTile(
        ctx,
        tile,
        c * TILE_SIZE + jitterX,
        r * TILE_SIZE + offsetY,
        level.biome,
        inSubArea,
        time,
        Boolean(state.showRunePreview)
      );
    }
  }

  // Draw Secret Pipe Chevrons & Sub-area Labels
  if (state.pipeHints.length > 0) {
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const ph of state.pipeHints) {
      const bob = Math.sin(time * 5) * 3;
      if (ph.standingOn) {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.85)';
        ctx.fillRect(ph.x - 44, ph.y - 24, 88, 17);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1;
        ctx.strokeRect(ph.x - 44, ph.y - 24, 88, 17);
        ctx.fillStyle = '#fde047';
        ctx.fillText('PRESS ▼ / S', ph.x, ph.y - 12);
      } else {
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('▼', ph.x, ph.y - 2 + bob);
      }
    }
  }

  if (state.pipeWarpLabels.length > 0) {
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const pw of state.pipeWarpLabels) {
      ctx.fillStyle = '#09090b';
      ctx.fillText(pw.label, pw.x + 1, pw.y + 1);
      ctx.fillStyle = pw.label.startsWith('WARP') ? '#38bdf8' : '#fde047';
      ctx.fillText(pw.label, pw.x, pw.y);
    }
  }

  // Draw Bespoke Middle-earth Goal Monuments (Unique to every realm!)
  if (!inSubArea) {
    const gx = level.goalX;
    const gKind = level.goalKind;
    const gt = state.goalSequenceActive ? state.goalSequenceTimer : 0;

    if (gKind === 'SHIRE_FERRY') {
      // Bucklebury Ferry Pier Lantern Post + Moored Wooden Ferryboat
      const dockX = gx - 10;
      const dockY = 13 * TILE_SIZE;
      // Timber lantern post on pier edge
      ctx.fillStyle = '#451a03';
      ctx.fillRect(dockX, dockY - 62, 6, 62);
      ctx.fillRect(dockX - 2, dockY - 64, 22, 5);
      // Warm hanging lantern
      const sway = Math.sin(time * 3) * 1.5;
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(dockX + 14 + sway, dockY - 56, 8, 11);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
      ctx.beginPath();
      ctx.arc(dockX + 18 + sway, dockY - 50, 18, 0, Math.PI * 2);
      ctx.fill();

      // Ferryboat position (moored at gx + 6, sails east once boarded)
      const boatOffset = state.goalSequenceActive ? Math.max(0, gt - 0.3) * 145 : 0;
      const boatX = gx + 6 + boatOffset;
      const boatY = dockY - 6 + Math.sin(time * 4.5) * 2.5;
      // Hull
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(boatX, boatY);
      ctx.lineTo(boatX + 76, boatY);
      ctx.lineTo(boatX + 64, boatY + 18);
      ctx.lineTo(boatX + 10, boatY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(boatX + 4, boatY + 2, 68, 4);
      // Bow pole & green Shire pennant
      ctx.fillStyle = '#451a03';
      ctx.fillRect(boatX + 62, boatY - 38, 4, 38);
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(boatX + 66, boatY - 36);
      ctx.lineTo(boatX + 86, boatY - 30 + Math.sin(time * 8) * 2);
      ctx.lineTo(boatX + 66, boatY - 24);
      ctx.closePath();
      ctx.fill();

      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('BOARD FERRY →', gx + 42, dockY - 72 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'MIRKWOOD_BARREL') {
      // Thranduil's Elven River Watergate & Floating Oak Wine Barrel
      const gateY = 13 * TILE_SIZE;
      // Stone woodland watergate pillars
      ctx.fillStyle = '#1e3a2f';
      ctx.fillRect(gx - 12, gateY - 96, 16, 96);
      ctx.fillRect(gx + 54, gateY - 96, 16, 96);
      ctx.fillStyle = '#346751';
      ctx.beginPath();
      ctx.moveTo(gx - 18, gateY - 96);
      ctx.lineTo(gx + 29, gateY - 126);
      ctx.lineTo(gx + 76, gateY - 96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5eead4';
      ctx.fillRect(gx + 25, gateY - 114, 8, 8);

      // Barrel moves east down the river rapids once hero hops inside!
      const barrelOffset = state.goalSequenceActive ? Math.max(0, gt - 0.35) * 155 : 0;
      const bx = gx + 10 + barrelOffset;
      const by = gateY - 12 + Math.sin(time * (state.goalSequenceActive ? 14 : 4.5)) * 2.5;
      // Back rim of barrel (drawn behind hero; front staves drawn after hero!)
      ctx.fillStyle = '#451a03';
      ctx.fillRect(bx, by - 14, 34, 28);
      if (!state.goalSequenceActive) {
        // Front oak barrel staves when idle
        ctx.fillStyle = '#92400e';
        ctx.fillRect(bx + 2, by - 12, 30, 24);
        ctx.fillStyle = '#475569';
        ctx.fillRect(bx, by - 9, 34, 4);
        ctx.fillRect(bx, by + 5, 34, 4);
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5eead4';
        ctx.fillText('RIDE BARREL →', gx + 28, gateY - 134 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'LAKETOWN_LANCE') {
      // Bard's Dwarven Wind-Lance atop Timber Belfry Dais
      const baseY = 12 * TILE_SIZE;
      const fired = state.goalSequenceActive && gt >= 0.25;
      // Timber scaffolding frame behind Wind-Lance
      ctx.fillStyle = '#451a03';
      ctx.fillRect(gx - 6, baseY - 56, 8, 56);
      ctx.fillRect(gx + 46, baseY - 56, 8, 56);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(gx - 12, baseY - 62, 72, 8);
      // Warm belfry hanging lantern
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(gx + 48, baseY - 52, 6, 9);

      // Wind-Lance mount & steel bow-arms
      ctx.save();
      ctx.translate(gx + 22, baseY - 16);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-10, 0, 20, 16);
      ctx.rotate(-0.62); // Aimed skyward toward Smaug!
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.quadraticCurveTo(10, 0, 0, 18);
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.fillRect(-14, -3, 30, 6);
      if (!fired) {
        // Loaded gleaming Black Arrow
        ctx.fillStyle = '#09090b';
        ctx.fillRect(-10, -2, 34, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(24, -5);
        ctx.lineTo(34, 0);
        ctx.lineTo(24, 5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // In-flight Black Arrow streaking toward Smaug
      if (state.blackArrowPos) {
        ctx.save();
        ctx.translate(state.blackArrowPos.x, state.blackArrowPos.y);
        ctx.rotate(state.blackArrowPos.angle);
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#09090b';
        ctx.fillRect(-18, -2, 30, 4);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(12, -5);
        ctx.lineTo(24, 0);
        ctx.lineTo(12, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('FIRE WIND-LANCE!', gx + 22, baseY - 72 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'MORIA_GATE') {
      // Sunlit East-gate of Khazad-dum & Runic War-Horn Stand
      const floorY = 11 * TILE_SIZE;
      const archX = level.castleX;
      // Golden shafts of daylight pouring from Dimrill Dale!
      const beamAlpha = state.goalSequenceActive ? 0.42 : 0.2;
      const sunGrad = ctx.createLinearGradient(archX + 30, 0, gx + 10, floorY);
      sunGrad.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha})`);
      sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0.02)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.moveTo(archX - 10, 0);
      ctx.lineTo(archX + 95, 0);
      ctx.lineTo(archX + 75, floorY);
      ctx.lineTo(gx - 28, floorY);
      ctx.closePath();
      ctx.fill();

      // Grand Carved East-gate Stone Pillars & Sunlit Portal
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(archX - 6, floorY - 128, 18, 128);
      ctx.fillRect(archX + 54, floorY - 128, 18, 128);
      ctx.fillStyle = '#334155';
      ctx.fillRect(archX - 12, floorY - 142, 90, 18);
      // Warm Dimrill Dale sunlight inside doorway
      ctx.fillStyle = state.goalSequenceActive ? '#fef08a' : 'rgba(253, 224, 71, 0.55)';
      ctx.fillRect(archX + 12, floorY - 112, 42, 112);

      // Dwarven Runic War-Horn Pedestal at gx
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 6, floorY - 22, 20, 22);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(gx + 13, floorY - 16, 6, 10);
      // Golden curved War-Horn on stand
      const pulse = Math.sin(time * 5) * 1.5;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(gx + 4, floorY - 26 + pulse);
      ctx.lineTo(gx + 28, floorY - 36 + pulse);
      ctx.lineTo(gx + 28, floorY - 22 + pulse);
      ctx.closePath();
      ctx.fill();

      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('SOUND WAR-HORN!', gx + 16, floorY - 48 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'ISENGARD_PALANTIR') {
      // Obsidian Altar & Palantir of Orthanc
      const terraceY = 10 * TILE_SIZE;
      const reclaimed = state.goalSequenceActive && gt >= 0.45;
      // 4-pronged obsidian Orthanc cradle pedestal
      ctx.fillStyle = '#09090b';
      ctx.fillRect(gx + 6, terraceY - 28, 20, 28);
      ctx.fillRect(gx + 2, terraceY - 38, 5, 16);
      ctx.fillRect(gx + 25, terraceY - 38, 5, 16);
      // Swirling Palantir orb
      ctx.save();
      ctx.shadowColor = reclaimed ? '#38bdf8' : '#a855f7';
      ctx.shadowBlur = reclaimed ? 18 : 10;
      ctx.fillStyle = reclaimed ? '#7dd3fc' : '#581c87';
      ctx.beginPath();
      ctx.arc(gx + 16, terraceY - 36, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = reclaimed ? '#ffffff' : '#f97316';
      ctx.beginPath();
      ctx.arc(gx + 14, terraceY - 38, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Sprouting Fangorn leaves/vines once claimed!
      if (reclaimed) {
        const growth = Math.min(1, (gt - 0.45) * 1.4);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(gx - 36, terraceY - 6 * growth, 96, 6 * growth);
        ctx.fillStyle = '#4ade80';
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.arc(gx - 28 + k * 24, terraceY - 10 * growth, 6 * growth, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText('CLAIM PALANTÍR!', gx + 16, terraceY - 56 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'HELMS_HORN') {
      // Hornburg Keep Gate & Great Horn of Helm Hammerhand Parapet
      const floorY = 11 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(archX - 8, floorY - 120, 82, 120);
      ctx.fillStyle = '#334155';
      ctx.fillRect(archX - 12, floorY - 134, 90, 16);
      ctx.fillStyle = state.beaconLit ? '#fbbf24' : '#0f172a';
      ctx.fillRect(archX + 14, floorY - 78, 36, 78);

      // Pedestal + Golden War Horn of Helm
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 6, floorY - 22, 20, 22);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(gx + 4, floorY - 26);
      ctx.lineTo(gx + 28, floorY - 38);
      ctx.lineTo(gx + 28, floorY - 20);
      ctx.closePath();
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('SOUND THE HORN!', gx + 16, floorY - 50 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'WHITE_TREE') {
      // Courtyard of the Fountain · White Tree of Gondor & White Spire
      const terraceY = 10 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(archX - 6, terraceY - 126, 78, 126);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(archX - 12, terraceY - 140, 90, 16);
      ctx.fillStyle = state.beaconLit ? '#fef08a' : '#334155';
      ctx.fillRect(archX + 16, terraceY - 76, 34, 76);

      // Blooming Silver White Tree of Gondor
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(gx + 13, terraceY - 34, 6, 34);
      ctx.fillStyle = state.beaconLit ? '#ffffff' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(gx + 16, terraceY - 40, 15, 0, Math.PI * 2);
      ctx.arc(gx + 6, terraceY - 34, 9, 0, Math.PI * 2);
      ctx.arc(gx + 26, terraceY - 34, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(gx + 14, terraceY - 44, 4, 4);
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText('REKINDLE WHITE TREE!', gx + 16, terraceY - 64 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'MORDOR_RING') {
      // Sammath Naur · The Crack of Doom Stone Precipice & Magma Chasm
      const brinkY = 11 * TILE_SIZE;
      // Glowing molten fissure underglow rising from cols 167..171
      const glow = 0.32 + 0.14 * Math.sin(time * 6);
      const lavaGlow = ctx.createLinearGradient(0, brinkY - 90, 0, 14 * TILE_SIZE);
      lavaGlow.addColorStop(0, 'rgba(249, 115, 22, 0)');
      lavaGlow.addColorStop(1, `rgba(249, 115, 22, ${glow})`);
      ctx.fillStyle = lavaGlow;
      ctx.fillRect(gx + 2 * TILE_SIZE, brinkY - 90, 5 * TILE_SIZE, 160);

      // Carved Sammath Naur Stone Runestone at Brink
      ctx.fillStyle = '#292524';
      ctx.fillRect(gx + 6, brinkY - 28, 22, 28);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(gx + 13, brinkY - 22, 8, 12);

      // Animated One Ring soaring from Hero's hand into the Crack of Doom!
      if (state.goalSequenceActive) {
        if (gt < 1.35) {
          const prog = gt / 1.35;
          const rx = gx + 16 + prog * 110;
          const ry =
            prog < 0.45
              ? brinkY - 38 - Math.sin((prog / 0.45) * Math.PI * 0.5) * 46
              : brinkY - 84 + Math.pow((prog - 0.45) / 0.55, 2) * 165;
          ctx.save();
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 16;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 9, Math.max(3, Math.abs(Math.cos(gt * 14)) * 9), gt * 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          // Blinding golden eruption out of the Crack of Doom!
          const eruptT = Math.min(1, (gt - 1.35) * 1.1);
          const radius = 35 + eruptT * 180;
          const burst = ctx.createRadialGradient(gx + 124, 13 * TILE_SIZE, 6, gx + 124, 13 * TILE_SIZE, radius);
          burst.addColorStop(0, `rgba(254, 249, 195, ${0.9 - eruptT * 0.5})`);
          burst.addColorStop(0.5, `rgba(251, 146, 60, ${0.65 - eruptT * 0.45})`);
          burst.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = burst;
          ctx.beginPath();
          ctx.arc(gx + 124, 13 * TILE_SIZE, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('CAST THE RING!', gx + 16, brinkY - 40 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'RIVENDELL_SHARDS') {
      const terraceY = 10 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(archX - 4, terraceY - 104, 72, 104);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(archX + 16, terraceY - 72, 32, 72);
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 6, terraceY - 22, 20, 22);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(gx + 13, terraceY - 40, 6, 18);
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde68a';
        ctx.fillText('REFORGE SHARDS!', gx + 16, terraceY - 52 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'FANGORN_AWAKEN') {
      const floorY = 10 * TILE_SIZE;
      ctx.fillStyle = '#3f2e21';
      ctx.fillRect(gx + 4, floorY - 68, 24, 68);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(gx + 16, floorY - 74, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = state.beaconLit ? '#bef264' : '#f59e0b';
      ctx.fillRect(gx + 10, floorY - 52, 4, 4);
      ctx.fillRect(gx + 18, floorY - 52, 4, 4);
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#bef264';
        ctx.fillText('ROUSE TREEBEARD!', gx + 16, floorY - 106 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'ROHAN_BEACON') {
      const floorY = 11 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(archX, floorY - 96, 68, 96);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(archX - 8, floorY - 96);
      ctx.lineTo(archX + 34, floorY - 128);
      ctx.lineTo(archX + 76, floorY - 96);
      ctx.closePath();
      ctx.fill();
      // Signal Beacon Pyre at gx
      ctx.fillStyle = '#78350f';
      ctx.fillRect(gx + 4, floorY - 22, 24, 22);
      ctx.fillStyle = state.beaconLit ? '#fde047' : '#f97316';
      ctx.beginPath();
      ctx.arc(gx + 16, floorY - 28, state.beaconLit ? 15 + Math.sin(time * 12) * 3 : 8, 0, Math.PI * 2);
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('LIGHT THE BEACON!', gx + 16, floorY - 52 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'SHELOB_LAIR') {
      const floorY = 11 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(archX - 4, floorY - 110, 76, 110);
      ctx.fillStyle = state.beaconLit ? '#7dd3fc' : '#064e3b';
      ctx.fillRect(archX + 16, floorY - 72, 36, 72);
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 6, floorY - 24, 20, 24);
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(gx + 16, floorY - 32, 8 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#a7f3d0';
        ctx.fillText('PASS THE WATCHTOWER!', gx + 16, floorY - 52 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'MELIAN_GIRDLE') {
      // Shimmering Menegroth Waystone & Silver Archway of Melian's Girdle
      const floorY = 12 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#334155';
      ctx.fillRect(archX - 4, floorY - 112, 76, 112);
      ctx.fillStyle = state.beaconLit ? '#5eead4' : '#0f766e';
      ctx.fillRect(archX + 16, floorY - 78, 36, 78);
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 6, floorY - 26, 20, 26);
      ctx.fillStyle = '#99f6e4';
      ctx.beginPath();
      ctx.arc(gx + 16, floorY - 34, 9 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#99f6e4';
        ctx.fillText('CROSS MENEGROTH ARCH!', gx + 16, floorY - 54 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'GONDOLIN_FOUNTAIN') {
      // Fountain of the King · Gleaming White Marble Basin & Arch of Turgon
      const floorY = 11 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(archX - 6, floorY - 124, 80, 124);
      ctx.fillStyle = state.beaconLit ? '#7dd3fc' : '#334155';
      ctx.fillRect(archX + 16, floorY - 76, 36, 76);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(gx + 2, floorY - 20, 28, 20);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(gx + 16, floorY - 30, 8 + Math.sin(time * 8) * 2, 0, Math.PI * 2);
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText("KING'S FOUNTAIN!", gx + 16, floorY - 52 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'FINGOLFIN_DUEL') {
      // High-King Fingolfin's Challenge Rock & Royal Azure Banner
      const floorY = 11 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#292524';
      ctx.fillRect(archX - 4, floorY - 110, 76, 110);
      ctx.fillStyle = state.beaconLit ? '#60a5fa' : '#450a0a';
      ctx.fillRect(archX + 16, floorY - 74, 36, 74);
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 6, floorY - 24, 20, 24);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(gx + 14, floorY - 64, 4, 40);
      ctx.beginPath();
      ctx.moveTo(gx + 18, floorY - 64);
      ctx.lineTo(gx + 38, floorY - 54);
      ctx.lineTo(gx + 18, floorY - 44);
      ctx.closePath();
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#93c5fd';
        ctx.fillText('CLAIM THE FIELD!', gx + 16, floorY - 76 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'SILMARIL_CROWN') {
      // Iron Crown Pedestal & Three Radiant Reclaimed Silmarils!
      const floorY = 11 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#18181b';
      ctx.fillRect(archX - 6, floorY - 122, 80, 122);
      ctx.fillStyle = state.beaconLit ? '#e0f2fe' : '#3b0764';
      ctx.fillRect(archX + 16, floorY - 76, 36, 76);
      ctx.fillStyle = '#27272a';
      ctx.fillRect(gx + 4, floorY - 26, 24, 26);
      // Crown + 3 Silmarils
      ctx.fillStyle = '#52525b';
      ctx.fillRect(gx + 6, floorY - 36, 20, 10);
      const gemY = floorY - 39 + (state.goalSequenceActive ? Math.sin(time * 10) * 3 - 8 : 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx + 8, gemY, 4, 4);
      ctx.fillRect(gx + 14, gemY - 2, 4, 4);
      ctx.fillRect(gx + 20, gemY, 4, 4);
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText('RECLAIM SILMARILS!', gx + 16, floorY - 56 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'WEATHERTOP_FLAME') {
      // Amon Sul Crown Ruin & Watchfire Brazier (Row 10 Terrace)
      const floorY = 10 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#334155';
      ctx.fillRect(archX - 6, floorY - 104, 18, 104);
      ctx.fillRect(archX + 54, floorY - 90, 18, 90);
      ctx.fillStyle = '#475569';
      ctx.fillRect(archX - 10, floorY - 114, 86, 14);
      // Stone watchfire brazier at gx
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 4, floorY - 22, 24, 22);
      ctx.fillStyle = state.beaconLit ? '#fde047' : '#f97316';
      ctx.beginPath();
      ctx.arc(gx + 16, floorY - 30, state.beaconLit ? 16 + Math.sin(time * 14) * 3 : 9, 0, Math.PI * 2);
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('KINDLE WATCHFIRE!', gx + 16, floorY - 52 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'MIRROR_FOUNTAIN') {
      // Caras Galadhon Silver Pedestal & Lady Galadriel's Mirror (Row 10 Terrace)
      const floorY = 10 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(archX - 4, floorY - 116, 76, 116);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(archX - 10, floorY - 128, 88, 14);
      ctx.fillStyle = state.beaconLit ? '#7dd3fc' : '#1e293b';
      ctx.fillRect(archX + 16, floorY - 76, 36, 76);
      // Carved Silver Mirror Basin at gx
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(gx + 10, floorY - 22, 12, 22);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.ellipse(gx + 16, floorY - 24, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = state.beaconLit ? '#bae6fd' : '#0284c7';
      ctx.beginPath();
      ctx.ellipse(gx + 16, floorY - 24, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fef08a';
        ctx.fillText('GAZE IN THE MIRROR!', gx + 16, floorY - 46 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'ARKENSTONE_THRONE') {
      // Erebor Hall Under the Mountain · Royal Throne & Heart of the Mountain (Row 10 Terrace)
      const floorY = 10 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#334155';
      ctx.fillRect(archX - 6, floorY - 126, 80, 126);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(archX - 10, floorY - 140, 88, 16);
      ctx.fillStyle = state.beaconLit ? '#e0f2fe' : '#1e293b';
      ctx.fillRect(archX + 16, floorY - 82, 36, 82);
      // Carved Dwarf-Throne Pedestal & Blazing Arkenstone at gx
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 4, floorY - 28, 24, 28);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(gx + 6, floorY - 32, 20, 4);
      const shine = state.goalSequenceActive ? 10 : 7 + Math.sin(time * 7) * 1.5;
      ctx.save();
      ctx.shadowColor = '#e0f2fe';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(gx + 16, floorY - 40, shine, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText('RECLAIM ARKENSTONE!', gx + 16, floorY - 60 + Math.sin(time * 4) * 2);
      }
    } else if (gKind === 'MORANNON_STAND') {
      // Black Gate Standard Pedestal & White Tree Banner of the King (Row 10 Terrace)
      const floorY = 10 * TILE_SIZE;
      const archX = level.castleX;
      ctx.fillStyle = '#18181b';
      ctx.fillRect(archX - 8, floorY - 124, 84, 124);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(archX - 12, floorY - 138, 92, 16);
      ctx.fillStyle = state.beaconLit ? '#fde047' : '#450a0a';
      ctx.fillRect(archX + 16, floorY - 82, 36, 82);
      // Royal Standard of Gondor at gx
      ctx.fillStyle = '#292524';
      ctx.fillRect(gx + 6, floorY - 24, 20, 24);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(gx + 14, floorY - 68, 4, 44);
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.moveTo(gx + 18, floorY - 68);
      ctx.lineTo(gx + 40, floorY - 58);
      ctx.lineTo(gx + 18, floorY - 48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(gx + 22, floorY - 61, 6, 6);
      if (!state.goalSequenceActive) {
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('STAND AT MORANNON!', gx + 16, floorY - 78 + Math.sin(time * 4) * 2);
      }
    }
  }

  // Moving Platforms
  for (const plat of state.platforms) {
    ctx.fillStyle =
      level.biome === 'MORDOR' || level.biome === 'BRAGOLLACH' || level.biome === 'THANGORODRIM'
        ? '#44403c'
        : '#64748b';
    ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
    ctx.fillStyle =
      level.biome === 'MORDOR' || level.biome === 'BRAGOLLACH'
        ? '#ea580c'
        : level.biome === 'THANGORODRIM'
          ? '#a855f7'
          : level.biome === 'DORIATH'
            ? '#5eead4'
            : '#38bdf8';
    ctx.fillRect(plat.x + 4, plat.y + 3, plat.width - 8, 3);
  }

  // Loose Coins (Mithril & Shire Gold)
  for (const coin of state.coins) {
    if (coin.collected) continue;
    const scaleX = Math.max(0.25, Math.abs(Math.cos(time * 5 + coin.bobOffset)));
    const cw = 18 * scaleX;
    const cx = coin.x + 16;
    const cy = coin.y + 16 + Math.sin(time * 4 + coin.bobOffset) * 2;
    ctx.fillStyle =
      level.biome === 'MORIA' || level.biome === 'DORIATH' ? '#7dd3fc' : '#fbbf24';
    ctx.fillRect(cx - cw / 2, cy - 11, cw, 22);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx - cw / 4, cy - 7, cw / 2, 14);
  }

  // Power-Up Items
  for (const item of state.items) {
    drawItem(ctx, item, time);
  }

  // Realm Dynamic Hazards (Traps, Fire Jets, Saw Blades)
  if (!inSubArea) {
    for (const hazard of state.hazards) {
      drawHazard(ctx, hazard, level.biome, time);
    }
  }

  // Enemies
  for (const enemy of state.enemies) {
    drawEnemy(ctx, enemy, time);
  }

  // Projectiles
  for (const proj of state.projectiles) {
    if (proj.kind === 'PLAYER_FIRE') {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius - 1, 0, Math.PI * 2);
      ctx.fill();
    } else if (proj.kind === 'PLAYER_ARROW') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(Math.atan2(proj.vy, proj.vx));
      if (proj.homing) {
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = 10;
        ctx.fillStyle = 'rgba(110, 231, 183, 0.45)';
        ctx.fillRect(-18, -3, 12, 6);
      }
      ctx.fillStyle = proj.homing ? '#34d399' : '#d97706';
      ctx.fillRect(-10, -1.5, 16, 3);
      ctx.fillStyle = proj.homing ? '#fde047' : '#6ee7b7';
      ctx.fillRect(-12, -3.5, 5, 2);
      ctx.fillRect(-12, 1.5, 5, 2);
      ctx.fillStyle = proj.homing ? '#fef08a' : '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(6, -4);
      ctx.lineTo(13, 0);
      ctx.lineTo(6, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'PLAYER_STING') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      const dir = proj.vx >= 0 ? 1 : -1;
      ctx.scale(dir, 1);
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-2, 0, proj.radius + 2, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, proj.radius, -Math.PI * 0.36, Math.PI * 0.36);
      ctx.stroke();
      ctx.restore();
    } else if (proj.kind === 'PLAYER_PAN') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 18 * (proj.vx >= 0 ? 1 : -1));
      ctx.fillStyle = '#44403c';
      ctx.fillRect(-10, -2, 7, 4);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(3, 0, proj.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    } else if (proj.kind === 'PLAYER_AXE') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 18 * (proj.vx >= 0 ? 1 : -1));
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -10, 4, 20);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-8, -8, 16, 7);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-2, -6, 4, 3);
      ctx.restore();
    } else if (proj.kind === 'PLAYER_SPEAR') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      const dir = proj.vx >= 0 ? 1 : -1;
      ctx.scale(dir, 1);
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-14, -2, 22, 4);
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(8, -5);
      ctx.lineTo(19, 0);
      ctx.lineTo(8, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'PLAYER_NARSIL') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      const dir = proj.vx >= 0 ? 1 : -1;
      ctx.scale(dir, 1);
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-4, 0, proj.radius + 4, -Math.PI * 0.46, Math.PI * 0.46);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-1, 0, proj.radius + 1, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      ctx.restore();
    } else if (proj.kind === 'PLAYER_HAMMER') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 20 * (proj.vx >= 0 ? 1 : -1));
      ctx.shadowColor = '#fb923c';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -9, 4, 20);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-9, -11, 18, 9);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-3, -9, 6, 5);
      ctx.restore();
    } else if (proj.kind === 'BALROG_FIRE') {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (proj.kind === 'SARUMAN_ORB') {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius - 1, 0, Math.PI * 2);
      ctx.fill();
    } else if (proj.kind === 'GOLD_BAG') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 10);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-7, -6, 14, 13);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-4, -9, 8, 4);
      ctx.fillRect(-3, -2, 6, 6);
      ctx.restore();
    } else if (proj.kind === 'SILVER_SPOON') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-7, -2, 10, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(6, 0, 5, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'SPIDER_WEB') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 8);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-proj.radius, 0);
      ctx.lineTo(proj.radius, 0);
      ctx.moveTo(0, -proj.radius);
      ctx.lineTo(0, proj.radius);
      ctx.stroke();
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'SAURON_BOLT') {
      ctx.save();
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.fillRect(proj.x - 1.5, proj.y - 5, 3, 10);
      ctx.restore();
    } else if (proj.kind === 'PLAYER_LIGHT') {
      ctx.save();
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(proj.x, proj.y, proj.radius + 6, proj.radius - 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius - 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'TROLL_BOULDER') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 9);
      ctx.fillStyle = '#57534e';
      ctx.beginPath();
      ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(-5, -5, 6, 5);
      ctx.restore();
    } else if (proj.kind === 'PLAYER_SILMARIL') {
      ctx.save();
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(proj.x, proj.y - proj.radius - 3);
      ctx.lineTo(proj.x + proj.radius + 5, proj.y);
      ctx.lineTo(proj.x, proj.y + proj.radius + 3);
      ctx.lineTo(proj.x - proj.radius - 5, proj.y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, Math.max(3, proj.radius - 3), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'PLAYER_RINGIL') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      const dir = proj.vx >= 0 ? 1 : -1;
      ctx.scale(dir, 1);
      ctx.shadowColor = '#60a5fa';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-4, 0, proj.radius + 4, -Math.PI * 0.46, Math.PI * 0.46);
      ctx.stroke();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-1, 0, proj.radius + 1, -Math.PI * 0.38, Math.PI * 0.38);
      ctx.stroke();
      ctx.restore();
    } else if (proj.kind === 'PLAYER_BOOMERANG') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 24 * (proj.vx >= 0 ? 1 : -1));
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 9;
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-3, -10, 6, 20);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(4, 0, proj.radius, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(6, -6, 3, 12);
      ctx.restore();
    } else if (proj.kind === 'PLAYER_FROST_ORB') {
      ctx.save();
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#0891b2';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#67e8f9';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(proj.x - 4, proj.y - 1.5, 8, 3);
      ctx.fillRect(proj.x - 1.5, proj.y - 4, 3, 8);
      ctx.restore();
    } else if (proj.kind === 'PLAYER_GROND') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 18 * (proj.vx >= 0 ? 1 : -1));
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#27272a';
      ctx.fillRect(-3, -10, 6, 22);
      ctx.fillStyle = '#52525b';
      ctx.fillRect(-11, -13, 22, 11);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-6, -10, 5, 5);
      ctx.fillRect(2, -10, 5, 5);
      ctx.restore();
    } else if (proj.kind === 'FROST_BOLT') {
      ctx.save();
      ctx.shadowColor = '#7dd3fc';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius - 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'SHADOW_BOLT') {
      ctx.save();
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 9;
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'NECRO_SKULL') {
      ctx.save();
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#3b0764';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y - 1, proj.radius - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(proj.x - 4, proj.y - 3, 2.5, 2.5);
      ctx.fillRect(proj.x + 1.5, proj.y - 3, 2.5, 2.5);
      ctx.restore();
    } else if (proj.kind === 'WIGHT_CHILL') {
      ctx.save();
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 11;
      ctx.fillStyle = '#0891b2';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.radius + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cffafe';
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, Math.max(2, proj.radius - 2), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (proj.kind === 'HARADRIM_DART') {
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(Math.atan2(proj.vy, proj.vx));
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-7, -1.5, 11, 3);
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.moveTo(4, -3.5);
      ctx.lineTo(10, 0);
      ctx.lineTo(4, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Spinning Orc Axe
      ctx.save();
      ctx.translate(proj.x, proj.y);
      ctx.rotate(time * 16);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -8, 4, 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, -8, 7, 7);
      ctx.restore();
    }
  }

  // Isengard Ent-Dam Flood Wave Wall
  if (state.floodWaveX !== null && !inSubArea) {
    const wx = state.floodWaveX;
    const waveGrad = ctx.createLinearGradient(wx - 120, 0, wx, 0);
    waveGrad.addColorStop(0, 'rgba(14, 165, 233, 0)');
    waveGrad.addColorStop(0.55, 'rgba(2, 132, 199, 0.72)');
    waveGrad.addColorStop(1, 'rgba(56, 189, 248, 0.92)');
    ctx.fillStyle = waveGrad;
    ctx.fillRect(wx - 120, 6 * TILE_SIZE, 120, 8 * TILE_SIZE);
    // Roaring white foam crest
    ctx.fillStyle = '#e0f2fe';
    for (let k = 0; k < 7; k++) {
      const fy = 6 * TILE_SIZE + k * 34 + Math.sin(time * 16 + k) * 6;
      ctx.beginPath();
      ctx.arc(wx - 4 + Math.cos(time * 14 + k) * 5, fy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Player
  let closestEnemyDist = 999;
  const pxCenter = state.player.x + state.player.width / 2;
  const pyCenter = state.player.y + state.player.height / 2;
  for (const e of state.enemies) {
    if (!e.alive || e.squished) continue;
    const d = Math.hypot(e.x + e.width / 2 - pxCenter, e.y + e.height / 2 - pyCenter);
    if (d < closestEnemyDist) closestEnemyDist = d;
  }
  drawPlayer(ctx, state.player, time, state.hero, state.nearbyEnemy, closestEnemyDist);

  // Front oak barrel staves drawn over Hero's lower half while riding Thranduil's Wine Barrel!
  if (
    !inSubArea &&
    state.goalSequenceActive &&
    level.goalKind === 'MIRKWOOD_BARREL' &&
    state.goalSequenceTimer >= 0.35
  ) {
    const barrelOffset = Math.max(0, state.goalSequenceTimer - 0.35) * 155;
    const bx = level.goalX + 10 + barrelOffset;
    const by = 13 * TILE_SIZE - 12 + Math.sin(time * 14) * 2.5;
    ctx.fillStyle = '#92400e';
    ctx.fillRect(bx + 2, by - 12, 30, 24);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx + 8, by - 12, 3, 24);
    ctx.fillRect(bx + 22, by - 12, 3, 24);
    ctx.fillStyle = '#475569';
    ctx.fillRect(bx, by - 9, 34, 4);
    ctx.fillRect(bx, by + 5, 34, 4);
  }

  // Particles
  for (const pt of state.particles) {
    const lifeRatio = Math.max(0, pt.life / pt.maxLife);
    const progress = 1 - lifeRatio;
    const alpha = pt.holdAlpha ? (lifeRatio > 0.25 ? 1 : lifeRatio / 0.25) : lifeRatio;
    const curSize =
      pt.endSize !== undefined ? pt.size + (pt.endSize - pt.size) * progress : pt.size;
    const shape = pt.shape ?? 'SQUARE';

    ctx.save();
    ctx.globalAlpha = alpha;
    if (pt.glow) {
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 7;
    }

    if (shape === 'RING') {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = Math.max(1.2, 3.2 * (1 - progress));
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(1, curSize), 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape === 'STAR') {
      ctx.translate(pt.x, pt.y);
      if (pt.rotation) ctx.rotate(pt.rotation);
      const rOuter = Math.max(1.5, curSize);
      const rInner = rOuter * 0.36;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? rOuter : rInner;
        const ang = (k * Math.PI) / 4;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (shape === 'SPARK') {
      ctx.translate(pt.x, pt.y);
      const ang = Math.atan2(pt.vy, pt.vx);
      ctx.rotate(ang);
      const len = Math.max(3, curSize * 1.9);
      const thick = Math.max(1.5, curSize * 0.55);
      ctx.fillStyle = pt.color;
      ctx.fillRect(-len / 2, -thick / 2, len, thick);
    } else if (shape === 'LEAF') {
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rotation ?? 0);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(1.5, curSize * 0.85), Math.max(1, curSize * 0.42), 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'EMBER') {
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(1, curSize * 0.65), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.translate(pt.x, pt.y);
      if (pt.rotation) ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;
      const half = curSize / 2;
      ctx.fillRect(-half, -half, curSize, curSize);
    }
    ctx.restore();
  }

  // Floating Score / 1-UP Popups
  ctx.save();
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#09090b';
  for (const ft of state.floatingTexts) {
    const progress = ft.maxLife > 0 ? ft.life / ft.maxLife : 1;
    ctx.globalAlpha = Math.max(0, Math.min(1, progress * 2.2));
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.restore();

  ctx.restore(); // End camera translate
  ctx.restore(); // End shake translate

  // Stage Intro Banner on realm entry
  if (state.stageBannerAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = state.stageBannerAlpha;
    const bw = 370;
    const bh = level.bossName ? 64 : 50;
    const bx = VIEW_WIDTH / 2 - bw / 2;
    const by = 68;
    ctx.fillStyle = 'rgba(9, 9, 11, 0.86)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.textAlign = 'center';
    ctx.font = 'bold 14px "Cinzel", serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`${level.code} · ${level.name.toUpperCase()}`, VIEW_WIDTH / 2, by + 22);

    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#d6d3d1';
    ctx.fillText(level.subtitle, VIEW_WIDTH / 2, by + 39);

    if (level.bossName) {
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#fb923c';
      ctx.fillText(`REALM BOSS: ${level.bossName.toUpperCase()}`, VIEW_WIDTH / 2, by + 55);
    }
    ctx.restore();
  }

  drawWeatherEffects(ctx, state.weather, time);

  if (state.damageFlash > 0) {
    const alpha = Math.min(0.32, state.damageFlash * 1.1);
    ctx.fillStyle = `rgba(220, 38, 38, ${alpha})`;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
}

function drawWeatherEffects(ctx: CanvasRenderingContext2D, weather: WeatherType, t: number): void {
  if (weather === 'CLEAR') return;
  ctx.save();
  if (weather === 'SNOW') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let i = 0; i < 60; i++) {
      const x = (i * 137 + Math.sin(t * 0.8 + i) * 24) % VIEW_WIDTH;
      const y = (t * 55 + i * 41) % VIEW_HEIGHT;
      const r = 1.5 + (i % 3);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'RAIN') {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.68)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 70; i++) {
      const x = (i * 123 + Math.sin(i) * 10) % VIEW_WIDTH;
      const y = (t * 520 + i * 37) % (VIEW_HEIGHT + 40) - 20;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 3, y + 14);
      ctx.stroke();
    }
  } else if (weather === 'ASH_STORM') {
    ctx.fillStyle = 'rgba(28, 25, 23, 0.22)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    ctx.fillStyle = 'rgba(249, 115, 22, 0.82)';
    for (let i = 0; i < 50; i++) {
      const x = (i * 149 - t * 40 + Math.sin(t * 3 + i) * 18) % VIEW_WIDTH;
      const y = VIEW_HEIGHT - ((t * 70 + i * 31) % VIEW_HEIGHT);
      const r = 1 + (i % 3.5);
      ctx.beginPath();
      ctx.arc((x + VIEW_WIDTH) % VIEW_WIDTH, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'MIST') {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.12)';
    for (let i = 0; i < 6; i++) {
      const my = 40 + i * 65 + Math.sin(t * 0.5 + i) * 15;
      const mx = ((Math.sin(t * 0.3 + i) * 150) + i * 180) % (VIEW_WIDTH + 200) - 100;
      ctx.fillRect(mx, my, 280, 24);
    }
  }
  ctx.restore();
}
