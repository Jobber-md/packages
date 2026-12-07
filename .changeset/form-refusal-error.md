---
'@jobber-space/form': patch
---

A refusal `onSubmit` returns carries its texts in `error`: `{ ok: false, error: { text, fields } }`,
as a failure of `@jobber-space/api-contract`'s client with a `fallback` is, so a Server Action's
result goes to the form as it is. Before, `text` and `fields` stood on the result itself.
