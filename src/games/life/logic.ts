export type Grid = boolean[][];

export function createGrid(cols: number, rows: number, fill = false): Grid {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => fill));
}

export function randomGrid(cols: number, rows: number, density: number): Grid {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => Math.random() < density),
  );
}

export function step(grid: Grid, wrap: boolean): Grid {
  const rows = grid.length;
  const cols = grid[0].length;
  const next = createGrid(cols, rows);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let neighbours = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          let ny = y + dy;
          let nx = x + dx;
          if (wrap) {
            ny = (ny + rows) % rows;
            nx = (nx + cols) % cols;
          } else if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) {
            continue;
          }
          if (grid[ny][nx]) neighbours++;
        }
      }
      next[y][x] = grid[y][x] ? neighbours === 2 || neighbours === 3 : neighbours === 3;
    }
  }
  return next;
}

export function countAlive(grid: Grid): number {
  let total = 0;
  for (const row of grid) for (const cell of row) if (cell) total++;
  return total;
}

export function gridsEqual(a: Grid, b: Grid): boolean {
  if (a.length !== b.length) return false;
  for (let y = 0; y < a.length; y++) {
    const rowA = a[y];
    const rowB = b[y];
    if (rowA.length !== rowB.length) return false;
    for (let x = 0; x < rowA.length; x++) {
      if (rowA[x] !== rowB[x]) return false;
    }
  }
  return true;
}

export type Pattern = 'random' | 'empty' | 'glider';

export function buildGrid(cols: number, rows: number, pattern: Pattern, density: number): Grid {
  if (pattern === 'empty') return createGrid(cols, rows);
  if (pattern === 'glider') {
    const grid = createGrid(cols, rows);
    const cells = [
      [1, 0],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ];
    for (const [x, y] of cells) {
      if (y + 2 < rows && x + 2 < cols) grid[y + 2][x + 2] = true;
    }
    return grid;
  }
  return randomGrid(cols, rows, density / 100);
}
