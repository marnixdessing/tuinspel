import type { MinigameKey } from '../config/rounds';
import type { MinigameClass } from './Minigame';
import { Harvest } from './Harvest';
import { Placeholder } from './Placeholder';
import { Tree } from './Tree';
import { Water } from './Water';

export const MINIGAMES: Record<MinigameKey, MinigameClass> = {
  water: Water,
  harvest: Harvest,
  feeder: Placeholder,
  tree: Tree,
};
