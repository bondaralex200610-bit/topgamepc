import type { ReactNode } from 'react';
import type { GameMeta } from '../types';
import { withVars } from '../lib/css';

type Props = {
  meta: GameMeta;
  icon: ReactNode;
  index: number;
  onClick: () => void;
};

export default function GameCard({ meta, icon, index, onClick }: Props) {
  return (
    <button
      className="card"
      onClick={onClick}
      style={withVars({ '--card-accent': meta.accent, '--delay': `${index * 90}ms` })}
    >
      <span className="card__shine" aria-hidden />
      <span className="card__icon">{icon}</span>
      <span className="card__sub">{meta.subtitle}</span>
      <h3 className="card__title">{meta.title}</h3>
      <p className="card__desc">{meta.description}</p>
      <span className="card__cta">
        Играть
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  );
}
