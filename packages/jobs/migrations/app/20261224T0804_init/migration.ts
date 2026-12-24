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

import type { Contract as End } from '../../snapshots/f69a9377591c7b769a1dad32faf6a00dc35817b68a6954302fdd4611cb16a259/contract';
import endContract from '../../snapshots/f69a9377591c7b769a1dad32faf6a00dc35817b68a6954302fdd4611cb16a259/contract.json' with { type: 'json' };

/*
 * Written by `prisma migration plan` from `src/contract.prisma`, and by hand the two functions, which
 * a contract has no words for. Each does what takes several statements in one transaction: the app's
 * `query` promises one statement.
 */

/**
 * Takes due jobs with no more than `most` running in every process together. The count is a
 * statement of its own after the lock, so it sees what the lock's last holder committed.
 */
const CLAIM_WITHIN = `
CREATE FUNCTION jobs.claim_within(job_name text, wanted int, lease float8, most int)
RETURNS SETOF jobs.job LANGUAGE plpgsql VOLATILE AS $claim$
DECLARE
  room int;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('jobs:' || job_name, 0));

  SELECT least(wanted, most - count(*)) INTO room
  FROM jobs.job WHERE name = job_name AND state = 'running';

  IF room <= 0 THEN
    RETURN;
  END IF;

  RETURN QUERY
    WITH due AS MATERIALIZED (
      SELECT j.id FROM jobs.job j
      WHERE j.name = job_name AND j.state = 'waiting' AND j.run_at <= now()
      ORDER BY j.run_at, j.id
      LIMIT room
      FOR UPDATE SKIP LOCKED
    )
    UPDATE jobs.job j SET state = 'running', attempts = j.attempts + 1, claims = j.claims + 1,
      locked_until = now() + make_interval(secs => lease)
    FROM due WHERE j.id = due.id
    RETURNING j.*;
END
$claim$`;

/**
 * A failed job to run now with all its runs again. False: it isn't failed, or one with its key waits
 * or runs, also one written by a transaction that commits meanwhile, which only the index sees.
 */
const RETRY_FAILED = `
CREATE FUNCTION jobs.retry_failed(job_id bigint) RETURNS boolean LANGUAGE plpgsql VOLATILE AS $retry$
BEGIN
  UPDATE jobs.job SET state = 'waiting', run_at = now(), attempts = 0, finished_at = NULL
  WHERE id = job_id AND state = 'failed';

  RETURN FOUND;
EXCEPTION WHEN unique_violation THEN
  RETURN false;
END
$retry$`;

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
        table: 'job',
        columns: [
          col('attempts', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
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
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('run_at', 'timestamptz', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('slot', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-temporal@1' } }),
          col('state', 'text', {
            notNull: true,
            default: lit('waiting'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'job_state_9865ded3',
            sql`state IN ('waiting', 'running', 'done', 'failed')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'jobs',
        table: 'job',
        constraint: 'job_slot',
        columns: ['name', 'slot'],
      }),
      this.createIndex({
        schema: 'jobs',
        table: 'job',
        index: 'job_due_fd4e8d63',
        columns: ['name', 'run_at'],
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
      createFunction('claim_within', CLAIM_WITHIN),
      createFunction('retry_failed', RETRY_FAILED),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
