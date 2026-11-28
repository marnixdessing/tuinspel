import type { ColorMap } from '../gfx/paletteSwap';
import { BLOSSOM } from './assets';
import { PALETTE } from './palette';

export const SEASONS = ['zomer', 'herfst', 'winter', 'lente'] as const;
export type Season = (typeof SEASONS)[number];

export interface SeasonLook {
  swap: ColorMap;
  ground: string;
}

export const SEASON_LOOK: Record<Season, SeasonLook> = {
  zomer: {
    swap: {},
    ground: PALETTE.grass,
  },
  herfst: {
    swap: {
      [PALETTE.grass]: '#D3A35B',
      [PALETTE.grassLight]: '#F0C77E',
      [PALETTE.grassDark]: '#C35A2B',
      [PALETTE.leaf]: '#B8462E',
    },
    ground: '#D3A35B',
  },
  winter: {
    swap: {
      [PALETTE.grass]: PALETTE.snow,
      [PALETTE.grassLight]: PALETTE.white,
      [PALETTE.grassDark]: '#5E8A72',
      [PALETTE.leaf]: '#5E8A72',
    },
    ground: PALETTE.snow,
  },
  lente: {
    swap: {
      [PALETTE.grass]: '#94D46E',
      [PALETTE.grassLight]: BLOSSOM,
    },
    ground: '#94D46E',
  },
};

export function tilesKey(season: Season): string {
  return `tiles-${season}`;
}

// Drawn sprites also get a recoloured copy per season, e.g. a snowy shed roof.
export function spriteKey(key: string, season: Season): string {
  return `${key}-${season}`;
}
