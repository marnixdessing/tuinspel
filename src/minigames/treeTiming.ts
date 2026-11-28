export const BASE_ZONE = 0.22;
export const ZONE_STEP = 0.1;
export const MAX_ZONE = 0.6;
export const HITS_NEEDED = 3;

// Position of the marker on the bar (0 = left, 1 = right), going back and forth once per period.
export function markerAt(timeMs: number, periodMs: number): number {
  const t = (timeMs % periodMs) / periodMs;
  return t < 0.5 ? t * 2 : 2 - t * 2;
}

// Every two misses the green zone grows, so the tree always comes down.
export function zoneWidth(misses: number): number {
  return Math.min(MAX_ZONE, BASE_ZONE + Math.floor(misses / 2) * ZONE_STEP);
}

export function isHit(marker: number, zoneCenter: number, width: number): boolean {
  return Math.abs(marker - zoneCenter) <= width / 2 + 1e-9;
}
