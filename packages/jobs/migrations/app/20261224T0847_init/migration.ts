#!/usr/bin/env -S node
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  rawSql,
  sql,
} from '@prisma/orm-postgres/migration';

import type { Contract as End } from '../../snapshots/67c72e88aacbba6dd0fc21eab4d4bef97720f0805a91de00f39206c824c5f8db/contract';
import endContract from '../../snapshots/67c72e88aacbba6dd0fc21eab4d4bef97720f0805a91de00f39206c824c5f8db/contract.json' with { type: 'json' };

/*
 * Written by `prisma migration plan` from `src/contract.prisma`, and by hand the two functions, which
 * a contract has no words for. Each does what takes several statements in one transaction: the app's
 * `query` promises one statement.
 */

/**
 * Takes due jobs within the limits of the name in every process together: `most_running` at once,
 * `most_started` in each window of `per`; 0 is no limit. The times are milliseconds, and a claim lasts
 * `lease`, but not past the run's timeout and what it takes to settle. What it counts by is read after
 * the lock, in statements of their own, so it sees what the lock's last holder committed. The
 * window goes by `clock_timestamp()`, as `now()` is the time before the wait for the lock.
 */
const CLAIM_LIMITED = `
CREATE FUNCTION jobs.claim_limited(job_name text, wanted int, lease float8, timeout float8,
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
    WITH due AS MATERIALIZED (
      SELECT j.id FROM jobs.job j
      WHERE j.name = job_name AND j.state = 'waiting' AND j.run_at <= now()
      ORDER BY j.priority DESC, j.run_at, j.id
      LIMIT room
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

/**
 * A failed or cancelled job to run now with all its runs again. False: it is neither, or one with its
 * key waits or runs, also one written by a transaction that commits meanwhile, which only the index sees.
 */
const REVIVE = `
CREATE FUNCTION jobs.revive(job_id bigint) RETURNS boolean LANGUAGE plpgsql VOLATILE AS $revive$
BEGIN
  UPDATE jobs.job SET state = 'waiting', run_at = now(), attempts = 0, finished_at = NULL,
    cancelled_at = NULL
  WHERE id = job_id AND state IN ('failed', 'cancelled');

  RETURN FOUND;
EXCEPTION WHEN unique_violation THEN
  RETURN false;
END
$revive$`;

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

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'jobs' }),
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'jobs',
        table: 'history',
        columns: [
          col('done', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('failed', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('hour', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('run_ms', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
        ],
        constraints: [primaryKey(['name', 'hour'])],
      }),
      this.createTable({
        schema: 'jobs',
        table: 'job',
        columns: [
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('backoff_ms', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('cancelled_at', 'timestamptz', {
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('claims', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('data', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('error', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('finished_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('id', 'BIGSERIAL', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('key', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('locked_until', 'timestamptz', {
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('max_attempts', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('priority', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('progress', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('result', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('run_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('slot', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('started_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('state', 'text', {
            notNull: true,
            default: lit('waiting'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('timeout_ms', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'job_state_1b25d283',
            sql`state IN ('waiting', 'running', 'done', 'failed', 'cancelled')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'jobs',
        table: 'queue',
        columns: [
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('paused', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('switched_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('window_at', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('window_runs', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['name'])],
      }),
      this.createTable({
        schema: 'jobs',
        table: 'schedule',
        columns: [
          col('created_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('data', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('next_at', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('pattern', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('time_zone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['name', 'key'])],
      }),
      this.addUnique({
        schema: 'jobs',
        table: 'job',
        constraint: 'job_slot',
        columns: ['name', 'slot'],
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'history',
        index: 'history_hour_4913b1c9',
        columns: ['hour'],
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_due_8dbb400c',
        expression: sql`name, priority DESC, run_at, id`,
        extras: { where: sql`state = 'waiting'` },
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_finished_84f50d09',
        columns: ['finished_at'],
        extras: { where: sql`finished_at IS NOT NULL` },
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_key_80586a29',
        columns: ['name', 'key', 'id'],
        extras: { where: sql`key IS NOT NULL` },
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_key_unfinished_8206a31f',
        columns: ['name', 'key'],
        extras: { where: sql`state IN ('waiting', 'running')`, unique: true },
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_running_98b24148',
        columns: ['name', 'locked_until'],
        extras: { where: sql`state = 'running'` },
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'schedule',
        index: 'schedule_next_ebf7115d',
        columns: ['next_at'],
      }),
      createFunction('claim_limited', CLAIM_LIMITED),
      createFunction('revive', REVIVE),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
