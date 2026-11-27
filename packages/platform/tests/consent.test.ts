import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanFbclid, fbcOfClick } from '../src/consent.ts';

test('an ad click becomes the _fbc the pixel would write, and MetaConversions accepts it', () => {
  const fbc = fbcOfClick('IwAR3abc_DEF-123', 1764236400123.7);
  assert.equal(fbc, 'fb.1.1764236400123.IwAR3abc_DEF-123');
  assert.match(fbc, /^fb\.\d\.\d{10,13}\.[A-Za-z0-9_.-]{1,500}$/);
});

test('only a clean fbclid is kept', () => {
  assert.equal(cleanFbclid('IwAR3abc_DEF-123'), 'IwAR3abc_DEF-123');
  assert.equal(cleanFbclid('short'), null);
  assert.equal(cleanFbclid('bad value<script>'), null);
  assert.equal(cleanFbclid(null), null);
});
