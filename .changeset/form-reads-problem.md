---
'@jobber-space/form': patch
---

A refusal is a problem (RFC 9457): `onSubmit`'s `{ ok: false, error }` takes `error: { detail, fields }`, as `@jobber-space/api`'s client gives it, so its result goes to the form as it is. `onError(problem, hidden)` gets the problem, typed as the result's own (its codes), instead of a text. An app changes `error: { text }` to `error: { detail }`, `onError: (text) => toast.error(text)` to `onError: (problem) => toast.error(problem.detail)`, and drops any `text` it added to `Problem` for the forms. A field's `Issue` is `{ message }` alone.
