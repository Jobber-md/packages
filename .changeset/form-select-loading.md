---
'@jobber-space/form': patch
---

`SelectField` takes `placeholder` and `disabled`, and `options` that load: `undefined` until they come, a skeleton
stands in for the select (the field `aria-busy`, "Loading…" for a screen reader, `loadingText` to override it) and
the form keeps its value. `options` is said even then: `options={teams.data}`.
