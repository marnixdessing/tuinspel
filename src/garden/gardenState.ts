import { ROUNDS } from '../config/rounds';
import type { Season } from '../config/seasons';

export type Moestuin = 'dry' | 'green' | 'corn' | 'planted' | 'empty' | 'tulips';

export interface GardenLook {
  season: Season;
  moestuin: Moestuin;
  feeder: boolean;
  tree: 'full' | 'stump';
}

const MOESTUIN: Record<Season, [before: Moestuin, after: Moestuin]> = {
  zomer: ['dry', 'green'],
  herfst: ['corn', 'planted'],
  winter: ['empty', 'empty'],
  lente: ['tulips', 'tulips'],
};

// What the garden looks like before or after a round, so it shows what the
// player has already done: watered, harvested and planted, feeder hung, tree
// down.
export function gardenLook(round: number, after: boolean): GardenLook {
  const { season } = ROUNDS[round];
  const winter = ROUNDS.findIndex((r) => r.season === 'winter');
  const lente = ROUNDS.findIndex((r) => r.season === 'lente');
  return {
    season,
    moestuin: MOESTUIN[season][after ? 1 : 0],
    feeder: round > winter || (round === winter && after),
    tree: round === lente && after ? 'stump' : 'full',
  };
}

export function titleLook(): GardenLook {
  return gardenLook(0, false);
}

export function finalLook(): GardenLook {
  return gardenLook(ROUNDS.length - 1, true);
}
