import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { newDatabase, queryOn, skip, sleep, until } from './database.ts';
import type { Database } from './database.ts';

/* What comes of a key that is taken, many jobs at once, a change of one that waits, and the list. */

describe('adding', { skip }, () => {
  let db: Database;

  before(async () => {
    db = await newDatabase();
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  const rowsOf = async (name: string) =>
    (await db.rows(`name = '${name}'`)).map((row) => [row['state'], row['data']]);

  test('replace puts a job in the place of the one that waits', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];

    const first = await jobs.add('replaced', 'old', {
      key: 'k',
      delayMs: 60_000,
      priority: 5,
      attempts: 1,
    });
    // As if it had run and failed.
    await db.pool.query(`UPDATE jobs.job SET attempts = 3, error = 'no' WHERE name = 'replaced'`);

    const again = await jobs.add('replaced', 'new', { key: 'k', ifTaken: 'replace', delayMs: 100 });
    const job = await jobs.get(first!);

    assert.equal(again, first);
    assert.deepEqual([job?.data, job?.priority, job?.attempts, job?.error], ['new', 0, 0, null]);
    assert.ok(job?.runAt && job.runAt.getTime() < Date.now() + 30_000);

    const [row] = await db.rows(`name = 'replaced'`);
    assert.equal(row!['max_attempts'], null);

    jobs.handle('replaced', async (data) => void seen.push(data));
    await jobs.start();
    await until(() => seen.length === 1, 'the job runs');
    assert.deepEqual(seen, ['new']);
  });

  test('follow leaves the one that waits, and adds where there is none', async () => {
    const jobs = db.jobs();
    const options = { key: 'k', ifTaken: 'follow' } as const;

    assert.ok(await jobs.add('waited', 1, options));
    assert.equal(await jobs.add('waited', 2, options), null);
    assert.deepEqual(await rowsOf('waited'), [['waiting', 1]]);
  });

  test('behind a run, one job is next in line, and runs once that is over', async () => {
    const jobs = db.jobs();
    const other = db.jobs();
    const seen: unknown[] = [];
    const go = Promise.withResolvers<void>();

    for (const queue of [jobs, other]) {
      queue.handle('line', async (data) => {
        seen.push(data);

        if (data === 'first') {
          await go.promise;
        }
      });
    }

    await jobs.start();
    await other.start();

    const first = await jobs.add('line', 'first', { key: 'k' });
    await until(() => seen.length === 1, 'the first runs');

    const next = await jobs.add('line', 'second', { key: 'k', ifTaken: 'follow' });
    assert.ok(next && next !== first);
    assert.equal(await jobs.add('line', 'not this', { key: 'k', ifTaken: 'follow' }), null);
    assert.equal(await jobs.add('line', 'nor this', { key: 'k' }), null);
    assert.equal(await jobs.add('line', 'third', { key: 'k', ifTaken: 'replace' }), next);

    const waiting = await jobs.get(next);
    assert.deepEqual(
      [waiting?.key, waiting?.state, waiting?.data, waiting?.runAt],
      ['k', 'waiting', 'third', null],
    );
    assert.equal((await jobs.latest('line', 'k'))?.id, first);

    await sleep(200);
    assert.deepEqual(seen, ['first']);
    go.resolve();
    await until(() => seen.length === 2, 'the next one');
    await until(async () => (await jobs.latest('line', 'k'))?.id === next, 'it has the key');
    assert.deepEqual(seen, ['first', 'third']);
  });

  test('the one next in line keeps its delay, takes what is appended, and goes with a cancel', async () => {
    const jobs = db.jobs();
    const go = Promise.withResolvers<void>();
    const seen: unknown[] = [];

    jobs.handle(
      'behind',
      async (data) => {
        seen.push(data);
        await go.promise;
      },
      { concurrency: 2 },
    );
    await jobs.start();
    await jobs.add('behind', {}, { key: 'k' });
    await jobs.add('behind', {}, { key: 'called off' });
    await until(() => seen.length === 2, 'both run');

    const next = await jobs.add('behind', {}, { key: 'k', ifTaken: 'follow', delayMs: 60_000 });
    const off = await jobs.add('behind', {}, { key: 'called off', ifTaken: 'follow' });

    assert.equal(await jobs.append('behind', 'k', 'by', 'ana'), true);
    assert.equal(await jobs.change({ name: 'behind', key: 'k' }, { priority: 7 }), true);
    assert.equal(await jobs.cancel({ name: 'behind', key: 'called off' }), true);

    const cancelled = await jobs.get(off!);
    assert.deepEqual([cancelled?.state, cancelled?.key], ['cancelled', 'called off']);

    go.resolve();
    await until(async () => (await jobs.get(next!))?.runAt !== null, 'its turn');

    const job = await jobs.get(next!);
    assert.deepEqual([job?.state, job?.data, job?.priority], ['waiting', { by: ['ana'] }, 7]);
    assert.ok(job!.runAt!.getTime() > Date.now() + 30_000);
    assert.equal(seen.length, 2);
  });

  test('add and append in one transaction: the job met does not begin before it is over', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];
    const client = await db.pool.connect();
    const inIt = { query: queryOn(client) };

    jobs.handle('joined', async (data) => void seen.push(data));
    await db.jobs().add('joined', { by: ['ana'] }, { key: 'k' });

    try {
      await client.query('BEGIN');
      assert.equal(await jobs.add('joined', {}, { key: 'k', ifTaken: 'follow', ...inIt }), null);
      await jobs.start();
      await sleep(100);
      assert.deepEqual(seen, []);
      assert.equal(await jobs.append('joined', 'k', 'by', 'ion', inIt), true);
      await client.query('COMMIT');
    } finally {
      client.release();
    }

    await until(() => seen.length === 1, 'the job runs');
    assert.deepEqual(seen, [{ by: ['ana', 'ion'] }]);
  });

  test('many processes adding and running a key lose no last change', async () => {
    const queues = Array.from({ length: 4 }, () => db.jobs());
    const seen: number[] = [];
    let running = 0;

    for (const queue of queues) {
      queue.handle('raced', async (data) => {
        running++;
        assert.equal(running, 1);
        await sleep(2);
        seen.push(data as number);
        running--;
      });
    }

    await Promise.all(queues.map((queue) => queue.start()));

    for (let n = 0; n < 60; n++) {
      // Each change after the one before it is written, by another process, as the runs go on.
      // oxlint-disable-next-line no-await-in-loop
      await queues[n % 4]!.add('raced', n, { key: 'k', ifTaken: 'replace' });
    }

    await until(() => seen.at(-1) === 59, 'the last change');
    await sleep(100);
    assert.equal(seen.at(-1), 59);
    assert.deepEqual(
      seen,
      seen.toSorted((a, b) => a - b),
    );
    assert.ok((await rowsOf('raced')).every(([state]) => state === 'done'));

    // And all at once: one job waits, whichever came last.
    await Promise.all(
      Array.from({ length: 40 }, (_, n) =>
        queues[n % 4]!.add('raced', 100, { key: 'z', ifTaken: 'replace', delayMs: 60_000 }),
      ),
    );
    assert.equal((await db.rows(`name = 'raced' AND state = 'waiting'`)).length, 1);
  });

  test('a job being added with the key of one next in line holds up no poll', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];
    const client = await db.pool.connect();

    jobs.handle('beside-next', async (data) => void seen.push(data));
    jobs.handle('free-next', async (data) => void seen.push(data));
    await db.pool.query(
      `INSERT INTO jobs.job (name, data, next_key, next_at, run_at)
       VALUES ('beside-next', '"next"', 'k', now(), 'infinity')`,
    );

    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO jobs.job (name, data, key) VALUES ('beside-next', '"first"', 'k')`,
      );
      await jobs.start();
      await jobs.add('free-next', 'free');
      await until(() => seen.length === 1, 'the free one');
      await client.query('COMMIT');
    } finally {
      client.release();
    }

    await until(() => seen.length === 3, 'both of the key');
    assert.deepEqual(seen, ['free', 'first', 'next']);
  });

  test('onceMs adds nothing for so long after the last one, done or not', async () => {
    const jobs = db.jobs();
    const once = { key: 'k', onceMs: 60_000 };

    jobs.handle('once', async () => {});
    await jobs.start();
    assert.ok(await jobs.add('once', 1, once));
    await until(async () => (await jobs.latest('once', 'k'))?.state === 'done', 'done');
    assert.equal(await jobs.add('once', 2, once), null);
    assert.ok(await jobs.add('once', 3, { key: 'other', onceMs: 60_000 }));

    await db.pool.query(
      `UPDATE jobs.job SET created_at = now() - interval '61 seconds' WHERE name = 'once'`,
    );
    const second = await jobs.add('once', 4, { ...once, delayMs: 60_000 });
    assert.ok(second);
    await jobs.cancel(second);
    assert.ok(await jobs.add('once', 5, once), 'a cancelled one does not count');
  });

  test('addMany adds in order, each with its own options, and says which it left out', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];

    await jobs.add('many', 'before', { key: 'taken', delayMs: 60_000 });

    const ids = await jobs.addMany('many', [
      { data: 'a' },
      { data: 'b', key: 'taken' },
      { data: 'c', key: 'twice' },
      { data: 'd', key: 'twice' },
      { data: null, priority: 9 },
      { data: 'later', delayMs: 60_000, attempts: 2, backoffMs: [1, 2], timeoutMs: 1000 },
    ]);

    assert.deepEqual(
      ids.map((id) => id !== null),
      [true, false, true, false, true, true],
    );
    assert.deepEqual(await jobs.addMany('many', []), []);

    const [later] = await db.rows(`id = ${ids[5]!}`);
    assert.deepEqual(
      [later!['max_attempts'], later!['backoff_steps'], later!['timeout_ms']],
      [2, [1, 2], 1000],
    );

    jobs.handle('many', async (data) => void seen.push(data));
    await jobs.start();
    await until(() => seen.length === 3, 'the three due');
    assert.deepEqual(seen, [null, 'a', 'c']);

    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');
      await jobs.addMany('many', [{ data: 1 }, { data: 2 }], { query: queryOn(client) });
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }

    assert.equal((await db.rows(`name = 'many'`)).length, 5);
  });

  test('change is for a job that waits, and leaves what it is not given', async () => {
    const jobs = db.jobs();
    const go = Promise.withResolvers<void>();
    const id = (await jobs.add('changed', { n: 1 }, { key: 'k', delayMs: 60_000, priority: 3 }))!;
    const asAdded = await jobs.get(id);

    assert.equal(await jobs.change(id, { backoffMs: [5, 6], attempts: 9 }), true);
    assert.deepEqual(await jobs.get(id), asAdded);
    assert.equal(await jobs.change(id, { backoffMs: 7 }), true);

    const [row] = await db.rows(`id = ${id}`);
    assert.deepEqual(
      [row!['backoff_steps'], row!['backoff_ms'], row!['max_attempts']],
      [null, 7, 9],
    );

    assert.equal(await jobs.change({ name: 'changed', key: 'k' }, { data: null }), true);
    assert.equal((await jobs.get(id))?.data, null);
    assert.equal(await jobs.change({ name: 'changed', key: 'none' }, { data: 1 }), false);

    jobs.handle('changed', () => go.promise);
    await jobs.start();
    assert.equal(await jobs.change(id, { delayMs: 0, priority: 0 }), true);
    await until(async () => (await jobs.get(id))?.state === 'running', 'running');
    assert.equal(await jobs.change(id, { data: 'too late' }), false);
    go.resolve();
    await until(async () => (await jobs.get(id))?.state === 'done', 'done');
    assert.equal(await jobs.change(id, { delayMs: 0 }), false);
    assert.equal((await jobs.get(id))?.data, null);
  });

  test('list finds by name, key and state, a page at a time', async () => {
    const jobs = db.jobs();
    const ids = await jobs.addMany(
      'listed',
      Array.from({ length: 5 }, (_, n) => ({ data: n, ...(n === 2 && { key: 'k' }) })),
    );

    await jobs.cancel(ids[4]!);

    const found = async (options: Parameters<typeof jobs.list>[0]) =>
      (await jobs.list({ name: 'listed', ...options })).map(({ data }) => data);

    assert.deepEqual(await found({}), [4, 3, 2, 1, 0]);
    assert.deepEqual(await found({ limit: 2 }), [4, 3]);
    assert.deepEqual(await found({ limit: 2, before: ids[3]! }), [2, 1]);
    assert.deepEqual(await found({ state: 'waiting' }), [3, 2, 1, 0]);
    assert.deepEqual(await found({ state: ['cancelled', 'done'] }), [4]);
    assert.deepEqual(await found({ state: [] }), []);
    assert.deepEqual(await found({ key: 'k' }), [2]);
    assert.deepEqual(await found({ key: 'k', state: 'done' }), []);
    assert.ok((await jobs.list()).length > 5);
  });

  test('options that make no sense add nothing', async () => {
    const jobs = db.jobs();

    for (const [options, error] of [
      [{ ifTaken: 'replace' }, TypeError],
      [{ onceMs: 1000 }, TypeError],
      [{ key: 'k', onceMs: 1000, ifTaken: 'follow' }, TypeError],
      [{ key: 'k', onceMs: 8 * 24 * 60 * 60_000 }, RangeError],
      [{ key: 'k', onceMs: 0 }, RangeError],
      [{ backoffMs: [] }, RangeError],
      [{ backoffMs: [1000, -1] }, RangeError],
      [{ delayMs: Number.NaN }, RangeError],
      [{ runAt: new Date('never') }, RangeError],
    ] as const) {
      // oxlint-disable-next-line no-await-in-loop
      await assert.rejects(jobs.add('senseless', {}, options), error, JSON.stringify(options));
    }

    await assert.rejects(jobs.addMany('senseless', [{ data: 1 }, { data: 2, key: '' }]), TypeError);
    assert.deepEqual(await rowsOf('senseless'), []);
  });
});
