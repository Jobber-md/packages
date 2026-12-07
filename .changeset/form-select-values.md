---
'@jobber-space/form': patch
---

`SelectField` takes numbers and yes or no besides ids (`string | number | boolean`, with `null` or unset for none),
and `multiple` for a path that holds a list of them; a path of one value can't take `multiple`, and a list can't do
without it. `emptyLabel` is now a type error on a path that doesn't take `null`, which the empty choice writes.
`SelectFieldValue` is exported.
