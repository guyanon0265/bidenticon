import { pngToToken, randomPng, seedToPng, tokenToPng } from './png.js';

export function pngToDataUri(bytes: Uint8Array): string {
  const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  return `data:image/png;base64,${btoa(binary)}`;
}

export function dataUriToPng(uri: string): Uint8Array {
  const base64 = uri.slice(uri.indexOf(',') + 1);
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export const seedToDataUri = (seed: string, size = 256) =>
  pngToDataUri(seedToPng(seed, size));
export const tokenToDataUri = (token: string, size = 256) =>
  pngToDataUri(tokenToPng(token, size));
export const randomDataUri = (size = 256) => pngToDataUri(randomPng(size));
export const dataUriToToken = (uri: string) => pngToToken(dataUriToPng(uri));
