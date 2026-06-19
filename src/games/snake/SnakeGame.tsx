import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import GameShell from '../../components/GameShell';
import { Slider, ColorPicker, Toggle } from '../../components/Controls';
import { useInterval } from '../../hooks/useInterval';
import { roundRect, shade } from '../../lib/draw';
import { createSnake, step, turn, type Direction, type SnakeState } from './logic';

const ACCENT = '#34e27a';
const CANVAS = 440;

type Settings = {
  size: number;
  speed: number;
  snakeColor: string;
  foodColor: string;
  boardColor: string;
  wrap: boolean;
  grid: boolean;
};

const DEFAULTS: Settings = {
  size: 18,
  speed: 9,
  snakeColor: '#34e27a',
  foodColor: '#ff5d73',
  boardColor: '#0b1016',
  wrap: true,
  grid: true,
};

const KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
  W: 'up',
  S: 'down',
  A: 'left',
  D: 'right',
};

export default function SnakeGame() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [state, setState] = useState<SnakeState>(() => createSnake(DEFAULTS.size));
  const dirRef = useRef<Direction>(state.dir);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  const reset = useCallback(
    (run: boolean) => {
      const fresh = createSnake(settings.size);
      dirRef.current = fresh.dir;
      setState(run ? { ...fresh, status: 'running' } : fresh);
    },
    [settings.size],
  );

  useEffect(() => {
    reset(false);
  }, [reset]);

  const start = () => {
    if (state.status === 'over') {
      reset(true);
    } else {
      setState((s) => ({ ...s, status: 'running' }));
    }
  };
  const pause = () => setState((s) => ({ ...s, status: 'idle' }));

  const delay = state.status === 'running' ? Math.round(1000 / settings.speed) : null;
  useInterval(() => {
    setState((s) => step({ ...s, dir: turn(s.dir, dirRef.current) }, settings.size, settings.wrap));
  }, delay);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const dir = KEYS[e.key];
      if (dir) {
        e.preventDefault();
        dirRef.current = turn(dirRef.current, dir);
        setState((s) => (s.status === 'idle' ? { ...s, status: 'running' } : s));
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        setState((s) =>
          s.status === 'over' ? s : { ...s, status: s.status === 'running' ? 'idle' : 'running' },
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onTouchStart = (e: TouchEvent<HTMLCanvasElement>) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < 24) return;
    const dir: Direction = absX > absY ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    dirRef.current = turn(dirRef.current, dir);
    setState((s) => (s.status === 'idle' ? { ...s, status: 'running' } : s));
  };

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const cell = CANVAS / settings.size;

    ctx.fillStyle = settings.boardColor;
    ctx.fillRect(0, 0, CANVAS, CANVAS);

    if (settings.grid) {
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < settings.size; i++) {
        ctx.moveTo(i * cell, 0);
        ctx.lineTo(i * cell, CANVAS);
        ctx.moveTo(0, i * cell);
        ctx.lineTo(CANVAS, i * cell);
      }
      ctx.stroke();
    }

    ctx.fillStyle = settings.foodColor;
    roundRect(ctx, state.food.x * cell + 2, state.food.y * cell + 2, cell - 4, cell - 4, cell * 0.35);
    ctx.fill();

    state.body.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? settings.snakeColor : shade(settings.snakeColor, -12 - Math.min(i * 3, 40));
      roundRect(ctx, p.x * cell + 1, p.y * cell + 1, cell - 2, cell - 2, cell * 0.28);
      ctx.fill();
    });
  }, [state, settings]);

  const toolbar = (
    <>
      <div className="stat">
        <span className="stat__label">Счёт</span>
        <span className="stat__value">{state.score}</span>
      </div>
      {state.status === 'running' ? (
        <button className="btn" onClick={pause}>
          Пауза
        </button>
      ) : (
        <button className="btn btn--accent" onClick={start}>
          {state.status === 'over' ? 'Заново' : 'Старт'}
        </button>
      )}
      <button className="btn btn--ghost" onClick={() => reset(false)}>
        Сброс
      </button>
    </>
  );

  const controls = (
    <>
      <Slider label="Размер поля" value={settings.size} min={10} max={30} unit=" кл." onChange={(v) => set('size', v)} />
      <Slider label="Скорость" value={settings.speed} min={3} max={20} onChange={(v) => set('speed', v)} />
      <ColorPicker label="Цвет змейки" value={settings.snakeColor} onChange={(v) => set('snakeColor', v)} />
      <ColorPicker label="Цвет еды" value={settings.foodColor} onChange={(v) => set('foodColor', v)} />
      <ColorPicker label="Фон поля" value={settings.boardColor} onChange={(v) => set('boardColor', v)} />
      <Toggle label="Сквозь стены" checked={settings.wrap} onChange={(v) => set('wrap', v)} />
      <Toggle label="Показывать сетку" checked={settings.grid} onChange={(v) => set('grid', v)} />
    </>
  );

  return (
    <GameShell
      title="Змейка"
      subtitle="Snake"
      accent={ACCENT}
      toolbar={toolbar}
      settings={controls}
      hint="Стрелки, WASD или свайп по полю · пробел — пауза"
    >
      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          width={CANVAS}
          height={CANVAS}
          className="canvas canvas--swipe"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        />
        {state.status !== 'running' && (
          <div className="overlay">
            <p className="overlay__title">{state.status === 'over' ? 'Игра окончена' : 'Готов?'}</p>
            <p className="overlay__text">
              {state.status === 'over' ? `Финальный счёт: ${state.score}` : 'Нажми «Старт» или стрелку'}
            </p>
          </div>
        )}
      </div>
    </GameShell>
  );
}