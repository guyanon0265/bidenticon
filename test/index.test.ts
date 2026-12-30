import assert from 'node:assert/strict';
import test from 'node:test';
import { Identicon, isProperToken, normalizeToken } from '../dist/index.js';

test('seed and random conversion to URI and back', () => {
  for (const seed of ['alice', 'bob', 'charlie', 'satoshi']) {
    const icon = Identicon.fromSeed(seed);
    assert.ok(isProperToken(icon.toToken()));
    assert.equal(
      Identicon.fromPngDataUri(icon.toPngDataUri(64)).toToken(),
      icon.toToken()
    );
  }

  for (let i = 0; i < 10; i++) {
    const icon = Identicon.random();
    assert.equal(Identicon.fromPng(icon.toPng(64)).toToken(), icon.toToken());
  }
});

test('normalization edge cases', () => {
  const proper = '372451ea125ff1a1a9dff';
  const inverted = '405321a1a9dff1ea125ff';
  assert.equal(normalizeToken(inverted), proper);
  assert.deepEqual(
    Identicon.fromToken(proper).toPng(32),
    Identicon.fromToken(inverted).toPng(32)
  );
  assert.equal(
    Identicon.fromToken(proper).toSvg(32),
    Identicon.fromToken(inverted).toSvg(32)
  );

  assert.equal(
    Identicon.fromToken('000002200ffff101515ff').toToken(),
    '00000101515ff101515ff'
  );
  assert.equal(
    Identicon.fromToken('777772200ffff101515ff').toToken(),
    '000002200ffff2200ffff'
  );
});
