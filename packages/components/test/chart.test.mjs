import assert from 'node:assert/strict';
import { test } from 'node:test';

import { valueTicks } from '../dist/components/chart/index.js';

test('an axis for counts steps by 1, 2 or 5 times a power of ten', () => {
  assert.deepEqual(valueTicks(37), { max: 40, ticks: [0, 10, 20, 30, 40] });
  assert.deepEqual(valueTicks(100), { max: 100, ticks: [0, 25, 50, 75, 100] });
  assert.deepEqual(valueTicks(100, { integer: true }), {
    max: 100,
    ticks: [0, 20, 40, 60, 80, 100],
  });
  assert.deepEqual(valueTicks(1234, { count: 5 }), {
    max: 1250,
    ticks: [0, 250, 500, 750, 1000, 1250],
  });
});

test('counts never get a half: a small axis steps by one', () => {
  assert.deepEqual(valueTicks(3, { integer: true }), { max: 3, ticks: [0, 1, 2, 3] });
  assert.deepEqual(valueTicks(0.3, { integer: true }), { max: 1, ticks: [0, 1] });
});

test('fractions keep their decimals exact', () => {
  assert.deepEqual(valueTicks(0.7), { max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8] });
});

test('nothing to show still gets an axis, 0 to 1', () => {
  assert.deepEqual(valueTicks(0, { integer: true }), { max: 1, ticks: [0, 1] });
  assert.deepEqual(valueTicks(Number.NaN), valueTicks(1));
});
