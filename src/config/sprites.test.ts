import { describe, expect, it } from 'vitest';
import { pixelSprite } from '../gfx/pixelSprite';
import { SPRITE_COLORS, SPRITES } from './sprites';

describe('SPRITES', () => {
  it.each(Object.entries(SPRITES))('%s is a valid pixel grid', (_, rows) => {
    expect(() => pixelSprite(rows, SPRITE_COLORS)).not.toThrow();
  });

  it('has the bulb round sprites', () => {
    expect(Object.keys(SPRITES)).toEqual(expect.arrayContaining(['deer-1', 'deer-2', 'bulb', 'tulip', 'mound']));
  });
});
