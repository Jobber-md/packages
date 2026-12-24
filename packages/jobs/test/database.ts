import { randomBytes } from 'node:crypto';

import { Pool } from 'pg';
import type { PoolClient } from 'pg';

import { newJobs } from '@jobber-space/jobs';
import type { Jobs, JobsOptions, Query } from '@jobber-space/jobs';
import extension from '@jobber-space/jobs/control';

/*
 * A database of its own for each test file, on the server of `JOBS_TEST_DATABASE_URL`. Without the
 * variable the tests that need one are skipped, and in CI they fail instead.
 */

const server = process.env['JOBS_TEST_DATABASE_URL'];

if (!server && process.env['CI']) {
  throw new Error('JOBS_TEST_DATABASE_URL is not set');
}

export const skip = server ? false : 'needs PostgreSQL: set JOBS_TEST_DATABASE_URL';

/** Each `$n` once and in order, as `Query` promises: checked on every statement a test runs. */
function assertPlaceholders(text: string, count: number): void {
  const found = [...text.matchAll(/\$(\d+)/g)].map(([, n]) => Number(n));
  const expected = Array.from({ length: count }, (_, index) => index + 1);

  if (JSON.stringify(found) !== JSON.stringify(expected)) {
    throw new Error(`Placeholders ${found.join(',')} for ${String(count)} values: ${text}`);
  }
}

export const queryOn =
  (client: Pool | PoolClient): Query =>
  async (text, values) => {
    assertPlaceholders(text, values.length);

    return (await client.query<{ row: string }>(text, [...values])).rows;
  };

/**
 * The extension's migrations as SQL, one after another: what `prisma db migrate` runs, without the
 * seconds the CLI takes for each file. `prisma.test.ts` goes by the CLI.
 */
async function migrate(pool: Pool): Promise<void> {
  const operations = extension.contractSpace!.migrations.flatMap(
    ({ ops }) => ops,
  ) as unknown as readonly {
    readonly execute: readonly { readonly sql: string }[];
  }[];

  await pool.query(operations.flatMap(({ execute }) => execute.map(({ sql }) => sql)).join(';\n'));
}

export interface Database {
  readonly url: string;
  readonly pool: Pool;
  readonly query: Query;
  /** A queue of quick polls, for `stop` to stop. */
  jobs(options?: Partial<JobsOptions>): Jobs;
  /** Stops the queues made so far: after each test, so none works in the next. */
  stop(): Promise<void>;
  drop(): Promise<void>;
  /** The table's rows, as SQL's `where` narrows them. */
  rows(where?: string): Promise<Record<string, unknown>[]>;
}

export async function newDatabase({ migrated = true } = {}): Promise<Database> {
  const name = `jobs_test_${randomBytes(6).toString('hex')}`;
  const admin = new Pool({ connectionString: server, max: 1 });

  await admin.query(`CREATE DATABASE ${name}`);

  const url = new URL(server!);
  url.pathname = `/${name}`;

  const pool = new Pool({ connectionString: url.href });
  const query = queryOn(pool);
  let started: Jobs[] = [];

  if (migrated) {
    await migrate(pool);
  }

  return {
    url: url.href,
    pool,
    query,
    jobs(options) {
      const jobs = newJobs({ query, pollMs: 20, stopGraceMs: 1000, log: () => {}, ...options });

      started.push(jobs);

      return jobs;
    },
    async stop() {
      await Promise.all(started.map((jobs) => jobs.stop()));
      started = [];
    },
    async drop() {
      await pool.end();
      // The server may still be closing the pool's connections: not cut off, but waited for.
      await until(
        () =>
          admin.query(`DROP DATABASE ${name}`).then(
            () => true,
            () => false,
          ),
        `${name} dropped`,
      );
      await admin.end();
    },
    async rows(where = 'true') {
      const found = await pool.query<Record<string, unknown>>(
        `SELECT * FROM jobs.job WHERE ${where} ORDER BY id`,
      );

      return found.rows;
    },
  };
}

/** Waits until `check` holds, or fails after five seconds. */
export async function until(check: () => boolean | Promise<boolean>, what: string): Promise<void> {
  const deadline = Date.now() + 5000;

  // One look after another.
  // oxlint-disable-next-line no-await-in-loop
  while (!(await check())) {
    if (Date.now() > deadline) {
      throw new Error(`Not in five seconds: ${what}`);
    }

    // oxlint-disable-next-line no-await-in-loop
    await sleep(10);
  }
}

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
