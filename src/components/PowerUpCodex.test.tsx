import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PowerUpCodex, PowerUpSprite } from './PowerUpCodex';
import type { ItemKind } from '../game/types';

describe('PowerUpCodex and PowerUpSprite', () => {
  const allKinds: ItemKind[] = [
    'LEMBAS',
    'FLAME_OF_ANOR',
    'ONE_RING',
    'MIRUVOR_1UP',
    'SPRING_BOOTS',
    'FIREWORK_ROCKET',
    'MITHRIL_MAIL',
    'STARLIGHT_MAGNET',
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
    'VINGILOT_WINGS',
    'NAUGLAMIR_NECKLACE',
    'LUTHIEN_CLOAK',
  ];

  it('renders matching in-game sprite SVG for every item kind', () => {
    for (const kind of allKinds) {
      const html = renderToStaticMarkup(<PowerUpSprite kind={kind} />);
      expect(html).toContain('viewBox="0 0 28 28"');
      expect(html).toContain('<svg');
      expect(html).toContain('</svg>');
    }
  });

  it('renders the complete PowerUpCodex with all 30 relics and their activation controls', () => {
    const html = renderToStaticMarkup(<PowerUpCodex />);
    expect(html).toContain('Relics &amp; Power-Up Codex (30)');
    expect(html).toContain('16 realms');
    expect(html).toContain('Lembas Waybread');
    expect(html).toContain('Hero Weapon Relic');
    expect(html).toContain('The One Ring');
    expect(html).toContain('Miruvor Cordial');
    expect(html).toContain('Spring Boots');
    expect(html).toContain('Firework Rocket');
    expect(html).toContain('Mithril Mail');
    expect(html).toContain('Starlight Magnet');
    expect(html).toContain('Star of Eärendil');
    expect(html).toContain('Feather of Gwaihir');
    expect(html).toContain('Sting Blade');
    expect(html).toContain('Ent-Draught');
    expect(html).toContain('Phial of Galadriel');
    expect(html).toContain('Staff of the White');
    expect(html).toContain('Horn of Gondor');
    expect(html).toContain('Kingsfoil (Athelas)');
    expect(html).toContain('Bow of the Galadhrim');
    expect(html).toContain('Hammer of Durin');
    expect(html).toContain('Grace of Shadowfax');
    expect(html).toContain('Golden Mallorn Bough');
    expect(html).toContain('Elven Cloak');
    expect(html).toContain('Spear of Aeglos');
    expect(html).toContain('Narsil Flame-Sword');
    expect(html).toContain('Palantír Seeing-Stone');
    expect(html).toContain('Standard of Rohan');
    expect(html).toContain('Silmaril of Valinor');
    expect(html).toContain('Ringil Ice-Blade');
    expect(html).toContain('Wings of Vingilot');
    expect(html).toContain('The Nauglamír');
    expect(html).toContain('Cloak of Lúthien');

    // Verifies key badges and automatic labels are present
    expect(html).toContain('PASSIVE / AUTO');
    expect(html).toContain('Shift');
    expect(html).toContain('Space');
  });
});
