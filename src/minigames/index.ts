import type { MinigameKey } from '../config/rounds';
import { Feeder } from './Feeder';
import { Harvest } from './Harvest';
import type { MinigameClass } from './Minigame';
import { Sieve } from './Sieve';
import { Tree } from './Tree';
import { Water } from './Water';

export const MINIGAMES: Record<MinigameKey, MinigameClass> = {
  water: Water,
  harvest: Harvest,
  sieve: Sieve,
  feeder: Feeder,
  tree: Tree,
};
