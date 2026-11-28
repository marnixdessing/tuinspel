// Sieving progress is measured in "pixels of dragging". Shaking the phone is
// converted to the same unit, so both inputs fill the same bar.
export const SIEVE_WORK = 2400;
export const SHAKE_THRESHOLD = 6;
const SHAKE_TO_PIXELS = 1;

export function sieveProgress(progress: number, amount: number): number {
  return Math.min(1, progress + Math.max(0, amount) / SIEVE_WORK);
}

// Acceleration without gravity, in m/s². Small movements don't count.
export function shakeAmount(x: number, y: number, z: number): number {
  const strength = Math.hypot(x, y, z) - SHAKE_THRESHOLD;
  return strength > 0 ? strength * SHAKE_TO_PIXELS : 0;
}
