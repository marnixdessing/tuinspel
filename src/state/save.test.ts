import { describe, expect, it } from 'vitest';
import {
  initialProgress,
  loadProgress,
  progressFromUrl,
  resetProgress,
  saveProgress,
  SAVE_KEY,
  type StorageLike,
} from './save';

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

const throwingStorage: StorageLike = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
};

describe('save', () => {
  it('starts at the intro when nothing is saved', () => {
    expect(loadProgress(memoryStorage())).toEqual({ version: 1, round: 0, phase: 'intro' });
  });

  it('loads what was saved', () => {
    const storage = memoryStorage();
    saveProgress(storage, { version: 1, round: 2, phase: 'end' });
    expect(loadProgress(storage)).toEqual({ version: 1, round: 2, phase: 'end' });
  });

  it.each([
    ['not json', '{oops'],
    ['wrong version', JSON.stringify({ version: 2, round: 1, phase: 'end' })],
    ['round out of range', JSON.stringify({ version: 1, round: 4, phase: 'end' })],
    ['negative round', JSON.stringify({ version: 1, round: -1, phase: 'end' })],
    ['fractional round', JSON.stringify({ version: 1, round: 1.5, phase: 'end' })],
    ['unknown phase', JSON.stringify({ version: 1, round: 1, phase: 'dancing' })],
    ['null', 'null'],
  ])('falls back to the start on corrupt data (%s)', (_name, raw) => {
    expect(loadProgress(memoryStorage({ [SAVE_KEY]: raw }))).toEqual(initialProgress());
  });

  it('reset clears the save', () => {
    const storage = memoryStorage();
    saveProgress(storage, { version: 1, round: 3, phase: 'done' });
    resetProgress(storage);
    expect(storage.data).toEqual({});
    expect(loadProgress(storage)).toEqual(initialProgress());
  });

  it('keeps working when storage is unavailable', () => {
    expect(loadProgress(throwingStorage)).toEqual(initialProgress());
    expect(() => saveProgress(throwingStorage, initialProgress())).not.toThrow();
    expect(() => resetProgress(throwingStorage)).not.toThrow();
  });
});

describe('progressFromUrl', () => {
  it('jumps to a round with ?round=N, counting from 1', () => {
    expect(progressFromUrl('?round=3')).toEqual({ version: 1, round: 2, phase: 'playing' });
  });

  it.each(['', '?foo=1', '?round=0', '?round=5', '?round=abc', '?round=1.5'])('ignores %j', (search) => {
    expect(progressFromUrl(search)).toBeNull();
  });
});
