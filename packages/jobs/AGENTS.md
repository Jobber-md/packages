# `@jobber-space/jobs`

Background jobs and schedules on PostgreSQL (`README.md`). It stands apart from the rest of the kit: nothing of it is
imported here, and no other package imports this one. Node alone; lint keeps the drivers and the kit out of `src/`, and
Prisma out of all but `control.ts` and `runtime.ts`.

- **A file a part.** `jobs.ts` (`newJobs`, what an app calls), `worker.ts` (the poll, a run's life, the stop), `store.ts`
  (every statement on the tables), `schema.ts` (what the code needs of it, checked at `start`), `contract.prisma` (the
  tables), `control.ts` (the Prisma extension, for an app's `prisma.config.ts`), `runtime.ts` (the same for its
  client, and `queryOn`), `schemas.ts` (the data's types and its check), `backoff.ts` (the pause between runs), `batch.ts` (runs that share one call), `cron.ts`, `options.ts`, `errors.ts`, `query.ts`.
- **The app gives `query`, and nothing else.** Any driver or ORM must be able to carry a statement: `$n` each once and in
  order, values that are strings and numbers (never null, an array or a date), rows of one text column `row` with JSON. The
  tests check the placeholders of every statement they run. What needs several statements in one transaction is a
  function in the schema (`claim_limited`, `claim_grouped`, `claim_in_order`, `revive`, `put_job`, `promote`; `put` is
  of the version before), as `query` promises none.
- **The database's clock.** What is due, lost or old is decided by `now()` in SQL, never by a process's own time.
  A test's `clock` takes the place of each `now()` in a statement (`byClock`), so `now()` is written so and means nothing else, and
  a column whose default is `now()` is given it by the statement. A function of the schema is out of its reach.
- **A run writes by `claims`,** which every claim raises and nothing lowers. `attempts` is no such mark: a stop and a
  postponement give one back.
- **A run lets go of its job by `LET_GO`** (`store.ts`) whenever it isn't done: a job told to stop while it ran is cancelled
  then, whether its run failed, was postponed, stopped or lost.
- **Next in line** is a waiting row with `next_key` in place of `key` and `run_at` at infinity: no claim, no index of keys and
  no older version meets it. `promote`, in the poll, gives it the key once no live job has it, however that one ended. A job
  after others (`after_ids`) is held the same way, with its key, until `releaseJobs`. `next_at` says that a job is held.
- **A pause with an end is `paused` still,** and the poll takes it off (`endPauses`): a claim asks of `paused` alone, as the
  versions before do.
- **The poll waits for no app's transaction:** a row it changes that an app may hold is taken with `SKIP LOCKED`.
- **A statement on a name's jobs is timed on a full table** (a million rows, half of them waiting): a condition joined to
  each job, in place of one asked once, has the server read and sort all that is due.
- **A table for what a process can't know alone.** `job` is the queue; `queue` holds a name's pause and rate window,
  `schedule` what the app scheduled as it ran, `history` the counts of the hours that are over. What the code says
  (handlers, `every`) is in no table.
- **A change of a table is a new migration.** Edit `src/contract.prisma`, then `pnpm contract:emit` and
  `pnpm migration:plan --name <what> --from <hash>`, the `to` of the last `migration.json`: without `--from` it is planned
  from an empty database. A function goes in by hand, as in the first `migration.ts`; run that file with `node` after an
  edit. Then `COLUMNS` in `schema.ts`. Nothing in `migrations/` and `src/generated/` is edited otherwise.
- **A migration is never edited once released,** and the released version before it can run beside it: a new column has a
  default or is nullable, a changed function gets a new name.
- **No app inside.** No tenant, no user, no job of anyone's. What an app keeps with every job it wraps around `add` and
  `handle` itself.
- **Every exported name is public API.** A change comes with a test and a changeset.
- **A row says `running` before its handler begins,** as the claim's answer is still on its way: a job stopped then goes back
  with no run. A test of what a run does waits for the handler, not for the row.
- **The tests run on a real PostgreSQL** (`prisma.test.ts` by the prisma CLI, the rest by the migrations' own SQL),
  each file in a database of its own that it drops. Without `JOBS_TEST_DATABASE_URL` they are skipped, and in CI they
  fail; a change to `store.ts`, `worker.ts` or the migrations is checked with it, on 18 as well as on a current one:

  ```sh
  docker run -d --rm --name jobs-test -e POSTGRES_PASSWORD=test -p 127.0.0.1:55499:5432 postgres:19-alpine
  JOBS_TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:55499/postgres pnpm test
  ```
