import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { JobPostponed } from '@jobber-space/jobs';

import { newDatabase, queryOn, skip, sleep, until } from './database.ts';
import type { Database } from './database.ts';

/* What holds jobs back, a pause with an end and the order of a group, and many of them at once. */

describe('held', { skip }, () => {
  let db: Database;

  before(async () => {
    db = await newDatabase();
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  const pausedUntil = async (name: string): Promise<number | null | undefined> => {
    const { rows } = await db.pool.query<{ paused: boolean; paused_until: Date | null }>(
      'SELECT paused, paused_until FROM jobs.queue WHERE name = $1',
      [name],
    );

    return rows[0]?.paused ? (rows[0].paused_until?.getTime() ?? null) : undefined;
  };

  test('a pause with an end holds every process, and ends by itself', async () => {
    const [jobs, other] = [db.jobs(), db.jobs()];
    const seen: number[] = [];

    for (const queue of [jobs, other]) {
      queue.handle('timed-pause', async () => void seen.push(Date.now()));
    }

    const end = Date.now() + 600;

    assert.equal(await jobs.pause('timed-pause', { until: new Date(end) }), true);
    await jobs.add('timed-pause', 1);
    await Promise.all([jobs.start(), other.start()]);

    const stats = (await jobs.stats()).find(({ name }) => name === 'timed-pause');
    assert.deepEqual([stats?.paused, stats?.pausedUntil?.getTime()], [true, end]);

    await until(() => seen.length === 1, 'run once it is over');
    assert.ok(seen[0]! >= end - 5);
    assert.equal(await jobs.resume('timed-pause'), false, 'it is over already');
  });

  test('a pause is only made longer, and one with no end stays', async () => {
    const jobs = db.jobs();
    const soon = Date.now() + 60_000;
    const later = soon + 60_000;

    assert.equal(await jobs.pause('longer', { until: new Date(Date.now() - 1000) }), false);
    assert.equal(await pausedUntil('longer'), undefined);
    assert.equal(await jobs.pause('longer', { until: new Date(later) }), true);
    assert.equal(await jobs.pause('longer', { until: new Date(soon) }), false);
    assert.equal(await pausedUntil('longer'), later);
    assert.equal(await jobs.pause('longer'), true);
    assert.equal(await jobs.pause('longer', { until: new Date(later) }), false);
    assert.equal(await jobs.pause('longer'), false);
    assert.equal(await pausedUntil('longer'), null);
    assert.equal(await jobs.resume('longer'), true);
    assert.equal(
      await jobs.pause('longer', { until: new Date(soon) }),
      true,
      'shorter once resumed',
    );
    assert.equal(await pausedUntil('longer'), soon);
  });

  test('a run that is postponed with a pause holds the others of its name', async () => {
    const jobs = db.jobs();
    const seen: [unknown, number][] = [];
    let end = 0;

    jobs.handle('provider', async (data) => {
      if (end === 0) {
        end = Date.now() + 500;
        throw new JobPostponed(new Date(end), { pause: true });
      }

      seen.push([data, Date.now()]);
    });
    jobs.handle('another', async (data) => void seen.push([data, Date.now()]));
    await jobs.addMany('provider', [{ data: 1 }, { data: 2 }, { data: 3 }]);
    await jobs.start();
    await until(() => end > 0, 'the first is refused');
    await jobs.add('another', 'free');
    await until(() => seen.length === 4, 'all run');

    assert.equal(seen[0]![0], 'free');
    assert.ok(seen.slice(1).every(([, at]) => at >= end - 5));

    const rows = await db.rows(`name = 'provider'`);
    assert.ok(
      rows.every((row) => row['attempts'] === 1),
      'no attempt is spent',
    );
  });

  test('groupInOrder: none of a group passes one that will run again', async () => {
    const queues = [db.jobs(), db.jobs()];
    const seen: string[] = [];
    let running = 0;
    let most = 0;

    for (const queue of queues) {
      queue.handle(
        'ordered',
        async (data, { attempt }) => {
          const text = String(data);

          if (text.startsWith('a')) {
            running++;
            most = Math.max(most, running);
          }

          await sleep(5);
          seen.push(`${text}#${attempt}`);

          if (text.startsWith('a')) {
            running--;
          }

          if (text === 'a1' && attempt < 3) {
            throw new Error('again');
          }

          if (text === 'a3') {
            throw new Error('for good');
          }
        },
        { concurrency: 5, groupInOrder: true, attempts: 3, backoffMs: [150] },
      );
    }

    await queues[0]!.addMany('ordered', [
      ...['a1', 'a2', 'a3', 'a4'].map((data) => ({ data, group: 'a' })),
      { data: 'b1', group: 'b' },
      { data: 'none' },
    ]);
    await Promise.all(queues.map((queue) => queue.start()));
    await until(() => seen.includes('a4#1'), 'the last of the group');

    assert.deepEqual(
      seen.filter((one) => one.startsWith('a')),
      ['a1#1', 'a1#2', 'a1#3', 'a2#1', 'a3#1', 'a3#2', 'a3#3', 'a4#1'],
    );
    assert.equal(most, 1);
    assert.ok(seen.indexOf('b1#1') < seen.indexOf('a1#2'), 'another group goes on');
    assert.ok(seen.indexOf('none#1') < seen.indexOf('a1#2'), 'and those of no group');
  });

  test('groupInOrder: a job yet to come holds nothing, one cancelled no longer does', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];

    jobs.handle(
      'ordered-held',
      async (data) => {
        seen.push(data);

        if (data === 'fails') {
          throw new Error('in a minute');
        }
      },
      { groupInOrder: true, backoffMs: [60_000] },
    );
    await jobs.add('ordered-held', 'later', { group: 'a', delayMs: 60_000 });

    const id = await jobs.add('ordered-held', 'fails', { group: 'a' });

    await jobs.add('ordered-held', 'after', { group: 'a' });
    await jobs.start();
    await until(async () => (await jobs.get(id!))?.error !== null, 'failed once');
    await sleep(150);
    assert.deepEqual(seen, ['fails']);
    assert.equal(await jobs.cancel(id!), true);
    await until(() => seen.length === 2, 'the next');
    assert.deepEqual(seen, ['fails', 'after']);
  });

  test('groupInOrder: a key taken by a later job of the group is no deadlock', async () => {
    const jobs = db.jobs();
    const go = Promise.withResolvers<void>();
    const seen: unknown[] = [];

    jobs.handle(
      'ordered-key',
      async (data) => {
        seen.push(data);
        await go.promise;
      },
      { groupInOrder: true },
    );
    await jobs.add('ordered-key', 1, { group: 'a', key: 'k' });
    await jobs.start();
    await until(() => seen.length === 1, 'the first runs');
    await jobs.add('ordered-key', 2, { group: 'a', key: 'k', ifTaken: 'follow' });
    await jobs.add('ordered-key', 3, { group: 'a' });
    go.resolve();
    await until(() => seen.length === 3, 'all of them');
    assert.throws(() => {
      jobs.handle('both', async () => {}, { groupInOrder: true, groupConcurrency: 2 });
    }, RangeError);
  });

  test('cancelMany calls off those of a name, or of a group, that wait or run', async () => {
    const jobs = db.jobs();
    let aborted = false;

    jobs.handle(
      'called-off',
      (_data, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            aborted = true;
            reject(new Error('stopped'));
          });
        }),
    );
    await jobs.add('called-off', 'runs', { group: 'a', priority: 1 });
    await jobs.addMany(
      'called-off',
      Array.from({ length: 2300 }, (_, data) => ({ data, group: data % 2 ? 'a' : 'b' })),
    );
    await jobs.add('not-called-off', 1, { group: 'a' });
    await jobs.start();
    await until(async () => (await db.rows(`state = 'running'`)).length === 1, 'one runs');

    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');
      assert.equal(await jobs.cancelMany({ name: 'called-off' }, { query: queryOn(client) }), 2301);
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }

    assert.equal(await jobs.cancelMany({ name: 'called-off', group: 'a' }), 1151);
    await until(() => aborted, 'the one that runs is told');
    await until(
      async () => (await db.rows(`name = 'called-off' AND state = 'cancelled'`)).length === 1151,
      'all of the group',
    );
    assert.equal((await db.rows(`name = 'not-called-off' AND state = 'waiting'`)).length, 1);
    await assert.rejects(jobs.cancelMany({ name: 'called-off', group: '' }), TypeError);
  });

  test('retryMany runs again those that failed since then, the last one of a key', async () => {
    const jobs = db.jobs();

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, attempts, claims, finished_at, group_key, key)
       SELECT 'outage', to_jsonb(g), 'failed', 5, 5, now() - make_interval(mins => g), 'g' || g % 2,
         CASE WHEN g IN (1, 3) THEN 'one' END
       FROM generate_series(1, 2500) g`,
    );
    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, finished_at) VALUES
         ('outage', '"cancelled"', 'cancelled', now()), ('other-outage', '1', 'failed', now())`,
    );

    const hour = new Date(Date.now() - 60 * 60_000 - 30_000);

    // 60 of them failed within the hour, 30 of each group; two have one key, and the later is 3.
    assert.equal(await jobs.retryMany({ name: 'outage', group: 'g1', since: hour }), 29);
    assert.deepEqual(
      (await db.rows(`name = 'outage' AND key = 'one' AND state = 'waiting'`)).map(
        (row) => row['data'],
      ),
      [3],
    );
    assert.equal(await jobs.retryMany({ name: 'outage' }), 2470);

    const rows = await db.rows(`state <> 'waiting' AND name LIKE '%outage'`);
    assert.deepEqual(
      rows.map((row) => row['state']).toSorted((a, b) => (String(a) < String(b) ? -1 : 1)),
      ['cancelled', 'failed', 'failed'],
    );
    assert.equal(
      (await db.rows(`name = 'outage' AND state = 'waiting' AND attempts > 0`)).length,
      0,
    );
  });
});
