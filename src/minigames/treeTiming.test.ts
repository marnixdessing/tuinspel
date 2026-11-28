import { describe, expect, it } from 'vitest';
import { BASE_ZONE, isHit, markerAt, MAX_ZONE, zoneWidth } from './treeTiming';

describe('markerAt', () => {
  it('slides from 0 to 1 and back within one period', () => {
    expect(markerAt(0, 1000)).toBe(0);
    expect(markerAt(250, 1000)).toBeCloseTo(0.5);
    expect(markerAt(500, 1000)).toBeCloseTo(1);
    expect(markerAt(750, 1000)).toBeCloseTo(0.5);
    expect(markerAt(1000, 1000)).toBeCloseTo(0);
  });
});

describe('zoneWidth', () => {
  it('stays the same for the first miss', () => {
    expect(zoneWidth(0)).toBe(BASE_ZONE);
    expect(zoneWidth(1)).toBe(BASE_ZONE);
  });

  it('gets wider after every 2 misses', () => {
    expect(zoneWidth(2)).toBeGreaterThan(zoneWidth(1));
    expect(zoneWidth(4)).toBeGreaterThan(zoneWidth(2));
  });

  it('is capped, and the cap always leaves room to hit', () => {
    expect(zoneWidth(100)).toBe(MAX_ZONE);
    expect(MAX_ZONE).toBeLessThanOrEqual(1);
  });
});

describe('isHit', () => {
  it('hits inside the zone, edges included', () => {
    expect(isHit(0.5, 0.5, 0.2)).toBe(true);
    expect(isHit(0.4, 0.5, 0.2)).toBe(true);
    expect(isHit(0.6, 0.5, 0.2)).toBe(true);
  });

  it('misses outside the zone', () => {
    expect(isHit(0.39, 0.5, 0.2)).toBe(false);
    expect(isHit(0.61, 0.5, 0.2)).toBe(false);
  });
});
