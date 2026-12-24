import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { z } from 'zod';

import { JobPostponed, newJobs } from '@jobber-space/jobs';
import type { JobEvent, Jobs } from '@jobber-space/jobs';

import { newDatabase, skip, until } from './database.ts';
import type { Database } from './database.ts';

/* What goes around a run: its pauses, the app's hooks, and the schemas of the data. */

describe('runs', { skip }, () => {
  let db: Database;

  before(async () => {
    db = await newDatabase();
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  test('the pauses are a list, or what a function says of the run that failed', async () => {
    const events: JobEvent[] = [];
    const lines: string[] = [];
    const jobs = db.jobs({
      onEvent: (event) => void events.push(event),
      log: (_level, message) => void lines.push(message),
    });
    const fail = async (): Promise<never> => {
      throw new Error('no');
    };

    jobs.handle('listed-pauses', fail, { attempts: 4, backoffMs: [1, 2] });
    jobs.handle('own-pauses', fail, { attempts: 3, backoffMs: 60_000 });
    jobs.handle('asked-pauses', fail, {
      attempts: 3,
      backoffMs: (attempt, error) => (error as Error).message.length * attempt,
    });
    jobs.handle('odd-pauses', fail, {
      attempts: 2,
      backoffMs: () => {
        throw new Error('broken');
      },
    });
    await jobs.start();
    await jobs.add('listed-pauses', {});
    await jobs.add('own-pauses', {}, { backoffMs: [3, 4] });
    await jobs.add('asked-pauses', {});
    await jobs.add('odd-pauses', {});

    const pauses = (name: string) =>
      events.flatMap((event) =>
        event.name === name && event.type === 'retrying' ? [event.pauseMs] : [],
      );

    await until(() => events.filter(({ type }) => type === 'failed').length === 3, 'three failed');
    await until(() => pauses('odd-pauses').length === 1, 'the odd one waits');
    assert.deepEqual(pauses('listed-pauses'), [1, 2, 2]);
    assert.deepEqual(pauses('own-pauses'), [3, 4]);
    assert.deepEqual(pauses('asked-pauses'), [2, 4]);
    assert.ok(pauses('odd-pauses')[0]! >= 48_000);
    assert.ok(lines.includes('backoffMs failed: a pause of its own taken'));
  });

  test('a lost run waits by the same pauses', async () => {
    const events: JobEvent[] = [];
    const jobs = db.jobs({ onEvent: (event) => void events.push(event) });

    await db.pool.query(
      `INSERT INTO jobs.job (name, data, state, attempts, claims, locked_until, backoff_steps)
       SELECT 'lost-pauses', '{}', 'running', 2, 1, now() - interval '1 minute', steps::json
       FROM (VALUES (NULL), ('[50000, 70000]')) v(steps)`,
    );
    jobs.handle('lost-pauses', async () => {}, { backoffMs: (attempt) => attempt * 40_000 });
    await jobs.start();
    await until(() => events.length === 2, 'both taken back');
    assert.deepEqual(
      events
        .flatMap((event) => (event.type === 'retrying' ? [event.pauseMs] : []))
        .toSorted((a, b) => a - b),
      [70_000, 80_000],
    );

    const waits = (await jobs.list({ name: 'lost-pauses' })).map(
      ({ runAt }) => runAt!.getTime() - Date.now(),
    );
    assert.ok(
      waits.every((ms) => ms > 60_000 && ms < 90_000),
      String(waits),
    );
  });

  test('onEvent is told of each run, and what it throws changes nothing', async () => {
    const events: JobEvent[] = [];
    const jobs = db.jobs({
      onEvent: (event) => {
        events.push(event);
        throw new Error('metrics are down');
      },
    });

    jobs.handle(
      'told',
      async (_data, { attempt }) => {
        if (attempt === 1) {
          throw new Error('not yet');
        }
      },
      { backoffMs: [0] },
    );
    let postponed = false;
    jobs.handle('told-later', async () => {
      if (!postponed) {
        postponed = true;
        throw new JobPostponed(new Date());
      }
    });
    await jobs.start();

    const id = await jobs.add('told', {});
    await jobs.add('told-later', {});
    await until(() => events.filter(({ type }) => type === 'done').length === 2, 'both done');

    const told = events.filter(({ name }) => name === 'told');
    assert.deepEqual(
      told.map(({ type, attempt }) => [type, attempt]),
      [
        ['started', 1],
        ['retrying', 1],
        ['started', 2],
        ['done', 2],
      ],
    );
    assert.ok(told.every((event) => event.id === id));

    const [, retrying] = told;
    assert.ok(retrying?.type === 'retrying' && (retrying.error as Error).message === 'not yet');
    assert.deepEqual(
      events.filter(({ name }) => name === 'told-later').map(({ type }) => type),
      ['started', 'returned', 'started', 'done'],
    );
  });

  test('around runs around every handler, and may fail the run', async () => {
    const steps: unknown[] = [];
    const jobs = db.jobs({
      around: async ({ name, data, run }, next) => {
        steps.push(['before', name, data, run.attempt]);

        if (data === 'refused') {
          throw new Error('not in my house');
        }

        const result = await next();
        steps.push(['after', result]);

        return { wrapped: result };
      },
    });

    jobs.handle(
      'wrapped',
      async (data) => {
        steps.push(['run', data]);

        return 42;
      },
      { attempts: 1 },
    );
    await jobs.start();

    const id = await jobs.add('wrapped', 'x');
    await until(async () => (await jobs.get(id!))?.state === 'done', 'done');
    assert.deepEqual(steps, [
      ['before', 'wrapped', 'x', 1],
      ['run', 'x'],
      ['after', 42],
    ]);
    assert.deepEqual((await jobs.get(id!))?.result, { wrapped: 42 });

    const refused = await jobs.add('wrapped', 'refused');
    await until(async () => (await jobs.get(refused!))?.state === 'failed', 'failed');
    assert.equal((await jobs.get(refused!))?.error, 'not in my house');
  });

  test('a schema holds what is added, and gives the handler what it makes of it', async () => {
    const schemas = {
      report: z.object({ id: z.string(), pages: z.string().transform(Number).default(1) }),
      digest: z.object({ userId: z.string() }).optional(),
    };
    const seen: { id: string; pages: number }[] = [];
    const jobs = newJobs({ query: db.query, pollMs: 20, log: () => {}, schemas });

    try {
      jobs.handle('report', async (data) => void seen.push(data), { attempts: 1 });
      jobs.every('nightly', '0 0 1 1 *', async () => {});
      await jobs.start();

      const id = await jobs.add('report', { id: 'a', pages: '7' });
      await until(() => seen.length === 1, 'the report');
      assert.deepEqual(seen, [{ id: 'a', pages: 7 }]);
      // As it was given: the table holds what the schema takes, not what it makes.
      assert.deepEqual((await jobs.get(id!))?.data, { id: 'a', pages: '7' });

      // @ts-expect-error -- The schema asks for text.
      await assert.rejects(jobs.add('report', { id: 1 }), /The data of the job report .* id: /);
      await assert.rejects(
        // @ts-expect-error -- As above, in one of many.
        jobs.addMany('report', [{ data: { id: 'b' } }, { data: {} }]),
        TypeError,
      );
      await assert.rejects(
        // @ts-expect-error -- As above, on a schedule.
        jobs.schedule('report', 'k', { pattern: '0 0 * * *', data: {} }),
        TypeError,
      );
      await assert.rejects(
        jobs.change({ name: 'report', key: 'k' }, { data: { id: 2 } }),
        TypeError,
      );
      assert.equal((await jobs.list({ name: 'report' })).length, 1);

      // Of another version of the app: its data doesn't fit, and it isn't run.
      await db.pool.query(`INSERT INTO jobs.job (name, data) VALUES ('report', '{"old": true}')`);
      await until(
        async () => (await jobs.failed()).some(({ name }) => name === 'report'),
        'failed',
      );
      assert.equal(seen.length, 1);

      await jobs.schedule('digest', 'k', { pattern: '0 0 * * *' });
      assert.equal(await jobs.unschedule('digest', 'k'), true);
    } finally {
      await jobs.stop();
    }
  });

  test('the types: names and data are those of the schemas, or anything without them', () => {
    const typed = newJobs({ query: db.query, schemas: { mail: z.object({ to: z.string() }) } });
    const plain: Jobs = newJobs({ query: db.query });

    // Never called: the compiler is what reads it.
    const calls = async (): Promise<void> => {
      await typed.add('mail', { to: 'ana@example.com' });
      // @ts-expect-error -- No such name.
      await typed.add('male', { to: 'ana@example.com' });
      // @ts-expect-error -- A schedule's data is asked for as well.
      await typed.schedule('mail', 'k', { pattern: '0 0 * * *' });
      typed.handle('mail', async ({ to }) => to.length);
      plain.handle('anything', async (data: unknown) => data);
      await plain.add('anything', 1);
    };

    assert.equal(typeof calls, 'function');
  });
});
