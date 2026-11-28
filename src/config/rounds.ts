import type { Season } from './seasons';

export type MinigameKey = 'water' | 'harvest' | 'feeder' | 'tree';

export interface RoundConfig {
  season: Season;
  minigame: MinigameKey;
  // The number shown on the end screen: which present to open after this round.
  present: number;
}

export const ROUNDS: RoundConfig[] = [
  { season: 'zomer', minigame: 'water', present: 1 },
  { season: 'herfst', minigame: 'harvest', present: 2 },
  { season: 'winter', minigame: 'feeder', present: 3 },
  { season: 'lente', minigame: 'tree', present: 4 },
];
