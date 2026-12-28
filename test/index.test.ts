import assert from 'node:assert/strict';
import test from 'node:test';
import {
  gridToToken,
  pngToGrid,
  pngToToken,
  randomPng,
  randomToken,
  seedToGrid,
  seedToPng,
  seedToToken,
  tokenToGrid,
  tokenToPng,
} from '../dist/index.js';

test('token <-> grid', () => {
  const token = '323232200ffff101515ff';
  const grid = tokenToGrid(token);

  assert.deepEqual(grid, {
    rows: ['oxxxo', 'oxoxo', 'oxxxo', 'oxoxo', 'oxxxo'],
    fg: '#2200ffff',
    bg: '#101515ff',
  });
  assert.equal(gridToToken(grid), token);
});

test('PNG <-> token: opaque and transparent', () => {
  const opaqueToken = '323232200ffff101515ff';
  const transparentToken = '323232200ffff00000000';

  assert.equal(pngToToken(tokenToPng(opaqueToken)), opaqueToken);
  assert.equal(pngToToken(tokenToPng(transparentToken)), transparentToken);
});

test('seed (defined/random) -> valid 21-char token <-> PNG', () => {
  const token = seedToToken('seed');
  assert.equal(token.length, 21);
  assert.deepEqual(seedToGrid('seed'), tokenToGrid(token));
  const seedPng = seedToPng('seed', 64);
  assert.deepEqual(tokenToPng(pngToToken(seedPng), 64), seedPng);

  assert.equal(randomToken().length, 21);
  assert.equal(pngToToken(randomPng(64)).length, 21);
});

test('blank row decode', () => {
  const blank = '000002200ffff101515ff';
  const decoded = pngToGrid(tokenToPng(blank, 32));
  assert.deepEqual(decoded.rows, ['ooooo', 'ooooo', 'ooooo', 'ooooo', 'ooooo']);
});
