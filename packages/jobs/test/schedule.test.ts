import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { newDatabase, skip, sleep, until } from './database.ts';
import type { Database } from './database.ts';

describe('every', { skip }, () => {
  let db: Database;

  before(async () => {
    db = await newDatabase();
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  test('once for its second, whichever of the processes comes first', async () => {
    let runs = 0;

    const workers = [1, 2, 3].map(() => {
      const jobs = db.jobs();

      jobs.every('second', '* * * * * *', async () => {
        runs++;
      });

      return jobs;
    });

    await Promise.all(workers.map((jobs) => jobs.start()));
    await until(() => runs >= 3, 'three seconds');
    await Promise.all(workers.map((jobs) => jobs.stop()));

    const rows = await db.rows(`name = 'second'`);
    assert.equal(rows.length, runs);
    assert.equal(new Set(rows.map((row) => String(row['slot']))).size, runs);
  });

  test('not while the run before it still goes', async () => {
    const jobs = db.jobs();
    let live = 0;
    let most = 0;

    jobs.every('overlap', '* * * * * *', async () => {
      live++;
      most = Math.max(most, live);
      await sleep(1500);
      live--;
    });
    await jobs.start();
    await sleep(2500);
    await jobs.stop();
    assert.equal(most, 1);
  });

  test('a run missed while no process was up comes at start, once a day', async () => {
    // An hour ago to the minute, in UTC.
    const missed = new Date(Date.now() - 60 * 60_000);
    const pattern = `${String(missed.getUTCMinutes())} ${String(missed.getUTCHours())} * * *`;
    let runs = 0;

    const start = async () => {
      const jobs = db.jobs();

      jobs.every('missed', pattern, async () => {
        runs++;
      });
      await jobs.start();
      await until(
        async () => (await db.rows(`name = 'missed' AND state = 'done'`)).length > 0,
        'run',
      );
      await sleep(100);
      await jobs.stop();
    };

    await start();
    await start();
    assert.equal(runs, 1);
  });

  test('a failed run is not repeated unless it is asked', async () => {
    const jobs = db.jobs();
    const seen: string[] = [];
    // The first of January alone, so the day before a start has no run; the test writes one.
    const never = '0 0 1 1 *';

    for (const [name, options] of [
      ['fragile', {}],
      ['stubborn', { attempts: 2, backoffMs: 1 }],
    ] as const) {
      jobs.every(
        name,
        never,
        async () => {
          seen.push(name);
          throw new Error('no');
        },
        options,
      );
    }

    await jobs.add('fragile', null);
    await jobs.add('stubborn', null);
    await jobs.start();
    await until(
      async () =>
        (await db.rows(`name IN ('fragile', 'stubborn') AND state = 'failed'`)).length === 2,
      'both failed',
    );
    assert.deepEqual(seen.toSorted(), ['fragile', 'stubborn', 'stubborn']);
  });

  test('a pattern that cannot be read fails where it is written', () => {
    assert.throws(() => db.jobs().every('bad', 'daily', async () => {}), /Cron/);
    assert.throws(
      () => db.jobs().every('bad', '0 0 * * *', async () => {}, { timeZone: 'Mars/Base' }),
      RangeError,
    );
  });
});
