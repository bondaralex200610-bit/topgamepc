export type Obstacle = { x: number; width: number; height: number };

export const GROUND_H = 56;
export const DINO_X = 64;
export const DINO_W = 34;
export const DINO_H = 44;

export function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function makeObstacle(canvasW: number): Obstacle {
  const height = 26 + Math.floor(Math.random() * 30);
  const width = 16 + Math.floor(Math.random() * 16);
  return { x: canvasW + 80, width, height };
}
