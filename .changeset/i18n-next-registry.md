---
'@jobber-space/i18n-next': patch
---

`@jobber-space/i18n-next/registry` re-exports the engine's registry, and `withI18n` names this package to the loader (`packages`): a package that depends on `@jobber-space/i18n-next` and not on `@jobber-space/i18n` gets its texts, where its keys used to show as they are.
