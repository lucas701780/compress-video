'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validateCrf, deriveCompressedName, CRF_DEFAULT } = require('../lib/util');

test('validateCrf accepts integers within range', () => {
  assert.equal(validateCrf(18), 18);
  assert.equal(validateCrf(28), 28);
  assert.equal(validateCrf(32), 32);
  assert.equal(validateCrf('25'), 25);
});

test('validateCrf returns default when empty', () => {
  assert.equal(validateCrf(undefined), CRF_DEFAULT);
  assert.equal(validateCrf(null), CRF_DEFAULT);
  assert.equal(validateCrf(''), CRF_DEFAULT);
});

test('validateCrf rejects out-of-range and non-integer', () => {
  assert.throws(() => validateCrf(17));
  assert.throws(() => validateCrf(33));
  assert.throws(() => validateCrf(99));
  assert.throws(() => validateCrf(5));
  assert.throws(() => validateCrf(20.5));
  assert.throws(() => validateCrf('abc'));
});

test('deriveCompressedName replaces extension and appends suffix', () => {
  assert.equal(deriveCompressedName('video.mov'), 'video_compressed.mp4');
  assert.equal(deriveCompressedName('clip.MP4'), 'clip_compressed.mp4');
  assert.equal(deriveCompressedName('影片.mov'), '影片_compressed.mp4');
  assert.equal(deriveCompressedName('a.b.c.mov'), 'a.b.c_compressed.mp4');
  assert.equal(deriveCompressedName('noext'), 'noext_compressed.mp4');
});
