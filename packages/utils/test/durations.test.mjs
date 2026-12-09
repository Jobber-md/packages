import assert from 'node:assert/strict';
import { test } from 'node:test';

import { millisecondsOf, secondsOf } from '../dist/durations/index.js';

test('secondsOf adds up every unit given', () => {
  assert.equal(secondsOf({ seconds: 45 }), 45);
  assert.equal(secondsOf({ minutes: 15 }), 900);
  assert.equal(secondsOf({ hours: 1, minutes: 30 }), 5400);
  assert.equal(secondsOf({ days: 1 }), 86_400);
  assert.equal(secondsOf({ weeks: 1, days: 1, hours: 1, minutes: 1, seconds: 1 }), 694_861);
});

test('secondsOf of no unit is none', () => {
  assert.equal(secondsOf({}), 0);
});

test('millisecondsOf is the same span in milliseconds', () => {
  assert.equal(millisecondsOf({ seconds: 1 }), 1000);
  assert.equal(millisecondsOf({ minutes: 15 }), 900_000);
  assert.equal(millisecondsOf({ days: 1 }), 86_400_000);
});
