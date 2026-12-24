import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { newDatabase, queryOn, skip, sleep, until } from './database.ts';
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

describe('schedule', { skip }, () => {
  let db: Database;

  /** As if its time had come `ago` ago. */
  const due = (key: string, ago: string) =>
    db.pool.query(
      `UPDATE jobs.schedule SET next_at = date_trunc('second', now()) - $1::interval WHERE key = $2`,
      [ago, key],
    );

  before(async () => {
    db = await newDatabase();
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  test('it is made, changed, listed and deleted', async () => {
    const jobs = db.jobs();
    const list = async () =>
      (await jobs.schedules('letter')).map(({ key, pattern, timeZone, data }) => ({
        key,
        pattern,
        timeZone,
        data,
      }));

    await jobs.schedule('letter', 'b', { pattern: '0 9 * * 1', timeZone: 'Europe/Berlin' });
    await jobs.schedule('letter', 'a', { pattern: '0 0 * * *', data: { to: 'ana@example.com' } });
    await jobs.schedule('other', 'a', { pattern: '0 0 * * *' });
    assert.deepEqual(await list(), [
      { key: 'a', pattern: '0 0 * * *', timeZone: 'UTC', data: { to: 'ana@example.com' } },
      { key: 'b', pattern: '0 9 * * 1', timeZone: 'Europe/Berlin', data: null },
    ]);

    const [a] = await jobs.schedules('letter');
    assert.equal(a!.nextAt.getTime(), new Date().setUTCHours(24, 0, 0, 0));

    // The same pattern keeps its time, so an app may write it at each start and miss nothing.
    await due('a', '1 hour');
    await jobs.schedule('letter', 'a', { pattern: '0 0 * * *', data: 'new' });
    assert.ok((await jobs.schedules('letter'))[0]!.nextAt.getTime() < Date.now());
    assert.equal((await list())[0]!.data, 'new');
    await jobs.schedule('letter', 'a', { pattern: '0 1 * * *' });
    assert.ok((await jobs.schedules('letter'))[0]!.nextAt.getTime() > Date.now());

    assert.equal(await jobs.unschedule('letter', 'a'), true);
    assert.equal(await jobs.unschedule('letter', 'a'), false);
    assert.equal((await list()).length, 1);
  });

  test('one that cannot be, or never comes, is refused', async () => {
    const jobs = db.jobs();

    await assert.rejects(jobs.schedule('no', 'k', { pattern: 'daily' }), /Cron/);
    await assert.rejects(jobs.schedule('no', 'k', { pattern: '0 0 30 2 *' }), /never comes/);
    await assert.rejects(jobs.schedule('no', '', { pattern: '0 0 * * *' }), TypeError);
    await assert.rejects(
      jobs.schedule('no', 'k', { pattern: '0 0 * * *', timeZone: 'Mars/Base' }),
      RangeError,
    );
    assert.deepEqual(await jobs.schedules('no'), []);
  });

  test('it is written by the transaction it is given', async () => {
    const jobs = db.jobs();
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');
      await jobs.schedule('undone', 'k', { pattern: '0 0 * * *', query: queryOn(client) });
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }

    assert.deepEqual(await jobs.schedules('undone'), []);
  });

  test('its jobs come on time, once in all processes, with its key and data', async () => {
    const seen: unknown[] = [];
    const queues = [1, 2, 3].map(() => {
      const jobs = db.jobs();

      jobs.handle('ticking', async (data) => void seen.push(data));

      return jobs;
    });

    await queues[0]!.schedule('ticking', 'k', { pattern: '* * * * * *', data: { n: 1 } });
    await Promise.all(queues.map((jobs) => jobs.start()));
    await until(() => seen.length >= 3, 'three seconds');
    await queues[0]!.unschedule('ticking', 'k');
    await db.stop();

    const rows = await db.rows(`name = 'ticking'`);
    assert.equal(rows.length, seen.length);
    assert.deepEqual(new Set(rows.map((row) => row['key'])), new Set(['k']));
    assert.deepEqual(seen[0], { n: 1 });

    // A second apart, but for the poll.
    const at = rows.map((row) => (row['created_at'] as Date).getTime());
    assert.ok(at[1]! - at[0]! > 500, `after ${String(at[1]! - at[0]!)} ms`);
  });

  test('the times missed are one job, and none joins one that still waits', async () => {
    const jobs = db.jobs();

    await jobs.schedule('late', 'late', { pattern: '0 * * * *' });
    await due('late', '3 days');
    await jobs.start();
    await until(async () => (await db.rows(`name = 'late'`)).length === 1, 'the missed one');

    // No handler takes it, so it waits when the next time comes.
    await due('late', '1 minute');
    await until(
      async () => (await jobs.schedules('late'))[0]!.nextAt.getTime() > Date.now(),
      'it moved on',
    );
    assert.equal((await db.rows(`name = 'late'`)).length, 1);
  });

  test('one that cannot be read is put off, and holds up no other', async () => {
    const said: [level: string, key: unknown][] = [];
    const jobs = db.jobs({
      log: (level, _message, fields) => void said.push([level, fields['key']]),
    });

    await jobs.schedule('mixed', 'broken', { pattern: '0 0 * * *' });
    await jobs.schedule('mixed', 'fine', { pattern: '0 0 * * *' });
    await db.pool.query(`UPDATE jobs.schedule SET time_zone = 'Mars/Base' WHERE key = 'broken'`);
    await due('broken', '1 hour');
    await due('fine', '1 minute');
    await jobs.start();
    await until(async () => (await db.rows(`name = 'mixed'`)).length === 1, 'the fine one');
    await sleep(100);

    assert.equal((await db.rows(`name = 'mixed'`))[0]!['key'], 'fine');
    assert.deepEqual(
      said.filter(([level]) => level === 'error'),
      [['error', 'broken']],
    );
  });
});

describe('history', { skip }, () => {
  let db: Database;

  before(async () => {
    db = await newDatabase();
  });

  after(async () => {
    await db.stop();
    await db.drop();
  });

  test('history counts the jobs of each hour, and stays once they are deleted', async () => {
    const jobs = db.jobs();

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, started_at, finished_at)
       SELECT 'counted', '{}', state, at - interval '2 seconds', at
       FROM (VALUES ('done', now() - interval '10 days'), ('done', now() - interval '10 days'),
         ('failed', now() - interval '10 days'), ('done', now())) v (state, at)`,
    );

    const since = new Date(Date.now() - 20 * 24 * 60 * 60_000);
    const told = async () =>
      (await jobs.history({ name: 'counted', since })).map(({ done, failed, runMs }) => ({
        done,
        failed,
        runMs,
      }));
    const expected = [
      { done: 2, failed: 1, runMs: 4000 },
      { done: 1, failed: 0, runMs: 2000 },
    ];

    assert.deepEqual(await told(), expected);

    // The start cleans up: the two done ones are past their time.
    await jobs.start();
    await until(async () => (await db.rows()).length === 2, 'the old ones deleted');
    assert.deepEqual(await told(), expected);

    const { rows } = await db.pool.query(`SELECT * FROM jobs.history WHERE name = 'counted'`);
    assert.equal(rows.length, 1);

    const today = await jobs.history({ name: 'counted' });
    assert.equal(today.length, 1);
    assert.equal(today[0]!.hour.getTime() % 3_600_000, 0);
    assert.ok((await jobs.history()).length >= today.length);
  });
});
