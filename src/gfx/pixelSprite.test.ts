import { describe, expect, it } from 'vitest';
import { pixelSprite } from './pixelSprite';

describe('pixelSprite', () => {
  const colors = { a: '#FF0000', b: '#00FF00' };

  it('turns rows of palette keys into RGBA pixels', () => {
    const sprite = pixelSprite(['a.', '.b'], colors);
    expect(sprite.width).toBe(2);
    expect(sprite.height).toBe(2);
    expect([...sprite.pixels]).toEqual([255, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 255, 0, 255]);
  });

  it('rejects rows of different widths', () => {
    expect(() => pixelSprite(['aa', 'a'], colors)).toThrow(/row 1/);
  });

  it('rejects unknown keys', () => {
    expect(() => pixelSprite(['az'], colors)).toThrow(/"z"/);
  });
});
