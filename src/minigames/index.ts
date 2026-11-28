import type { MinigameKey } from '../config/rounds';
import type { MinigameClass } from './Minigame';
import { Placeholder } from './Placeholder';

export const MINIGAMES: Record<MinigameKey, MinigameClass> = {
  water: Placeholder,
  harvest: Placeholder,
  feeder: Placeholder,
  tree: Placeholder,
};
