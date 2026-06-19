export type GameId = 'snake' | 'life' | 'dino';

export type GameMeta = {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
};
