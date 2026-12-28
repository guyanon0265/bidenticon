import fnv1a from '@sindresorhus/fnv1a';
import type { IdenticonGrid } from './types.js';

const ROW_PATTERNS: Record<number, string> = {
  0: 'ooooo',
  1: 'ooxoo',
  2: 'oxoxo',
  3: 'oxxxo',
  4: 'xooox',
  5: 'xoxox',
  6: 'xxoxx',
  7: 'xxxxx',
};

const PATTERN_KEYS: Record<string, string> = Object.fromEntries(
  Object.entries(ROW_PATTERNS).map(([k, v]) => [v, k])
);

export function seedToToken(seed: string): string {
  const hash = fnv1a(seed, { size: 128 }).toString(16).padStart(32, '0');
  const rows = Array.from(
    { length: 5 },
    (_, i) => parseInt(hash.charAt(i), 16) % 8
  ).join('');
  return `${rows}${hash.slice(5, 11)}ff${hash.slice(11, 17)}ff`;
}

export function randomToken(): string {
  return seedToToken(crypto.randomUUID());
}

export function tokenToGrid(token: string): IdenticonGrid {
  return {
    rows: Array.from(
      { length: 5 },
      (_, i) => ROW_PATTERNS[parseInt(token.charAt(i), 16) % 8]
    ) as IdenticonGrid['rows'],
    fg: `#${token.slice(5, 13)}`,
    bg: `#${token.slice(13, 21)}`,
  };
}

export function gridToToken(grid: IdenticonGrid): string {
  const rows = grid.rows.map((r) => PATTERN_KEYS[r]).join('');
  return `${rows}${grid.fg.slice(1)}${grid.bg.slice(1)}`;
}

export function seedToGrid(seed: string): IdenticonGrid {
  return tokenToGrid(seedToToken(seed));
}
