import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, rm } from 'node:fs/promises';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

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

    let title: unknown;
    const jobs = db.jobs();

    jobs.handle('report', async (data) => {
      title = data;
    });

    await jobs.start();
    await jobs.add('report', 'First');
    await until(() => title === 'First', 'the job ran');

    const { rows } = await db.pool.query(`SELECT to_regclass('public."Report"')::text AS name`);
    assert.deepEqual(rows, [{ name: '"Report"' }]);
  });
});
