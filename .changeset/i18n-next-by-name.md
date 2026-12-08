---
'@jobber-space/i18n-next': patch
---

The engine (`.`) and its registry (`./registry`) are re-exported by name instead of `export *`: the same names, and
`MessageValues` and `MailMessageValues` still take an app's keys through `declare module '@jobber-space/i18n-next'`.
