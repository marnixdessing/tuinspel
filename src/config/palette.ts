// Colours sampled from the Kenney Tiny Farm tilesheet. Generated sprites only
// use these, so they match the pack; season swaps map these to new colours.
export const PALETTE = {
  outline: '#3F2631',
  grass: '#84C669',
  grassDark: '#4E974C',
  grassLight: '#C6E58D',
  leaf: '#479F4A',
  soil: '#EAA56C',
  soilLight: '#FEC99C',
  soilDark: '#CF8254',
  wood: '#BD6C4A',
  woodDark: '#B86542',
  barkDark: '#763B36',
  cream: '#FDD6B4',
  red: '#C34B35',
  redDark: '#AA2C23',
  pink: '#F28462',
  orange: '#E38628',
  yellow: '#FDBE53',
  stone: '#C0CBDC',
  stoneDark: '#8B9BB4',
  steel: '#52607C',
  water: '#99D8F8',
  waterDark: '#79A7E8',
  white: '#FFFFFF',
  snow: '#EBEFF8',
} as const;

export type PaletteName = keyof typeof PALETTE;
