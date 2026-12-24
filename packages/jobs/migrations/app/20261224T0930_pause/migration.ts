#!/usr/bin/env -S node
import { Migration, MigrationCLI, col, rawSql, sql } from '@prisma/orm-postgres/migration';

import type { Contract as End } from '../../snapshots/194edadbb745309a2ca3c3503658b17eda7c0afd6f1a15e061cf165d14dd7e99/contract';
import endContract from '../../snapshots/194edadbb745309a2ca3c3503658b17eda7c0afd6f1a15e061cf165d14dd7e99/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/97771a495af748c59de511647ad70144419a14ff18e030464ce523d163d1466d/contract';
import startContract from '../../snapshots/97771a495af748c59de511647ad70144419a14ff18e030464ce523d163d1466d/contract.json' with { type: 'json' };

/*
 * Written by `prisma migration plan` from `src/contract.prisma`, and by hand the function, as in the
 * first migration.
 */

/**
 * As `claim_grouped` with one at once of each group, in order: where a group has a job that ran and
 * will again, no other of the group is taken, however long that one's pause is. Several such, as those
 * run again by hand, go one after another as they were added. Those of no group have no order.
 */
const CLAIM_IN_ORDER = `
CREATE FUNCTION jobs.claim_in_order(job_name text, wanted int, lease float8, timeout float8,
  settle float8, most_running int, most_started int, per float8)
RETURNS SETOF jobs.job LANGUAGE plpgsql VOLATILE AS $claim$
DECLARE
  room int := wanted;
  started int := 0;
  began timestamptz;
  taken int;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('jobs:' || job_name, 0));

  IF EXISTS (SELECT FROM jobs.queue q WHERE q.name = job_name AND q.paused) THEN
    RETURN;
  END IF;

  IF most_running > 0 THEN
    SELECT least(room, most_running - count(*)) INTO room
    FROM jobs.job j WHERE j.name = job_name AND j.state = 'running';
  END IF;

  IF most_started > 0 THEN
    SELECT q.window_at, q.window_runs INTO began, started FROM jobs.queue q
    WHERE q.name = job_name AND q.window_at > clock_timestamp() - make_interval(secs => per / 1000);

    IF NOT FOUND THEN
      began := clock_timestamp();
      started := 0;
    END IF;

    room := least(room, most_started - started);
  END IF;

  IF room <= 0 THEN
    RETURN;
  END IF;

  RETURN QUERY
    WITH RECURSIVE g AS (
      (SELECT j.group_key FROM jobs.job j WHERE j.name = job_name AND j.state = 'waiting'
       ORDER BY j.group_key LIMIT 1)
      UNION ALL
      SELECT n.group_key FROM g, LATERAL (
        SELECT j.group_key FROM jobs.job j
        WHERE j.name = job_name AND j.state = 'waiting' AND j.group_key > g.group_key
        ORDER BY j.group_key LIMIT 1
      ) n
    ), busy AS (
      SELECT DISTINCT j.group_key FROM jobs.job j WHERE j.name = job_name AND j.state = 'running'
    ), first AS MATERIALIZED (
      SELECT f.id FROM g, LATERAL (
        SELECT w.*, row_number() OVER (ORDER BY w.priority DESC, w.run_at, w.id) AS turn
        FROM (
          (SELECT j.id, j.priority, j.run_at FROM jobs.job j
           WHERE g.group_key <> '' AND j.name = job_name AND j.group_key = g.group_key
             AND j.state = 'waiting' AND j.claims > 0 AND j.next_at IS NULL
           ORDER BY j.id LIMIT 1)
          UNION ALL
          (SELECT j.id, j.priority, j.run_at FROM jobs.job j
           WHERE j.name = job_name AND j.group_key = g.group_key AND j.state = 'waiting'
             AND j.run_at <= now()
             AND (g.group_key = '' OR NOT EXISTS (SELECT FROM jobs.job e
               WHERE e.name = job_name AND e.group_key = g.group_key
                 AND e.state = 'waiting' AND e.claims > 0 AND e.next_at IS NULL))
           ORDER BY j.priority DESC, j.run_at, j.id
           LIMIT CASE g.group_key WHEN '' THEN room ELSE 1 END)
        ) w
        WHERE w.run_at <= now()
      ) f
      WHERE g.group_key = '' OR g.group_key NOT IN (SELECT b.group_key FROM busy b)
      ORDER BY f.priority DESC, f.turn, f.run_at, f.id LIMIT room
    ), due AS MATERIALIZED (
      SELECT j.id FROM jobs.job j
      WHERE j.id IN (SELECT f.id FROM first f) AND j.state = 'waiting' AND j.run_at <= now()
      FOR UPDATE SKIP LOCKED
    )
    UPDATE jobs.job j SET state = 'running', attempts = j.attempts + 1, claims = j.claims + 1,
      started_at = now(), locked_until = now() + make_interval(secs =>
        least(lease, coalesce(j.timeout_ms, timeout) + settle) / 1000)
    FROM due WHERE j.id = due.id
    RETURNING j.*;

  GET DIAGNOSTICS taken = ROW_COUNT;

  IF most_started > 0 AND taken > 0 THEN
    INSERT INTO jobs.queue AS q (name, window_at, window_runs)
    VALUES (job_name, began, started + taken)
    ON CONFLICT (name) DO UPDATE
      SET window_at = excluded.window_at, window_runs = excluded.window_runs;
  END IF;
END
$claim$`;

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
        table: 'queue',
        column: col('paused_until', 'timestamptz', {
          codecRef: { codecId: 'pg/timestamptz-temporal@1' },
        }),
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_begun_c661cc2b',
        columns: ['name', 'group_key', 'id'],
        extras: { where: sql`state = 'waiting' AND claims > 0 AND next_at IS NULL` },
      }),
      createFunction('claim_in_order', CLAIM_IN_ORDER),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
