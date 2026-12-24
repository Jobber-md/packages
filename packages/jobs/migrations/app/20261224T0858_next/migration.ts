#!/usr/bin/env -S node
import { Migration, MigrationCLI, col, rawSql, sql } from '@prisma/orm-postgres/migration';

import type { Contract as Start } from '../../snapshots/67c72e88aacbba6dd0fc21eab4d4bef97720f0805a91de00f39206c824c5f8db/contract';
import startContract from '../../snapshots/67c72e88aacbba6dd0fc21eab4d4bef97720f0805a91de00f39206c824c5f8db/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c26eb4b4ef6bf5902bfdf1ccaa7cf73bae8f568804485ead775d6febd8bf3167/contract';
import endContract from '../../snapshots/c26eb4b4ef6bf5902bfdf1ccaa7cf73bae8f568804485ead775d6febd8bf3167/contract.json' with { type: 'json' };

/*
 * Written by `prisma migration plan` from `src/contract.prisma`, and by hand the two functions, as in
 * the first migration.
 */

/**
 * Adds a job whose key may be taken. The last job in line with the key is the one it meets: with
 * `replace` one that waits becomes this one, runs begun anew; otherwise it is left as it is, and null
 * comes back. Behind one that runs, this one is next in line. `job` is `{ data, at, delay, priority,
 * attempts, backoff, steps, timeout }`, its times in milliseconds.
 *
 * Each statement sees what was committed before it, so a job that changed its state between two of
 * them is found on the next turn. In a transaction of one snapshot it never would be: hence the end.
 */
const PUT = `
CREATE FUNCTION jobs.put(job_name text, job_key text, job json, replace boolean)
RETURNS bigint LANGUAGE plpgsql VOLATILE AS $put$
DECLARE
  v record;
  due timestamptz;
  found_id bigint;
BEGIN
  SELECT * INTO v FROM json_to_record(job) AS r(data jsonb, at float8, delay float8, priority int,
    attempts int, backoff int, steps json, timeout int);
  due := coalesce(to_timestamp(v.at / 1000), now() + make_interval(secs => coalesce(v.delay, 0) / 1000));

  FOR turn IN 1..20 LOOP
    SELECT j.id INTO found_id FROM jobs.job j
    WHERE j.name = job_name AND j.next_key = job_key FOR UPDATE;

    IF NOT FOUND THEN
      SELECT j.id INTO found_id FROM jobs.job j
      WHERE j.name = job_name AND j.key = job_key AND j.state = 'waiting' FOR UPDATE;
    END IF;

    IF FOUND THEN
      IF NOT replace THEN
        RETURN NULL;
      END IF;

      UPDATE jobs.job j SET data = coalesce(v.data, 'null'), priority = coalesce(v.priority, 0),
        run_at = CASE WHEN j.next_key IS NULL THEN due ELSE j.run_at END,
        next_at = CASE WHEN j.next_key IS NOT NULL THEN due END,
        max_attempts = v.attempts, backoff_ms = v.backoff, backoff_steps = v.steps,
        timeout_ms = v.timeout, attempts = 0, progress = NULL, error = NULL
      WHERE j.id = found_id;

      RETURN found_id;
    END IF;

    INSERT INTO jobs.job AS j (name, key, data, run_at, priority, max_attempts, backoff_ms,
      backoff_steps, timeout_ms)
    VALUES (job_name, job_key, coalesce(v.data, 'null'), due, coalesce(v.priority, 0), v.attempts,
      v.backoff, v.steps, v.timeout)
    ON CONFLICT DO NOTHING RETURNING j.id INTO found_id;

    IF FOUND THEN
      RETURN found_id;
    END IF;

    INSERT INTO jobs.job AS j (name, next_key, next_at, data, run_at, priority, max_attempts,
      backoff_ms, backoff_steps, timeout_ms)
    SELECT job_name, job_key, due, coalesce(v.data, 'null'), 'infinity', coalesce(v.priority, 0),
      v.attempts, v.backoff, v.steps, v.timeout
    WHERE EXISTS (SELECT FROM jobs.job r
      WHERE r.name = job_name AND r.key = job_key AND r.state = 'running')
    ON CONFLICT DO NOTHING RETURNING j.id INTO found_id;

    IF FOUND THEN
      RETURN found_id;
    END IF;
  END LOOP;

  RAISE EXCEPTION 'The job % with the key % keeps changing', job_name, job_key
    USING ERRCODE = 'serialization_failure';
END
$put$`;

/**
 * Those next in line whose key is free take it, and wait for their time as any job. One whose key
 * another job is taking at that moment stays for the next look: nothing is waited for long, as the
 * poll that calls this is every job's. How many.
 */
const PROMOTE = `
CREATE FUNCTION jobs.promote() RETURNS int LANGUAGE plpgsql VOLATILE
SET lock_timeout = '100ms' AS $promote$
DECLARE
  next_id bigint;
  promoted int := 0;
BEGIN
  FOR next_id IN
    SELECT n.id FROM jobs.job n
    WHERE n.next_key IS NOT NULL AND NOT EXISTS (SELECT FROM jobs.job j
      WHERE j.name = n.name AND j.key = n.next_key AND j.state IN ('waiting', 'running'))
    FOR UPDATE OF n SKIP LOCKED
  LOOP
    BEGIN
      UPDATE jobs.job SET key = next_key, run_at = next_at, next_key = NULL, next_at = NULL
      WHERE id = next_id;
      promoted := promoted + 1;
    EXCEPTION WHEN unique_violation OR lock_not_available THEN
      NULL;
    END;
  END LOOP;

  RETURN promoted;
END
$promote$`;

const createFunction = (name: string, statement: string) =>
  rawSql({
    id: `function.jobs.${name}`,
    label: `Create function "jobs"."${name}"`,
    operationClass: 'additive',
    target: { id: 'postgres' },
    precheck: [],
    execute: [{ description: `create the function ${name}`, sql: statement }],
    postcheck: [],
  });

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'jobs',
        table: 'job',
        column: col('backoff_steps', 'json', { codecRef: { codecId: 'pg/json@1' } }),
      }),
      this.addColumn({
        schema: 'jobs',
        table: 'job',
        column: col('next_at', 'timestamptz', {
          codecRef: { codecId: 'pg/timestamptz-temporal@1' },
        }),
      }),
      this.addColumn({
        schema: 'jobs',
        table: 'job',
        column: col('next_key', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_next_2f3a858a',
        columns: ['name', 'next_key'],
        extras: { where: sql`next_key IS NOT NULL`, unique: true },
      }),
      createFunction('put', PUT),
      createFunction('promote', PROMOTE),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
