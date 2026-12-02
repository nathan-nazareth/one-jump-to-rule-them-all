import {beforeEach, describe, expect, it, vi} from 'vitest';
import {loadStageRecords, loadStageRanks, STAGE_RECORDS_KEY} from './storage';

type Store = Record<string, string>;

function stubStorage(store: Store = {}) {
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
  });
  return store;
}

describe('loadStageRecords', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns empty when no data is stored', () => {
    stubStorage();
    expect(loadStageRecords()).toEqual({});
    expect(loadStageRanks()).toEqual({});
  });

  it('returns empty when localStorage access throws', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {},
    });
    expect(loadStageRecords()).toEqual({});
  });

  it('returns empty for corrupt JSON', () => {
    stubStorage({[STAGE_RECORDS_KEY]: '{not json'});
    expect(loadStageRecords()).toEqual({});
  });

  it('returns empty for non-object JSON', () => {
    stubStorage({[STAGE_RECORDS_KEY]: '[1,2,3]'});
    expect(loadStageRecords()).toEqual({});
    stubStorage({[STAGE_RECORDS_KEY]: '"nope"'});
    expect(loadStageRecords()).toEqual({});
    stubStorage({[STAGE_RECORDS_KEY]: 'null'});
    expect(loadStageRecords()).toEqual({});
  });

  it('keeps only valid records', () => {
    const data = {
      '0': {score: 12000, rank: 'S'},
      '1': {score: 300, rank: 'B'},
      '2': {score: 'nope', rank: 'A'},
      '3': {rank: 'A'},
      '4': {score: 100, rank: 'X'},
      '5': 'garbage',
      '6': null,
      notanumber: {score: 1, rank: 'S'},
      '-1': {score: 1, rank: 'S'},
      '2.5': {score: 1, rank: 'S'},
    };
    stubStorage({[STAGE_RECORDS_KEY]: JSON.stringify(data)});
    expect(loadStageRecords()).toEqual({
      0: {score: 12000, rank: 'S'},
      1: {score: 300, rank: 'B'},
    });
  });

  it('loadStageRanks projects ranks only', () => {
    stubStorage({
      [STAGE_RECORDS_KEY]: JSON.stringify({
        '0': {score: 12000, rank: 'S'},
        '5': {score: 100, rank: 'C'},
      }),
    });
    expect(loadStageRanks()).toEqual({0: 'S', 5: 'C'});
  });
});
