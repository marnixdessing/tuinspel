export const HOLES = 6;

// The deer walks to a planted bulb and eats it, then hops to the next one,
// until it has eaten a few or gets chased off.
export const DEER_WALK_MS = 1000;
export const DEER_EAT_MS = 1200;
export const DEER_HOP_MS = 500;
export const BULBS_PER_VISIT = 3;

// Time between two visits: short at first, longer the longer the round takes,
// so it always gets done.
const DELAY_START_MS = 1000;
const DELAY_END_MS = 8000;
const DELAY_STEADY_UNTIL_MS = 10_000;
const DELAY_EASE_MS = 35_000;

export function deerDelay(elapsedMs: number): number {
  const t = Math.min(1, Math.max(0, elapsedMs - DELAY_STEADY_UNTIL_MS) / DELAY_EASE_MS);
  return DELAY_START_MS + (DELAY_END_MS - DELAY_START_MS) * t;
}

// A random hole with a bulb in it, or null if there is nothing to eat.
export function chooseTarget(planted: boolean[], random: () => number): number | null {
  const full = planted.flatMap((p, i) => (p ? [i] : []));
  return full.length === 0 ? null : full[Math.floor(random() * full.length)];
}

export function allPlanted(planted: boolean[]): boolean {
  return planted.every(Boolean);
}
