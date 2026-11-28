export type ColorMap = Record<string, string>;

export function hexToRgb(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

export function swapColors(pixels: Uint8ClampedArray, map: ColorMap): Uint8ClampedArray<ArrayBuffer> {
  const lookup = new Map<number, number>();
  for (const [from, to] of Object.entries(map)) lookup.set(hexToRgb(from), hexToRgb(to));

  const out = new Uint8ClampedArray(pixels);
  for (let i = 0; i < out.length; i += 4) {
    if (out[i + 3] === 0) continue;
    const to = lookup.get((out[i] << 16) | (out[i + 1] << 8) | out[i + 2]);
    if (to === undefined) continue;
    out[i] = (to >> 16) & 0xff;
    out[i + 1] = (to >> 8) & 0xff;
    out[i + 2] = to & 0xff;
  }
  return out;
}
