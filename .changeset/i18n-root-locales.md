---
'@jobber-space/i18n': patch
---

The languages may be named once for a workspace, `"i18nLocales"` in its root's package.json; a package asks for them as code with `"i18nLocales": true`. `src/generated/locales.ts` has `isLocale` too. A package that depends on the engine itself gets its keys' types under the engine's name, even where another package stands for the engine. Nothing to change in a project that names the languages as before.
