export const FILL_MS = 1500;

export function fill(level: number, deltaMs: number): number {
  return Math.min(1, level + Math.max(0, deltaMs) / FILL_MS);
}
