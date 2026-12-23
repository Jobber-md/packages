import assert from 'node:assert/strict';
import { after, afterEach, before, describe, test } from 'node:test';

import { migrateJobs, newJobs } from '@jobber-space/jobs';

import { newDatabase, queryOn, skip } from './database.ts';
import type { Database } from './database.ts';

describe('migrateJobs', { skip }, () => {
  let db: Database;

  before(async () => {
    db = await newDatabase({ migrated: false });
  });

  afterEach(() => db.stop());
  after(() => db.drop());

  test('a queue without its schema does not start, and says what to run', async () => {
    await assert.rejects(newJobs({ query: db.query }).start(), /migrateJobs\(\)/);
  });

  test('several at once, and again: made once', async () => {
    await Promise.all([1, 2, 3].map(() => migrateJobs({ query: db.query })));
    await migrateJobs({ query: db.query });

    const { rows } = await db.pool.query('SELECT version FROM jobs.migration ORDER BY version');
    assert.deepEqual(rows, [{ version: 1 }]);
  });

  test('a schema newer than the code is fine', async () => {
    await db.pool.query('INSERT INTO jobs.migration (version) VALUES (1000)');
    await db.jobs().start();
    await db.pool.query('DELETE FROM jobs.migration WHERE version = 1000');
  });

  test('a role it is granted to adds and takes jobs, and changes no schema', async () => {
    // Roles are the server's, not the database's: a name no other run has.
    const role = `jobs "app" ${String(process.pid)}`;
    const quoted = `"${role.replaceAll('"', '""')}"`;

    await db.pool.query(`CREATE ROLE ${quoted}`);

    try {
      await migrateJobs({ query: db.query, grantTo: [role] });

      const client = await db.pool.connect();

      try {
        await client.query(`SET ROLE ${quoted}`);

        const jobs = db.jobs({ query: queryOn(client) });
        assert.equal(await jobs.add('granted', {}), true);

        const taken = await client.query(`SELECT id FROM jobs.claim_within('granted', 1, 60, 1)`);
        assert.equal(taken.rowCount, 1);

        await assert.rejects(client.query('DROP TABLE jobs.job'), /must be owner/);
        await client.query('RESET ROLE');
      } finally {
        client.release();
      }
    } finally {
      await db.pool.query(`DROP OWNED BY ${quoted}`);
      await db.pool.query(`DROP ROLE ${quoted}`);
    }
  });

  test('a name no role has is refused before it reaches SQL', async () => {
    await assert.rejects(migrateJobs({ query: db.query, grantTo: ['a$grants$b'] }), TypeError);
  });
});
