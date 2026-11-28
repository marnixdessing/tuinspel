export const FILL_MS = 1500;
export const DRAIN_MS = 30_000;
export const WILT_BELOW = 0.35;

export interface PlantState {
  level: number;
  green: boolean;
}

// A plant perks up when its water is full and only wilts again once it has
// dried below WILT_BELOW, so the player has time to water the others.
export function step(state: PlantState, deltaMs: number, watering: boolean): PlantState {
  const level = watering
    ? Math.min(1, state.level + deltaMs / FILL_MS)
    : Math.max(0, state.level - deltaMs / DRAIN_MS);
  const green = level >= 1 ? true : level < WILT_BELOW ? false : state.green;
  return { level, green };
}

export function allGreen(plants: PlantState[]): boolean {
  return plants.every((p) => p.green);
}
