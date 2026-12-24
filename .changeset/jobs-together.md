---
'@jobber-space/jobs': patch
---

`group` in `add` and `groupConcurrency` in `handle`: so many runs at once of each group, and the groups take turns. `after`
in `add`: a job that waits for others to be over, and has their results by `run.after()`; `ifAfterFails` says what comes of it
when one fails. `run.complete` ends the job in the app's own transaction, with the work or not at all. `handleMany` gives a
handler the due jobs together. It brings a migration: `prisma contract emit`, then `prisma db migrate`.
