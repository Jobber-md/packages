import assert from 'node:assert/strict';
import { AsyncLocalStorage } from 'node:async_hooks';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import type { PostgresTransactionContext } from '@prisma/orm-postgres/runtime';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';

import type { Query } from '@jobber-space/jobs';
import extension from '@jobber-space/jobs/runtime';

// The app's own is there only once the test has emitted it; the client asks the same of any.
import type { Contract } from '../src/generated/contract.d.ts';
import { newDatabase, skip, until } from './database.ts';
import type { Database } from './database.ts';

/*
 * The way of an app, by the prisma CLI: `app/`, with the extension in its prisma.config.ts, in a
 * folder of its own that is inside the package, so it finds the package by its name.
 */

const CLI = fileURLToPath(new URL('../node_modules/.bin/prisma', import.meta.url));

describe('an app on Prisma', { skip }, () => {
  let db: Database;
  let app: string;

  const prisma = async (...args: string[]): Promise<void> => {
    await promisify(execFile)(CLI, args, {
      cwd: app,
      env: { ...process.env, DATABASE_URL: db.url, PRISMA_DISABLE_TELEMETRY: '1' },
    }).catch((error: { stdout?: string; stderr?: string }) => {
      throw new Error(`prisma ${args.join(' ')}:\n${error.stdout ?? ''}${error.stderr ?? ''}`);
    });
  };

  before(async () => {
    db = await newDatabase({ migrated: false });
    app = await mkdtemp(fileURLToPath(new URL('.app-', import.meta.url)));
    await cp(new URL('app/', import.meta.url), app, { recursive: true });
  });

  after(async () => {
    await db.stop();
    await Promise.all([db.drop(), rm(app, { recursive: true })]);
  });

  test('its migrate makes the queue too, and a strict verify finds nothing foreign', async () => {
    await prisma('contract', 'emit');
    await prisma('migration', 'plan', '--name', 'init');
    await prisma('db', 'migrate', '--no-advance-ref');
    await prisma('db', 'verify', '--strict');
  });

  test('its client carries the queue, in a transaction too', async () => {
    const contract = contractFromJson<Contract>(
      JSON.parse(await readFile(`${app}/generated/contract.json`, 'utf8')),
    );
    const client = postgres({ contract, pg: db.pool, extensions: [extension] });
    const open = new AsyncLocalStorage<PostgresTransactionContext<Contract>>();

    // As README has it.
    const query: Query = async (text, values) => {
      const current = open.getStore() ?? client;
      const parts = text.split(/\$\d+/);

      return current.query(
        current.raw
          .sql(Object.assign(parts, { raw: parts }), ...values)
          .returnsRow({ row: 'pg/text@1' })
          .build(),
      );
    };

    const done: unknown[] = [];
    const jobs = db.jobs({ query });

    jobs.handle('report', async (data) => void done.push(data));
    jobs.handle('limited', async (data) => void done.push(data), { globalConcurrency: 1 });
    jobs.handle(
      'fails',
      async () => {
        throw new Error('no');
      },
      { attempts: 1, onFailed: (_data, error) => void done.push(error) },
    );

    await jobs.start();
    await client.transaction((tx) => open.run(tx, () => jobs.add('report', { n: 1 })));
    await assert.rejects(
      client.transaction((tx) =>
        open.run(tx, async () => {
          await jobs.add('report', { n: 'rolled back' });
          throw new Error('undone');
        }),
      ),
      /undone/,
    );
    await jobs.add('limited', { n: 2 });
    await jobs.add('fails', null);
    await until(() => done.length === 3, 'the jobs ran');

    const [failed] = await jobs.failed();
    assert.equal(await jobs.retry(failed!.id), true);
    await until(() => done.length === 4, 'the failed one ran again');
    await jobs.stop();

    const texts = done.map((data) => JSON.stringify(data)).toSorted();
    assert.deepEqual(texts, ['"no"', '"no"', '{"n":1}', '{"n":2}']);
  });
});
