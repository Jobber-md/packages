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
On Prisma 8, `queryOn` makes it of the client:

```ts
import { queryOn } from '@jobber-space/jobs/runtime';

const query = queryOn(client);
const inside = queryOn(() => currentDb()); // asked for each statement: the open transaction, or the client
```

On another driver it is a line of the app's own: `async (text, values) => (await pool.query(text, [...values])).rows`.

**In a transaction.** Where `query` runs on the open transaction by itself (an `AsyncLocalStorage`), `jobs.add` is part of
it with nothing more to say. Where the app passes its transaction along, give it to the call:

```ts
await jobs.add('report', { reportId }, { query: queryOn(transaction) });
```

A job added in a transaction starts at the next poll after the commit, within a second.

## What a run is promised

- **At least once.** A process may die between doing a job and writing that it did, so a handler is safe to repeat: it
  looks first whether the work is done, or ends the job in the transaction of the work ("In one transaction with the
  work").
- **One live run.** A run keeps its job by renewing its claim (`leaseMs`, a minute). Another process takes the job only
  once this one finished, died, or ran past `timeoutMs`.
- **The signal says when to stop.** `run.signal` aborts past the timeout, when the process stops, when the job is cancelled,
  and when it was taken back and may run elsewhere. Its `reason` is a `JobAborted`, whose own `reason` says which:
  `timeout`, `stopping`, `cancelled`, `lost`. A handler that doesn't listen isn't cut off: it holds its place in this
  process until it ends, while its job may run again elsewhere.
- **A stop costs nothing.** `stop` aborts the runs under way, waits for them up to `stopGraceMs`, and what didn't finish
  goes back unspent. Give the process longer than that to end: 30 seconds with the default 25. Where a run is dear to begin
  again, `stopSignalMs: 20_000` lets the runs go on for so long of it before they are aborted. No new job begins meanwhile,
  and a `cancel` is not heard.

## Handlers

`jobs.handle(name, handler, options)`: one handler a name.

| Option              | Default    | What it does                                                                                                            |
| ------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `concurrency`       | 1          | Runs at once in this process.                                                                                           |
| `globalConcurrency` | none       | Runs at once in every process together.                                                                                 |
| `groupConcurrency`  | none       | Runs at once of each `group` in every process together; the groups take turns (below).                                  |
| `groupInOrder`      | false      | The jobs of a group one after another, none past one that will run again (below).                                       |
| `rateLimit`         | none       | Runs started in every process together, a window after another: `{ runs: 60, perMs: 60_000 }`.                          |
| `attempts`          | 5          | Runs before the job fails for good.                                                                                     |
| `backoffMs`         | 60 000     | The pause before the next run: a number, a list or a function (below).                                                  |
| `timeoutMs`         | 15 minutes | How long a run may take.                                                                                                |
| `onFailed`          | none       | Called with the data and the error once the job failed for good. Best effort: not called if the process dies just then. |

**The pause between runs,** `backoffMs`: a number doubles after each failed run, ±20 %, to a day at most. A list is a pause
after each, the last for all the rest: `[1000, 60_000, 3_600_000]`. A function is given the failed run (1, the first) and
what it threw, so a provider's own `Retry-After` can be kept. The list and the function are taken as they are, with no ±20 %.

**The rate limit** counts every start, a repeat too. A window begins with its first run and lasts `perMs`; what is over the
limit waits for the next one. The end of one window and the beginning of the next may meet, so for a provider that counts
by a sliding minute, ask for less than it allows.

What a handler throws is a failed run. Two errors say something else:

- `throw new JobPostponed(until)`: not now, run it at `until`. It spends no attempt. With `{ pause: true }` no other job of
  the name begins till then either ("Pausing").
- `throw new JobUnrecoverable(message)`: running it again changes nothing. It fails at once.

`data` is what JSON gives back, `unknown`: a job may have been written by the app's previous version, so check it.

**What it gives back.** What a handler returns is the job's `result`, and `run.report(progress)` writes how far it is:
anything JSON holds, told by `jobs.get` and `jobs.latest`. The next run finds the last report in `run.progress`, so a long
job may go on from where it was. Both stay as long as the job does: a file goes to the app's storage, and its address here.

```ts
jobs.handle('import', async (data, run) => {
  const { from } = Progress.parse(run.progress ?? { from: 0 });

  for await (const { rows, next } of pagesOf(data, from, run.signal)) {
    await write(rows);
    await run.report({ from: next });
  }

  return { url: await writeSummary(data) };
});
```

## In one transaction with the work

`run.complete({ result, query })` writes the job down as done in the app's own transaction. The work and the end of its job
are committed together or not at all, so what a job does to this database is done once, though its process dies.

```ts
jobs.handle('charge', async (data, run) => {
  await inTransaction(async (query) => {
    await addToLedger(data, query);
    await run.complete({ result: { charged: true }, query });
  });
});
```

It is the last thing in the transaction: the job's row is held till the commit, and a cancel waits for it. It throws where
the job isn't this run's any more, so the work is undone with it. Past the commit the job is done, whatever the handler
does or throws then. For work outside this database (a letter, a provider) nothing changes: at least once.

## Many jobs in one run

`jobs.handleMany(name, handler, { size, … })` gives the handler the jobs that are due together, up to `size`, for one insert
or one call to a provider in place of many:

```ts
jobs.handleMany(
  'index',
  async (batch) => {
    const refused = await search.put(batch.map(({ data }) => data));

    for (const { place, reason } of refused) {
      batch[place].fail(new Error(reason));
    }
  },
  { size: 100 },
);
```

- **Each is a job of its own still:** its signal, its repeats, its `onFailed`. `fail(error)` fails one alone, and takes a
  `JobPostponed` or a `JobUnrecoverable` too; what the handler throws fails them all. A list that it returns is their
  results, in the same order.
- **What is due goes,** with no wait for a full batch. Jobs added with one `runAt`, the next full minute say, come together.
- **`concurrency` is of batches**; `globalConcurrency`, `groupConcurrency` and `rateLimit` are of jobs.
- A job whose data doesn't fit its schema fails alone, and the rest go without it.

## Groups

`group` says whose a job is, a tenant's id, and `groupConcurrency` how many of each may run at once in every process
together:

```ts
jobs.handle('import', runImport, { concurrency: 10, groupConcurrency: 2 });

await jobs.add('import', { fileId }, { group: tenantId });
```

A tenant with a thousand files takes two places, and one with a single file doesn't wait for the thousand. Of one priority
the groups take turns; a higher priority goes first, whosever it is. For the turns alone, make `groupConcurrency` as large as
`concurrency`. Jobs of no group are one more in the turns, with no such limit. A handler without the option doesn't look at
groups. A claim looks at each group that has a job waiting: thousands of them are a few milliseconds each time.

**In order.** With `groupInOrder: true` the jobs of a group run one after another, and one that failed and will run again
holds the rest of its group until it is done, has failed for good or is cancelled. For changes that another system has to
get in turn: "create", then "change", then "delete".

```ts
jobs.handle('sync', pushChange, { concurrency: 10, groupInOrder: true });

await jobs.add('sync', change, { group: change.recordId, query });
```

- The turn goes by `priority`, then by when each was due, then by when it was added. A job that waits for its own time, or
  for others by `after`, holds nothing until it has run once.
- A job that failed for good lets the next one go. Where that would do harm, look in the handler whether the one before is
  done. Run again by hand, it is the first of its group.
- A long `backoffMs` holds the group as long: choose the pauses with that in mind.
- It takes every process on this version: an older one doesn't know the order.

## Adding

`jobs.add(name, data, options)` gives the job's id, or null when it wasn't added, as one with its key waits or runs.

| Option                               | What it does                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `key`                                | Adds nothing while a job of the name with this key waits or runs. A row's id: one job for it at a time. |
| `delayMs`, `runAt`                   | Not before so long from now, or an instant: a `Date` or a `Temporal.Instant`.                           |
| `priority`                           | Of the due jobs of a name the higher goes first, then the longest due. A whole number, 0 without it.    |
| `attempts`, `backoffMs`, `timeoutMs` | This job's own, in place of its handler's.                                                              |
| `ifTaken`, `onceMs`                  | What comes of a key that is taken, and one job in so long (below).                                      |
| `group`                              | Whose it is, for a handler with `groupConcurrency` (above).                                             |
| `after`, `ifAfterFails`              | The jobs it comes after (below).                                                                        |
| `query`                              | The transaction to write it in (above).                                                                 |

Priority is among the jobs of one name: each name has its own places (`concurrency`). While jobs of a higher one keep
coming faster than they are done, those of a lower one wait. A few levels do, not a number of its own for each job: every
level is one more look into the index.

**When the key is taken.** `ifTaken` says what comes of a second job with a key that waits or runs:

| `ifTaken`        | One waits                                             | One runs                            |
| ---------------- | ----------------------------------------------------- | ----------------------------------- |
| `skip`, as it is | Nothing is added.                                     | Nothing is added.                   |
| `replace`        | It becomes this one: its data, its time, its options. | This one is next in line behind it. |
| `follow`         | Nothing is added: it is still to come.                | This one is next in line behind it. |

One job at most is next in line, and it is the one that a third meets: with `replace` it becomes the third. It begins once
the run is over for good, its repeats too, and no sooner than its own time. So a change that comes while a job runs has a
run after it:

```ts
await jobs.add('reindex', { postId }, { key: postId, ifTaken: 'follow' });
```

`replace` with a delay is a debounce: ten changes in a minute are one job, a minute after the last one.

```ts
await jobs.add('save', { draftId, text }, { key: draftId, ifTaken: 'replace', delayMs: 60_000 });
```

**Once in so long.** `onceMs` adds nothing if a job with the key was added in the last so long, though it is done: one
letter a day, however often it is asked for. One that was cancelled doesn't count.

**Joining a job that waits.** `jobs.append(name, key, field, value)` adds `value` to the list `field` in the data of the
job with that key, if it still waits: many changes make one job, and it knows of each. It tells whether one was waiting; a
job that runs has its data already. In one transaction with an `add` that follows, no change is lost: the job that `add`
met can't begin before the transaction is over.

```ts
await inTransaction(async (query) => {
  const id = await jobs.add(
    'announce',
    { postId, by: [userId] },
    { key: postId, ifTaken: 'follow', delayMs: 600_000, query },
  );

  if (id === null) {
    await jobs.append('announce', postId, 'by', userId, { query });
  }
});
```

**Many at once.** `jobs.addMany(name, [{ data, key, … }], { query })` adds them in one statement, each with its own options
but for `ifTaken`, and gives their ids in the same order, null for one whose key is taken.

**Changing one that waits.** `jobs.change(id, { data, runAt, priority, … })`, or with `{ name, key }` for the id: what isn't
given stays. False once it runs or is over. `{ delayMs: 0 }` runs it now.

## One after others

`after` takes the ids of jobs, and the job waits until all of them are over. `run.after()` gives them with their results:

```ts
await inTransaction(async (query) => {
  const pages = await jobs.addMany(
    'page',
    files.map((file) => ({ data: { file } })),
    { query },
  );

  await jobs.add('book', { bookId }, { after: pages.filter((id) => id !== null), query });
});

jobs.handle('book', async (data, run) => {
  const pages = await run.after();

  await bind(
    data,
    pages.map(({ result }) => result),
  );
});
```

- **In one transaction,** so that they are there together or not at all. The id of a job in another open transaction, as of
  one deleted by now, is taken for a job that is over.
- **When one of them fails** for good or is cancelled, this one has failed too, at once, and so have those after it;
  `jobs.retry` runs each by hand, and doesn't wait again. With `ifAfterFails: 'run'` it runs once all are over, and sees in
  their `state` how each ended.
- **Its own time holds too:** a `delayMs` counts from when it was added. It has its key from the start, and may be changed or
  cancelled while it waits. It begins within a second or so after the last of them.

## Types and schemas

Say once what the jobs of each name are given, in zod, valibot or any library with the
[Standard Schema](https://standardschema.dev) side:

```ts
const jobs = newJobs({
  query,
  schemas: {
    report: z.object({ reportId: z.string() }),
    reindex: z.object({ postId: z.string() }),
  },
});

jobs.handle('report', async ({ reportId }, { signal }) => writeReport(reportId, signal));

await jobs.add('report', { reportId: '42' }); // another name, or other data, doesn't compile
```

`add`, `addMany` and `schedule` throw a `TypeError` on data that doesn't fit, and so does `change` by a key. The handler is
given what the schema makes of the data, its defaults and transforms. The table holds JSON, so a schema for a date takes
text. A job whose data doesn't fit as it runs, from another version of the app, is a failed run, repeated as any: in a
release the old processes may meet the new data first.

## Cancelling

`jobs.cancel(id)`, or `jobs.cancel({ name, key })` for the job of that key, tells whether one waited or ran.

- **One that waits** never runs, and its key is free at once.
- **One that runs** is told by its signal, in whichever process it is, within a second or two. Once its handler throws, the
  job is cancelled: no run more, no `onFailed`. A handler that does its work all the same has done it, and its job is `done`.
  Until then the job is `running` and holds its key and its place.
- **One that is next in line** behind it goes too when cancelled by the key; by the id, only the job of that id.

A cancelled job is no failure: it isn't in `stats`, `history` or `failed`. `jobs.retry(id)` runs it after all. In a
transaction as `add` is, with `query` among its options too.

`jobs.cancelMany({ name, group })` does it for every job of the name, or of one group of it, that waits or runs now, and says
how many. A thousand in a statement: give it a `query` of a transaction for all of them or none.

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

## Around a run

`newJobs` takes two hooks for what every handler has in common:

```ts
const jobs = newJobs({
  query,
  around: ({ name, run }, next) => tracer.startActiveSpan(name, () => next()),
  onEvent: (event) => {
    if (event.type === 'done') {
      runTime.record(event.runMs, { job: event.name });
    }
  },
});
```

- **`around`** calls `next`, the rest of the run, and returns what it gave: that is the job's result. What it throws fails
  the run; without `next` the handler isn't run, and the job is done.
- **`onEvent`** is told of the runs of its own process: `started`, `done` with `runMs`, `retrying` with `error` and
  `pauseMs`, `failed`, `cancelled`, `returned` (postponed, or the process stops). A run lost with its process is told by
  the one that takes it back. For metrics: a process that dies tells nothing more, and `jobs.history` counts from the table.

## Pausing

`jobs.pause(name)`: no process takes a job of the name until `jobs.resume(name)`, through restarts and releases too. Those
under way go on, and jobs are added as ever. For a provider that is down, or a job found to do harm.

`jobs.pause(name, { until })` ends by itself, within a second or so of `until`, while any process is up. A handler asks for
the same as it puts its job off, so that one refusal by a provider isn't followed by one for every job that waits:

```ts
jobs.handle('email', async (data) => {
  const response = await send(data);

  if (response.status === 429) {
    throw new JobPostponed(retryAfter(response), { pause: true });
  }
});
```

A pause under way is only made longer: a run never cuts short another's, nor one made by hand. `jobs.resume` ends any.

## Watching it

- `jobs.stats()`: by name, how many are due, wait for later, run, and failed in the last day, how long the oldest due one
  has waited, whether the name is paused and until when.
- `jobs.history({ name, since })`: how many were done and failed in each hour of UTC, and how long the done ones ran
  together, for a graph. A day back unless `since` says so, and 90 days at most (`keepHistoryMs`).
- `jobs.get(id)`: where a job stands, for a page that shows it: its `state` (`waiting`, `running`, `done`, `failed`,
  `cancelled`), `attempts`, `progress`, `result`, the last run's `error`, and when it was added, last started and finished.
  Null once it is deleted. Its `data` is there too, and in `list` and `latest`: give a page the fields it shows, not the whole.
- `jobs.list({ name, key, group, state, before, limit })`: the same of many, the last added first, 100 unless `limit` says so. The
  next page is `before` the id of the last one.
- `jobs.latest(name, key)`: the same of the job with that key: the live one, or else the last added.
- `jobs.failed({ limit })`: those that failed for good, with their errors; `jobs.retry(id)` runs one again.
- `jobs.retryMany({ name, group, since })`: the same for all that failed, since a provider went down, say. Of several with
  one key the last added runs. How many wait again.
- `jobs.polledAt()`: when this process last asked the table, for a health check.
- `log`: `(level, message, fields) => void`. Without it, warnings and errors go to the console.

Jobs that are done or cancelled are deleted after 7 days and failed ones after 28 (`keepDoneMs`, `keepFailedMs`). A job that waited three
days with no process that has its handler fails, so a name removed from the code doesn't stay for ever.

## In tests

`clock` is the time to go by in place of the database's, so a test needn't wait for a job of tomorrow:

```ts
let now = new Date('2026-01-01T00:00:00Z');
const jobs = newJobs({ query, clock: () => now, pollMs: 20 });

await jobs.add('reminder', { id: '1' }, { delayMs: 24 * 60 * 60_000 });
now = new Date('2026-01-02T00:00:00Z'); // it runs at the next poll
```

Schedules and the pauses between runs go by it too; polls and timeouts take real time. Give every queue on the database the
same clock. Move it between runs: one under way when it jumps by more than `leaseMs` is taken for lost. What the database
counts by itself can't follow it, so a handler with a limit (`globalConcurrency`, `rateLimit`, groups) and `retryMany`
throw, and a job added with `ifTaken` has a `createdAt` of the database's.

## Taking a new version

Its release may bring a migration. `prisma contract emit` writes it to `migrations/jobs`, and `prisma db migrate` applies
it; without the first, the second says there is nothing to do. A table that is new needs its grant, where the app has a role
of its own. `start` throws where the schema lacks what the code needs.

A migration of `jobs` only adds what the version before it can ignore, so the old processes work while the new ones start.
The schema is the package's: reading its tables is fine, writing to them or adding to them isn't, as a later migration
knows nothing of it.
