---
'@jobber-space/api': patch
---

An app finds a request's operation once, before anything runs: one router of every module's routes, instead of a
server per module asked in turn. Every hook's event has it as `entry`, with the `meta` its contract says, so an app's
rule by `meta` is a `request` hook: `({ entry, fail }) => entry?.meta.internal ? fail(403, 'errors.staff-only') :
undefined`. The order of a request is written down: its id, its operation, each `around` and hook in the order of
`use`, the operation itself or the app's 404 or 405, and the answer's headers.
