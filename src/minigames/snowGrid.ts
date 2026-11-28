// Tracks which part of the marked area has been wiped clear, on a coarse grid
// instead of reading pixels back from the snow texture.
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SnowGrid {
  area: Area;
  cols: number;
  rows: number;
  cleared: boolean[];
  // Fraction of a snowflake carried over between frames.
  pendingFlakes: number;
}

export const SNOW_AREA: Area = { x: 50, y: 300, width: 220, height: 170 };
export const GRID_COLS = 11;
export const GRID_ROWS = 9;
export const BRUSH_RADIUS = 20;
export const CLEAR_ENOUGH = 0.9;

// Snow keeps falling on the patch: hard at first, lighter the longer the round
// takes, so it always gets done.
const SNOWFALL_START = 60;
const SNOWFALL_END = 3;
const SNOWFALL_STEADY_UNTIL_MS = 10_000;
const SNOWFALL_EASE_MS = 30_000;

export function createSnowGrid(area: Area, cols: number, rows: number): SnowGrid {
  return { area, cols, rows, cleared: new Array(cols * rows).fill(false), pendingFlakes: 0 };
}

export function wipe(grid: SnowGrid, x: number, y: number, radius: number): void {
  const { area, cols, rows } = grid;
  const cellW = area.width / cols;
  const cellH = area.height / rows;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = area.x + (col + 0.5) * cellW;
      const cy = area.y + (row + 0.5) * cellH;
      if (Math.hypot(cx - x, cy - y) <= radius) grid.cleared[row * cols + col] = true;
    }
  }
}

export function wipeLine(grid: SnowGrid, x1: number, y1: number, x2: number, y2: number, radius: number): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (radius / 2)));
  for (let i = 0; i <= steps; i++) {
    wipe(grid, x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps, radius);
  }
}

export function clearedFraction(grid: SnowGrid): number {
  return grid.cleared.filter(Boolean).length / grid.cleared.length;
}

// Flakes landing per second, spread over the whole grid.
export function snowfallPerSecond(elapsedMs: number): number {
  const t = Math.min(1, Math.max(0, elapsedMs - SNOWFALL_STEADY_UNTIL_MS) / SNOWFALL_EASE_MS);
  return SNOWFALL_START + (SNOWFALL_END - SNOWFALL_START) * t;
}

// Returns the cleared cells that a flake lands on during this frame. The
// caller covers them (after the flake has visibly landed).
export function snowfall(grid: SnowGrid, deltaMs: number, elapsedMs: number, random: () => number): number[] {
  grid.pendingFlakes += (snowfallPerSecond(elapsedMs) * deltaMs) / 1000;
  const hits: number[] = [];
  while (grid.pendingFlakes >= 1) {
    grid.pendingFlakes--;
    const cell = Math.floor(random() * grid.cleared.length);
    if (grid.cleared[cell] && !hits.includes(cell)) hits.push(cell);
  }
  return hits;
}

export function cover(grid: SnowGrid, cell: number): void {
  grid.cleared[cell] = false;
}

export function cellCenter(grid: SnowGrid, cell: number): { x: number; y: number } {
  const { area, cols, rows } = grid;
  return {
    x: area.x + ((cell % cols) + 0.5) * (area.width / cols),
    y: area.y + (Math.floor(cell / cols) + 0.5) * (area.height / rows),
  };
}
