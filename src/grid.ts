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

const HEX_6_REGEX = /^#[0-9a-fA-F]{6}$/;
const HEX_8_REGEX = /^#[0-9a-fA-F]{8}$/;

export function normalizeHex(hex: string): string {
  const lower = hex.toLowerCase();
  if (HEX_6_REGEX.test(lower)) {
    return `${lower}ff`;
  }
  if (HEX_8_REGEX.test(lower)) {
    return lower;
  }
  throw new Error(`Invalid hex color: "${hex}"`);
}

export function normalizeGrid(grid: IdenticonGrid): IdenticonGrid {
  if (
    grid.rows.length !== 5 ||
    grid.rows.some((r) => !(r in PATTERN_KEYS)) ||
    !HEX_8_REGEX.test(grid.fg) ||
    !HEX_8_REGEX.test(grid.bg)
  ) {
    throw new Error('Malformed IdenticonGrid structure or RGBA hex colors');
  }

  const fg = grid.fg.toLowerCase();
  const bg = grid.bg.toLowerCase();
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
