import type { MinigameKey } from '../config/rounds';
import type { MinigameClass } from './Minigame';
import { Placeholder } from './Placeholder';
import { Water } from './Water';

export const MINIGAMES: Record<MinigameKey, MinigameClass> = {
  water: Water,
  harvest: Placeholder,
  feeder: Placeholder,
  tree: Placeholder,
};
