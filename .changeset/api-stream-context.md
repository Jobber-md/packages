---
'@jobber-space/api': patch
---

A stream of events and a file read as it is sent run in their request's context again. In 0.0.6 what a module's `around`
or a `wrap` keeps in an `AsyncLocalStorage` (a company, a transaction, a user) was gone from the first event on.
