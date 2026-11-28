export type Spot = 'moestuin' | 'schuurtje' | 'tree';

// Where things stand in the garden, in game coordinates. A round zooms into
// its spot before the minigame starts.
export const SPOTS: Record<Spot, { x: number; y: number }> = {
  tree: { x: 62, y: 250 },
  schuurtje: { x: 226, y: 245 },
  moestuin: { x: 160, y: 348 },
};
