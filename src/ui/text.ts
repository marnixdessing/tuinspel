import type Phaser from 'phaser';

export const FONT_KEY = 'Pixelify';
export const FONT = `"${FONT_KEY}", sans-serif`;
export const INK = '#3F2631';
export const PAPER = '#FEC99C';

// The canvas is scaled up to fit the phone, so text is rendered at a higher
// resolution to stay sharp.
const TEXT_RESOLUTION = 4;

export function textStyle(size: number, color = INK, extra: Phaser.Types.GameObjects.Text.TextStyle = {}) {
  return { fontFamily: FONT, fontSize: `${size}px`, color, resolution: TEXT_RESOLUTION, ...extra };
}
