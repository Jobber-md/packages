# @jobber-space/jobs

## 0.0.3

### Patch Changes

- 75a2c6c: Type assertions the compiler doesn't need are gone from the source. Nothing changes for an app: the parts, their types and what they do are the same.

## 0.0.2

### Patch Changes

- 3d254fd: `queryOn` of `@jobber-space/jobs/runtime` makes `query` of a Prisma client, or of a function that gives the open
  transaction: the app writes none of its own. `stopSignalMs` in `newJobs` lets the runs under way go on for so long of
  `stopGraceMs` before a stop aborts them. `clock` is a test's time in place of the database's. No migration.

## 0.0.1

### Patch Changes

- 830b7a4: A new package: background jobs and schedules on PostgreSQL 18 or later. A job is written in the app's own transaction;
  retries, a priority, a key that keeps one job live, more data for a job that waits, attempts and a timeout of a job's own,
  a cancel that also tells a run under way, its progress and its result, where a job stands, a limit in a process and in all
  of them, a rate limit, a pause, cron in any time zone from the code or made as the app runs, counts
  by the hour. Its tables come as a Prisma 8 extension: name `@jobber-space/jobs/control` in the `extensions` of
  `prisma.config.ts` and `@jobber-space/jobs/runtime` in those of the app's client, and the app's `prisma db migrate`
  makes it. `migrateJobs` of 0.0.0 is gone; a database it migrated drops its schema `jobs` first.
- 6aa812a: `pause(name, { until })` ends by itself, and a handler asks for it with `new JobPostponed(until, { pause: true })`: a provider
  that refuses one job is left alone by all of its name. `groupInOrder` in `handle`: the jobs of a group run one after another,
  and none passes one that failed and will run again. `retryMany` and `cancelMany` are `retry` and `cancel` for the jobs of a
  name or a group. `stats` tells `pausedUntil`. It brings a migration: `prisma contract emit`, then `prisma db migrate`.
- 92fa743: `add` takes `ifTaken` for a key that is taken: `replace` puts the job in place of the one that waits, `follow` leaves that one,
  and with both a job waits behind one that runs and begins once it is over. `onceMs` adds one job with a key in so long.
  New: `addMany`, `change` for a job that waits, `list`. `backoffMs` is also a list of pauses, or a function of the failed run in
  `handle`. `newJobs` takes `schemas`, which hold the data of each name and type it, and the hooks `around` and `onEvent`. Where a
  job stands has its `data` and `runAt` too. A process takes its jobs quicker where very many wait. It brings a migration: `prisma
  contract emit`, then `prisma db migrate`.
- f53c708: `group` in `add` and `groupConcurrency` in `handle`: so many runs at once of each group, and the groups take turns. `after`
  in `add`: a job that waits for others to be over, and has their results by `run.after()`; `ifAfterFails` says what comes of it
  when one fails. `run.complete` ends the job in the app's own transaction, with the work or not at all. `handleMany` gives a
  handler the due jobs together. It brings a migration: `prisma contract emit`, then `prisma db migrate`.
