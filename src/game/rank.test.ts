import {describe, expect, it} from 'vitest';
import {computeStageRank, mergeStageRecord} from './rank';

describe('computeStageRank', () => {
  it('awards S for perfect play', () => {
    expect(
      computeStageRank({bossDead: true, tookDamage: false, timeLeft: 0.45, timeLimit: 1, stageScore: 6000})
    ).toBe('S');
  });

  it('awards S at exactly 8 points', () => {
    // boss 3 + no-damage 3 + score 2 = 8, no time bonus
    expect(
      computeStageRank({bossDead: true, tookDamage: false, timeLeft: 0.1, timeLimit: 1, stageScore: 6000})
    ).toBe('S');
  });

  it('awards A for 5-7 points', () => {
    // boss 3 + no-damage 3 + low time 0 + low score 0 = 6
    expect(
      computeStageRank({bossDead: true, tookDamage: false, timeLeft: 0.1, timeLimit: 1, stageScore: 100})
    ).toBe('A');
    // boss 3 + damage 0 + time 2 + score 1 = 6
    expect(
      computeStageRank({bossDead: true, tookDamage: true, timeLeft: 0.45, timeLimit: 1, stageScore: 3200})
    ).toBe('A');
    // 7 points: boss 3 + no-damage 3 + time 1
    expect(
      computeStageRank({bossDead: true, tookDamage: false, timeLeft: 0.25, timeLimit: 1, stageScore: 100})
    ).toBe('A');
  });

  it('awards B for 3-4 points', () => {
    // boss 3 alone = 3
    expect(
      computeStageRank({bossDead: true, tookDamage: true, timeLeft: 0, timeLimit: 1, stageScore: 0})
    ).toBe('B');
    // time 2 + score 2 = 4, no boss, damaged
    expect(
      computeStageRank({bossDead: false, tookDamage: true, timeLeft: 0.9, timeLimit: 1, stageScore: 6000})
    ).toBe('B');
  });

  it('awards C below 3 points', () => {
    expect(
      computeStageRank({bossDead: false, tookDamage: true, timeLeft: 0, timeLimit: 1, stageScore: 0})
    ).toBe('C');
    // no boss, damaged, low time, mid score
    expect(
      computeStageRank({bossDead: false, tookDamage: true, timeLeft: 0, timeLimit: 1.3, stageScore: 3200})
    ).toBe('C');
  });

  it('honors the exact time thresholds', () => {
    // base scores 0 points (no boss, took damage, no score bonus)
    const base = {bossDead: false, tookDamage: true, stageScore: 0};
    // 0.45 grants 2 points (still C, needs >= 3)
    expect(computeStageRank({...base, timeLeft: 0, timeLimit: 1.45})).toBe('C');
    expect(computeStageRank({...base, timeLeft: 0, timeLimit: 1.4499})).toBe('C');
    // 0.25 grants 1 point, 0.2499 grants none — both stay C
    expect(computeStageRank({...base, timeLeft: 0, timeLimit: 1.25})).toBe('C');
    expect(computeStageRank({...base, timeLeft: 0, timeLimit: 1.2499})).toBe('C');
  });

  it('honors the exact score thresholds', () => {
    const base = {bossDead: false, tookDamage: true, timeLeft: 0, timeLimit: 1};
    // 6000 grants 2 points → C; 5999 grants none → C
    expect(computeStageRank({...base, stageScore: 6000})).toBe('C');
    expect(computeStageRank({...base, stageScore: 5999})).toBe('C');
    // 3200 grants 1 point → C
    expect(computeStageRank({...base, stageScore: 3200})).toBe('C');
    expect(computeStageRank({...base, stageScore: 3199})).toBe('C');
  });

  it('crosses into B at exactly 3 points', () => {
    // no boss, damaged, 2 time points + 1 score point = 3
    expect(
      computeStageRank({bossDead: false, tookDamage: true, timeLeft: 0.45, timeLimit: 1, stageScore: 3200})
    ).toBe('B');
  });
});

describe('mergeStageRecord', () => {
  it('creates a first record and marks it improved', () => {
    const {record, improved} = mergeStageRecord(undefined, 'B', 1000);
    expect(improved).toBe(true);
    expect(record).toEqual({rank: 'B', score: 1000});
  });

  it('keeps the better rank and max score', () => {
    const {record, improved} = mergeStageRecord({rank: 'C', score: 2000}, 'B', 1500);
    expect(improved).toBe(true);
    expect(record).toEqual({rank: 'B', score: 2000});
  });

  it('keeps the stored rank when the new clear ranks lower', () => {
    const {record, improved} = mergeStageRecord({rank: 'A', score: 5000}, 'B', 4000);
    expect(improved).toBe(false);
    expect(record).toEqual({rank: 'A', score: 5000});
  });

  it('updates on a higher score alone, keeping the stored rank', () => {
    const {record, improved} = mergeStageRecord({rank: 'A', score: 4000}, 'B', 6000);
    expect(improved).toBe(true);
    expect(record).toEqual({rank: 'A', score: 6000});
  });

  it('reports no improvement for an identical worse-or-equal clear', () => {
    const {improved, record} = mergeStageRecord({rank: 'A', score: 5000}, 'A', 5000);
    expect(improved).toBe(false);
    expect(record).toEqual({rank: 'A', score: 5000});
    expect(mergeStageRecord({rank: 'S', score: 9000}, 'A', 100).improved).toBe(false);
  });
});
