import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { newDatabase, skip, sleep, until } from './database.ts';
import type { Database } from './database.ts';

/* A test's clock in place of the database's: far behind it, and far ahead. */

const HOUR_MS = 60 * 60_000;

for (const [where, begins] of [
  ['behind the real time', '2020-01-01T00:00:30Z'],
  ['ahead of it', '2090-01-01T00:00:30Z'],
] as const) {
  describe(`a clock ${where}`, { skip }, () => {
    let db: Database;
    let now = 0;

    const clock = (): Date => new Date(now);

    before(async () => {
      db = await newDatabase();
      now = Date.parse(begins);
    });

    afterEach(() => db.stop());
    after(() => db.drop());

    test('a job waits for it, and so does the pause after a failed run', async () => {
      const jobs = db.jobs({ clock });
      const runs: { attempt: number; createdAt: number }[] = [];
      const added = now;

      jobs.handle(
        'later',
        async (_data, { attempt, createdAt }) => {
          runs.push({ attempt, createdAt: createdAt.getTime() });

          if (attempt === 1) {
            throw new Error('no');
          }
        },
        { backoffMs: [HOUR_MS] },
      );
      await jobs.start();

      const id = await jobs.add('later', {}, { delayMs: HOUR_MS });

      await sleep(100);
      assert.equal(runs.length, 0);
      now += HOUR_MS;
      await until(() => runs.length === 1, 'the first run');
      await until(async () => (await jobs.get(id!))!.state === 'waiting', 'it failed');
      await sleep(100);
      assert.equal(runs.length, 1);
      now += 2 * HOUR_MS;
      await until(async () => (await jobs.get(id!))!.state === 'done', 'the second run');
      assert.deepEqual(runs, [
        { attempt: 1, createdAt: added },
        { attempt: 2, createdAt: added },
      ]);
      assert.equal((await jobs.get(id!))!.finishedAt!.getTime(), now);
    });

    test('schedules of the code and those made as the app runs come by it', async () => {
      const jobs = db.jobs({ clock });
      const ran: string[] = [];

      jobs.every('hourly', '0 * * * *', async () => void ran.push('hourly'));
      jobs.handle('made', async () => void ran.push('made'));
      await jobs.start();
      await until(() => ran.length === 1, 'the hour of the day before the start');
      await jobs.schedule('made', 'one', { pattern: '0 * * * *', data: {} });
      await sleep(100);
      assert.deepEqual(ran, ['hourly']);
      now += HOUR_MS;
      await until(() => ran.length === 3, 'both once more');
      assert.deepEqual(ran.toSorted(), ['hourly', 'hourly', 'made']);
    });

    test('a job added in a transaction, one in place of another, a retry', async () => {
      const jobs = db.jobs({ clock });
      const ran: unknown[] = [];

      jobs.handle('kept', async (data) => void ran.push(data));
      jobs.handle(
        'fails',
        async () => {
          ran.push('fails');
          throw new Error('no');
        },
        { attempts: 1 },
      );
      await jobs.add('kept', 1, { key: 'k', delayMs: HOUR_MS, query: db.query });
      await jobs.add('kept', 2, { key: 'k', ifTaken: 'replace', query: db.query });
      await jobs.start();
      await until(() => ran.length === 1, 'the one in its place');
      assert.deepEqual(ran, [2]);

      const id = await jobs.add('fails', {});

      await until(async () => (await jobs.get(id!))!.state === 'failed', 'failed');
      assert.equal(await jobs.retry(id!), true);
      await until(() => ran.length === 3, 'it ran again');
    });

    test('what the database counts by itself is refused', async () => {
      const jobs = db.jobs({ clock });

      assert.throws(() => {
        jobs.handle('limited', async () => {}, { globalConcurrency: 1 });
      }, /limits/);
      await assert.rejects(jobs.retryMany({ name: 'fails' }), /one by one/);
    });
  });
}
