---
'@jobber-space/jobs': patch
---

`pause(name, { until })` ends by itself, and a handler asks for it with `new JobPostponed(until, { pause: true })`: a provider
that refuses one job is left alone by all of its name. `groupInOrder` in `handle`: the jobs of a group run one after another,
and none passes one that failed and will run again. `retryMany` and `cancelMany` are `retry` and `cancel` for the jobs of a
name or a group. `stats` tells `pausedUntil`. It brings a migration: `prisma contract emit`, then `prisma db migrate`.
