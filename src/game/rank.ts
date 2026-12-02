import {RANK_VALUE, type StageRank} from './types';
import type {StageRecord} from './storage';

export interface StageRankInput {
  bossDead: boolean;
  tookDamage: boolean;
  /** timeLeft / timeLimit, clamped to [0, 1] by the caller's math below. */
  timeRatio: number;
  stageScore: number;
}

/**
 * Maps stage-clear performance to a mastery rank.
 * Points: boss kill 3, no damage 3, time remaining up to 2, score up to 2.
 * S >= 8, A >= 5, B >= 3, else C.
 */
export function computeStageRank({bossDead, tookDamage, timeRatio, stageScore}: StageRankInput): StageRank {
  let rankScore = 0;
  if (bossDead) rankScore += 3;
  if (!tookDamage) rankScore += 3;
  if (timeRatio >= 0.45) rankScore += 2;
  else if (timeRatio >= 0.25) rankScore += 1;
  if (stageScore >= 6000) rankScore += 2;
  else if (stageScore >= 3200) rankScore += 1;

  return rankScore >= 8 ? 'S' : rankScore >= 5 ? 'A' : rankScore >= 3 ? 'B' : 'C';
}

/**
 * Merges a fresh clear with the stored record: rank keeps whichever is
 * better, score keeps the maximum. Returns whether the stored record
 * improved (and should be persisted).
 */
export function mergeStageRecord(
  prev: StageRecord | undefined,
  rank: StageRank,
  stageScore: number
): {record: StageRecord; improved: boolean} {
  const betterRank = !prev || RANK_VALUE[rank] > RANK_VALUE[prev.rank];
  const betterScore = !prev || stageScore > prev.score;
  const improved = betterRank || betterScore;
  const record: StageRecord = {
    rank: betterRank ? rank : prev!.rank,
    score: Math.max(stageScore, prev?.score ?? 0),
  };
  return {record, improved};
}
