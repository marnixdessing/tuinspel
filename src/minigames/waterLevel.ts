export const FILL_MS = 1500;
export const WILT_BELOW = 0.35;

// How long a full plant takes to dry out completely. It starts so fast that
// six plants can't be kept green at once, then slows down the longer the
// round goes on, so the game gets easier instead of ending in failure.
const DRAIN_START_MS = 6000;
const DRAIN_STEADY_UNTIL_MS = 20_000;
const DRAIN_SLOWDOWN = 0.4;

export function drainMs(elapsedMs: number): number {
  return DRAIN_START_MS + Math.max(0, elapsedMs - DRAIN_STEADY_UNTIL_MS) * DRAIN_SLOWDOWN;
}

export interface PlantState {
  level: number;
  green: boolean;
}

// A plant perks up when its water is full and wilts again once it has dried
// below WILT_BELOW; then it has to be filled up completely again.
export function step(state: PlantState, deltaMs: number, watering: boolean, elapsedMs: number): PlantState {
  const level = watering
    ? Math.min(1, state.level + deltaMs / FILL_MS)
    : Math.max(0, state.level - deltaMs / drainMs(elapsedMs));
  const green = level >= 1 ? true : level < WILT_BELOW ? false : state.green;
  return { level, green };
}

export function allGreen(plants: PlantState[]): boolean {
  return plants.every((p) => p.green);
}
