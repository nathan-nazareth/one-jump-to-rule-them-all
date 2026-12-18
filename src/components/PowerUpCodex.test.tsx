import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PowerUpCodex, PowerUpSprite } from './PowerUpCodex';
import type { ItemKind } from '../game/types';

describe('PowerUpCodex and PowerUpSprite', () => {
  const allKinds: ItemKind[] = [
    'LEMBAS',
    'ONE_RING',
    'MIRUVOR_1UP',
    'MITHRIL_MAIL',
    'ENT_DRAUGHT',
    'HORN_GONDOR',
    'ATHELAS_HERB',
    'BOW_GALADHRIM',
    'HAMMER_DURIN',
    'ELVEN_CLOAK',
    'AEGLOS_SPEAR',
    'NARSIL_SHARD',
    'PALANTIR_ORB',
    'SILMARIL_JEWEL',
    'NAUGLAMIR_NECKLACE',
    'AEGIS_REFLECTING_MIRROR',
    'BEORNS_FURY',
    'RADAGAST_FLOCK',
    'BOMBADIL_SONG',
    'KEY_OF_EREBOR',
  ];

  it('renders matching in-game sprite SVG for every item kind', () => {
    for (const kind of allKinds) {
      const html = renderToStaticMarkup(<PowerUpSprite kind={kind} />);
      expect(html).toContain('viewBox="0 0 28 28"');
      expect(html).toContain('<svg');
      expect(html).toContain('</svg>');
    }
  });

  it('renders the complete PowerUpCodex with all 20 relics and their activation controls', () => {
    const html = renderToStaticMarkup(<PowerUpCodex />);
    expect(html).toContain('Relics &amp; Power-Up Codex (20)');
    expect(html).toContain('20 realms');
    expect(html).not.toContain('Spring Boots');
    expect(html).not.toContain('Starlight Magnet');
    expect(html).not.toContain('Wings of Vingilot');
    expect(html).not.toContain('Hero Weapon Relic');
    expect(html).not.toContain('Firework Rocket');
    expect(html).not.toContain('Star of Eärendil');
    expect(html).not.toContain('Feather of Gwaihir');
    expect(html).not.toContain('Sting Blade');
    expect(html).not.toContain('Phial of Galadriel');
    expect(html).not.toContain('Staff of the White');
    expect(html).not.toContain('Grace of Shadowfax');
    expect(html).not.toContain('Golden Mallorn Bough');
    expect(html).not.toContain('Standard of Rohan');
    expect(html).not.toContain('Ringil Ice-Blade');
    expect(html).not.toContain('Cloak of Lúthien');
    expect(html).not.toContain('Dwarven Hatchet');
    expect(html).not.toContain('Orb of Mithrim');
    expect(html).not.toContain('Grond Siege Mace');
    expect(html).not.toContain('Mirror of Galadriel');
    expect(html).not.toContain('Star of Elendil');
    expect(html).not.toContain('Wind of Manwë');
    expect(html).toContain('Lembas Waybread');
    expect(html).toContain('The One Ring');
    expect(html).toContain('Miruvor Cordial');
    expect(html).toContain('Mithril Mail');
    expect(html).toContain('Ent-Draught');
    expect(html).toContain('Horn of Gondor');
    expect(html).toContain('Kingsfoil (Athelas)');
    expect(html).toContain('Bow of the Galadhrim');
    expect(html).toContain('Hammer of Durin');
    expect(html).toContain('Elven Cloak');
    expect(html).toContain('Spear of Aeglos');
    expect(html).toContain('Narsil Flame-Sword');
    expect(html).toContain('Palantír Seeing-Stone');
    expect(html).toContain('Silmaril of Valinor');
    expect(html).toContain('The Nauglamír');
    expect(html).toContain('Aegis Reflecting Mirror');
    expect(html).toContain('Beorn&#x27;s Fury');
    expect(html).toContain('Radagast&#x27;s Flock');
    expect(html).toContain('Tom Bombadil&#x27;s Song');
    expect(html).toContain('Key of Erebor');

    // Verifies key badges and automatic labels are present
    expect(html).toContain('PASSIVE / AUTO');
    expect(html).toContain('Shift');
    expect(html).toContain('Down');
  });
});
