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
  ];

  it('renders matching in-game sprite SVG for every item kind', () => {
    for (const kind of allKinds) {
      const html = renderToStaticMarkup(<PowerUpSprite kind={kind} />);
      expect(html).toContain('viewBox="0 0 28 28"');
      expect(html).toContain('<svg');
      expect(html).toContain('</svg>');
    }
  });

  it('renders the complete PowerUpCodex with all 37 relics and their activation controls', () => {
    const html = renderToStaticMarkup(<PowerUpCodex />);
    expect(html).toContain('Relics &amp; Power-Up Codex (37)');
    expect(html).toContain('20 realms');
    expect(html).not.toContain('Spring Boots');
    expect(html).not.toContain('Starlight Magnet');
    expect(html).not.toContain('Wings of Vingilot');
    expect(html).toContain('Lembas Waybread');
    expect(html).toContain('Hero Weapon Relic');
    expect(html).toContain('The One Ring');
    expect(html).toContain('Miruvor Cordial');
    expect(html).toContain('Firework Rocket');
    expect(html).toContain('Mithril Mail');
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
    expect(html).toContain('The Nauglamír');
    expect(html).toContain('Cloak of Lúthien');
    expect(html).toContain('Dwarven Hatchet');
    expect(html).toContain('Orb of Mithrim');
    expect(html).toContain('Grond Siege Mace');
    expect(html).toContain('Mirror of Galadriel');
    expect(html).toContain('Beorn&#x27;s Fury');
    expect(html).toContain('Radagast&#x27;s Flock');
    expect(html).toContain('Star of Elendil');
    expect(html).toContain('Tom Bombadil&#x27;s Song');
    expect(html).toContain('Key of Erebor');
    expect(html).toContain('Wind of Manwë');

    // Verifies key badges and automatic labels are present
    expect(html).toContain('PASSIVE / AUTO');
    expect(html).toContain('Shift');
    expect(html).toContain('Space');
  });
});
