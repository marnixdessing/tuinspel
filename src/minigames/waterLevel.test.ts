import { describe, expect, it } from 'vitest';
import { FILL_MS, fill } from './waterLevel';

describe('fill', () => {
  it('fills a plot over FILL_MS while watering', () => {
    expect(fill(0, FILL_MS / 2)).toBeCloseTo(0.5);
    expect(fill(0.5, FILL_MS / 2)).toBeCloseTo(1);
  });

  it('never goes above full', () => {
    expect(fill(0.9, FILL_MS)).toBe(1);
  });

  it('never drains', () => {
    expect(fill(0.4, -100)).toBe(0.4);
  });
});
