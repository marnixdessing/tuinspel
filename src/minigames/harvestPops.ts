export const PLOTS = 6;
export const MAX_UP = 2;
export const UNRIPE_CHANCE = 0.25;
export const MAX_UNRIPE_STREAK = 2;

export interface Pop {
  plot: number;
  ripe: boolean;
}

// Picks a free plot for the next corn to pop up in, or null while enough are
// already up. After a few unripe ones in a row the next is always ripe.
export function choosePop(occupied: boolean[], unripeStreak: number, random: () => number): Pop | null {
  const free = occupied.flatMap((up, i) => (up ? [] : [i]));
  if (occupied.length - free.length >= MAX_UP || free.length === 0) return null;
  const plot = free[Math.floor(random() * free.length)];
  const ripe = unripeStreak >= MAX_UNRIPE_STREAK || random() >= UNRIPE_CHANCE;
  return { plot, ripe };
}
