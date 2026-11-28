export const PLANTS = 12;
export const RIPE = 8;

// true = ripe. Shuffled with Fisher-Yates so the unripe plants end up in different spots each time.
export function harvestField(random: () => number): boolean[] {
  const field = Array.from({ length: PLANTS }, (_, i) => i < RIPE);
  for (let i = field.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [field[i], field[j]] = [field[j], field[i]];
  }
  return field;
}
