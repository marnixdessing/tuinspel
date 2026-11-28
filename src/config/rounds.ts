import type { Spot } from './garden';
import type { Season } from './seasons';

export type MinigameKey = 'water' | 'harvest' | 'feeder' | 'tree';

export interface RoundConfig {
  season: Season;
  minigame: MinigameKey;
  // Where in the garden the minigame happens.
  spot: Spot;
  // The number shown on the end screen: which present to open after this round.
  present: number;
}

export const ROUNDS: RoundConfig[] = [
  { season: 'zomer', minigame: 'water', spot: 'moestuin', present: 1 },
  { season: 'herfst', minigame: 'harvest', spot: 'moestuin', present: 2 },
  { season: 'winter', minigame: 'feeder', spot: 'schuurtje', present: 3 },
  { season: 'lente', minigame: 'tree', spot: 'tree', present: 4 },
];
