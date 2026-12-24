# @jobber-space/jobs

Background jobs and schedules on the app's own PostgreSQL. A job is a row, so one added in a transaction is there only if
the transaction is; any number of processes share the table, and a job whose process died is taken back. No Redis. The
table comes as a [Prisma 8](https://www.prisma.io) extension: the app's own `prisma db migrate` makes it and keeps it up to
date. Part of [Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL; the other packages of
the kit don't need it.

```sh
pnpm add @jobber-space/jobs
```

Node 24 or later, PostgreSQL 18 or later, Prisma 8 (`@prisma/orm-postgres`, a peer dependency).

## Starting

Name the extension in the app's `prisma.config.ts`:

```ts
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

import jobs from '@jobber-space/jobs/control';

export default definePrismaConfig({
  orm: ormConfig({
    contract: './src/prisma/contract.ts',
    extensions: [jobs],
  }),
});
```

And in the app's client, which refuses a contract with an extension it doesn't know:

```ts
import postgres from '@prisma/orm-postgres/runtime';

import jobs from '@jobber-space/jobs/runtime';

const client = postgres({ contract, url: process.env.DATABASE_URL, extensions: [jobs] });
```

Then bring its migrations into the app, and apply them:

```sh
pnpm prisma contract emit # writes migrations/jobs: commit it
pnpm prisma db migrate    # the queue's migrations, then the app's
```

The tables are in a schema of their own, `jobs`, so they meet none of the app's; the app's contract has nothing to add.

**Where the app connects as a role** other than the one that migrates, that role needs its rights, in a migration of the
app's: the queue's are applied before it. Prisma takes a migration only with a change of the contract or a data step, so
put them in one that has either.

```ts
rawSql({
  id: 'grant.jobs',
  label: 'Let the app use the queue',
  operationClass: 'additive',
  target: { id: 'postgres' },
  precheck: [],
  execute: [
    { description: 'the schema', sql: 'GRANT USAGE ON SCHEMA jobs TO app' },
    {
      description: 'the tables',
      sql: 'GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA jobs TO app',
    },
    { description: 'its ids', sql: 'GRANT USAGE ON ALL SEQUENCES IN SCHEMA jobs TO app' },
  ],
  postcheck: [],
}),
```

Then the queue: its handlers first, `start` once they are all registered, `stop` before the database closes.

```ts
import { newJobs } from '@jobber-space/jobs';

const jobs = newJobs({ query }); // `query`: below

jobs.handle('report', async (data, { signal }) => {
  const { reportId } = Report.parse(data);

  await writeReport(reportId, signal);
});

jobs.every('cleanup', '0 3 * * *', () => deleteOldReports(), { timeZone: 'Europe/Berlin' });

await jobs.start();

await jobs.add('report', { reportId: '42' }, { key: '42' });

process.once('SIGTERM', async () => {
  await jobs.stop();
  await client.close();
});
```

A process that only adds jobs never calls `start`.

## The way to the database

`query` runs one statement and gives its rows. It is the only thing the package asks of the app, and it asks little: the
text has `$1`, `$2` … each once and in order, the values are strings and numbers, and every row has one text column, `row`.
On Prisma 8, whose raw SQL is a template:

```ts
import type { Query } from '@jobber-space/jobs';

const query: Query = async (text, values) => {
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

**In a transaction.** Where `query` runs on the open transaction by itself (an `AsyncLocalStorage`), `jobs.add` is part of
it with nothing more to say. Where the app passes its transaction along, give it to the call:

```ts
await jobs.add('report', { reportId }, { query: queryOn(transaction) });
```

A job added in a transaction starts at the next poll after the commit, within a second.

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
| `rateLimit`         | none       | Runs started in every process together, a window after another: `{ runs: 60, perMs: 60_000 }`.                          |
| `attempts`          | 5          | Runs before the job fails for good.                                                                                     |
| `backoffMs`         | 60 000     | The pause before the second run, doubling after each, ±20 %, to a day at most.                                          |
| `timeoutMs`         | 15 minutes | How long a run may take.                                                                                                |
| `onFailed`          | none       | Called with the data and the error once the job failed for good. Best effort: not called if the process dies just then. |

**The rate limit** counts every start, a repeat too. A window begins with its first run and lasts `perMs`; what is over the
limit waits for the next one. The end of one window and the beginning of the next may meet, so for a provider that counts
by a sliding minute, ask for less than it allows.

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

**Joining a job that waits.** `jobs.append(name, key, field, value)` adds `value` to the list `field` in the data of the
job with that key, if it still waits: many changes make one job, and it knows of each. It tells whether one was waiting; a
job that runs has its data already. In a transaction as `add` is, with `query` among its options too.

```ts
const added = await jobs.add(
  'announce',
  { postId, by: [userId] },
  { key: postId, delayMs: 600_000 },
);

if (!added) {
  await jobs.append('announce', postId, 'by', userId);
}
```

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

`every` is for the schedules an app has in its code. For those made as it runs, by a user's say:

```ts
jobs.handle('digest', async (data) => sendDigest(Digest.parse(data)));

await jobs.schedule('digest', userId, { pattern: '0 9 * * 1', timeZone, data: { userId } });
await jobs.schedules('digest'); // [{ key, pattern, timeZone, data, nextAt }]
await jobs.unschedule('digest', userId);
```

- **A name and a key are one schedule:** the same again changes it, and its next time stays unless the pattern or the zone
  is another. In a transaction as `add` is, with `query` among its options too.
- **Its jobs are those of the handler of that name,** with the schedule's key, so one waits or runs at a time and
  `jobs.latest` tells how the last one went. They are repeated on failure as the handler says.
- **Those missed** while no process was up are one job at start.

## Pausing

`jobs.pause(name)`: no process takes a job of the name until `jobs.resume(name)`, through restarts and releases too. Those
under way go on, and jobs are added as ever. For a provider that is down, or a job found to do harm.

## Watching it

- `jobs.stats()`: by name, how many are due, wait for later, run, and failed in the last day, how long the oldest due one
  has waited, and whether the name is paused.
- `jobs.history({ name, since })`: how many were done and failed in each hour of UTC, and how long the done ones ran
  together, for a graph. A day back unless `since` says so, and 90 days at most (`keepHistoryMs`).
- `jobs.latest(name, key)`: where the job with that key stands, for a page that shows it: its `state` (`waiting`, `running`,
  `done`, `failed`), `attempts`, the last run's `error`, and when it was added, last started and finished. The live one, or else the last
  added; null once that is deleted.
- `jobs.failed({ limit })`: those that failed for good, with their errors; `jobs.retry(id)` runs one again.
- `jobs.polledAt()`: when this process last asked the table, for a health check.
- `log`: `(level, message, fields) => void`. Without it, warnings and errors go to the console.

Jobs that are done are deleted after 7 days and failed ones after 28 (`keepDoneMs`, `keepFailedMs`). A job that waited three
days with no process that has its handler fails, so a name removed from the code doesn't stay for ever.

## Taking a new version

Its release may bring a migration. `prisma contract emit` writes it to `migrations/jobs`, and `prisma db migrate` applies
it; without the first, the second says there is nothing to do. A table that is new needs its grant, where the app has a role
of its own. `start` throws where the schema lacks what the code needs.

A migration of `jobs` only adds what the version before it can ignore, so the old processes work while the new ones start.
The schema is the package's: reading its tables is fine, writing to them or adding to them isn't, as a later migration
knows nothing of it.
