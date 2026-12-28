import assert from 'node:assert/strict';
import test from 'node:test';
import {
  dataUriToPng,
  dataUriToToken,
  gridToToken,
  pngToDataUri,
  pngToGrid,
  pngToToken,
  randomDataUri,
  randomPng,
  randomToken,
  seedToDataUri,
  seedToGrid,
  seedToPng,
  seedToToken,
  tokenToDataUri,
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

test('Data URI <-> PNG <-> token', () => {
  const opaqueToken = '323232200ffff101515ff';
  const transparentToken = '323232200ffff00000000';

  const uri = tokenToDataUri(opaqueToken, 64);
  assert.ok(uri.startsWith('data:image/png;base64,'));
  assert.deepEqual(dataUriToPng(uri), tokenToPng(opaqueToken, 64));
  assert.equal(dataUriToToken(uri), opaqueToken);

  assert.equal(
    dataUriToToken(tokenToDataUri(transparentToken, 64)),
    transparentToken
  );

  const seedUri = seedToDataUri('seed', 64);
  assert.equal(seedUri, pngToDataUri(seedToPng('seed', 64)));
  assert.deepEqual(
    tokenToPng(dataUriToToken(seedUri), 64),
    seedToPng('seed', 64)
  );

  const randUri = randomDataUri(64);
  assert.ok(randUri.startsWith('data:image/png;base64,'));
  assert.equal(dataUriToToken(randUri).length, 21);
});
