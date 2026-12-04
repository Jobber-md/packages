---
'@jobber-space/i18n-next': patch
---

`defineRequestConfig` needs only the zones: `locale` defaults to the root param of the app's pages, read through `next/root-params` by a module `withI18n` writes when it finds the folder (`app/[locale]`, or another name with `withI18n`'s `localeParam`; an app without the folder gives its own `locale` and builds as before), `actionLocale` to the locale the proxy puts on the request (`x-locale`), and `translator` to `translatorFor` over the app's catalog, which `withI18n` now aliases as `@jobber-space/i18n-next/catalogs` (the app's `.i18n/catalogs/index.mjs`). An app's `src/i18n/request.ts` can drop the three and its `translator.ts`; one that gives them keeps working as before.
