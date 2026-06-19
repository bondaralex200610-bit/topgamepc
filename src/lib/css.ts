import type { CSSProperties } from 'react';

export function withVars(vars: Record<string, string | number>): CSSProperties {
  return vars as unknown as CSSProperties;
}
