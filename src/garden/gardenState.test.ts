import { describe, expect, it } from 'vitest';
import { finalLook, gardenLook, titleLook } from './gardenState';

describe('gardenLook', () => {
  it.each([
    [0, false, { season: 'zomer', moestuin: 'dry', feeder: false, tree: 'full' }],
    [0, true, { season: 'zomer', moestuin: 'green', feeder: false, tree: 'full' }],
    [1, false, { season: 'herfst', moestuin: 'corn', feeder: false, tree: 'full' }],
    [1, true, { season: 'herfst', moestuin: 'empty', feeder: false, tree: 'full' }],
    [2, false, { season: 'winter', moestuin: 'empty', feeder: false, tree: 'full' }],
    [2, true, { season: 'winter', moestuin: 'empty', feeder: true, tree: 'full' }],
    [3, false, { season: 'lente', moestuin: 'seedlings', feeder: true, tree: 'full' }],
    [3, true, { season: 'lente', moestuin: 'seedlings', feeder: true, tree: 'stump' }],
  ] as const)('round %i, after=%s', (round, after, look) => {
    expect(gardenLook(round, after)).toEqual(look);
  });

  it('the title shows the garden before the first round', () => {
    expect(titleLook()).toEqual(gardenLook(0, false));
  });

  it('the final screen shows the garden after the last round', () => {
    expect(finalLook()).toEqual(gardenLook(3, true));
  });
});
