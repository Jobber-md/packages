---
'@jobber-space/i18n-next': patch
---

`@jobber-space/i18n-next` re-exports the engine (`export * from '@jobber-space/i18n'`) and gives its command, `i18n-messages`: a package that owns texts and depends on `@jobber-space/i18n-next` alone compiles them and type-checks its keys without listing `@jobber-space/i18n` too, and takes `m`, `codeKey` and the rest from `@jobber-space/i18n-next`.
