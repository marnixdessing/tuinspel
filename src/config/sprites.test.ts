import { describe, expect, it } from 'vitest';
import { pixelSprite } from '../gfx/pixelSprite';
import { SPRITE_COLORS, SPRITES } from './sprites';

describe('SPRITES', () => {
  it.each(Object.entries(SPRITES))('%s is a valid pixel grid', (_, rows) => {
    expect(() => pixelSprite(rows, SPRITE_COLORS)).not.toThrow();
  });
});
