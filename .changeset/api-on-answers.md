---
'@jobber-space/api': patch
---

An app's `request` and `response` hooks refuse by a code: `return fail(503, 'errors.maintenance')`, as a handler does.
A refusal made before an operation is found (a hook, a module's `around`, an adapter's) is the app's own: its text is
its code's, from the app's `translate`, no longer its status's. Only a `Response` a hook returns is an answer: anything
else it returns by chance changes nothing, and its type says so.
