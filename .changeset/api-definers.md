---
'@jobber-space/api': patch
---

`defineMeta()`'s `defineContract` and `defineContracts` are functions, not methods, so an app takes them apart as the
README writes it (`export const { defineContract, defineContracts } = defineMeta(meta)`) without a linter's
`unbound-method` warning. Nothing else changes: they never read `this`.
