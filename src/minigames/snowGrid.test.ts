import { describe, expect, it } from 'vitest';
import { clearedFraction, createSnowGrid, wipe, wipeLine } from './snowGrid';

const area = { x: 100, y: 200, width: 100, height: 100 };

describe('snowGrid', () => {
  it('starts fully covered', () => {
    expect(clearedFraction(createSnowGrid(area, 10, 10))).toBe(0);
  });

  it('clears the cells whose centre is within the brush', () => {
    const grid = createSnowGrid(area, 10, 10);
    wipe(grid, 105, 205, 1);
    expect(clearedFraction(grid)).toBeCloseTo(1 / 100);
  });

  it('does not count a cell twice', () => {
    const grid = createSnowGrid(area, 10, 10);
    wipe(grid, 150, 250, 12);
    const once = clearedFraction(grid);
    wipe(grid, 150, 250, 12);
    expect(clearedFraction(grid)).toBe(once);
  });

  it('ignores wipes far outside the area', () => {
    const grid = createSnowGrid(area, 10, 10);
    wipe(grid, 0, 0, 20);
    expect(clearedFraction(grid)).toBe(0);
  });

  it('a big enough brush clears everything', () => {
    const grid = createSnowGrid(area, 10, 10);
    wipe(grid, 150, 250, 100);
    expect(clearedFraction(grid)).toBe(1);
  });

  it('wipes along a line, so a fast swipe leaves no gaps', () => {
    const grid = createSnowGrid(area, 10, 10);
    wipeLine(grid, 100, 205, 200, 205, 6);
    expect(clearedFraction(grid)).toBeCloseTo(10 / 100);
  });
});
