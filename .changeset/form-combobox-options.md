---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

`ComboboxField` takes numbers besides ids, and its path follows the ref as a `SelectField`'s does (`V | null`, a list
with `multiple`, readonly or unset). It takes `filter` (`'contains'`, `'startsWith'`, a function of an option and the
text, or `false`), `onQueryChange` and `loading` ("Loading…" at the list's end, `loadingText`) for options a server
searches, and `options={undefined}` until they first come, a skeleton in the field's place. Options take a
`description`. `ComboboxItem` takes `description`, a line under its text that the input and the filtering don't read.
