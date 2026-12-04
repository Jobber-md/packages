import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addDays,
  addMonths,
  DAY_MS,
  dayDate,
  dayKey,
  daysBetween,
  monthStart,
  todayDate,
} from '../dist/dates/index.js';

test('addDays crosses months, years and daylight saving', () => {
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  // The night clocks change in Europe: still one day.
  assert.equal(addDays('2026-03-29', 1), '2026-03-30');
  assert.equal(addDays('2026-10-25', 1), '2026-10-26');
});

test('addMonths keeps the day in its month', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2026-03-31', -1), '2026-02-28');
  assert.equal(addMonths('2026-11-15', 3), '2027-02-15');
});

test('monthStart and daysBetween', () => {
  assert.equal(monthStart('2026-12-04'), '2026-12-01');
  assert.equal(monthStart('2026-12-04', 1), '2027-01-01');
  assert.equal(monthStart('2026-01-20', -1), '2025-12-01');
  assert.equal(daysBetween('2026-12-04', '2026-12-05'), 1);
  assert.equal(daysBetween('2026-12-05', '2026-12-04'), -1);
  assert.equal(daysBetween('2026-03-28', '2026-03-31'), 3);
});

test('dayKey is the day where the time zone is', () => {
  const instant = Date.UTC(2026, 11, 3, 22, 30);

  assert.equal(dayKey(instant, 'UTC'), '2026-12-03');
  assert.equal(dayKey(instant, 'Europe/Chisinau'), '2026-12-04');
  assert.equal(dayKey(new Date(instant), 'America/New_York'), '2026-12-03');
});

test('todayDate, dayDate and DAY_MS', () => {
  assert.match(todayDate('UTC'), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(dayDate('2026-12-04').toISOString(), '2026-12-04T12:00:00.000Z');
  assert.equal(DAY_MS, 86_400_000);
});
