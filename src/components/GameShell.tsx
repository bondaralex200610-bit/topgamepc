import type { ReactNode } from 'react';
import { withVars } from '../lib/css';

type Props = {
  title: string;
  subtitle: string;
  accent: string;
  toolbar?: ReactNode;
  settings: ReactNode;
  hint?: string;
  children: ReactNode;
};

export default function GameShell({
  title,
  subtitle,
  accent,
  toolbar,
  settings,
  hint,
  children,
}: Props) {
  return (
    <div className="game" style={withVars({ '--game-accent': accent })}>
      <section className="stage">
        <div className="stage__bar">
          <div className="stage__titles">
            <span className="stage__subtitle">{subtitle}</span>
            <h2 className="stage__title">{title}</h2>
          </div>
          {toolbar && <div className="stage__toolbar">{toolbar}</div>}
        </div>

        <div className="board">{children}</div>
        {hint && <p className="stage__hint">{hint}</p>}
      </section>

      <aside className="panel">
        <h3 className="panel__title">Настройки</h3>
        <div className="panel__content">{settings}</div>
      </aside>
    </div>
  );
}
