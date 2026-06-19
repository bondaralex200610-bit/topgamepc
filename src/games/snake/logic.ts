export type Point = { x: number; y: number };
export type Direction = 'up' | 'down' | 'left' | 'right';
export type Status = 'idle' | 'running' | 'over';

export type SnakeState = {
  body: Point[];
  dir: Direction;
  food: Point;
  status: Status;
  score: number;
};

const DELTAS: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export function createSnake(size: number): SnakeState {
  const mid = Math.floor(size / 2);
  const body = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];
  return { body, dir: 'right', food: spawnFood(body, size), status: 'idle', score: 0 };
}

export function spawnFood(body: Point[], size: number): Point {
  const taken = new Set(body.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return body[0];
  return free[Math.floor(Math.random() * free.length)];
}

export function turn(current: Direction, requested: Direction): Direction {
  return OPPOSITE[current] === requested ? current : requested;
}

export function step(state: SnakeState, size: number, wrap: boolean): SnakeState {
  if (state.status !== 'running') return state;

  const delta = DELTAS[state.dir];
  let x = state.body[0].x + delta.x;
  let y = state.body[0].y + delta.y;

  if (wrap) {
    x = (x + size) % size;
    y = (y + size) % size;
  } else if (x < 0 || y < 0 || x >= size || y >= size) {
    return { ...state, status: 'over' };
  }

  const head: Point = { x, y };
  const ate = head.x === state.food.x && head.y === state.food.y;
  const collide = ate ? state.body : state.body.slice(0, -1);
  if (collide.some((p) => p.x === head.x && p.y === head.y)) {
    return { ...state, status: 'over' };
  }

  const body = [head, ...state.body];
  if (!ate) body.pop();

  return {
    ...state,
    body,
    food: ate ? spawnFood(body, size) : state.food,
    score: ate ? state.score + 1 : state.score,
  };
}
