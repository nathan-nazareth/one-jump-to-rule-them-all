import {STAGE_RANKS, type StageRank} from './types';

export const STAGE_RECORDS_KEY = 'fellowship_bros_stage_records';

export interface StageRecord {
  score: number;
  rank: StageRank;
}

const VALID_RANKS: ReadonlySet<string> = new Set<StageRank>(STAGE_RANKS);

function isStageRecord(value: unknown): value is StageRecord {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as {score?: unknown; rank?: unknown};
  return typeof v.score === 'number' && typeof v.rank === 'string' && VALID_RANKS.has(v.rank);
}

/**
 * Reads persisted per-stage records from localStorage, tolerating missing,
 * corrupt, or malformed data by returning only the entries that validate.
 */
export function loadStageRecords(): Record<number, StageRecord> {
  try {
    const raw = localStorage.getItem(STAGE_RECORDS_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};
    const out: Record<number, StageRecord> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const idx = Number(k);
      if (Number.isNaN(idx) || !Number.isInteger(idx) || idx < 0) continue;
      if (isStageRecord(v)) out[idx] = v;
    }
    return out;
  } catch {
    return {};
  }
}

/** Rank-only view of {@link loadStageRecords} for UI display. */
export function loadStageRanks(): Record<number, StageRank> {
  const records = loadStageRecords();
  const out: Record<number, StageRank> = {};
  for (const [idx, record] of Object.entries(records)) {
    out[Number(idx)] = record.rank;
  }
  return out;
}

/** Persists per-stage records; failures (quota, privacy mode) are ignored. */
export function saveStageRecords(records: Record<number, StageRecord>): void {
  try {
    localStorage.setItem(STAGE_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // ignore storage failure
  }
}
