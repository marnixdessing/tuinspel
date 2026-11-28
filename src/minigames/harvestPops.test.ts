import { describe, expect, it } from 'vitest';
import { choosePop, MAX_UP, MAX_UNRIPE_STREAK, PLOTS, UNRIPE_CHANCE } from './harvestPops';

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

const empty = () => new Array<boolean>(PLOTS).fill(false);

describe('choosePop', () => {
  it('never pops up in a plot that is already up', () => {
    const random = seeded(1);
    for (let i = 0; i < 500; i++) {
      const occupied = empty();
      occupied[i % PLOTS] = true;
      const pop = choosePop(occupied, 0, random);
      expect(pop).not.toBeNull();
      expect(occupied[pop!.plot]).toBe(false);
    }
  });

  it(`waits while ${MAX_UP} plants are up`, () => {
    const occupied = empty();
    for (let i = 0; i < MAX_UP; i++) occupied[i] = true;
    expect(choosePop(occupied, 0, Math.random)).toBeNull();
  });

  it('pops up mostly ripe corn', () => {
    const random = seeded(7);
    let unripe = 0;
    const draws = 5000;
    for (let i = 0; i < draws; i++) if (!choosePop(empty(), 0, random)!.ripe) unripe++;
    expect(unripe / draws).toBeGreaterThan(UNRIPE_CHANCE - 0.05);
    expect(unripe / draws).toBeLessThan(UNRIPE_CHANCE + 0.05);
  });

  it('always pops ripe corn after a streak of unripe ones', () => {
    const alwaysUnripe = () => 0;
    expect(choosePop(empty(), MAX_UNRIPE_STREAK, alwaysUnripe)!.ripe).toBe(true);
  });
});
