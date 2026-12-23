---
'@jobber-space/jobs': patch
---

A new package: background jobs and schedules on PostgreSQL. A job is written in the app's own transaction; retries, a key
that keeps one job live, a limit in a process and in all of them, cron in any time zone. It has a schema of its own, `jobs`,
with its migrations (`migrateJobs`), and takes any driver.
