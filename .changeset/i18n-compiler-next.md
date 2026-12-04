---
'@jobber-space/i18n': patch
---

What `i18n-messages` writes changes for a package that owns texts, depends on `@jobber-space/i18n-next` and not on `@jobber-space/i18n`, and takes its locales from no package that stands for the engine: its `src/generated/values.ts` adds the keys to `@jobber-space/i18n-next` (`declare module '@jobber-space/i18n-next'`), which re-exports the engine, where it named `@jobber-space/i18n`, which didn't resolve there. An app in that case gets the same change. Every other package writes what it did.
