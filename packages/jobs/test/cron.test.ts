import assert from 'node:assert/strict';
import { test } from 'node:test';

// Internal, so read from the build: an app gives a pattern to `every` alone.
import { cronFiresAt, nextFire, parseCron } from '../dist/cron.js';

/** When a pattern fires from one instant up to another, in UTC. */
function fires(pattern: string, timeZone: string, from: string, to: string): string[] {
  const cron = parseCron(pattern, timeZone);
  const found: string[] = [];

  for (let at = Date.parse(from) / 1000; at < Date.parse(to) / 1000; at++) {
    if (cronFiresAt(cron, at)) {
      found.push(new Date(at * 1000).toISOString().slice(0, 19));
    }
  }

  return found;
}

test('five fields run at the minute, six at the second', () => {
  assert.deepEqual(fires('30 4 * * *', 'UTC', '2026-06-01T00:00Z', '2026-06-02T00:00Z'), [
    '2026-06-01T04:30:00',
  ]);
  assert.deepEqual(fires('*/20 0 0 * * *', 'UTC', '2026-06-01T00:00Z', '2026-06-01T01:00Z'), [
    '2026-06-01T00:00:00',
    '2026-06-01T00:00:20',
    '2026-06-01T00:00:40',
  ]);
});

test('lists, ranges and steps', () => {
  assert.deepEqual(fires('0,50 8-10/2 * * *', 'UTC', '2026-06-01T00:00Z', '2026-06-02T00:00Z'), [
    '2026-06-01T08:00:00',
    '2026-06-01T08:50:00',
    '2026-06-01T10:00:00',
    '2026-06-01T10:50:00',
  ]);
  assert.equal(fires('5/15 * * * *', 'UTC', '2026-06-01T00:00Z', '2026-06-01T01:00Z').length, 4);
});

test('a day and a weekday: either is enough; Sunday is 0 and 7', () => {
  // 2026-06-07 is a Sunday.
  const month = ['2026-06-01T00:00Z', '2026-06-15T00:00Z'] as const;

  assert.deepEqual(
    fires('0 0 3 * 7', 'UTC', ...month).map((at) => at.slice(8, 10)),
    ['03', '07', '14'],
  );
  assert.deepEqual(fires('0 0 * * 0', 'UTC', ...month), fires('0 0 * * 7', 'UTC', ...month));
});

test('a pattern is read in its time zone', () => {
  assert.deepEqual(fires('0 9 * * *', 'Asia/Kolkata', '2026-06-01T00:00Z', '2026-06-02T00:00Z'), [
    '2026-06-01T03:30:00',
  ]);
});

// In Berlin the clock goes from 02:00 to 03:00 on 2026-03-29, and from 03:00 to 02:00 on 2026-10-25.
const spring = ['2026-03-28T23:00Z', '2026-03-29T22:00Z'] as const;
const autumn = ['2026-10-24T22:00Z', '2026-10-25T23:00Z'] as const;

test('the clock goes forward: a run in the skipped hour comes an hour later, once', () => {
  assert.deepEqual(fires('20 2 * * *', 'Europe/Berlin', ...spring), ['2026-03-29T01:20:00']);
  assert.deepEqual(fires('20 3 * * *', 'Europe/Berlin', ...spring), ['2026-03-29T01:20:00']);
  assert.equal(fires('0 * * * *', 'Europe/Berlin', ...spring).length, 23);
});

test('the clock goes back: set hours run the first time, every hour runs each real one', () => {
  assert.deepEqual(fires('20 2 * * *', 'Europe/Berlin', ...autumn), ['2026-10-25T00:20:00']);
  assert.equal(fires('0 * * * *', 'Europe/Berlin', ...autumn).length, 25);
});

test('a clock that moves by half an hour', () => {
  // Lord Howe: 02:00 to 02:30 on 2026-10-04 (15:30 UTC the day before).
  assert.deepEqual(
    fires('15 2 * * *', 'Australia/Lord_Howe', '2026-10-03T13:30Z', '2026-10-04T12:00Z'),
    ['2026-10-03T15:45:00'],
  );
});

test('what cannot be read is refused', () => {
  for (const pattern of [
    '* * * *',
    '60 * * * *',
    '* * * * MON',
    '5-1 * * * *',
    '*/0 * * * *',
    '1-2-3 * * * *',
    '1/2/3 * * * *',
    '- * * * *',
    '1- * * * *',
    '0 0 0 * *',
  ]) {
    assert.throws(() => parseCron(pattern, 'UTC'), /Cron/, pattern);
  }

  assert.throws(() => parseCron('* * * * *', 'Mars/Base'), RangeError);
});

test('the next time is the first that fires, over a change of the clock too', () => {
  const zones = [
    'UTC',
    'Europe/Berlin',
    'America/New_York',
    'Australia/Lord_Howe',
    'Asia/Kathmandu',
  ];
  const patterns = [
    '30 2 * * *',
    '15 1 * * *',
    '*/20 * * * *',
    '5 0 0 1 * *',
    '0 9 * * 1',
    '7,9 3 2 * * 0',
  ];

  for (const timeZone of zones) {
    for (const pattern of patterns) {
      const cron = parseCron(pattern, timeZone);

      for (const day of [
        '2026-03-08',
        '2026-03-29',
        '2026-04-04',
        '2026-10-03',
        '2026-10-25',
        '2026-11-01',
      ]) {
        const after = Date.parse(`${day}T00:00:07Z`) / 1000;
        const next = nextFire(cron, after)!;
        let first = after + 1;

        while (first < next && !cronFiresAt(cron, first)) {
          first++;
        }

        assert.equal(next, first, `${pattern} ${timeZone} ${day}`);
        assert.ok(cronFiresAt(cron, next));
      }
    }
  }
});

test('a day that is years away is found, one that never comes is not', () => {
  const next = (pattern: string, after: string) =>
    nextFire(parseCron(pattern, 'UTC'), Date.parse(after) / 1000);

  assert.equal(next('0 0 29 2 *', '2096-03-01T00:00Z'), Date.parse('2104-02-29T00:00Z') / 1000);
  assert.equal(next('0 0 30 2 *', '2026-01-01T00:00Z'), undefined);
});
