import { useState, useEffect } from 'react';
import type { GameId } from './types';
import Header from './components/Header';
import Home from './components/Home';
import SnakeGame from './games/snake/SnakeGame';
import LifeGame from './games/life/LifeGame';
import DinoGame from './games/dino/DinoGame';

type Screen = 'home' | GameId;

const GAME_ROUTES: Record<string, Screen> = {
  '': 'home',
  '#': 'home',
  '#home': 'home',
  '#snake': 'snake',
  '#gameoflife': 'life',
  '#life': 'life',
  '#dino': 'dino',
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const screen = GAME_ROUTES[hash] || 'home';
      setScreen(screen);
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  const navigate = (newScreen: Screen) => {
    const routes: Record<Screen, string> = {
      home: '#home',
      snake: '#snake',
      life: '#gameoflife',
      dino: '#dino',
    };
    window.location.hash = routes[newScreen];
  };

  return (
    <div className="app">
      <div className="bg-grid" aria-hidden />
      <div className="bg-glow" aria-hidden />

      <Header inGame={screen !== 'home'} onHome={() => navigate('home')} />

      <main className="main">
        {screen === 'home' && <Home onSelect={navigate} />}
        {screen === 'snake' && <SnakeGame />}
        {screen === 'life' && <LifeGame />}
        {screen === 'dino' && <DinoGame />}
      </main>
    </div>
  );
}
