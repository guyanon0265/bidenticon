import { decode, encodePng, Image } from 'image-js';
import { gridToToken, randomToken, seedToGrid, tokenToGrid } from './token.js';
import type { IdenticonGrid } from './types.js';

type Rgba = [number, number, number, number];

function hexToRgba(hex: string): Rgba {
  return Array.from({ length: 4 }, (_, i) =>
    Number(`0x${hex.slice(1 + i * 2, 3 + i * 2)}`)
  ) as Rgba;
}

function rgbaToHex(rgba: Rgba): string {
  return `#${rgba.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function gridToPng(grid: IdenticonGrid, size = 256): Uint8Array {
  const fg = hexToRgba(grid.fg);
  const bg = hexToRgba(grid.bg);
  const pixels = new Uint8Array(25 * 4);

  grid.rows
    .flatMap((row) => [...row])
    .forEach((cell, i) => {
      pixels.set(cell === 'x' ? fg : bg, i * 4);
    });

  const img = new Image(5, 5, { data: pixels, colorModel: 'RGBA' }).resize({
    width: size,
    height: size,
    interpolationType: 'nearest',
  });

  return encodePng(img);
}

export function pngToGrid(bytes: Uint8Array): IdenticonGrid {
  const img = decode(bytes).convertColor('RGBA');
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

  return { rows, fg, bg };
}

export const seedToPng = (seed: string, size = 256) =>
  gridToPng(seedToGrid(seed), size);
export const randomPng = (size = 256) => tokenToPng(randomToken(), size);
export const tokenToPng = (token: string, size = 256) =>
  gridToPng(tokenToGrid(token), size);
export const pngToToken = (pngBytes: Uint8Array) =>
  gridToToken(pngToGrid(pngBytes));
