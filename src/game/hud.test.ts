import {describe, expect, it} from 'vitest';
import {formTierFor} from './hud';
import type {PlayerState} from './types';

function makePlayer(): PlayerState {
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    width: 24,
    height: 24,
    facing: 1,
    form: 'HALFLING',
    sizeBonus: 0,
    bowLevel: 1,
    hammerLevel: 1,
    spearLevel: 1,
    narsilLevel: 1,
    silmarilLevel: 1,
    armorHits: 1,
    onGround: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    invulnTimer: 0,
    ringTimer: 0,
    giantTimer: 0,
    hornTimer: 0,
    athelasWard: 0,
    animTime: 0,
  } as unknown as PlayerState;
}

describe('formTierFor', () => {
  it.each([
    ['BOW', 4, 'bowLevel', 4],
    ['HAMMER', 3, 'hammerLevel', 3],
    ['SPEAR', 3, 'spearLevel', 3],
    ['NARSIL', 4, 'narsilLevel', 4],
    ['SILMARIL', 3, 'silmarilLevel', 3],
  ] as const)('reads the %s level', (form, _tier, field, value) => {
    const player = makePlayer();
    (player as unknown as Record<string, number>)[field] = value;
    expect(formTierFor(form, player)).toBe(value);
  });

  it('defaults BOW tier to at least 1', () => {
    const player = makePlayer();
    player.bowLevel = 0;
    expect(formTierFor('BOW', player)).toBe(1);
  });

  it('clamps MITHRIL armor hits to at least 1', () => {
    const player = makePlayer();
    player.armorHits = 0;
    expect(formTierFor('MITHRIL', player)).toBe(1);
    player.armorHits = 4;
    expect(formTierFor('MITHRIL', player)).toBe(4);
  });

  it('derives LEMBAS tier from size bonus', () => {
    const player = makePlayer();
    player.sizeBonus = 2;
    expect(formTierFor('LEMBAS', player)).toBe(3);
  });

  it('returns 1 for the base form', () => {
    expect(formTierFor('HALFLING', makePlayer())).toBe(1);
  });
});
