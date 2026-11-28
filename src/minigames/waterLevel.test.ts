import { describe, expect, it } from 'vitest';
import { allGreen, DRAIN_MS, FILL_MS, step, WILT_BELOW, type PlantState } from './waterLevel';

const dry: PlantState = { level: 0, green: false };

describe('step', () => {
  it('fills over FILL_MS while watering', () => {
    expect(step(dry, FILL_MS / 2, true).level).toBeCloseTo(0.5);
  });

  it('turns green when full and never overfills', () => {
    const full = step({ level: 0.9, green: false }, FILL_MS, true);
    expect(full).toEqual({ level: 1, green: true });
  });

  it('drains over DRAIN_MS when not watered, down to empty', () => {
    expect(step({ level: 1, green: true }, DRAIN_MS / 2, false).level).toBeCloseTo(0.5);
    expect(step({ level: 0.1, green: false }, DRAIN_MS, false).level).toBe(0);
  });

  it('stays green while draining until it drops below the wilt level', () => {
    const justAbove = step({ level: 1, green: true }, (1 - WILT_BELOW) * DRAIN_MS - 100, false);
    expect(justAbove.green).toBe(true);
    expect(step(justAbove, 200, false).green).toBe(false);
  });

  it('a half-watered plant is not green yet', () => {
    expect(step(dry, FILL_MS / 2, true).green).toBe(false);
  });
});

describe('a steady player always finishes', () => {
  it('watering the six plants in turn turns them all green at once', () => {
    const MOVE_MS = 1000;
    const TICK = 16;
    let plants = Array.from({ length: 6 }, () => dry);
    let elapsed = 0;

    const tick = (watered: number) => {
      plants = plants.map((p, i) => step(p, TICK, i === watered));
      elapsed += TICK;
    };

    for (let round = 0; round < 3 && !allGreen(plants); round++) {
      for (let target = 0; target < plants.length && !allGreen(plants); target++) {
        for (let t = 0; t < MOVE_MS; t += TICK) tick(-1);
        while (plants[target].level < 1) tick(target);
      }
    }

    expect(allGreen(plants)).toBe(true);
    expect(elapsed).toBeLessThan(20_000);
  });
});
