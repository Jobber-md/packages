---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

`SelectItem` takes `description`, a line under its text in the list that neither the trigger nor typing reads.
`SelectField`'s options take `description` and `disabled` (shown, skipped by the keyboard, not to be chosen).
