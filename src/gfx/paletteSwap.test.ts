import { describe, expect, it } from 'vitest';
import { hexToRgb, swapColors } from './paletteSwap';

describe('hexToRgb', () => {
  it('parses a hex colour', () => {
    expect(hexToRgb('#84C669')).toBe(0x84c669);
    expect(hexToRgb('3f2631')).toBe(0x3f2631);
  });
});

describe('swapColors', () => {
  const green = [0x84, 0xc6, 0x69, 255];
  const outline = [0x3f, 0x26, 0x31, 255];
  const clear = [0x84, 0xc6, 0x69, 0];

  it('replaces exact matches and leaves the rest alone', () => {
    const pixels = new Uint8ClampedArray([...green, ...outline, ...clear]);
    const out = swapColors(pixels, { '#84C669': '#FFFFFF' });
    expect([...out]).toEqual([255, 255, 255, 255, ...outline, ...clear]);
  });

  it('does not change the input', () => {
    const pixels = new Uint8ClampedArray(green);
    swapColors(pixels, { '#84C669': '#FFFFFF' });
    expect([...pixels]).toEqual(green);
  });

  it('does not match near colours', () => {
    const near = [0x84, 0xc6, 0x6a, 255];
    const out = swapColors(new Uint8ClampedArray(near), { '#84C669': '#FFFFFF' });
    expect([...out]).toEqual(near);
  });

  it('swaps all colours in one pass, so chains do not cascade', () => {
    const out = swapColors(new Uint8ClampedArray(green), { '#84C669': '#3F2631', '#3F2631': '#000000' });
    expect([...out]).toEqual(outline);
  });
});
