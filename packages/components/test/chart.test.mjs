import assert from 'node:assert/strict';
import { test } from 'node:test';

import { lineDataPath, plotVars, valueVars } from '../dist/components/chart/chart-scale.js';
import { valueTicks } from '../dist/components/chart/index.js';

test('an axis for counts steps by 1, 2 or 5 times a power of ten', () => {
  assert.deepEqual(valueTicks(37), { max: 40, min: 0, ticks: [0, 10, 20, 30, 40] });
  assert.deepEqual(valueTicks(100), { max: 100, min: 0, ticks: [0, 25, 50, 75, 100] });
  assert.deepEqual(valueTicks(100, { integer: true }), {
    max: 100,
    min: 0,
    ticks: [0, 20, 40, 60, 80, 100],
  });
  assert.deepEqual(valueTicks(1234, { count: 5 }), {
    max: 1250,
    min: 0,
    ticks: [0, 250, 500, 750, 1000, 1250],
  });
});

test('counts never get a half: a small axis steps by one', () => {
  assert.deepEqual(valueTicks(3, { integer: true }), { max: 3, min: 0, ticks: [0, 1, 2, 3] });
  assert.deepEqual(valueTicks(0.3, { integer: true }), { max: 1, min: 0, ticks: [0, 1] });
});

test('fractions keep their decimals exact', () => {
  assert.deepEqual(valueTicks(0.7), { max: 0.8, min: 0, ticks: [0, 0.2, 0.4, 0.6, 0.8] });
});

test('nothing to show still gets an axis, 0 to 1', () => {
  assert.deepEqual(valueTicks(0, { integer: true }), { max: 1, min: 0, ticks: [0, 1] });
  assert.deepEqual(valueTicks(Number.NaN), valueTicks(1));
});

test('under 0: the axis reaches down to the lowest value, 0 a tick of its own', () => {
  assert.deepEqual(valueTicks(37, { min: -12 }), { max: 40, min: -20, ticks: [-20, 0, 20, 40] });
  assert.deepEqual(valueTicks(0, { min: -7, integer: true }), {
    max: 0,
    min: -8,
    ticks: [-8, -6, -4, -2, 0],
  });
  assert.deepEqual(valueTicks(10, { min: 5 }).min, 0);
});

test("a line's path: each category's middle across 100, the value itself, broken at a gap", () => {
  assert.equal(lineDataPath([57, 62, null, 48]), 'M12.50 57 L37.50 62 M87.50 48');
  assert.equal(lineDataPath([]), '');
});

test("the plot's range and a mark's own go to CSS only when given", () => {
  assert.deepEqual(plotVars(40, undefined, 14), { '--chart-max': 40, '--chart-count': 14 });
  assert.deepEqual(valueVars(12), { '--ui-chart-v': 12 });
  assert.deepEqual(valueVars(12, 40, 10), {
    '--ui-chart-v': 12,
    '--chart-max': 40,
    '--chart-min': 10,
  });
});
