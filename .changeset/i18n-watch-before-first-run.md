---
'@jobber-space/i18n': patch
---

`watchMessages` (and `i18n-messages --watch`, `withI18n` under `next dev`) starts watching the texts before its first compile: a text saved while that compile ran was not compiled until the next change. What it writes is the same.
