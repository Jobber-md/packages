#!/usr/bin/env -S node
import { Migration, MigrationCLI, col, lit, rawSql, sql } from '@prisma/orm-postgres/migration';

import type { Contract as End } from '../../snapshots/97771a495af748c59de511647ad70144419a14ff18e030464ce523d163d1466d/contract';
import endContract from '../../snapshots/97771a495af748c59de511647ad70144419a14ff18e030464ce523d163d1466d/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c26eb4b4ef6bf5902bfdf1ccaa7cf73bae8f568804485ead775d6febd8bf3167/contract';
import startContract from '../../snapshots/c26eb4b4ef6bf5902bfdf1ccaa7cf73bae8f568804485ead775d6febd8bf3167/contract.json' with { type: 'json' };

/*
 * Written by `prisma migration plan` from `src/contract.prisma`, and by hand the two functions, as in
 * the first migration.
 */

/** As `put` of the migration before, with the job's group. One it takes the place of comes after none. */
const PUT_JOB = `
CREATE FUNCTION jobs.put_job(job_name text, job_key text, job json, replace boolean)
RETURNS bigint LANGUAGE plpgsql VOLATILE AS $put$
DECLARE
  v record;
  due timestamptz;
  found_id bigint;
BEGIN
  SELECT * INTO v FROM json_to_record(job) AS r(data jsonb, at float8, delay float8, priority int,
    attempts int, backoff int, steps json, timeout int, "group" text);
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
        timeout_ms = v.timeout, group_key = coalesce(v."group", ''), after_ids = NULL,
        after_any = false, attempts = 0, progress = NULL, error = NULL
      WHERE j.id = found_id;

      RETURN found_id;
    END IF;

    INSERT INTO jobs.job AS j (name, key, data, run_at, priority, max_attempts, backoff_ms,
      backoff_steps, timeout_ms, group_key)
    VALUES (job_name, job_key, coalesce(v.data, 'null'), due, coalesce(v.priority, 0), v.attempts,
      v.backoff, v.steps, v.timeout, coalesce(v."group", ''))
    ON CONFLICT DO NOTHING RETURNING j.id INTO found_id;

    IF FOUND THEN
      RETURN found_id;
    END IF;

    INSERT INTO jobs.job AS j (name, next_key, next_at, data, run_at, priority, max_attempts,
      backoff_ms, backoff_steps, timeout_ms, group_key)
    SELECT job_name, job_key, due, coalesce(v.data, 'null'), 'infinity', coalesce(v.priority, 0),
      v.attempts, v.backoff, v.steps, v.timeout, coalesce(v."group", '')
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
 * As `claim_limited`, and no more than `most_in_group` at once of a group; those of no group are one
 * with no such limit. Of one priority the groups take turns: a group's second job, those that run
 * counted, comes after the first of every other. Each group with a job that waits is a look into the
 * index, so what it costs grows with the groups, not with their jobs.
 */
const CLAIM_GROUPED = `
CREATE FUNCTION jobs.claim_grouped(job_name text, wanted int, lease float8, timeout float8,
  settle float8, most_running int, most_started int, per float8, most_in_group int)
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
      SELECT j.group_key, count(*)::int AS runs FROM jobs.job j
      WHERE j.name = job_name AND j.state = 'running' GROUP BY j.group_key
    ), first AS MATERIALIZED (
      SELECT f.id FROM g LEFT JOIN busy b ON b.group_key = g.group_key, LATERAL (
        SELECT w.*, coalesce(b.runs, 0) + row_number() OVER (
          ORDER BY w.priority DESC, w.run_at, w.id) AS turn
        FROM (
          SELECT j.id, j.priority, j.run_at FROM jobs.job j
          WHERE j.name = job_name AND j.group_key = g.group_key AND j.state = 'waiting'
            AND j.run_at <= now()
          ORDER BY j.priority DESC, j.run_at, j.id
          LIMIT CASE g.group_key WHEN '' THEN room
            ELSE greatest(0, least(room, most_in_group - coalesce(b.runs, 0))) END
        ) w
      ) f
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
        table: 'job',
        column: col('after_any', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'jobs',
        table: 'job',
        column: col('after_ids', 'int8[]', { codecRef: { codecId: 'pg/int8@1', many: true } }),
      }),
      this.addColumn({
        schema: 'jobs',
        table: 'job',
        column: col('group_key', 'text', {
          notNull: true,
          default: lit(''),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addCheckConstraint({
        schema: 'jobs',
        table: 'job',
        constraint: 'job_after_ids_elem_not_null_97aa91dc',
        expression: sql`array_position("after_ids", NULL) IS NULL`,
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_after_153e3361',
        columns: ['id'],
        extras: { where: sql`after_ids IS NOT NULL AND next_at IS NOT NULL` },
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_group_7ae42024',
        expression: sql`name, group_key, priority DESC, run_at, id`,
        extras: { where: sql`state = 'waiting'` },
      }),
      createFunction('put_job', PUT_JOB),
      createFunction('claim_grouped', CLAIM_GROUPED),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
