import type {PlayerState, PowerUpForm} from './types';

/**
 * Resolves the HUD "tier" meter for the player's current power-up form.
 * Each form reports a different progression counter; non-power forms read 1.
 */
export function formTierFor(form: PowerUpForm, player: PlayerState): number {
  switch (form) {
    case 'HALFLING':
      return 1;
    case 'MITHRIL':
      return Math.max(1, player.armorHits);
    case 'LEMBAS':
      return player.sizeBonus + 1;
    case 'BOW':
      return player.bowLevel || 1;
    case 'HAMMER':
      return player.hammerLevel || 1;
    case 'SPEAR':
      return player.spearLevel || 1;
    case 'NARSIL':
      return player.narsilLevel || 1;
    case 'SILMARIL':
      return player.silmarilLevel || 1;
    default:
      return 1;
  }
}
