---
'@jobber-space/api-contract': patch
---

A call's input is built per operation: a contract of a few hundred operations no longer makes
TypeScript give up on a call ("Expression produces a union type that is too complex to
represent").
