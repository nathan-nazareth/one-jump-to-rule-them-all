import type {PlayerState, PowerUpForm} from './types';

/**
 * Resolves the HUD "tier" meter for the player's current power-up form.
 * Each form reports a different progression counter; non-power forms read 1.
 */
export function formTierFor(form: PowerUpForm, player: PlayerState): number {
  switch (form) {
    case 'ISTARI':
      return player.istariLevel;
    case 'ROCKET':
      return player.rocketLevel;
    case 'BLADE':
      return player.bladeLevel;
    case 'EAGLE':
      return player.maxEagleFlaps;
    case 'MITHRIL':
      return Math.max(1, player.armorHits);
    case 'LEMBAS':
      return player.sizeBonus + 1;
    case 'WIZARD_WHITE':
      return player.wizardLevel || 1;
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
    case 'RINGIL':
      return player.ringilLevel || 1;
    case 'BOOMERANG':
      return player.boomerangLevel || 1;
    case 'FROST_ORB':
      return player.frostLevel || 1;
    case 'GROND':
      return player.grondLevel || 1;
    default:
      return 1;
  }
}
