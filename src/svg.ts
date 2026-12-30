import { normalizeGrid } from './grid.js';
import type { IdenticonGrid } from './types.js';

const SVG_DATA_URI_PREFIX = 'data:image/svg+xml;utf8,';

export function gridToSvg(grid: IdenticonGrid, size = 256): string {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error(`Invalid SVG size: ${size}`);
  }

  const proper = normalizeGrid(grid);
  const renderLayer = (target: 'o' | 'x') =>
    proper.rows
      .flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === target
            ? `<rect x="${x}" y="${y}" width="1" height="1"/>`
            : ''
        )
      )
      .join('');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 5" width="${size}" height="${size}" shape-rendering="crispEdges">`,
    `<g fill="${proper.bg}">${renderLayer('o')}</g>`,
    `<g fill="${proper.fg}">${renderLayer('x')}</g>`,
    `</svg>`,
  ].join('');
}

export function gridToSvgDataUri(grid: IdenticonGrid, size = 256): string {
  return `${SVG_DATA_URI_PREFIX}${encodeURIComponent(gridToSvg(grid, size))}`;
}
