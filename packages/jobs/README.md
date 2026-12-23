# @jobber-space/jobs

Background jobs and schedules on the app's own PostgreSQL. A job is a row, so one added in a transaction is there only if
the transaction is; any number of processes share the table, and a job whose process died is taken back. No Redis, no
driver, no dependencies. Part of [Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL;
the other packages of the kit don't need it.

```sh
pnpm add @jobber-space/jobs
```

Node 24 or later, PostgreSQL 14 or later.

## Starting

The package has a schema of its own, `jobs`, and the migrations that make it. Run them where the app applies its own,
before the code that needs them starts; a second call has nothing to do:

```ts
import pg from 'pg';

import { migrateJobs, newJobs } from '@jobber-space/jobs';
import type { Query } from '@jobber-space/jobs';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const query: Query = async (text, values) => (await pool.query(text, [...values])).rows;

await migrateJobs({ query });
```

Then the queue: its handlers first, `start` once they are all registered, `stop` before the database closes.

```ts
const jobs = newJobs({ query });

jobs.handle('report', async (data, { signal }) => {
  const { reportId } = Report.parse(data);

  await writeReport(reportId, signal);
});

jobs.every('cleanup', '0 3 * * *', () => deleteOldReports(), { timeZone: 'Europe/Berlin' });

await jobs.start();

await jobs.add('report', { reportId: '42' }, { key: '42' });

process.once('SIGTERM', async () => {
  await jobs.stop();
  await pool.end();
});
```

A process that only adds jobs never calls `start`.

## The way to the database

`query` runs one statement and gives its rows. It is the only thing the package asks of the app, and it asks little: the
text has `$1`, `$2` … each once and in order, the values are strings and numbers, and every row has one text column, `row`.

**In a transaction.** Where `query` runs on the open transaction by itself (an `AsyncLocalStorage`), `jobs.add` is part of
it with nothing more to say. Where the app passes its transaction along, give it to the call:

```ts
await jobs.add('report', { reportId }, { query: queryOn(transaction) });
```

A job added in a transaction starts at the next poll after the commit, within a second.

**On an ORM.** Anything that takes SQL and its values will do. On Prisma 8, whose raw SQL is a template:

```ts
const query: Query = (text, values) => {
  const db = currentDb(); // the open transaction, or the client
  const parts = text.split(/\$\d+/);

  return db.query(
    db.raw
      .sql(Object.assign(parts, { raw: parts }), ...values)
      .returnsRow({ row: 'pg/text@1' })
      .build(),
  );
};
```

**Another role.** Where the app connects as a role other than the one that migrates, name it: `migrateJobs({ query,
grantTo: ['app'] })`. It gets the rows of the schema, and no right to change it.

## What a run is promised

- **At least once.** A process may die between doing a job and writing that it did, so a handler is safe to repeat: it
  looks first whether the work is done.
- **One live run.** A run keeps its job by renewing its claim (`leaseMs`, a minute). Another process takes the job only
  once this one finished, died, or ran past `timeoutMs`.
- **The signal says when to stop.** `run.signal` aborts past the timeout and when the process stops; its `reason` is a
  `JobAborted`. A handler that doesn't listen isn't cut off: it holds its place in this process until it ends, while its
  job may run again elsewhere.
- **A stop costs nothing.** `stop` aborts the runs under way, waits for them up to `stopGraceMs`, and what didn't finish
  goes back unspent. Give the process longer than that to end: 30 seconds with the default 25.

## Handlers

`jobs.handle(name, handler, options)`: one handler a name.

| Option              | Default    | What it does                                                                                                            |
| ------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `concurrency`       | 1          | Runs at once in this process.                                                                                           |
| `globalConcurrency` | none       | Runs at once in every process together.                                                                                 |
| `attempts`          | 5          | Runs before the job fails for good.                                                                                     |
| `backoffMs`         | 60 000     | The pause before the second run, doubling after each, ±20 %, to a day at most.                                          |
| `timeoutMs`         | 15 minutes | How long a run may take.                                                                                                |
| `onFailed`          | none       | Called with the data and the error once the job failed for good. Best effort: not called if the process dies just then. |

What a handler throws is a failed run. Two errors say something else:

- `throw new JobPostponed(until)`: not now, run it at `until`. It spends no attempt.
- `throw new JobUnrecoverable(message)`: running it again changes nothing. It fails at once.

`data` is what JSON gives back, `unknown`: a job may have been written by the app's previous version, so check it.

## Adding

`jobs.add(name, data, options)` tells whether the job was added.

| Option             | What it does                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `key`              | Adds nothing while a job of the name with this key waits or runs. A row's id: one job for it at a time. |
| `delayMs`, `runAt` | Not before so long from now, or an instant: a `Date` or a `Temporal.Instant`.                           |
| `query`            | The transaction to write it in (above).                                                                 |

## Schedules

`jobs.every(name, pattern, run, options)`: `minute hour day month weekday`, or six fields with the second first; numbers,
`*`, `a-b`, `/n` and lists. `timeZone` is an IANA name, UTC without one.

- **Once in every process together,** with no leader: a run is a row, unique by the schedule's name and its second.
- **Not while the run before it goes.** A time that comes meanwhile is skipped.
- **A missed one is caught up.** A run missed while no process was up comes at start, the latest within a day. So does the
  latest of a schedule that is new.
- **Not repeated on failure,** unless `attempts` says so: the next one comes.
- **When the clock changes,** a schedule at set hours runs once a day still: in the hour that comes twice, the first time;
  in the hour that is skipped, an hour later by the clock. One of every hour runs each real hour.

## Watching it

- `jobs.stats()`: by name, how many are due, wait for later, run, and failed in the last day, and how long the oldest due one
  has waited.
- `jobs.failed({ limit })`: those that failed for good, with their errors; `jobs.retry(id)` runs one again.
- `jobs.polledAt()`: when this process last asked the table, for a health check.
- `log`: `(level, message, fields) => void`. Without it, warnings and errors go to the console.

Jobs that are done are deleted after 7 days and failed ones after 28 (`keepDoneMs`, `keepFailedMs`). A job that waited three
days with no process that has its handler fails, so a name removed from the code doesn't stay for ever.

## Deploying a new version

A migration of `jobs` only adds what the version before it can ignore, so the old processes work while the new ones start.
`start` throws where the schema is older than the code. The schema is the package's: reading its tables is fine, writing to
them or adding to them isn't, as a later migration knows nothing of it.
