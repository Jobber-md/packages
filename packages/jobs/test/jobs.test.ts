import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { JobAborted, JobPostponed, JobUnrecoverable, newJobs } from '@jobber-space/jobs';
import type { JobRun } from '@jobber-space/jobs';

import { newDatabase, queryOn, skip, sleep, until } from './database.ts';
import type { Database } from './database.ts';

/* The queue on a real PostgreSQL. Each test has job names of its own, as the file shares a table. */

/** Rejects with the signal's reason once it aborts, as `fetch` does. */
const untilAborted = (signal: AbortSignal): Promise<never> =>
  new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => {
      reject(signal.reason as Error);
    });
  });

describe('jobs', { skip }, () => {
  let db: Database;

  const stateOf = async (name: string) =>
    (await db.rows(`name = '${name}'`)).map((r) => r['state']);

  before(async () => {
    db = await newDatabase();
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  test('a job runs once, with its data as it was', async () => {
    const jobs = db.jobs();
    const seen: { data: unknown; run: JobRun }[] = [];
    const data = { text: `"quotes" 'and' $1 \\ ș 🙂`, list: [1, null, { deep: true }], none: null };

    jobs.handle('echo', async (given, run) => {
      seen.push({ data: given, run });
    });
    await jobs.start();
    const id = await jobs.add('echo', data);
    await until(async () => (await stateOf('echo'))[0] === 'done', 'the job done');

    assert.equal(seen.length, 1);
    assert.equal(seen[0]!.run.id, id);
    assert.deepEqual(seen[0]!.data, data);
    assert.equal(seen[0]!.run.attempt, 1);
    assert.equal(seen[0]!.run.lastAttempt, false);
    assert.ok(Math.abs(seen[0]!.run.createdAt.getTime() - Date.now()) < 60_000);
    assert.ok(jobs.polledAt());
  });

  test('a job added in a transaction is there only if the transaction is', async () => {
    const jobs = db.jobs();
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');
      await jobs.add('tx', {}, { query: queryOn(client) });
      assert.equal((await db.rows(`name = 'tx'`)).length, 0);
      await client.query('ROLLBACK');
      assert.equal((await db.rows(`name = 'tx'`)).length, 0);

      await client.query('BEGIN');
      await jobs.add('tx', {}, { query: queryOn(client) });
      await client.query('COMMIT');
      assert.equal((await db.rows(`name = 'tx'`)).length, 1);
    } finally {
      client.release();
    }
  });

  test('one key, one live job; a new one once it is done', async () => {
    const jobs = db.jobs();

    assert.ok(await jobs.add('keyed', {}, { key: 'a' }));
    assert.equal(await jobs.add('keyed', {}, { key: 'a' }), null);
    assert.ok(await jobs.add('keyed', {}, { key: 'b' }));
    assert.ok(await jobs.add('keyed', {}));
    assert.ok(await jobs.add('keyed', {}));
    await assert.rejects(jobs.add('keyed', {}, { key: '' }), TypeError);

    jobs.handle('keyed', async () => {}, { concurrency: 5 });
    await jobs.start();
    await until(async () => (await stateOf('keyed')).every((s) => s === 'done'), 'all done');
    assert.ok(await jobs.add('keyed', {}, { key: 'a' }));
  });

  test('of the due jobs the higher priority goes first, then the longest due', async () => {
    for (const [name, options] of [
      ['ordered', {}],
      ['ordered-limited', { globalConcurrency: 1 }],
    ] as const) {
      const jobs = db.jobs();
      const seen: unknown[] = [];

      jobs.handle(name, async (data) => void seen.push(data), options);

      // One after another, so that each is due later than the one before.
      // oxlint-disable no-await-in-loop
      await jobs.add(name, 'low', { priority: -1 });
      await jobs.add(name, 'plain');
      await jobs.add(name, 'high', { priority: 10 });
      await jobs.add(name, 'plain too');
      await jobs.add(name, 'highest, not yet', { priority: 99, delayMs: 60_000 });
      await jobs.start();
      await until(() => seen.length === 4, name);
      // oxlint-enable no-await-in-loop
      assert.deepEqual(seen, ['high', 'plain', 'plain too', 'low']);
    }
  });

  test('a cancelled job that waits never runs, and leaves its key', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];
    const failed: unknown[] = [];

    jobs.handle('called-off', async (data) => void seen.push(data), {
      onFailed: (data) => void failed.push(data),
    });

    const byId = await jobs.add('called-off', 'by id', { delayMs: 200 });
    const byKey = await jobs.add('called-off', 'by key', { key: 'k', delayMs: 200 });

    assert.ok(byId && byKey);
    assert.equal(await jobs.cancel(byId), true);
    assert.equal(await jobs.cancel(byId), false);
    assert.equal(await jobs.cancel({ name: 'called-off', key: 'none' }), false);
    assert.equal(await jobs.cancel({ name: 'called-off', key: 'k' }), true);

    const cancelled = await jobs.get(byKey);
    assert.equal(cancelled?.state, 'cancelled');
    assert.ok(cancelled.finishedAt);

    assert.ok(await jobs.add('called-off', 'its key again', { key: 'k' }));
    await jobs.start();
    await until(() => seen.length === 1, 'the third');
    await sleep(300);
    assert.deepEqual(seen, ['its key again']);

    const hour = (await jobs.history({ name: 'called-off' })).at(-1);
    assert.deepEqual([hour?.done, hour?.failed], [1, 0]);

    assert.equal(await jobs.retry(byId), true);
    await until(() => seen.length === 2, 'the first, wanted after all');
    await until(async () => (await jobs.get(byId))?.state === 'done', 'done');
    assert.deepEqual(failed, []);
  });

  test('a cancel in a transaction undone cancels nothing', async () => {
    const jobs = db.jobs();
    const client = await db.pool.connect();
    const id = await jobs.add('kept', {});

    try {
      await client.query('BEGIN');
      assert.equal(await jobs.cancel(id!, { query: queryOn(client) }), true);
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }

    assert.equal((await jobs.get(id!))?.state, 'waiting');
  });

  test('a cancelled run is told by its signal, from any process, and is not repeated', async () => {
    const jobs = db.jobs();
    const failed: unknown[] = [];
    const go = Promise.withResolvers<void>();
    let attempts = 0;
    let reason: unknown;

    jobs.handle(
      'interrupted',
      async (_data, { signal }) => {
        attempts++;
        await untilAborted(signal).catch((error: unknown) => {
          reason = error;
        });
        await go.promise;
        throw new Error('stopped half way');
      },
      { backoffMs: 1, onFailed: (data) => void failed.push(data) },
    );
    await jobs.start();

    const id = await jobs.add('interrupted', {}, { key: 'k' });
    await until(() => attempts === 1, 'running');
    assert.equal(await db.jobs().cancel(id!), true);
    await until(() => reason !== undefined, 'told');
    assert.ok(reason instanceof JobAborted);
    assert.equal(reason.reason, 'cancelled');

    // Until the run lets go of it, its key and its place are held.
    assert.equal((await jobs.get(id!))?.state, 'running');
    assert.equal(await jobs.add('interrupted', {}, { key: 'k' }), null);

    go.resolve();
    await until(async () => (await jobs.get(id!))?.state === 'cancelled', 'cancelled');
    await sleep(100);
    assert.equal(attempts, 1);
    assert.deepEqual(failed, []);
  });

  test('a run that does its work in spite of a cancel is done', async () => {
    const jobs = db.jobs();
    const go = Promise.withResolvers<void>();

    jobs.handle('through', () => go.promise);
    await jobs.start();

    const id = await jobs.add('through', {});
    await until(async () => (await stateOf('through'))[0] === 'running', 'running');
    await jobs.cancel(id!);
    go.resolve();
    await until(async () => (await jobs.get(id!))?.state === 'done', 'done');
  });

  test('a cancelled job whose process stopped or died does not come back', async () => {
    const jobs = db.jobs();
    const failed: unknown[] = [];
    const stopping = db.jobs({ pollMs: 60_000 });

    stopping.handle('halted', (_data, { signal }) => untilAborted(signal));
    await stopping.start();
    await stopping.add('halted', {});
    await until(async () => (await stateOf('halted'))[0] === 'running', 'running');
    // From another process, so this one learns of it only by its stop.
    await jobs.cancel((await db.rows(`name = 'halted'`))[0]!['id'] as string);
    await stopping.stop();
    assert.deepEqual(await stateOf('halted'), ['cancelled']);

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, attempts, claims, locked_until, cancelled_at)
       SELECT name, '{}', 'running', attempts, 1, now() - interval '1 minute', now()
       FROM (VALUES ('dead', 1), ('dead', 5), ('dead-elsewhere', 1)) v(name, attempts)`,
    );
    jobs.handle('dead', async () => {}, { onFailed: (data) => void failed.push(data) });
    await jobs.start();
    await until(
      async () => !(await stateOf('dead')).includes('running'),
      'the lost ones taken back',
    );
    await until(async () => (await stateOf('dead-elsewhere'))[0] !== 'running', 'and the other');
    assert.deepEqual(await stateOf('dead'), ['cancelled', 'cancelled']);
    assert.deepEqual(await stateOf('dead-elsewhere'), ['cancelled']);
    assert.deepEqual(failed, []);
  });

  test('what a handler returns and reports is told by get and latest', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];
    const go = Promise.withResolvers<void>();

    jobs.handle(
      'telling',
      async (_data, run) => {
        seen.push(run.progress);
        await run.report({ page: run.attempt });
        seen.push(run.progress);

        if (run.attempt === 1) {
          throw new Error('at page 1');
        }

        const circle: Record<string, unknown> = {};
        circle['self'] = circle;
        await assert.rejects(run.report(circle), TypeError);
        await go.promise;

        return { url: '/report/42', note: 'a \u0000 too' };
      },
      { backoffMs: 1 },
    );
    await jobs.start();

    const id = await jobs.add('telling', {}, { key: 'k', priority: 3 });
    await until(() => seen.length === 4, 'the second run');

    const running = await jobs.get(id!);
    assert.deepEqual([running?.progress, running?.result], [{ page: 2 }, null]);

    go.resolve();
    await until(async () => (await jobs.get(id!))?.state === 'done', 'done');

    const done = await jobs.latest('telling', 'k');
    assert.deepEqual(done, await jobs.get(id!));
    assert.deepEqual([done?.name, done?.key, done?.priority], ['telling', 'k', 3]);
    assert.deepEqual(done?.result, { url: '/report/42', note: 'a \u0000 too' });
    assert.deepEqual(seen, [null, { page: 1 }, { page: 1 }, { page: 2 }]);
    assert.equal(await jobs.get('999999999'), null);
  });

  test('a result that JSON cannot hold is left out, and the job is done', async () => {
    const lines: string[] = [];
    const jobs = db.jobs({ log: (_level, message) => void lines.push(message) });
    let runs = 0;

    jobs.handle('odd', async () => {
      runs++;

      return 1n;
    });
    await jobs.start();

    const id = await jobs.add('odd', {});
    await until(async () => (await jobs.get(id!))?.state === 'done', 'done');
    assert.equal((await jobs.get(id!))?.result, null);
    assert.equal(runs, 1);
    assert.ok(lines.includes('Job done, its result not kept'));
  });

  test('what a job is added with goes before what its handler has', async () => {
    const jobs = db.jobs();
    const attempts: [unknown, number, boolean][] = [];
    const errors: string[] = [];

    for (const [name, limits] of [
      ['own', {}],
      ['own-limited', { globalConcurrency: 5 }],
    ] as const) {
      jobs.handle(
        name,
        async (data, { attempt, lastAttempt, signal }) => {
          attempts.push([data, attempt, lastAttempt]);

          if (data === 'timeout') {
            await untilAborted(signal);
          }

          throw new Error('no');
        },
        {
          concurrency: 5,
          attempts: 5,
          backoffMs: 60_000,
          onFailed: (_data, error) => void errors.push(error),
          ...limits,
        },
      );
    }

    // Taken back as lost: by its own number of runs too.
    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, attempts, claims, locked_until, max_attempts)
       VALUES ('own', '"lost"', 'running', 2, 1, now() - interval '1 minute', 2)`,
    );
    await jobs.start();
    await jobs.add('own', 'twice', { attempts: 2, backoffMs: 1 });
    await jobs.add('own', 'timeout', { attempts: 1, timeoutMs: 50 });
    await jobs.add('own-limited', 'timeout', { attempts: 1, timeoutMs: 50 });
    await until(() => errors.length === 4, 'all failed');

    assert.deepEqual(
      attempts.filter(([data]) => data === 'twice'),
      [
        ['twice', 1, false],
        ['twice', 2, true],
      ],
    );
    assert.deepEqual(errors.toSorted(), [
      'Lost too often',
      'The run is past its timeout',
      'The run is past its timeout',
      'no',
    ]);
  });

  test('a job waits for its delay, or its instant', async () => {
    const jobs = db.jobs();
    const at = new Map<unknown, number>();
    const start = Date.now();

    jobs.handle('later', async (data) => void at.set(data, Date.now() - start), { concurrency: 3 });
    await jobs.start();
    await jobs.add('later', 'delay', { delayMs: 300 });
    await jobs.add('later', 'date', { runAt: new Date(start + 400) });
    await jobs.add('later', 'instant', { runAt: { epochMilliseconds: start + 400 } });
    await until(() => at.size === 3, 'the three jobs');

    // The database's clock, in a container, may be a little off this one.
    assert.ok(
      [...at.values()].every((ms) => ms >= 250),
      JSON.stringify([...at]),
    );
  });

  test('a failed run is repeated after its pause, then fails for good', async () => {
    const jobs = db.jobs();
    const attempts: [number, boolean][] = [];
    const failed: unknown[] = [];

    jobs.handle(
      'fails',
      async (_data, { attempt, lastAttempt }) => {
        attempts.push([attempt, lastAttempt]);
        throw new Error(`no ${String(attempt)}\0`);
      },
      { attempts: 3, backoffMs: 20, onFailed: (data, error) => void failed.push([data, error]) },
    );
    await jobs.start();
    await jobs.add('fails', { n: 1 });
    await until(() => failed.length > 0, 'the last failure');

    assert.deepEqual(attempts, [
      [1, false],
      [2, false],
      [3, true],
    ]);
    assert.deepEqual(failed, [[{ n: 1 }, 'no 3\0']]);

    const [found] = (await jobs.failed()).filter(({ name }) => name === 'fails');
    assert.equal(found?.error, 'no 3');
    assert.equal(found.attempts, 3);
    assert.ok(found.finishedAt instanceof Date);
  });

  test('JobUnrecoverable fails at once', async () => {
    const jobs = db.jobs();

    jobs.handle('hopeless', async () => {
      throw new JobUnrecoverable('no such row');
    });
    await jobs.start();
    await jobs.add('hopeless', {});
    await until(async () => (await stateOf('hopeless'))[0] === 'failed', 'failed');
    assert.equal((await db.rows(`name = 'hopeless'`))[0]!['attempts'], 1);
  });

  test('JobPostponed spends no run', async () => {
    const jobs = db.jobs();
    const attempts: number[] = [];

    jobs.handle(
      'postponed',
      async (_data, { attempt }) => {
        attempts.push(attempt);

        if (attempts.length < 4) {
          throw new JobPostponed(new Date(Date.now() + 20));
        }
      },
      { attempts: 1 },
    );
    await jobs.start();
    await jobs.add('postponed', {});
    await until(async () => (await stateOf('postponed'))[0] === 'done', 'done');
    assert.deepEqual(attempts, [1, 1, 1, 1]);
  });

  test('a run past its timeout is told to stop, and counts as failed', async () => {
    const jobs = db.jobs();
    const reasons: unknown[] = [];

    jobs.handle(
      'slow',
      async (_data, { signal }) => {
        await untilAborted(signal).catch((reason: unknown) => reasons.push(reason));
        throw new Error('aborted');
      },
      { attempts: 1, timeoutMs: 50 },
    );
    await jobs.start();
    await jobs.add('slow', {});
    await until(async () => (await stateOf('slow'))[0] === 'failed', 'failed');

    assert.ok(reasons[0] instanceof JobAborted);
    assert.equal(reasons[0].reason, 'timeout');
    assert.match(String((await db.rows(`name = 'slow'`))[0]!['error']), /timeout/);
  });

  test('concurrency holds in a process, globalConcurrency in all of them', async () => {
    let live = 0;
    let most = 0;
    let done = 0;

    const handler = async () => {
      live++;
      most = Math.max(most, live);
      await sleep(15);
      live--;
      done++;
    };

    const workers = [1, 2, 3].map(() => {
      const jobs = db.jobs();
      jobs.handle('global', handler, { concurrency: 4, globalConcurrency: 2 });

      return jobs;
    });

    await Promise.all(Array.from({ length: 30 }, (_, n) => workers[0]!.add('global', n)));
    await Promise.all(workers.map((jobs) => jobs.start()));
    await until(() => done === 30, 'the thirty jobs');
    assert.equal(most, 2);
  });

  test('many processes, no job twice', async () => {
    const seen: unknown[] = [];

    const workers = [1, 2, 3, 4].map(() => {
      const jobs = db.jobs();
      jobs.handle('shared', async (data) => void seen.push(data), { concurrency: 10 });

      return jobs;
    });

    await Promise.all(Array.from({ length: 300 }, (_, n) => workers[0]!.add('shared', n)));
    await Promise.all(workers.map((jobs) => jobs.start()));
    await until(async () => (await stateOf('shared')).every((s) => s === 'done'), 'all done');
    assert.equal(seen.length, 300);
    assert.equal(new Set(seen).size, 300);
  });

  test('a run longer than its lease keeps its job', async () => {
    const leaseMs = 150;
    let now = Date.now();

    // The lease runs by this clock and the renewals by the real one, so a process that stalls, as in
    // CI, renews late but loses nothing.
    const workers = [1, 2].map(() => db.jobs({ leaseMs, clock: () => new Date(now) }));
    const finish = Promise.withResolvers<void>();
    let started = 0;

    for (const jobs of workers) {
      jobs.handle('long', async () => {
        started++;
        await finish.promise;
      });
    }

    await Promise.all(workers.map((jobs) => jobs.start()));
    await workers[0]!.add('long', {});
    await until(() => started > 0, 'started');

    const renewed = async () => {
      const [job] = await db.rows(`name = 'long'`);

      return (job!['locked_until'] as Date | null)?.getTime() === now + leaseMs;
    };

    try {
      // Four steps shorter than the lease, longer than it together: each needs a renewal of its own.
      for (let step = 0; step < 4; step++) {
        now += 100;
        // oxlint-disable-next-line no-await-in-loop
        await until(renewed, 'renewed');
      }
    } finally {
      // A run never over would keep the process from ending, were the renewal broken.
      finish.resolve();
    }

    await until(async () => (await stateOf('long'))[0] === 'done', 'done');
    assert.equal(started, 1);
  });

  test('a job whose process died is taken back, as a failed run', async () => {
    const jobs = db.jobs({ leaseMs: 100 });
    const attempts: number[] = [];

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, attempts, claims, locked_until)
       VALUES ('lost', '{}', 'running', 1, 1, now() - interval '1 second'),
              ('spent', '{}', 'running', 2, 2, now() - interval '1 second'),
              ('elsewhere', '{}', 'running', 9, 9, now() - interval '1 second')`,
    );

    const failed: unknown[] = [];

    jobs.handle('lost', async (_data, { attempt }) => void attempts.push(attempt), {
      backoffMs: 1,
    });
    jobs.handle('spent', async () => {}, {
      attempts: 2,
      onFailed: (_data, error) => void failed.push(error),
    });
    await jobs.start();
    await until(() => attempts.length > 0 && failed.length > 0, 'both taken back');

    assert.deepEqual(attempts, [2]);
    assert.deepEqual(await stateOf('spent'), ['failed']);
    // Nobody here knows its rules: it waits for a process that does.
    assert.deepEqual(await stateOf('elsewhere'), ['waiting']);
  });

  test('a run that lost its job is told, and changes nothing of it', async () => {
    const jobs = db.jobs();
    const go = Promise.withResolvers<void>();
    let reason: unknown;

    jobs.handle('stolen', async (_data, { signal, report }) => {
      await untilAborted(signal).catch((error: unknown) => {
        reason = error;
      });
      await report('mine');
      await go.promise;
    });
    await jobs.start();
    await jobs.add('stolen', {});
    await until(async () => (await stateOf('stolen'))[0] === 'running', 'running');

    // Taken back and claimed by another, with the same number of attempts.
    await db.pool.query(`UPDATE jobs.job SET claims = claims + 1 WHERE name = 'stolen'`);
    await until(() => reason !== undefined, 'told');
    assert.ok(reason instanceof JobAborted);
    assert.equal(reason.reason, 'lost');
    go.resolve();
    await sleep(100);

    const [row] = await db.rows(`name = 'stolen'`);
    assert.deepEqual([row!['state'], row!['progress']], ['running', null]);
  });

  test('a stop tells the runs, and their jobs go back unspent', async () => {
    const jobs = db.jobs();
    let begun = false;
    let reason: unknown;

    jobs.handle('stopped', async (_data, { signal }) => {
      begun = true;
      await untilAborted(signal).catch((error: unknown) => {
        reason = error;
        throw error;
      });
    });
    await jobs.start();
    await jobs.add('stopped', {});
    await until(() => begun, 'running');
    await Promise.all([jobs.stop(), jobs.stop()]);

    assert.ok(reason instanceof JobAborted);
    assert.equal(reason.reason, 'stopping');

    const [row] = await db.rows(`name = 'stopped'`);
    assert.equal(row!['state'], 'waiting');
    assert.equal(row!['attempts'], 0);
  });

  test('with stopSignalMs a run goes on for so long before it is told', async () => {
    const jobs = db.jobs({ stopGraceMs: 2000, stopSignalMs: 300 });
    let begun = 0;
    let told = 0;

    jobs.handle('ends-in-time', () => {
      begun++;

      return sleep(150);
    });
    jobs.handle('is-told', async (_data, { signal }) => {
      begun++;
      await untilAborted(signal).finally(() => {
        told = Date.now();
      });
    });
    await jobs.start();
    await jobs.add('ends-in-time', {});
    await jobs.add('is-told', {});
    await until(() => begun === 2, 'both running');

    const start = Date.now();
    await jobs.stop();

    assert.ok(told - start >= 290 && Date.now() - start < 1500);
    assert.deepEqual(await stateOf('ends-in-time'), ['done']);

    const [row] = await db.rows(`name = 'is-told'`);
    assert.equal(row!['state'], 'waiting');
    assert.equal(row!['attempts'], 0);
    assert.throws(() => db.jobs({ stopGraceMs: 100, stopSignalMs: 100 }), /less than stopGraceMs/);
  });

  test('a run that does not stop is handed back for later, and the stop does not wait', async () => {
    const jobs = db.jobs({ stopGraceMs: 100 });

    let begun = false;

    jobs.handle('deaf', () => {
      begun = true;

      return sleep(1500);
    });
    await jobs.start();
    await jobs.add('deaf', {});
    await until(() => begun, 'running');

    const start = Date.now();
    await jobs.stop();
    assert.ok(Date.now() - start < 1000);

    const [row] = await db.rows(`name = 'deaf'`);
    assert.equal(row!['state'], 'waiting');
    assert.ok((row!['run_at'] as Date).getTime() > Date.now() + 5000);
    await sleep(1500);
    assert.deepEqual(await stateOf('deaf'), ['waiting']);
  });

  test('a name no process handles waits; for days, it fails', async () => {
    const jobs = db.jobs();

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, run_at) VALUES ('unknown', '{}', now()),
         ('removed', '{}', now() - interval '4 days'), ('kept', '{}', now() - interval '4 days')`,
    );
    jobs.handle('kept', () => sleep(1));
    await jobs.start();
    await until(async () => (await stateOf('kept'))[0] === 'done', 'its own done');
    assert.deepEqual(await stateOf('unknown'), ['waiting']);
    assert.deepEqual(await stateOf('removed'), ['failed']);
  });

  test('finished jobs are deleted once their time is over', async () => {
    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, finished_at) VALUES
         ('old', '1', 'done', now() - interval '8 days'), ('old', '2', 'done', now() - interval '6 days'),
         ('old', '3', 'failed', now() - interval '27 days'), ('old', '4', 'failed', now() - interval '29 days'),
         ('old', '5', 'cancelled', now() - interval '8 days')`,
    );

    const jobs = db.jobs();
    await jobs.start();
    await until(async () => (await db.rows(`name = 'old'`)).length === 2, 'two deleted');
    assert.deepEqual(
      (await db.rows(`name = 'old'`)).map((r) => r['data']),
      [2, 3],
    );
  });

  test('stats, and a failed job run again', async () => {
    const jobs = db.jobs();

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, key, state, attempts, run_at, finished_at) VALUES
         ('told', '{}', 'k', 'failed', 5, now(), now()),
         ('told', '{}', NULL, 'waiting', 0, now() - interval '10 seconds', NULL),
         ('told', '{}', NULL, 'waiting', 0, now() + interval '1 hour', NULL)`,
    );

    const stats = (await jobs.stats()).find(({ name }) => name === 'told');
    assert.ok(stats && stats.oldestDueMs >= 10_000 && stats.oldestDueMs < 20_000);
    assert.deepEqual(
      { ...stats, oldestDueMs: 0 },
      {
        name: 'told',
        due: 1,
        later: 1,
        running: 0,
        paused: false,
        pausedUntil: null,
        failedLastDay: 1,
        oldestDueMs: 0,
      },
    );

    const [failed] = (await jobs.failed({ limit: 1000 })).filter(({ name }) => name === 'told');
    assert.equal(failed?.key, 'k');

    await jobs.add('told', {}, { key: 'k', delayMs: 60_000 });
    assert.equal(await jobs.retry(failed.id), false);
    await db.pool.query(
      `DELETE FROM jobs.job WHERE name = 'told' AND key = 'k' AND state = 'waiting'`,
    );
    assert.equal(await jobs.retry(failed.id), true);
    assert.equal(await jobs.retry(failed.id), false);
    assert.equal((await db.rows(`id = ${failed.id}`))[0]!['attempts'], 0);
  });

  test('what joins a waiting job is in its data; one that runs is left as it is', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];
    const go = Promise.withResolvers<void>();

    assert.equal(await jobs.append('joined', 'k', 'by', 'ana'), false);
    await jobs.add('joined', { id: 1, none: null }, { key: 'k', delayMs: 60_000 });
    await jobs.add('joined', { id: 2 }, { key: 'other', delayMs: 60_000 });

    assert.equal(await jobs.append('joined', 'k', 'by', 'ana'), true);
    assert.equal(await jobs.append('joined', 'k', 'by', { name: `o'neil "x"` }), true);
    assert.equal(await jobs.append('joined', 'k', 'by', [1, 2]), true);
    assert.equal(await jobs.append('joined', 'k', 'none', undefined), true);

    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');
      await jobs.append('joined', 'k', 'by', 'undone', { query: queryOn(client) });
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }

    jobs.handle('joined', async (data) => {
      seen.push(data);
      await go.promise;
    });
    await db.pool.query(`UPDATE jobs.job SET run_at = now() WHERE name = 'joined' AND key = 'k'`);
    await jobs.start();
    await until(() => seen.length === 1, 'the job runs');

    assert.equal(await jobs.append('joined', 'k', 'by', 'late'), false);
    go.resolve();
    assert.deepEqual(seen, [{ id: 1, none: [null], by: ['ana', { name: `o'neil "x"` }, [1, 2]] }]);
    assert.deepEqual((await db.rows(`name = 'joined' AND key = 'other'`))[0]!['data'], { id: 2 });
  });

  test('a claim does not take a job that is being added to', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];
    const client = await db.pool.connect();

    jobs.handle('joining', async (data) => void seen.push(data));
    await db.jobs().add('joining', {}, { key: 'k' });

    try {
      await client.query('BEGIN');
      await jobs.append('joining', 'k', 'by', 'ana', { query: queryOn(client) });
      await jobs.start();
      await sleep(100);
      assert.deepEqual(seen, []);
      await client.query('COMMIT');
    } finally {
      client.release();
    }

    await until(() => seen.length === 1, 'the job runs');
    assert.deepEqual(seen, [{ by: ['ana'] }]);
  });

  test('latest tells where the job of a key stands, the live one first', async () => {
    const jobs = db.jobs();
    const go = Promise.withResolvers<void>();
    const latest = () => jobs.latest('asked', 'k');
    const state = async () => (await latest())?.state;

    assert.equal(await latest(), null);

    let runs = 0;
    jobs.handle(
      'asked',
      async () => {
        runs++;

        if (runs === 1) {
          throw new Error('not yet');
        }

        await go.promise;
      },
      { backoffMs: 300 },
    );
    await jobs.add('asked', {}, { key: 'k', delayMs: 60_000 });
    await jobs.add('asked', {}, { key: 'other', delayMs: 60_000 });

    const added = await latest();
    assert.ok(added?.runAt && added.runAt.getTime() > Date.now() + 30_000);
    assert.ok(added && Math.abs(added.createdAt.getTime() - Date.now()) < 60_000);
    assert.deepEqual(
      { ...added, id: '', createdAt: 0, runAt: 0 },
      {
        id: '',
        name: 'asked',
        key: 'k',
        group: null,
        after: [],
        priority: 0,
        state: 'waiting',
        data: {},
        runAt: 0,
        attempts: 0,
        progress: null,
        result: null,
        error: null,
        createdAt: 0,
        startedAt: null,
        finishedAt: null,
      },
    );

    await db.pool.query(`UPDATE jobs.job SET run_at = now() WHERE name = 'asked' AND key = 'k'`);
    await jobs.start();
    await until(async () => (await latest())?.error === 'not yet', 'the first run failed');
    assert.equal(await state(), 'waiting');
    await until(async () => (await state()) === 'running', 'the second run');
    go.resolve();
    await until(async () => (await state()) === 'done', 'the job done');

    const done = await latest();
    assert.equal(done?.id, added.id);
    assert.equal(done.error, null);
    assert.ok(done.startedAt && done.finishedAt && done.startedAt <= done.finishedAt);

    // A job added later and done, and the older one, which failed, run again.
    await db.pool.query(
      `INSERT INTO jobs.job (name, data, key, state, finished_at) VALUES
         ('asked', '{}', 'again', 'waiting', NULL), ('asked', '{}', 'again', 'done', now())`,
    );
    assert.equal((await jobs.latest('asked', 'again'))?.state, 'waiting');
  });

  test('a paused name runs nothing in any process, until it is resumed', async () => {
    const jobs = db.jobs();
    const seen: unknown[] = [];

    for (const queue of [jobs, db.jobs()]) {
      queue.handle('held', async (data) => void seen.push(data));
      queue.handle('held-limited', async (data) => void seen.push(data), { globalConcurrency: 1 });
      queue.handle('free', async (data) => void seen.push(data));
    }

    assert.equal(await jobs.resume('held'), false);
    assert.equal(await jobs.pause('held'), true);
    assert.equal(await jobs.pause('held'), false);
    await jobs.pause('held-limited');

    const stats = (await jobs.stats()).find(({ name }) => name === 'held');
    assert.deepEqual(stats && [stats.paused, stats.due, stats.later, stats.running], [
      true,
      0,
      0,
      0,
    ]);

    await jobs.add('held', 'held');
    await jobs.add('held-limited', 'limited');
    await jobs.start();
    await jobs.add('free', 'free');
    await until(() => seen.length === 1, 'the free one');
    await sleep(100);
    assert.deepEqual(seen, ['free']);
    // The claim that counts looks too: the pause may come after the poll asked what is due.
    const { rowCount } = await db.pool.query(
      `SELECT FROM jobs.claim_limited('held-limited', 1, 60000, 60000, 5000, 1, 0, 0)`,
    );
    assert.equal(rowCount, 0);

    assert.equal(await jobs.resume('held'), true);
    await jobs.resume('held-limited');
    await until(() => seen.length === 3, 'the held ones');
  });

  test('a job that waited out a pause is not stranded', async () => {
    const jobs = db.jobs();

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, run_at) SELECT name, '{}', now() - interval '4 days'
       FROM unnest(ARRAY['paused-long', 'resumed-now', 'resumed-long-ago']) name`,
    );
    await jobs.pause('paused-long');
    await jobs.pause('resumed-now');
    await jobs.resume('resumed-now');
    await jobs.pause('resumed-long-ago');
    await jobs.resume('resumed-long-ago');
    await db.pool.query(
      `UPDATE jobs.queue SET switched_at = now() - interval '4 days' WHERE name = 'resumed-long-ago'`,
    );
    await jobs.start();
    await until(async () => (await stateOf('resumed-long-ago'))[0] === 'failed', 'it is stranded');

    assert.deepEqual(await stateOf('paused-long'), ['waiting']);
    assert.deepEqual(await stateOf('resumed-now'), ['waiting']);
  });

  test('rateLimit holds in all processes together, window after window', async () => {
    for (let i = 0; i < 7; i++) {
      // oxlint-disable-next-line no-await-in-loop
      await db.jobs().add('rated', {});
    }

    await Promise.all(
      Array.from({ length: 3 }, () => {
        const jobs = db.jobs();

        jobs.handle('rated', async () => {}, {
          concurrency: 5,
          rateLimit: { runs: 3, perMs: 700 },
        });

        return jobs.start();
      }),
    );
    await until(
      async () => (await stateOf('rated')).every((state) => state === 'done'),
      'all of them done',
    );

    // By the database's clock, as the windows are: a handler begins when the claim's answer has come,
    // which on a busy machine is late by more than any slack.
    const at = (await db.rows(`name = 'rated'`))
      .map((row) => (row['started_at'] as Date).getTime())
      .toSorted((a, b) => a - b);

    // Three, three, one. A claim's time is its transaction's, a moment before it opens the window.
    assert.equal(at.length, 7);
    assert.ok(at[3]! - at[0]! >= 600, `second window after ${String(at[3]! - at[0]!)} ms`);
    assert.ok(at[6]! - at[3]! >= 600, `third window after ${String(at[6]! - at[3]!)} ms`);
  });

  test('a retry beside a job of its key not yet committed is refused, not thrown', async () => {
    const jobs = db.jobs();

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, key, state, finished_at) VALUES ('beside', '{}', 'k', 'failed', now())`,
    );

    const [failed] = await db.rows(`name = 'beside'`);
    const client = await db.pool.connect();

    try {
      await client.query('BEGIN');
      await jobs.add('beside', {}, { key: 'k', query: queryOn(client) });

      const retried = jobs.retry(String(failed!['id']));

      // It waits on the index for the other transaction, which it can't see.
      await until(async () => {
        const { rows } = await db.pool.query(
          `SELECT FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'`,
        );

        return rows.length === 1;
      }, 'the retry waits');
      await client.query('COMMIT');

      assert.equal(await retried, false);
    } finally {
      client.release();
    }
  });

  test('a slow onFailed of a lost job holds up no other job, and a stop waits for it', async () => {
    const jobs = db.jobs();
    let tell = (): void => {};
    let told = false;
    let ran = false;
    let stopped = false;

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, attempts, claims, locked_until)
       VALUES ('slow-tell', '{}', 'running', 1, 1, now() - interval '1 minute')`,
    );

    jobs.handle('slow-tell', async () => {}, {
      attempts: 1,
      onFailed: () =>
        new Promise((resolve) => {
          told = true;
          tell = resolve;
        }),
    });
    jobs.handle('beside-it', async () => {
      ran = true;
    });

    await jobs.start();
    await until(() => told, 'onFailed called');
    await jobs.add('beside-it', {});
    await until(() => ran, 'the other job ran');

    const stop = jobs.stop().then(() => {
      stopped = true;
    });

    await sleep(100);
    assert.equal(stopped, false);

    tell();
    await stop;
  });

  test('polling goes on after the database was away, and says so once', async () => {
    const lines: string[] = [];
    let down = true;
    let ran = false;

    const jobs = db.jobs({
      query: (text, values) => {
        // The start's own check of the schema passes.
        if (down && !text.includes('pg_attribute')) {
          return Promise.reject(new Error('connection refused'));
        }

        return db.query(text, values);
      },
      log: (_level, message) => void lines.push(message),
    });

    jobs.handle('away', async () => {
      ran = true;
    });
    await jobs.start();
    await sleep(150);
    down = false;
    await jobs.add('away', {});
    await until(() => ran, 'the job after the outage');
    assert.equal(lines.filter((line) => line === 'Polling failed').length, 1);
    assert.equal(lines.filter((line) => line === 'Polling again').length, 1);
  });

  test('limits that make no sense are refused', () => {
    const jobs = newJobs({ query: db.query });

    for (const options of [
      { rateLimit: { runs: 0, perMs: 1000 } },
      { rateLimit: { runs: 1, perMs: 0 } },
      { globalConcurrency: 0 },
    ]) {
      assert.throws(() => {
        jobs.handle('refused', async () => {}, options);
      }, RangeError);
    }
  });

  test('options that make no sense are refused', () => {
    const jobs = newJobs({ query: db.query });

    jobs.handle('once', async () => {});
    assert.throws(() => jobs.handle('once', async () => {}), /handler already/);
    assert.throws(() => jobs.handle('zero', async () => {}, { concurrency: 0 }), RangeError);
    assert.throws(() => jobs.handle('long', async () => {}, { timeoutMs: 2 ** 31 }), RangeError);
    assert.throws(() => newJobs({ query: db.query, keepDoneMs: 1000 }), RangeError);
  });

  test('a job with options that make no sense is not added', async () => {
    const jobs = newJobs({ query: db.query });

    for (const options of [
      { priority: 1.5 },
      { priority: 2 ** 31 },
      { attempts: 0 },
      { backoffMs: 0 },
      { timeoutMs: 2 ** 31 },
    ]) {
      // oxlint-disable-next-line no-await-in-loop
      await assert.rejects(jobs.add('refused', {}, options), RangeError);
    }

    assert.deepEqual(await stateOf('refused'), []);
  });
});
