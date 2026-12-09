---
'@jobber-space/i18n': patch
'@jobber-space/i18n-next': patch
---

A pseudo-locale for development: `withI18n(config, { pseudoLocale: true })` compiles the catalog in `next dev` with one more locale after the app's, the default one's texts accented, lengthened and in brackets (`[Ĥééļļöö {name}]`), its ICU kept, and the app takes it as one of its own (`/en-XA/…`). Its code is the default locale's language in the region `XA`, so its plurals are the language's. `compileMessages` of `@jobber-space/i18n/compiler` takes `pseudoLocale` too, and `describeOwner` gives the code. Never in a build: what `i18n-messages` and `next build` write doesn't change.
