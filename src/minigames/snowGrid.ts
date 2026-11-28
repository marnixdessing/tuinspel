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
}

export function createSnowGrid(area: Area, cols: number, rows: number): SnowGrid {
  return { area, cols, rows, cleared: new Array(cols * rows).fill(false) };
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
