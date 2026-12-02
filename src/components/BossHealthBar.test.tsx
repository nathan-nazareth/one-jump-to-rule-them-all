import {describe, expect, it} from 'vitest';
import {Flame, ShieldAlert, Skull} from 'lucide-react';
import {resolveBossTier} from './BossHealthBar';
import type {ActiveBossHud} from '../game/types';

function makeBoss(hp: number, maxHp: number, phaseTwo = false): ActiveBossHud {
  return {kind: 'BALROG', name: 'Balrog', title: 'Flame of Udun', hp, maxHp, phaseTwo};
}

describe('resolveBossTier', () => {
  it('shows Guarded for a healthy boss', () => {
    const tier = resolveBossTier(makeBoss(20, 20));
    expect(tier.statusText).toBe('Guarded');
    expect(tier.Icon).toBe(ShieldAlert);
    expect(tier.fill).toBe('bg-emerald-500');
  });

  it('shows Wounded at 60% health', () => {
    const tier = resolveBossTier(makeBoss(12, 20));
    expect(tier.statusText).toBe('Wounded');
    expect(tier.Icon).toBe(Flame);
    expect(tier.fill).toBe('bg-amber-500');
  });

  it('shows Enraged only in phase two above the critical threshold', () => {
    expect(resolveBossTier(makeBoss(13, 20, true)).statusText).toBe('Phase II · Enraged');
    expect(resolveBossTier(makeBoss(14, 20, true)).statusText).toBe('Phase II · Enraged');
  });

  it('shows Critical at the 35% threshold and below, regardless of phase', () => {
    expect(resolveBossTier(makeBoss(7, 20)).statusText).toBe('Critical');
    expect(resolveBossTier(makeBoss(7, 20, true)).statusText).toBe('Phase II · Critical');
    expect(resolveBossTier(makeBoss(1, 20)).statusText).toBe('Critical');
    expect(resolveBossTier(makeBoss(0, 20)).statusText).toBe('Critical');
    expect(resolveBossTier(makeBoss(7, 20)).Icon).toBe(Skull);
    expect(resolveBossTier(makeBoss(7, 20)).fill).toBe('bg-red-500');
  });

  it('guards against degenerate maxHp and out-of-range hp', () => {
    expect(resolveBossTier(makeBoss(0, 0)).statusText).toBe('Critical');
    expect(resolveBossTier(makeBoss(50, 20)).statusText).toBe('Guarded');
    expect(resolveBossTier(makeBoss(-5, 20)).statusText).toBe('Critical');
  });
});
