import { describe, expect, it } from 'vitest';
import {
  BRUSH_RADIUS,
  CLEAR_ENOUGH,
  clearedFraction,
  cover,
  createSnowGrid,
  GRID_COLS,
  GRID_ROWS,
  SNOW_AREA,
  snowfall,
  snowfallPerSecond,
  wipe,
  wipeLine,
} from './snowGrid';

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

describe('snowfall', () => {
  const seeded = (seed: number) => () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32;
    return seed / 2 ** 32;
  };

  it('falls fast at first and slower the longer the round takes', () => {
    expect(snowfallPerSecond(30_000)).toBeLessThan(snowfallPerSecond(10_000));
    expect(snowfallPerSecond(10_000)).toBeLessThanOrEqual(snowfallPerSecond(0));
    expect(snowfallPerSecond(10 * 60_000)).toBeGreaterThan(0);
  });

  it('only lands on cleared cells', () => {
    const grid = createSnowGrid(area, 10, 10);
    expect(snowfall(grid, 5000, 0, seeded(1))).toEqual([]);
  });

  it('covers cleared cells again over time', () => {
    const grid = createSnowGrid(area, 10, 10);
    wipe(grid, 150, 250, 100);
    const hits = snowfall(grid, 2000, 0, seeded(2));
    expect(hits.length).toBeGreaterThan(0);
    hits.forEach((i) => cover(grid, i));
    expect(clearedFraction(grid)).toBeLessThan(1);
  });
});

// A player who keeps swiping across the row with the most snow left.
function play(swipeMs: number, limitMs: number): number | null {
  const grid = createSnowGrid(SNOW_AREA, GRID_COLS, GRID_ROWS);
  const random = (() => {
    let seed = 42;
    return () => {
      seed = (seed * 1664525 + 1013904223) % 2 ** 32;
      return seed / 2 ** 32;
    };
  })();
  const rowHeight = SNOW_AREA.height / GRID_ROWS;
  let elapsed = 0;
  while (elapsed < limitMs) {
    let best = 0;
    let bestCovered = -1;
    for (let row = 0; row < GRID_ROWS; row++) {
      const covered = grid.cleared.slice(row * GRID_COLS, (row + 1) * GRID_COLS).filter((c) => !c).length;
      if (covered > bestCovered) [best, bestCovered] = [row, covered];
    }
    const y = SNOW_AREA.y + (best + 0.5) * rowHeight;
    wipeLine(grid, SNOW_AREA.x, y, SNOW_AREA.x + SNOW_AREA.width, y, BRUSH_RADIUS);
    snowfall(grid, swipeMs, elapsed, random).forEach((i) => cover(grid, i));
    elapsed += swipeMs;
    if (clearedFraction(grid) >= CLEAR_ENOUGH) return elapsed;
  }
  return null;
}

describe('the snow round', () => {
  it('needs most of the patch cleared', () => {
    expect(CLEAR_ENOUGH).toBeGreaterThanOrEqual(0.9);
  });

  it('cannot be cleared in the first 10 seconds, even swiping very fast', () => {
    expect(play(200, 10_000)).toBeNull();
  });

  it('a steady swiper always gets there', () => {
    const done = play(500, 5 * 60_000);
    expect(done).not.toBeNull();
    expect(done!).toBeLessThan(30_000);
  });
});
