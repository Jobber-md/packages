import assert from 'node:assert/strict';
import { test } from 'node:test';

import { repeat } from '../dist/arrays/index.js';

test('repeat makes each item from its index', () => {
  assert.deepEqual(
    repeat(3, (index) => index * 2),
    [0, 2, 4],
  );
  assert.deepEqual(
    repeat(0, () => 'never'),
    [],
  );
});

test('repeat refuses a length that is not a whole number of items', () => {
  for (const length of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => repeat(length, () => null), RangeError);
  }
});
