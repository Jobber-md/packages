---
'@jobber-space/jobs': patch
---

`add` takes `ifTaken` for a key that is taken: `replace` puts the job in place of the one that waits, `follow` leaves that one,
and with both a job waits behind one that runs and begins once it is over. `onceMs` adds one job with a key in so long.
New: `addMany`, `change` for a job that waits, `list`. `backoffMs` is also a list of pauses, or a function of the failed run in
`handle`. `newJobs` takes `schemas`, which hold the data of each name and type it, and the hooks `around` and `onEvent`. Where a
job stands has its `data` and `runAt` too. A process takes its jobs quicker where very many wait. It brings a migration: `prisma
contract emit`, then `prisma db migrate`.
