import type { IdenticonGrid, IdenticonRow } from './types.js';

export const ROW_PATTERNS: Record<number, IdenticonRow> = {
  0: 'ooooo',
  1: 'ooxoo',
  2: 'oxoxo',
  3: 'oxxxo',
  4: 'xooox',
  5: 'xoxox',
  6: 'xxoxx',
  7: 'xxxxx',
};

export const PATTERN_KEYS: Record<IdenticonRow, number> = {
  ooooo: 0,
  ooxoo: 1,
  oxoxo: 2,
  oxxxo: 3,
  xooox: 4,
  xoxox: 5,
  xxoxx: 6,
  xxxxx: 7,
};

const HEX_REGEX = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;

export function normalizeHex(hex: string): string {
  const lower = hex.toLowerCase();
  if (!HEX_REGEX.test(lower)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }
  return lower.length === 7 ? `${lower}ff` : lower;
}

export function normalizeGrid(grid: IdenticonGrid): IdenticonGrid {
  if (grid.rows.length !== 5 || grid.rows.some((r) => !(r in PATTERN_KEYS))) {
    throw new Error('Malformed IdenticonGrid structure');
  }

  const fg = normalizeHex(grid.fg);
  const bg = normalizeHex(grid.bg);
  const isAllEmpty = grid.rows.every((r) => r === 'ooooo');
  const isAllFull = grid.rows.every((r) => r === 'xxxxx');

  if (fg === bg || isAllEmpty || isAllFull) {
    const solid = isAllFull ? fg : bg;
    return {
      rows: ['ooooo', 'ooooo', 'ooooo', 'ooooo', 'ooooo'],
      fg: solid,
      bg: solid,
    };
  }

  if (fg < bg) {
    return {
      rows: grid.rows.map(
        (r) => ROW_PATTERNS[7 - PATTERN_KEYS[r]]
      ) as IdenticonGrid['rows'],
      fg: bg,
      bg: fg,
    };
  }

  return { rows: [...grid.rows] as IdenticonGrid['rows'], fg, bg };
}
