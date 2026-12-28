---
'@jobber-space/jobs': patch
---

`queryOn` of `@jobber-space/jobs/runtime` makes `query` of a Prisma client, or of a function that gives the open
transaction: the app writes none of its own. `stopSignalMs` in `newJobs` lets the runs under way go on for so long of
`stopGraceMs` before a stop aborts them. `clock` is a test's time in place of the database's. No migration.
