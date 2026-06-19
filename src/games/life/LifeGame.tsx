import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import GameShell from '../../components/GameShell';
import { Slider, ColorPicker, Toggle, Select } from '../../components/Controls';
import { useInterval } from '../../hooks/useInterval';
import { buildGrid, createGrid, randomGrid, step, countAlive, gridsEqual, type Grid, type Pattern } from './logic';

const ACCENT = '#3bc9ff';
const BOARD_W = 540;
const BOARD_H = 380;

type Settings = {
  cellSize: number;
  speed: number;
  density: number;
  aliveColor: string;
  boardColor: string;
  wrap: boolean;
  showGrid: boolean;
  pattern: Pattern;
};

const DEFAULTS: Settings = {
  cellSize: 14,
  speed: 12,
  density: 28,
  aliveColor: '#3bc9ff',
  boardColor: '#0a0f1a',
  wrap: true,
  showGrid: true,
  pattern: 'random',
};

export default function LifeGame() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [running, setRunning] = useState(false);
  const [generation, setGeneration] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const drawnCellsRef = useRef<Set<string>>(new Set());

  const cols = Math.floor(BOARD_W / settings.cellSize);
  const rows = Math.floor(BOARD_H / settings.cellSize);

  const [grid, setGrid] = useState<Grid>(() => buildGrid(cols, rows, DEFAULTS.pattern, DEFAULTS.density));

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  useEffect(() => {
    setGrid((prev) => {
      const scaledGrid = createGrid(cols, rows).map((row, y) => row.map((_, x) => prev[y]?.[x] ?? false));
      
      // If pattern is random, fill new cells randomly
      if (settings.pattern === 'random') {
        const density = settings.density / 100;
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            if (scaledGrid[y][x] === false) {
              scaledGrid[y][x] = Math.random() < density;
            }
          }
        }
      }
      
      return scaledGrid;
    });
  }, [cols, rows, settings.pattern, settings.density]);

  const alive = useMemo(() => countAlive(grid), [grid]);

  const advanceGrid = useCallback(
    (g: Grid) => {
      const next = step(g, settings.wrap);
      if (gridsEqual(g, next)) return g;
      setGeneration((n) => n + 1);
      return next;
    },
    [settings.wrap],
  );

  const delay = running ? Math.round(1000 / settings.speed) : null;
  useInterval(() => {
    setGrid(advanceGrid);
  }, delay);

  const stepOnce = () => {
    setGrid(advanceGrid);
  };

  const randomize = () => {
    setRunning(false);
    setGeneration(0);
    setGrid(randomGrid(cols, rows, settings.density / 100));
  };

  const clear = () => {
    setRunning(false);
    setGeneration(0);
    setGrid(createGrid(cols, rows));
  };

  const applyPattern = (pattern: Pattern) => {
    set('pattern', pattern);
    setRunning(false);
    setGeneration(0);
    setGrid(buildGrid(cols, rows, pattern, settings.density));
  };

  const getCellCoords = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor(((clientX - rect.left) * (canvas.width / rect.width)) / settings.cellSize);
      const y = Math.floor(((clientY - rect.top) * (canvas.height / rect.height)) / settings.cellSize);
      if (x < 0 || y < 0 || x >= cols || y >= rows) return null;
      return { x, y };
    },
    [cols, rows, settings.cellSize],
  );

  const toggleCell = useCallback(
    (coords: { x: number; y: number }) => {
      const key = `${coords.x},${coords.y}`;
      if (drawnCellsRef.current.has(key)) return;
      drawnCellsRef.current.add(key);

      setGrid((g) => {
        const copy = g.map((row) => row.slice());
        copy[coords.y][coords.x] = !copy[coords.y][coords.x];
        return copy;
      });
    },
    [],
  );

  const handleMouseDown = useCallback(
    (e: MouseEvent<HTMLCanvasElement>) => {
      isDrawingRef.current = true;
      drawnCellsRef.current.clear();
      const coords = getCellCoords(e.clientX, e.clientY);
      if (coords) toggleCell(coords);
    },
    [getCellCoords, toggleCell],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      const coords = getCellCoords(e.clientX, e.clientY);
      if (coords) toggleCell(coords);
    },
    [getCellCoords, toggleCell],
  );

  const handleMouseUp = useCallback(() => {
    isDrawingRef.current = false;
    drawnCellsRef.current.clear();
  }, []);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const cs = settings.cellSize;
    const w = cols * cs;
    const h = rows * cs;

    ctx.fillStyle = settings.boardColor;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = settings.aliveColor;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (grid[y]?.[x]) ctx.fillRect(x * cs + 0.5, y * cs + 0.5, cs - 1, cs - 1);
      }
    }

    if (settings.showGrid && cs >= 9) {
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= cols; x++) {
        ctx.moveTo(x * cs, 0);
        ctx.lineTo(x * cs, h);
      }
      for (let y = 0; y <= rows; y++) {
        ctx.moveTo(0, y * cs);
        ctx.lineTo(w, y * cs);
      }
      ctx.stroke();
    }
  }, [grid, settings, cols, rows]);

  const toolbar = (
    <>
      <div className="stat">
        <span className="stat__label">Поколение</span>
        <span className="stat__value">{generation}</span>
      </div>
      <div className="stat">
        <span className="stat__label">Живых</span>
        <span className="stat__value">{alive}</span>
      </div>
      <button className={`btn ${running ? '' : 'btn--accent'}`} onClick={() => setRunning((r) => !r)}>
        {running ? 'Пауза' : 'Старт'}
      </button>
      <button className="btn btn--ghost" onClick={stepOnce} disabled={running}>
        Шаг
      </button>
      <button className="btn btn--ghost" onClick={randomize}>
        Случайно
      </button>
      <button className="btn btn--ghost" onClick={clear}>
        Очистить
      </button>
    </>
  );

  const controls = (
    <>
      <Slider label="Размер клетки" value={settings.cellSize} min={6} max={26} unit="px" onChange={(v) => set('cellSize', v)} />
      <Slider label="Скорость" value={settings.speed} min={1} max={30} unit="/с" onChange={(v) => set('speed', v)} />
      <Slider label="Плотность" value={settings.density} min={5} max={70} unit="%" onChange={(v) => set('density', v)} />
      <Select
        label="Старт. заполнение"
        value={settings.pattern}
        onChange={applyPattern}
        options={[
          { value: 'random', label: 'Случайно' },
          { value: 'empty', label: 'Пусто' },
          { value: 'glider', label: 'Глайдер' },
        ]}
      />
      <ColorPicker label="Цвет клеток" value={settings.aliveColor} onChange={(v) => set('aliveColor', v)} />
      <ColorPicker label="Фон поля" value={settings.boardColor} onChange={(v) => set('boardColor', v)} />
      <Toggle label="Зациклить края" checked={settings.wrap} onChange={(v) => set('wrap', v)} />
      <Toggle label="Показывать сетку" checked={settings.showGrid} onChange={(v) => set('showGrid', v)} />
    </>
  );

  return (
    <GameShell
      title="Жизнь"
      subtitle="Game of Life"
      accent={ACCENT}
      toolbar={toolbar}
      settings={controls}
      hint="Клик по полю — оживить/убить. Зажимай и тащи для рисования"
    >
      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          width={cols * settings.cellSize}
          height={rows * settings.cellSize}
          className="canvas canvas--clickable"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
    </GameShell>
  );
}
