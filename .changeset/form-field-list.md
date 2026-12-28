---
'@jobber-space/form': patch
---

`useFieldList(form.field('guests'))`, a new hook of `@jobber-space/form/use-form`, gives the rows of a list and `append`, `insert`, `remove`, `move` and `reorder` for them. A row has a `key` that stays with it wherever it goes, and the server's refusal, a date typed half and whether a field was left go with it; they used to stay at the row's place, so removing a row above put its error under the next one. With `validate: 'change'` or `'blur'` a new row shows no errors before the person has been in it.

A list or a group written whole with `setValue` or by a field drops the server's refusals under it where a value changed: they used to stay, and `valid` stayed `false` over a row that was gone.
