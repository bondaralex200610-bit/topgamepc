import { useTheme } from '../theme';
import { SunIcon, MoonIcon, BackIcon, LogoMark } from './icons';

type Props = {
  inGame: boolean;
  onHome: () => void;
};

export default function Header({ inGame, onHome }: Props) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div className="header__inner">
        {inGame ? (
          <button className="back" onClick={onHome}>
            <BackIcon />
            <span>Все игры</span>
          </button>
        ) : (
          <div className="logo">
            <span className="logo__mark">
              <LogoMark />
            </span>
            <span className="logo__text">ARCADE</span>
          </div>
        )}

        <button className="theme-toggle" onClick={toggleTheme} aria-label="Сменить тему">
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}
