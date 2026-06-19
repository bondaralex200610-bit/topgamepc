import type { GameId, GameMeta } from '../types';
import GameCard from './GameCard';
import { SnakeIcon, LifeIcon, DinoIcon } from './icons';

const GAMES: GameMeta[] = [
  {
    id: 'snake',
    title: 'Змейка',
    subtitle: 'Snake',
    description: 'Собирай еду, расти и не врежься в себя. Настрой поле, скорость и стены.',
    accent: '#34e27a',
  },
  {
    id: 'life',
    title: 'Жизнь',
    subtitle: 'Game of Life',
    description: 'Клеточный автомат Конвея. Рисуй колонии и смотри, как они эволюционируют.',
    accent: '#3bc9ff',
  },
  {
    id: 'dino',
    title: 'Динозавр',
    subtitle: 'Dino Run',
    description: 'Бесконечный забег с прыжками через кактусы. Подкрути скорость и физику.',
    accent: '#ff9a3d',
  },
];

const ICONS: Record<GameId, JSX.Element> = {
  snake: <SnakeIcon />,
  life: <LifeIcon />,
  dino: <DinoIcon />,
};

export default function Home({ onSelect }: { onSelect: (id: GameId) => void }) {
  return (
    <div className="home">
      <section className="hero">
        <p className="hero__eyebrow">три классики · одна вкладка</p>
        <h1 className="hero__title">
          Мини-аркада<span className="hero__accent">.</span>
        </h1>
        <p className="hero__lead">
          Змейка, клеточный автомат Конвея и забег динозавра — прямо в браузере.
          У каждой игры гибкие настройки поля, скорости и цветов.
        </p>
      </section>

      <section className="cards">
        {GAMES.map((meta, i) => (
          <GameCard
            key={meta.id}
            meta={meta}
            icon={ICONS[meta.id]}
            index={i}
            onClick={() => onSelect(meta.id)}
          />
        ))}
      </section>
    </div>
  );
}
