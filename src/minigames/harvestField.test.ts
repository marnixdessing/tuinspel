import { describe, expect, it } from 'vitest';
import { harvestField } from './harvestField';

describe('harvestField', () => {
  it('has 12 plants of which 8 are ripe', () => {
    const field = harvestField(Math.random);
    expect(field).toHaveLength(12);
    expect(field.filter(Boolean)).toHaveLength(8);
  });

  it('places the unripe plants by the random source', () => {
    const first = harvestField(() => 0);
    const last = harvestField(() => 0.999);
    expect(first).not.toEqual(last);
    expect(first.filter(Boolean)).toHaveLength(8);
    expect(last.filter(Boolean)).toHaveLength(8);
  });
});
