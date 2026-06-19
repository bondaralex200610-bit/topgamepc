import { useCallback, useEffect, useRef, useState } from 'react';
import GameShell from '../../components/GameShell';
import { Slider, ColorPicker } from '../../components/Controls';
import { useRaf } from '../../hooks/useRaf';
import { roundRect } from '../../lib/draw';
import {
  makeObstacle,
  rectsOverlap,
  type Obstacle,
  GROUND_H,
  DINO_X,
  DINO_W,
  DINO_H,
} from './logic';

const ACCENT = '#ff9a3d';
const W = 600;
const H = 240;
const GROUND_Y = H - GROUND_H;
const REST_Y = GROUND_Y - DINO_H;

type Status = 'idle' | 'running' | 'paused' | 'over';

type Settings = {
  speed: number;
  jump: number;
  gravity: number;
  gap: number;
  dinoColor: string;
  obstacleColor: string;
  skyColor: string;
  groundColor: string;
};

const DEFAULTS: Settings = {
  speed: 240,
  jump: 560,
  gravity: 1600,
  gap: 360,
  dinoColor: '#ff9a3d',
  obstacleColor: '#48d39a',
  skyColor: '#0b1220',
  groundColor: '#46557a',
};

export default function DinoGame() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [status, setStatus] = useState<Status>('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef<Status>('idle');

  const dinoYRef = useRef(REST_Y);
  const dinoVYRef = useRef(0);
  const onGroundRef = useRef(true);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const speedRef = useRef(DEFAULTS.speed);
  const spawnDistRef = useRef(DEFAULTS.gap);
  const scoreRef = useRef(0);
  const scoreUiRef = useRef(0);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = settings.skyColor;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 32);
    ctx.lineTo(W, GROUND_Y - 32);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    const horizonOffset = (scoreRef.current * 0.15) % 60;
    for (let x = -horizonOffset; x < W; x += 60) {
      ctx.fillRect(x, GROUND_Y - 30, 12, 2);
    }

    ctx.strokeStyle = settings.groundColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 0.5);
    ctx.lineTo(W, GROUND_Y + 0.5);
    ctx.stroke();

    ctx.fillStyle = settings.groundColor;
    const offset = (scoreRef.current * 9) % 44;
    for (let x = -offset; x < W; x += 44) {
      ctx.fillRect(x, GROUND_Y + 14, 8, 2);
    }

    ctx.fillStyle = settings.obstacleColor;
    for (const o of obstaclesRef.current) {
      roundRect(ctx, o.x, GROUND_Y - o.height, o.width, o.height, 3);
      ctx.fill();
    }

    const x = DINO_X;
    const y = dinoYRef.current;
    ctx.fillStyle = settings.dinoColor;
    roundRect(ctx, x - 6, y + 16, 11, 8, 3);
    ctx.fill();
    roundRect(ctx, x, y + 12, 26, 24, 6);
    ctx.fill();
    roundRect(ctx, x + 16, y, 18, 18, 6);
    ctx.fill();

    const swing = onGroundRef.current ? Math.floor(scoreRef.current * 1.2) % 2 : 0;
    roundRect(ctx, x + 4, y + 34, 6, 8 - swing * 2, 2);
    ctx.fill();
    roundRect(ctx, x + 16, y + 34, 6, 6 + swing * 2, 2);
    ctx.fill();

    ctx.fillStyle = settings.skyColor;
    ctx.fillRect(x + 27, y + 5, 3, 3);
  }, [settings]);

  const resetWorld = useCallback(() => {
    dinoYRef.current = REST_Y;
    dinoVYRef.current = 0;
    onGroundRef.current = true;
    obstaclesRef.current = [];
    speedRef.current = settings.speed;
    spawnDistRef.current = settings.gap;
    scoreRef.current = 0;
    scoreUiRef.current = 0;
    setScore(0);
  }, [settings.speed, settings.gap]);

  const startRun = useCallback(() => {
    resetWorld();
    setStatus('running');
  }, [resetWorld]);

  const togglePause = useCallback(() => {
    if (statusRef.current === 'running') {
      setStatus('paused');
    } else if (statusRef.current === 'paused') {
      setStatus('running');
    }
  }, []);

  const jump = useCallback(() => {
    if (statusRef.current !== 'running') {
      if (statusRef.current === 'paused') {
        togglePause();
        return;
      } else {
        startRun();
        return;
      }
    }
    if (onGroundRef.current) {
      dinoVYRef.current = -settings.jump;
      onGroundRef.current = false;
    }
  }, [startRun, togglePause, settings.jump]);

  const tick = (dtMs: number) => {
    const dt = dtMs / 1000;

    dinoVYRef.current += settings.gravity * dt;
    dinoYRef.current += dinoVYRef.current * dt;
    if (dinoYRef.current >= REST_Y) {
      dinoYRef.current = REST_Y;
      dinoVYRef.current = 0;
      onGroundRef.current = true;
    } else {
      onGroundRef.current = false;
    }

    speedRef.current += 6 * dt;
    const speed = speedRef.current;

    const obs = obstaclesRef.current;
    for (const o of obs) o.x -= speed * dt;
    while (obs.length && obs[0].x + obs[0].width < 0) obs.shift();

    spawnDistRef.current -= speed * dt;
    if (spawnDistRef.current <= 0) {
      obs.push(makeObstacle(W));
      spawnDistRef.current = settings.gap * (1.1 + Math.random() * 0.35);
    }

    scoreRef.current += speed * dt * 0.02;

    const y = dinoYRef.current;
    for (const o of obs) {
      if (rectsOverlap(DINO_X, y, DINO_W, DINO_H, o.x, GROUND_Y - o.height, o.width, o.height)) {
        const final = Math.floor(scoreRef.current);
        setScore(final);
        setBest((b) => Math.max(b, final));
        setStatus('over');
        return;
      }
    }

    draw();

    scoreUiRef.current += dtMs;
    if (scoreUiRef.current >= 100) {
      scoreUiRef.current = 0;
      setScore(Math.floor(scoreRef.current));
    }
  };

  useRaf(tick, status === 'running');

  useEffect(() => {
    if (status !== 'running') draw();
  }, [status, draw]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jump]);

  const toolbar = (
    <>
      <div className="stat">
        <span className="stat__label">Очки</span>
        <span className="stat__value">{score}</span>
      </div>
      <div className="stat">
        <span className="stat__label">Рекорд</span>
        <span className="stat__value">{best}</span>
      </div>
      {status === 'running' ? (
        <>
          <button className="btn btn--ghost" onClick={togglePause}>
            Пауза
          </button>
          <button className="btn btn--ghost" onClick={startRun}>
            Заново
          </button>
        </>
      ) : status === 'paused' ? (
        <>
          <button className="btn btn--accent" onClick={togglePause}>
            Продолжить
          </button>
          <button className="btn btn--ghost" onClick={startRun}>
            Заново
          </button>
        </>
      ) : (
        <button className="btn btn--accent" onClick={startRun}>
          {status === 'over' ? 'Заново' : 'Старт'}
        </button>
      )}
    </>
  );

  const controls = (
    <>
      <Slider label="Скорость" value={settings.speed} min={150} max={500} step={10} onChange={(v) => set('speed', v)} />
      <Slider label="Сила прыжка" value={settings.jump} min={380} max={780} step={10} onChange={(v) => set('jump', v)} />
      <Slider label="Гравитация" value={settings.gravity} min={900} max={2600} step={50} onChange={(v) => set('gravity', v)} />
      <Slider label="Дистанция" value={settings.gap} min={220} max={560} step={10} unit="px" onChange={(v) => set('gap', v)} />
      <ColorPicker label="Цвет динозавра" value={settings.dinoColor} onChange={(v) => set('dinoColor', v)} />
      <ColorPicker label="Цвет кактусов" value={settings.obstacleColor} onChange={(v) => set('obstacleColor', v)} />
      <ColorPicker label="Небо" value={settings.skyColor} onChange={(v) => set('skyColor', v)} />
      <ColorPicker label="Земля" value={settings.groundColor} onChange={(v) => set('groundColor', v)} />
    </>
  );

  return (
    <GameShell
      title="Динозавр"
      subtitle="Dino Run"
      accent={ACCENT}
      toolbar={toolbar}
      settings={controls}
      hint="Пробел, ↑ или клик по полю — прыжок"
    >
      <div className="canvas-wrap">
        <canvas ref={canvasRef} width={W} height={H} className="canvas canvas--clickable" onClick={jump} />
        {status !== 'running' && (
          <div className="overlay">
            <p className="overlay__title">
              {status === 'paused' ? 'Пауза' : status === 'over' ? 'Бум!' : 'Динозавр'}
            </p>
            <p className="overlay__text">
              {status === 'paused'
                ? 'Пробел — продолжить'
                : status === 'over'
                  ? `Очки: ${score} · пробел — заново`
                  : 'Пробел / ↑ — прыжок'}
            </p>
          </div>
        )}
      </div>
    </GameShell>
  );
}
