import fnv1a from '@sindresorhus/fnv1a';
import { normalizeGrid, PATTERN_KEYS, ROW_PATTERNS } from './grid.js';
import type { IdenticonGrid, IdenticonToken } from './types.js';

const TOKEN_REGEX = /^[0-7]{5}[0-9a-fA-F]{16}$/;

export function isValidToken(value: string): boolean {
  return TOKEN_REGEX.test(value);
}

export function isProperToken(value: string): value is IdenticonToken {
  return isValidToken(value) && value === normalizeToken(value);
}

export function seedToGrid(seed: string): IdenticonGrid {
  const hash = fnv1a(seed, { size: 128 }).toString(16).padStart(32, '0');
  return normalizeGrid({
    rows: Array.from(
      { length: 5 },
      (_, i) => ROW_PATTERNS[parseInt(hash.charAt(i), 16) % 8]
    ) as IdenticonGrid['rows'],
    fg: `#${hash.slice(5, 11)}ff`,
    bg: `#${hash.slice(11, 17)}ff`,
  });
}

export function tokenToGrid(token: string): IdenticonGrid {
  if (!isValidToken(token)) {
    throw new Error(`Invalid identicon token: "${token}"`);
  }

  return normalizeGrid({
    rows: Array.from(
      { length: 5 },
      (_, i) => ROW_PATTERNS[Number(token.charAt(i))]
    ) as IdenticonGrid['rows'],
    fg: `#${token.slice(5, 13)}`,
    bg: `#${token.slice(13, 21)}`,
  });
}

export function gridToToken(grid: IdenticonGrid): IdenticonToken {
  const proper = normalizeGrid(grid);
  const rows = proper.rows.map((r) => PATTERN_KEYS[r]).join('');
  return `${rows}${proper.fg.slice(1)}${proper.bg.slice(1)}` as IdenticonToken;
}

export const normalizeToken = (token: string): IdenticonToken =>
  gridToToken(tokenToGrid(token));
