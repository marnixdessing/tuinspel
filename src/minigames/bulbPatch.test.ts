import { describe, expect, it } from 'vitest';
import {
  allPlanted,
  BULBS_PER_VISIT,
  chooseTarget,
  DEER_EAT_MS,
  DEER_HOP_MS,
  DEER_WALK_MS,
  deerDelay,
  HOLES,
} from './bulbPatch';

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 2 ** 32;
  return seed / 2 ** 32;
};

describe('bulbPatch', () => {
  it('the deer comes often at first and less the longer the round takes', () => {
    let last = 0;
    for (let t = 0; t <= 120_000; t += 1000) {
      expect(deerDelay(t)).toBeGreaterThanOrEqual(last);
      last = deerDelay(t);
    }
    expect(deerDelay(120_000)).toBeGreaterThan(deerDelay(0) * 3);
  });

  it('the deer only goes for planted bulbs', () => {
    const random = seeded(3);
    const planted = [false, true, false, false, true, false];
    for (let i = 0; i < 50; i++) expect([1, 4]).toContain(chooseTarget(planted, random));
  });

  it('the deer has nothing to eat in an empty patch', () => {
    expect(chooseTarget(new Array(HOLES).fill(false), seeded(1))).toBeNull();
  });

  it('is done when every hole has a bulb', () => {
    expect(allPlanted(new Array(HOLES).fill(true))).toBe(true);
    expect(allPlanted([true, true, true, true, true, false])).toBe(false);
  });
});

// A player who plants a bulb every `plantMs` and chases off every `chaseEvery`th
// deer as soon as it arrives (0: never). Steps through time in 50 ms ticks.
function play(plantMs: number, chaseEvery: number, limitMs: number): number | null {
  const random = seeded(7);
  const planted = new Array(HOLES).fill(false);
  let nextPlant = plantMs;
  let deerAt = deerDelay(0);
  let visits = 0;
  let deer: { target: number; eatsAt: number; eaten: number } | null = null;

  for (let t = 0; t < limitMs; t += 50) {
    if (t >= nextPlant) {
      const hole = planted.indexOf(false);
      if (hole >= 0) planted[hole] = true;
      nextPlant = t + plantMs;
    }
    if (allPlanted(planted)) return t;

    if (!deer && t >= deerAt) {
      const target = chooseTarget(planted, random);
      if (target === null) {
        deerAt = t + 500;
      } else {
        visits++;
        if (chaseEvery > 0 && visits % chaseEvery === 0) {
          deerAt = t + DEER_WALK_MS + deerDelay(t + DEER_WALK_MS);
        } else {
          deer = { target, eatsAt: t + DEER_WALK_MS + DEER_EAT_MS, eaten: 0 };
        }
      }
    }
    if (deer && t >= deer.eatsAt) {
      if (planted[deer.target]) {
        planted[deer.target] = false;
        deer.eaten++;
      }
      const next = chooseTarget(planted, random);
      if (deer.eaten >= BULBS_PER_VISIT || next === null) {
        deer = null;
        deerAt = t + deerDelay(t);
      } else {
        deer = { ...deer, target: next, eatsAt: t + DEER_HOP_MS + DEER_EAT_MS };
      }
    }
  }
  return null;
}

describe('the bulb round', () => {
  it('chasing every deer gets it done quickly', () => {
    expect(play(1500, 1, 60_000)!).toBeLessThan(20_000);
  });

  it('chasing half the deer still gets there', () => {
    expect(play(1500, 2, 2 * 60_000)!).toBeLessThan(60_000);
  });

  it('ignoring the deer takes longer but always ends', () => {
    const ignoring = play(1500, 0, 5 * 60_000);
    expect(ignoring).not.toBeNull();
    expect(ignoring!).toBeLessThan(2 * 60_000);
    expect(ignoring!).toBeGreaterThan(play(1500, 1, 60_000)!);
  });
});
