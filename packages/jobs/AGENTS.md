# `@jobber-space/jobs`

Background jobs and schedules on PostgreSQL (`README.md`). It stands apart from the rest of the kit: nothing of it is
imported here, and no other package imports this one. Node alone; lint keeps the drivers and the kit out of `src/`.

- **A file a part.** `jobs.ts` (`newJobs`, what an app calls), `worker.ts` (the poll, a run's life, the stop), `store.ts`
  (every statement on `jobs.job`), `migrate.ts` (the schema), `cron.ts`, `options.ts`, `errors.ts`, `query.ts`.
- **The app gives `query`, and nothing else.** Any driver or ORM must be able to carry a statement: `$n` each once and in
  order, values that are strings and numbers (never null, an array or a date), rows of one text column `row` with JSON. The
  tests check the placeholders of every statement they run. What needs several statements in one transaction is a
  function in the schema (`claim_within`), as `query` promises none.
- **The database's clock.** What is due, lost or old is decided by `now()` in SQL, never by a process's own time.
- **A run writes by `claims`,** which every claim raises and nothing lowers. `attempts` is no such mark: a stop and a
  postponement give one back.
- **A migration is never edited once released.** A change is a new one at the end of `MIGRATIONS`, one DO block, that the
  released version before it can run beside: a new column has a default or is nullable, a changed function gets a new name.
- **No app inside.** No tenant, no user, no job of anyone's. What an app keeps with every job it wraps around `add` and
  `handle` itself.
- **Every exported name is public API.** A change comes with a test and a changeset.
- **The tests run on a real PostgreSQL,** each file in a database of its own that it drops. Without
  `JOBS_TEST_DATABASE_URL` they are skipped, and in CI they fail; a change to `store.ts`, `worker.ts` or `migrate.ts` is
  checked with it, on 14 as well as on a current one:

  ```sh
  docker run -d --rm --name jobs-test -e POSTGRES_PASSWORD=test -p 127.0.0.1:55499:5432 postgres:19-alpine
  JOBS_TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:55499/postgres pnpm test
  ```
