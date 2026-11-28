import type { ColorMap } from '../gfx/paletteSwap';
import { PALETTE } from './palette';

export const SEASONS = ['zomer', 'herfst', 'winter', 'lente'] as const;
export type Season = (typeof SEASONS)[number];

export interface SeasonLook {
  swap: ColorMap;
  ground: string;
  tint: number;
}

export const SEASON_LOOK: Record<Season, SeasonLook> = {
  zomer: {
    swap: {},
    ground: PALETTE.grass,
    tint: 0xffffff,
  },
  herfst: {
    swap: {
      [PALETTE.grass]: '#D3A35B',
      [PALETTE.grassLight]: '#F0C77E',
      [PALETTE.grassDark]: '#C35A2B',
      [PALETTE.leaf]: '#B8462E',
    },
    ground: '#D3A35B',
    tint: 0xfff0dc,
  },
  winter: {
    swap: {
      [PALETTE.grass]: PALETTE.snow,
      [PALETTE.grassLight]: PALETTE.white,
      [PALETTE.grassDark]: '#5E8A72',
      [PALETTE.leaf]: '#5E8A72',
    },
    ground: PALETTE.snow,
    tint: 0xe4ecff,
  },
  lente: {
    swap: {
      [PALETTE.grass]: '#94D46E',
      [PALETTE.grassLight]: '#F6C3D8',
    },
    ground: '#94D46E',
    tint: 0xffffff,
  },
};

export function tilesKey(season: Season): string {
  return `tiles-${season}`;
}
