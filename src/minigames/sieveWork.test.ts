import { describe, expect, it } from 'vitest';
import { SHAKE_THRESHOLD, shakeAmount, SIEVE_WORK, sieveProgress } from './sieveWork';

describe('sieveProgress', () => {
  it('grows with the amount of sieving', () => {
    expect(sieveProgress(0, SIEVE_WORK / 4)).toBeCloseTo(0.25);
  });

  it('stops at done', () => {
    expect(sieveProgress(0.9, SIEVE_WORK)).toBe(1);
  });

  it('never goes back', () => {
    expect(sieveProgress(0.5, -100)).toBe(0.5);
  });

  it('can be finished by dragging alone', () => {
    let progress = 0;
    let swipes = 0;
    while (progress < 1 && swipes < 100) {
      progress = sieveProgress(progress, 180);
      swipes++;
    }
    expect(progress).toBe(1);
    expect(swipes).toBeLessThanOrEqual(20);
  });
});

describe('shakeAmount', () => {
  it('ignores a phone held still or moved gently', () => {
    expect(shakeAmount(0, 0, 0)).toBe(0);
    expect(shakeAmount(1, 1, 0)).toBe(0);
  });

  it('counts a real shake', () => {
    expect(shakeAmount(SHAKE_THRESHOLD + 10, 0, 0)).toBeGreaterThan(0);
  });

  it('a few seconds of shaking finishes the sieve', () => {
    let progress = 0;
    for (let event = 0; event < 60 * 4; event++) progress = sieveProgress(progress, shakeAmount(18, 4, 2));
    expect(progress).toBe(1);
  });
});
