import { decode, encodePng, Image } from 'image-js';
import { normalizeGrid } from './grid.js';
import type { IdenticonGrid } from './types.js';

type Rgba = [number, number, number, number];

const PNG_DATA_URI_PREFIX = 'data:image/png;base64,';

function hexToRgba(hex: string): Rgba {
  return Array.from({ length: 4 }, (_, i) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  ) as Rgba;
}

function rgbaToHex(rgba: Rgba): string {
  return `#${rgba.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function gridToPng(
  grid: IdenticonGrid,
  size = 256
): Uint8Array<ArrayBuffer> {
  if (!Number.isInteger(size) || size <= 0) {
    throw new Error(`Invalid PNG size: ${size}`);
  }

  const proper = normalizeGrid(grid);
  const fg = hexToRgba(proper.fg);
  const bg = hexToRgba(proper.bg);
  const pixels = new Uint8Array(25 * 4);

  proper.rows
    .flatMap((row) => [...row])
    .forEach((cell, i) => {
      pixels.set(cell === 'x' ? fg : bg, i * 4);
    });

  const img = new Image(5, 5, { data: pixels, colorModel: 'RGBA' }).resize({
    width: size,
    height: size,
    interpolationType: 'nearest',
  });

  return encodePng(img) as Uint8Array<ArrayBuffer>;
}

export function pngToGrid(bytes: Uint8Array): IdenticonGrid {
  const img = decode(bytes).convertColor('RGBA');
  if (img.width < 5 || img.height < 5) {
    throw new Error(
      `Image too small to decode identicon: ${img.width}x${img.height}`
    );
  }

  const hexes = Array.from({ length: 25 }, (_, i) => {
    const col = Math.floor((((i % 5) + 0.5) * img.width) / 5);
    const row = Math.floor(((Math.floor(i / 5) + 0.5) * img.height) / 5);
    return rgbaToHex(img.getPixel(col, row) as Rgba);
  });

  const [bg, fg = bg] = [...new Set(hexes)] as [string, string?];
  const rows = [0, 5, 10, 15, 20].map((start) =>
    hexes
      .slice(start, start + 5)
      .map((h) => (h === fg && fg !== bg ? 'x' : 'o'))
      .join('')
  ) as IdenticonGrid['rows'];

  return normalizeGrid({ rows, fg, bg });
}

export function gridToPngDataUri(grid: IdenticonGrid, size = 256): string {
  const bytes = gridToPng(grid, size);
  return `${PNG_DATA_URI_PREFIX}${bytes.toBase64()}`;
}

export function pngDataUriToGrid(uri: string): IdenticonGrid {
  if (!uri.startsWith(PNG_DATA_URI_PREFIX)) {
    throw new Error('Invalid PNG data URI');
  }
  const base64 = uri.slice(PNG_DATA_URI_PREFIX.length);
  const bytes = Uint8Array.fromBase64(base64, { alphabet: 'base64' });
  return pngToGrid(bytes);
}
