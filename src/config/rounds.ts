import { PASSWORDS_ENABLED } from './features';
import type { Spot } from './garden';
import type { Season } from './seasons';

// Every minigame, in story order. The menu after the story lists them like this.
export const MINIGAME_KEYS = ['water', 'harvest', 'bulbs', 'sieve', 'feeder', 'tree'] as const;
export type MinigameKey = (typeof MINIGAME_KEYS)[number];

export interface RoundConfig {
  season: Season;
  // Played one after the other; Marko introduces each one after the first.
  minigames: MinigameKey[];
  // Where in the garden the minigames happen.
  spot: Spot;
}

export const ROUNDS: RoundConfig[] = [
  { season: 'zomer', minigames: ['water'], spot: 'moestuin' },
  { season: 'herfst', minigames: ['harvest', 'bulbs'], spot: 'moestuin' },
  { season: 'winter', minigames: ['feeder'], spot: 'schuurtje' },
  { season: 'lente', minigames: ['tree'], spot: 'tree' },
];

// One of these, found in the presents, starts the next round. Any of them
// works after any round, so the presents can be opened in any order.
export const PASSWORDS: string[] = PASSWORDS_ENABLED ? ['multitool', 'winter', 'bloembol'] : [];

// Season and spot for a minigame played on its own from the menu.
export const FREE_PLAY: Record<MinigameKey, { season: Season; spot: Spot }> = {
  water: { season: 'zomer', spot: 'moestuin' },
  harvest: { season: 'herfst', spot: 'moestuin' },
  bulbs: { season: 'herfst', spot: 'moestuin' },
  sieve: { season: 'herfst', spot: 'moestuin' },
  feeder: { season: 'winter', spot: 'schuurtje' },
  tree: { season: 'lente', spot: 'tree' },
};
