import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { transform } from '../src/server.js';

test('base64 encode hello', () => assert.equal(transform('hello', 'encode', 'base64'), 'aGVsbG8='));
test('base64 decode hello', () => assert.equal(transform('aGVsbG8=', 'decode', 'base64'), 'hello'));
test('base64url omits padding', () => {
  // "?>?>" -> base64 "Pz4/Pg==", base64url "Pz4_Pg" (no padding).
  const enc = transform('?>?>', 'encode', 'base64url');
  assert.ok(!enc.includes('='));
  assert.ok(!enc.includes('/'));
  assert.equal(transform(enc, 'decode', 'base64url'), '?>?>');
});
test('hex encode/decode', () => {
  assert.equal(transform('hi', 'encode', 'hex'), '6869');
  assert.equal(transform('6869', 'decode', 'hex'), 'hi');
});
test('percent encode preserves safe chars', () => {
  assert.equal(transform('hello world', 'encode', 'percent'), 'hello%20world');
  assert.equal(transform('hello%20world', 'decode', 'percent'), 'hello world');
});
test('unicode round trip via base64', () => {
  const r = transform(transform('hello 🌍', 'encode', 'base64'), 'decode', 'base64');
  assert.equal(r, 'hello 🌍');
});
