import {STAGE_RANKS, type GameSettings, type StageRank} from './types';
import {LEVELS} from './levels';

export const STAGE_RECORDS_KEY = 'fellowship_bros_stage_records';
export const GAME_SETTINGS_KEY = 'fellowship_bros_settings';

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  showRunePreview: false,
  sfxEnabled: true,
  musicEnabled: true,
  screenShake: true,
  weatherEnabled: true,
};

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
      if (Number.isNaN(idx) || !Number.isInteger(idx) || idx < 0 || idx >= LEVELS.length) continue;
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

export function clearStageRecords(): void {
  try {
    localStorage.removeItem(STAGE_RECORDS_KEY);
  } catch {
    // ignore storage failure
  }
}

export function loadGameSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(GAME_SETTINGS_KEY);
    if (!raw) return {...DEFAULT_GAME_SETTINGS};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {...DEFAULT_GAME_SETTINGS};
    const v = parsed as Partial<Record<keyof GameSettings, unknown>>;
    return {
      showRunePreview: typeof v.showRunePreview === 'boolean' ? v.showRunePreview : DEFAULT_GAME_SETTINGS.showRunePreview,
      sfxEnabled: typeof v.sfxEnabled === 'boolean' ? v.sfxEnabled : DEFAULT_GAME_SETTINGS.sfxEnabled,
      musicEnabled: typeof v.musicEnabled === 'boolean' ? v.musicEnabled : DEFAULT_GAME_SETTINGS.musicEnabled,
      screenShake: typeof v.screenShake === 'boolean' ? v.screenShake : DEFAULT_GAME_SETTINGS.screenShake,
      weatherEnabled: typeof v.weatherEnabled === 'boolean' ? v.weatherEnabled : DEFAULT_GAME_SETTINGS.weatherEnabled,
    };
  } catch {
    return {...DEFAULT_GAME_SETTINGS};
  }
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(GAME_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage failure
  }
}
