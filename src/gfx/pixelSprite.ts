import { hexToRgb } from './paletteSwap';

export interface PixelImage {
  width: number;
  height: number;
  pixels: Uint8ClampedArray<ArrayBuffer>;
}

// Each row is one line of pixels, each character a key into `colors`. A dot is transparent.
export function pixelSprite(rows: string[], colors: Record<string, string>): PixelImage {
  const width = rows[0]?.length ?? 0;
  const height = rows.length;
  const pixels = new Uint8ClampedArray(width * height * 4);

  rows.forEach((row, y) => {
    if (row.length !== width) throw new Error(`pixelSprite: row ${y} has ${row.length} pixels, expected ${width}`);
    [...row].forEach((key, x) => {
      if (key === '.') return;
      const hex = colors[key];
      if (hex === undefined) throw new Error(`pixelSprite: unknown colour key "${key}" in row ${y}`);
      const rgb = hexToRgb(hex);
      const i = (y * width + x) * 4;
      pixels[i] = (rgb >> 16) & 0xff;
      pixels[i + 1] = (rgb >> 8) & 0xff;
      pixels[i + 2] = rgb & 0xff;
      pixels[i + 3] = 255;
    });
  });

  return { width, height, pixels };
}
