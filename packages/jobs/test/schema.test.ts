import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, afterEach, before, describe, test } from 'node:test';

import { newJobs } from '@jobber-space/jobs';
import extension from '@jobber-space/jobs/control';

import { COLUMNS } from '../dist/schema.js';
import { newDatabase, queryOn, skip } from './database.ts';
import type { Database } from './database.ts';

describe('the contract', () => {
  test('its last migration leads to it', async () => {
    const emitted = JSON.parse(
      await readFile(new URL('../src/generated/contract.json', import.meta.url), 'utf8'),
    ) as { storage: { storageHash: string } };

    assert.equal(
      extension.contractSpace!.headRef.hash,
      emitted.storage.storageHash,
      'src/contract.prisma changed: pnpm contract:emit, then pnpm migration:plan',
    );
  });

  test('each migration goes on from the one before it', () => {
    const steps = extension.contractSpace!.migrations.map(({ metadata }) => metadata);

    assert.deepEqual(
      steps.map(({ from }) => from),
      [null, ...steps.slice(0, -1).map(({ to }) => to)],
      'planned from an empty database: pnpm migration:plan --from <the last hash>',
    );
  });
});

describe('the schema', { skip }, () => {
  let db: Database;
  let empty: Database;

  before(async () => {
    [db, empty] = await Promise.all([newDatabase(), newDatabase({ migrated: false })]);
  });

  afterEach(() => db.stop());
  after(() => Promise.all([db.drop(), empty.drop()]));

  test('a queue without it does not start, and says what to run', async () => {
    await assert.rejects(newJobs({ query: empty.query }).start(), /prisma db migrate/);
  });

  test('a queue on an older one does not start, and says what is missing', async () => {
    await db.pool.query('ALTER TABLE jobs.job RENAME COLUMN claims TO claims_later');

    try {
      await assert.rejects(newJobs({ query: db.query }).start(), /no job\.claims\)/);
    } finally {
      await db.pool.query('ALTER TABLE jobs.job RENAME COLUMN claims_later TO claims');
    }
  });

  test('a newer one is fine', async () => {
    await db.pool.query('ALTER TABLE jobs.job ADD COLUMN later int');
    await db.jobs().start();
    await db.pool.query('ALTER TABLE jobs.job DROP COLUMN later');
  });

  test('every column is asked for at the start', async () => {
    const { rows } = await db.pool.query<{ name: string }>(
      `SELECT table_name || '.' || column_name AS name FROM information_schema.columns
       WHERE table_schema = 'jobs'`,
    );
    const asked = Object.entries(COLUMNS).flatMap(([table, columns]) =>
      columns.map((name) => `${table}.${name}`),
    );

    assert.deepEqual(rows.map(({ name }) => name).toSorted(), asked.toSorted());
  });

  test("a role with README's grants adds, takes and retries jobs, and changes no schema", async () => {
    // Roles are the server's, not the database's: a name no other run has.
    const role = `jobs_app_${String(process.pid)}`;

    await db.pool.query(`CREATE ROLE ${role}`);

    try {
      await db.pool.query(`GRANT USAGE ON SCHEMA jobs TO ${role};
        GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA jobs TO ${role};
        GRANT USAGE ON ALL SEQUENCES IN SCHEMA jobs TO ${role}`);

      const client = await db.pool.connect();

      try {
        await client.query(`SET ROLE ${role}`);

        const jobs = db.jobs({ query: queryOn(client) });
        assert.match((await jobs.add('granted', {}))!, /^\d+$/);
        await jobs.start();
        await jobs.stop();

        const taken = await client.query(
          `SELECT id FROM jobs.claim_limited('granted', 1, 60000, 60000, 5000, 1, 1, 60)`,
        );
        assert.equal(taken.rowCount, 1);
        assert.equal(await jobs.retry('0'), false);
        await jobs.pause('granted');
        await jobs.schedule('granted', 'k', { pattern: '0 0 * * *' });
        assert.equal(await jobs.unschedule('granted', 'k'), true);
        assert.deepEqual(await jobs.history(), []);

        await assert.rejects(client.query('DROP TABLE jobs.job'), /must be owner/);
      } finally {
        await client.query('RESET ROLE');
        client.release();
      }
    } finally {
      await db.pool.query(`DROP OWNED BY ${role}`);
      await db.pool.query(`DROP ROLE ${role}`);
    }
  });
});
