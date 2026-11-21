import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_GLOBE_VERSION, chooseGlobeVersion, parseGlobeVersion } from '../src/components/globe/version.ts';

test('an address choice wins over the device and the default', () => {
  assert.equal(chooseGlobeVersion({ asked: 1, kept: 2, webgl: true }), 1);
  assert.equal(chooseGlobeVersion({ asked: 2, kept: 1, webgl: true }), 2);
});

test('the device choice wins over the default', () => {
  assert.equal(chooseGlobeVersion({ asked: null, kept: 1, webgl: true }), 1);
  assert.equal(chooseGlobeVersion({ asked: null, kept: null, webgl: true }), DEFAULT_GLOBE_VERSION);
});

test('without WebGL the flat globe is drawn whatever was asked', () => {
  assert.equal(chooseGlobeVersion({ asked: 2, kept: null, webgl: false }), 1);
  assert.equal(chooseGlobeVersion({ asked: null, kept: 2, webgl: false }), 1);
});

test('only 1 and 2 are versions', () => {
  assert.equal(parseGlobeVersion('1'), 1);
  assert.equal(parseGlobeVersion('2'), 2);
  assert.equal(parseGlobeVersion('3'), null);
  assert.equal(parseGlobeVersion('default'), null);
  assert.equal(parseGlobeVersion(null), null);
});
