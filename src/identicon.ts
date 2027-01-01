import { normalizeGrid } from './grid.js';
import {
  gridToPng,
  gridToPngDataUri,
  pngDataUriToGrid,
  pngToGrid,
} from './png.js';
import { gridToSvg, gridToSvgDataUri } from './svg.js';
import { gridToToken, seedToGrid, tokenToGrid } from './token.js';
import type { IdenticonGrid, IdenticonToken } from './types.js';

export class Identicon {
  readonly grid: IdenticonGrid;

  constructor(grid: IdenticonGrid) {
    this.grid = normalizeGrid(grid);
  }

  static fromGrid = (grid: IdenticonGrid): Identicon => new Identicon(grid);
  static fromSeed = (seed: string): Identicon =>
    new Identicon(seedToGrid(seed));
  static fromToken = (token: string): Identicon =>
    new Identicon(tokenToGrid(token));
  static fromPng = (bytes: Uint8Array): Identicon =>
    new Identicon(pngToGrid(bytes));
  static fromPngDataUri = (uri: string): Identicon =>
    new Identicon(pngDataUriToGrid(uri));
  static random = (): Identicon => Identicon.fromSeed(crypto.randomUUID());

  toGrid = (): IdenticonGrid => ({
    rows: [...this.grid.rows] as IdenticonGrid['rows'],
    fg: this.grid.fg,
    bg: this.grid.bg,
  });
  toToken = (): IdenticonToken => gridToToken(this.grid);
  toPng = (size = 256): Uint8Array<ArrayBuffer> => gridToPng(this.grid, size);
  toPngDataUri = (size = 256): string => gridToPngDataUri(this.grid, size);
  toSvg = (size = 256): string => gridToSvg(this.grid, size);
  toSvgDataUri = (size = 256): string => gridToSvgDataUri(this.grid, size);
}
