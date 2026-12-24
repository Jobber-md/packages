---
'@jobber-space/jobs': patch
---

A new package: background jobs and schedules on PostgreSQL 18 or later. A job is written in the app's own transaction;
retries, a priority, a key that keeps one job live, more data for a job that waits, attempts and a timeout of a job's own,
a cancel that also tells a run under way, its progress and its result, where a job stands, a limit in a process and in all
of them, a rate limit, a pause, cron in any time zone from the code or made as the app runs, counts
by the hour. Its tables come as a Prisma 8 extension: name `@jobber-space/jobs/control` in the `extensions` of
`prisma.config.ts` and `@jobber-space/jobs/runtime` in those of the app's client, and the app's `prisma db migrate`
makes it. `migrateJobs` of 0.0.0 is gone; a database it migrated drops its schema `jobs` first.
