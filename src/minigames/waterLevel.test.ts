import { describe, expect, it } from 'vitest';
import { allGreen, drainMs, FILL_MS, step, WILT_BELOW, type PlantState } from './waterLevel';

const dry: PlantState = { level: 0, green: false };
const TICK = 16;

describe('drainMs', () => {
  it('starts fast and gets slower the longer the round takes', () => {
    expect(drainMs(60_000)).toBeGreaterThan(drainMs(30_000));
    expect(drainMs(30_000)).toBeGreaterThanOrEqual(drainMs(0));
  });

  it('never stops draining', () => {
    expect(Number.isFinite(drainMs(10 * 60_000))).toBe(true);
  });
});

describe('step', () => {
  it('fills over FILL_MS while watering', () => {
    expect(step(dry, FILL_MS / 2, true, 0).level).toBeCloseTo(0.5);
  });

  it('turns green only when full', () => {
    expect(step(dry, FILL_MS / 2, true, 0).green).toBe(false);
    expect(step({ level: 0.9, green: false }, FILL_MS, true, 0)).toEqual({ level: 1, green: true });
  });

  it('drains faster early in the round than later', () => {
    const early = step({ level: 1, green: true }, 1000, false, 0).level;
    const late = step({ level: 1, green: true }, 1000, false, 90_000).level;
    expect(early).toBeLessThan(late);
  });

  it('a plant that ran too low needs to be filled up completely again', () => {
    let plant = step({ level: WILT_BELOW + 0.01, green: true }, 2000, false, 0);
    expect(plant.green).toBe(false);
    plant = step(plant, FILL_MS * 0.5, true, 0);
    expect(plant.level).toBeGreaterThan(WILT_BELOW);
    expect(plant.green).toBe(false);
    plant = step(plant, FILL_MS, true, 0);
    expect(plant.green).toBe(true);
  });
});

type Strategy = (plants: PlantState[], current: number) => number;

// Simulates a player. Returns the time all six were green, or null if not within limitMs.
function play(strategy: Strategy, moveMs: number, limitMs: number): number | null {
  let plants = Array.from({ length: 6 }, () => dry);
  let elapsed = 0;
  let target = 0;
  let moving = moveMs;
  while (elapsed < limitMs) {
    plants = plants.map((p, i) => step(p, TICK, moving <= 0 && i === target, elapsed));
    elapsed += TICK;
    if (allGreen(plants)) return elapsed;
    if (moving > 0) {
      moving -= TICK;
      continue;
    }
    if (plants[target].level >= 1) {
      const next = strategy(plants, target);
      if (next !== target) {
        target = next;
        moving = moveMs;
      }
    }
  }
  return null;
}

const roundRobin: Strategy = (_plants, current) => (current + 1) % 6;
const lowestFirst: Strategy = (plants) => plants.reduce((low, p, i) => (p.level < plants[low].level ? i : low), 0);
const notGreenFirst: Strategy = (plants, current) => {
  const waiting = plants.map((p, i) => ({ p, i })).filter(({ p, i }) => !p.green && i !== current);
  return waiting.length ? waiting.sort((a, b) => a.p.level - b.p.level)[0].i : lowestFirst(plants, current);
};

describe('the round', () => {
  it.each([
    ['round robin', roundRobin],
    ['lowest first', lowestFirst],
    ['not-green first', notGreenFirst],
  ])('cannot be finished in the first 30 seconds, even instantly switching plants (%s)', (_name, strategy) => {
    expect(play(strategy, 0, 30_000)).toBeNull();
  });

  it.each([
    ['round robin', roundRobin],
    ['lowest first', lowestFirst],
    ['not-green first', notGreenFirst],
  ])('a steady player always finishes in the end (%s)', (_name, strategy) => {
    const done = play(strategy, 1000, 5 * 60_000);
    expect(done).not.toBeNull();
    expect(done!).toBeLessThan(120_000);
  });
});
