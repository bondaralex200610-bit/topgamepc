type IconProps = { size?: number };

export function SnakeIcon({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 6.5h4.5A2.5 2.5 0 0 1 12 9v0a2.5 2.5 0 0 0 2.5 2.5H19"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19 11.5v3a2.5 2.5 0 0 1-2.5 2.5h-7"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <rect x="3" y="4.5" width="4" height="4" rx="1.4" fill="currentColor" />
      <circle cx="17" cy="20" r="2.1" fill="currentColor" />
    </svg>
  );
}

export function LifeIcon({ size = 28 }: IconProps) {
  const cells = [
    [0, 0, 1], [1, 0, 0], [2, 0, 1],
    [0, 1, 0], [1, 1, 1], [2, 1, 0],
    [0, 2, 1], [1, 2, 1], [2, 2, 0],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      {cells.map(([x, y, on], i) => (
        <rect
          key={i}
          x={2.5 + x * 6.6}
          y={2.5 + y * 6.6}
          width="5.2"
          height="5.2"
          rx="1.4"
          fill={on ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={on ? 0 : 1.4}
          opacity={on ? 1 : 0.4}
        />
      ))}
    </svg>
  );
}

export function DinoIcon({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M13 3h4v4h2v5h-3v3h-2v3h-2v-3H8v-2H6V8h3V6h2V3z"
        fill="currentColor"
      />
      <path d="M10 18v3M14 18v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="15.4" cy="6" r="0.9" fill="var(--bg-2, #0b1020)" />
    </svg>
  );
}

export function SunIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20 13.5A8 8 0 1 1 10.5 4a6.3 6.3 0 0 0 9.5 9.5z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BackIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14 6l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoMark({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2" y="6" width="20" height="13" rx="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="8" cy="12.5" r="1.6" fill="currentColor" />
      <path d="M15 10.5v4M13 12.5h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 19l-1.5 2.5M16 19l1.5 2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
