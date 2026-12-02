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
    case 'SPRING':
      return player.maxAirSprings;
    case 'EAGLE':
      return player.maxEagleFlaps;
    case 'MITHRIL':
      return Math.max(1, player.armorHits);
    case 'LEMBAS':
      return player.sizeBonus + 1;
    case 'WIZARD_WHITE':
      return player.wizardLevel || 1;
    default:
      return 1;
  }
}
