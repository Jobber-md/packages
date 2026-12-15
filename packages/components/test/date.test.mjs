import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatDate as ofPicker } from '../dist/components/date-picker/index.js';
import { addDays, formatDate, todayDate } from '../dist/date/index.js';

test('a day is an ISO date, counted over the end of a month and of a year', () => {
  assert.match(todayDate(), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2028-03-01', -1), '2028-02-29');
});

test('formatDate says the day in the locale, nothing for no day', () => {
  assert.equal(formatDate('2026-10-30', 'en-GB'), '30 Oct 2026');
  assert.equal(formatDate(null, 'en-GB'), null);
  assert.equal(ofPicker, formatDate);
});
