import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { z } from 'zod';

import { JobAborted, JobPostponed, newJobs } from '@jobber-space/jobs';
import type { JobEvent } from '@jobber-space/jobs';

import { newDatabase, queryOn, skip, sleep, until } from './database.ts';
import type { Database } from './database.ts';

/* Jobs that have to do with one another: groups, batches, one after others; and with a transaction. */

const byText = (a: unknown, b: unknown) => String(a).localeCompare(String(b));

describe('together', { skip }, () => {
  let db: Database;

  before(async () => {
    db = await newDatabase();
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  const states = async (name: string) =>
    (await db.rows(`name = '${name}'`)).map((row) => row['state']);

  test('groups take turns, whatever each has waiting', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];

    await jobs.addMany('turns', [
      ...['a1', 'a2', 'a3', 'a4'].map((data) => ({ data, group: 'a' })),
      ...['b1', 'b2'].map((data) => ({ data, group: 'b' })),
      ...['n1', 'n2'].map((data) => ({ data })),
      { data: 'a!', group: 'a', priority: 1 },
    ]);

    // Four at a time, taken in one claim: the turns are seen from one claim to the next.
    jobs.handle(
      'turns',
      async (data) => {
        seen.push(data);
        await sleep(30);
      },
      { concurrency: 4, groupConcurrency: 4, globalConcurrency: 4 },
    );
    await jobs.start();
    await until(async () => (await states('turns')).every((state) => state === 'done'), 'all done');

    // Of priority 1 first; then the first of each group before a second of any.
    assert.deepEqual(seen.slice(0, 4).toSorted(byText), ['a!', 'a1', 'b1', 'n1']);
    assert.equal(seen.length, 9);
    assert.deepEqual(
      seen.filter((data) => String(data).startsWith('a')),
      seen.filter((data) => String(data).startsWith('a')).toSorted(byText),
    );
  });

  test('groupConcurrency holds in all processes, and holds up no other group', async () => {
    const queues = [db.jobs(), db.jobs(), db.jobs()];
    const running = new Map<string, number>();
    const most = new Map<string, number>();
    let done = 0;

    for (const queue of queues) {
      queue.handle(
        'per-group',
        async (data) => {
          const group = String(data);

          running.set(group, (running.get(group) ?? 0) + 1);
          most.set(group, Math.max(most.get(group) ?? 0, running.get(group)!));
          await sleep(5);
          running.set(group, running.get(group)! - 1);
          done++;
        },
        { concurrency: 6, groupConcurrency: 2 },
      );
    }

    await queues[0]!.addMany('per-group', [
      ...Array.from({ length: 40 }, () => ({ data: 'big', group: 'big' })),
      ...Array.from({ length: 6 }, () => ({ data: 'small', group: 'small' })),
      ...Array.from({ length: 12 }, () => ({ data: 'none' })),
    ]);
    await Promise.all(queues.map((queue) => queue.start()));
    await until(() => done === 58, 'all done');
    assert.equal(most.get('big'), 2);
    assert.equal(most.get('small'), 2);
    assert.ok(most.get('none')! > 2, 'those of no group have no such limit');
  });

  test('a group is told, listed and changed, and held in place of a key', async () => {
    const jobs = db.jobs();
    const id = await jobs.add('grouped', 1, { group: 'a', key: 'k', delayMs: 60_000 });

    assert.equal((await jobs.get(id!))?.group, 'a');
    assert.equal(await jobs.change(id!, { group: 'b' }), true);
    assert.equal((await jobs.list({ name: 'grouped', group: 'a' })).length, 0);
    assert.equal((await jobs.list({ name: 'grouped', group: 'b' })).length, 1);
    await jobs.add('grouped', 2, { group: 'c', key: 'k', ifTaken: 'replace', delayMs: 60_000 });
    assert.equal((await jobs.get(id!))?.group, 'c');
    await assert.rejects(jobs.add('grouped', 1, { group: '' }), TypeError);
  });

  test('a job after others runs once all are done, and has their results', async () => {
    const jobs = db.jobs();
    const go = Promise.withResolvers<void>();
    const seen: unknown[] = [];

    jobs.handle(
      'part',
      async (data) => {
        if (data === 2) {
          await go.promise;
        }

        return Number(data) * 10;
      },
      { concurrency: 3 },
    );
    jobs.handle('whole', async (_data, run) => {
      const parts = await run.after();

      seen.push(parts.map(({ result }) => result));

      return 'whole';
    });
    jobs.handle('last', async (_data, run) => void seen.push((await run.after())[0]?.result));
    await jobs.start();

    const client = await db.pool.connect();
    let whole: string | null;

    try {
      await client.query('BEGIN');

      const inIt = { query: queryOn(client) };
      const parts = await jobs.addMany('part', [{ data: 1 }, { data: 2 }, { data: 3 }], inIt);

      whole = await jobs.add('whole', {}, { after: parts.map((id) => id!).toReversed(), ...inIt });
      await jobs.add('last', {}, { after: [whole!], ...inIt });
      await client.query('COMMIT');
    } finally {
      client.release();
    }

    await until(async () => (await states('part')).includes('done'), 'the first part');
    await sleep(100);

    const waiting = await jobs.get(whole!);
    assert.deepEqual([waiting?.state, waiting?.runAt, waiting?.after.length], ['waiting', null, 3]);
    assert.deepEqual(seen, []);
    go.resolve();
    await until(() => seen.length === 2, 'the whole, and the last');
    assert.deepEqual(seen, [[30, 20, 10], 'whole']);
  });

  test('a job after one that failed or was cancelled fails too, unless it says it runs', async () => {
    const events: JobEvent[] = [];
    const jobs = db.jobs({ onEvent: (event) => void events.push(event) });
    const seen: unknown[] = [];
    const failed: unknown[] = [];

    jobs.handle('broken', () => Promise.reject(new Error('no')), { attempts: 1 });
    jobs.handle('then', async (data) => void seen.push(data), {
      onFailed: (data, error) => void failed.push([data, error]),
    });

    const never = await jobs.add('unhandled', {}, { delayMs: 60_000 });
    const broken = await jobs.add('broken', {});
    const first = await jobs.add('then', 'first', { after: [broken!, never!] });
    const chained = await jobs.add('then', 'chained', { after: [first!] });
    const both = { after: [broken!, never!], ifAfterFails: 'run' } as const;
    const anyway = await jobs.add('then', 'anyway', both);

    await jobs.start();
    await until(() => failed.length === 2, 'both told');

    // At once, with the other still to come; and what came after it in its turn.
    assert.deepEqual(failed, [
      ['first', `Not run: the job ${broken!}, which it comes after, is failed`],
      ['chained', `Not run: the job ${first!}, which it comes after, is failed`],
    ]);
    assert.equal(events.filter(({ name, type }) => name === 'then' && type === 'failed').length, 2);
    assert.deepEqual(seen, []);
    assert.equal((await jobs.get(anyway!))?.state, 'waiting');

    await jobs.cancel(never!);
    await until(() => seen.length === 1, 'the one that runs anyway');
    assert.deepEqual(seen, ['anyway']);

    assert.equal(await jobs.retry(chained!), true);
    await until(() => seen.length === 2, 'run by hand');
  });

  test('a job after others keeps its own time, may be changed and called off', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];

    jobs.handle('timed', async (data) => void seen.push(data), { concurrency: 5 });

    const first = await jobs.add('timed', 'first', { delayMs: 200 });
    const later = await jobs.add('timed', 'later', { after: [first!], delayMs: 60_000 });
    const changed = await jobs.add('timed', 'as added', { after: [first!] });
    const off = await jobs.add('timed', 'off', { after: [first!] });
    const free = await jobs.add('timed', 'of one that is no more', { after: ['999999999'] });

    assert.equal(await jobs.change(changed!, { data: 'changed', delayMs: 0 }), true);
    assert.equal((await jobs.get(changed!))?.runAt, null);
    assert.equal(await jobs.cancel(off!), true);
    await jobs.start();
    await until(() => seen.length === 3, 'three run');
    assert.deepEqual(seen.toSorted(byText), ['changed', 'first', 'of one that is no more']);
    assert.ok(seen.indexOf('first') < seen.indexOf('changed'));
    assert.ok(free);

    const waiting = await jobs.get(later!);
    assert.ok(waiting?.runAt && waiting.runAt.getTime() > Date.now() + 30_000);
    await assert.rejects(
      jobs.add('timed', 1, { key: 'k', ifTaken: 'follow', after: [first!] }),
      TypeError,
    );
    await assert.rejects(jobs.add('timed', 1, { ifAfterFails: 'run' }), TypeError);
  });

  test('complete ends the job with the work of its transaction, or neither', async () => {
    const events: JobEvent[] = [];
    const jobs = db.jobs({ onEvent: (event) => void events.push(event) });

    await db.pool.query('CREATE TABLE work (attempt int)');
    jobs.handle(
      'exact',
      async (_data, { attempt, complete }) => {
        const client = await db.pool.connect();

        try {
          await client.query('BEGIN');
          await client.query('INSERT INTO work VALUES ($1)', [attempt]);
          await complete({ result: { attempt }, query: queryOn(client) });

          if (attempt === 1) {
            throw new Error('before the commit');
          }

          await client.query('COMMIT');
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        } finally {
          client.release();
        }

        // Past the commit, the job is done whatever comes: it isn't run again, nor told to stop.
        await sleep(100);
        throw new Error('too late to matter');
      },
      { backoffMs: 1 },
    );
    await jobs.start();

    const id = await jobs.add('exact', {});
    await until(() => events.some(({ type }) => type === 'done'), 'done');

    const job = await jobs.get(id!);
    assert.deepEqual([job?.state, job?.attempts, job?.result], ['done', 2, { attempt: 2 }]);
    assert.deepEqual((await db.pool.query('SELECT attempt FROM work')).rows, [{ attempt: 2 }]);
    assert.deepEqual(
      events.map(({ type }) => type),
      ['started', 'retrying', 'started', 'done'],
    );
  });

  test('complete throws where the job is no longer the run’s, and the work is undone', async () => {
    const jobs = db.jobs({ pollMs: 60_000 });
    let thrown: unknown;

    await db.pool.query('CREATE TABLE stolen_work (id int)');
    jobs.handle('taken-away', async (_data, { complete }) => {
      const client = await db.pool.connect();

      try {
        await client.query('BEGIN');
        await client.query('INSERT INTO stolen_work VALUES (1)');
        await db.pool.query(`UPDATE jobs.job SET claims = claims + 1 WHERE name = 'taken-away'`);
        await complete({ query: queryOn(client) });
        await client.query('COMMIT');
      } catch (error) {
        thrown = error;
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    });
    await jobs.start();
    await jobs.add('taken-away', {});
    await until(() => thrown !== undefined, 'refused');
    assert.ok(thrown instanceof JobAborted && thrown.reason === 'lost');
    assert.equal((await db.pool.query('SELECT FROM stolen_work')).rowCount, 0);
    assert.deepEqual(await states('taken-away'), ['running']);
  });

  test('a lost job in an open transaction holds up no poll', async () => {
    const jobs = db.jobs({ leaseMs: 100 });
    const seen: unknown[] = [];
    const client = await db.pool.connect();

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, attempts, claims, locked_until)
       SELECT name, '"lost"', 'running', 1, 1, now() - interval '1 minute'
       FROM (VALUES ('held-lost'), ('held-lost-elsewhere')) v(name)`,
    );
    jobs.handle('held-lost', async (data) => void seen.push(data), { backoffMs: [0] });
    jobs.handle('free-lost', async (data) => void seen.push(data));

    try {
      await client.query('BEGIN');
      await client.query(`SELECT FROM jobs.job WHERE name LIKE 'held-lost%' FOR UPDATE`);
      await jobs.start();
      await jobs.add('free-lost', 'free');
      await until(() => seen.length === 1, 'the free one');
      await client.query('COMMIT');
    } finally {
      client.release();
    }

    await until(() => seen.length === 2, 'the lost one');
    assert.deepEqual(seen, ['free', 'lost']);
    await until(async () => (await states('held-lost-elsewhere'))[0] === 'waiting', 'the other');
  });

  test('a batch is given what is due, and each job ends on its own', async () => {
    const jobs = db.jobs();
    const batches: unknown[][] = [];

    jobs.handleMany(
      'batched',
      async (batch) => {
        batches.push(batch.map(({ data }) => data));

        for (const job of batch) {
          if (job.data === 3 && job.run.attempt === 1) {
            job.fail(new Error('not this one'));
          }

          // A postponed run spends no attempt: the batch is what tells the first time.
          if (job.data === 4 && batches.length === 2) {
            job.fail(new JobPostponed(new Date()));
          }
        }

        return batch.map(({ data }) => `r${String(data)}`);
      },
      { size: 3, backoffMs: [0] },
    );

    const ids = await jobs.addMany(
      'batched',
      Array.from({ length: 7 }, (_, data) => ({ data })),
    );
    await jobs.start();
    await until(async () => (await states('batched')).every((state) => state === 'done'), 'done');

    assert.deepEqual(batches.slice(0, 2), [
      [0, 1, 2],
      [3, 4, 5],
    ]);
    assert.ok(batches.every((batch) => batch.length <= 3));

    const ended = await Promise.all(ids.map((id) => jobs.get(id!)));
    assert.deepEqual(
      ended.map((job) => job?.result),
      ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6'],
    );
    assert.deepEqual(
      ended.map((job) => job?.attempts),
      [1, 1, 1, 2, 1, 1, 1],
    );
  });

  test('a batch that throws fails all of it; concurrency is of batches', async () => {
    const failed: unknown[] = [];
    const jobs = db.jobs();
    let running = 0;
    let most = 0;

    jobs.handleMany(
      'batch-fails',
      async (batch) => {
        running++;
        most = Math.max(most, running);
        await sleep(20);
        running--;
        assert.equal(batch.length, 5);
        throw new Error('all of it');
      },
      {
        size: 5,
        concurrency: 2,
        attempts: 1,
        onFailed: (data, error) => void failed.push([data, error]),
      },
    );
    await jobs.addMany(
      'batch-fails',
      Array.from({ length: 20 }, (_, data) => ({ data })),
    );
    await jobs.start();
    await until(() => failed.length === 20, 'all failed');
    assert.equal(most, 2);
    assert.ok(failed.every((one) => (one as unknown[])[1] === 'all of it'));
  });

  test('a job whose data does not fit, or that around stops, is not waited for by its batch', async () => {
    const batches: unknown[][] = [];
    const jobs = newJobs({
      query: db.query,
      pollMs: 20,
      log: () => {},
      schemas: { fits: z.object({ n: z.number() }) },
      around: async ({ data }, next) => ((data as { n: number }).n === 9 ? 'skipped' : next()),
    });

    try {
      jobs.handleMany(
        'fits',
        async (batch) => {
          batches.push(batch.map(({ data }) => data.n));
        },
        { size: 10, attempts: 1 },
      );
      await db.pool.query(
        `INSERT INTO jobs.job (name, data) VALUES
           ('fits', '{"n": 1}'), ('fits', '{"n": "x"}'), ('fits', '{"n": 9}'), ('fits', '{"n": 2}')`,
      );
      await jobs.start();
      await until(
        async () =>
          (await states('fits')).every((state) => state !== 'waiting' && state !== 'running'),
        'all over',
      );
      assert.deepEqual(batches, [[1, 2]]);
      assert.deepEqual(await states('fits'), ['done', 'failed', 'done', 'done']);
    } finally {
      await jobs.stop();
    }
  });

  test('a stop hands a batch back unspent', async () => {
    const jobs = db.jobs();

    jobs.handleMany(
      'batch-stops',
      (batch) =>
        new Promise((_resolve, reject) => {
          batch[0]!.run.signal.addEventListener('abort', () => {
            reject(new Error('stopped'));
          });
        }),
      { size: 4 },
    );
    await jobs.addMany('batch-stops', [{ data: 1 }, { data: 2 }]);
    await jobs.start();
    await until(async () => (await states('batch-stops'))[1] === 'running', 'running');
    await jobs.stop();

    const rows = await db.rows(`name = 'batch-stops'`);
    assert.deepEqual(
      rows.map((row) => [row['state'], row['attempts']]),
      [
        ['waiting', 0],
        ['waiting', 0],
      ],
    );
  });
});
