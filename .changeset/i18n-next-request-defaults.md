---
'@jobber-space/i18n-next': patch
---

`defineRequestConfig` needs only the zones: `locale` defaults to `locale` of `next/root-params` (the root param of `app/[locale]`), `actionLocale` to the locale the proxy puts on the request (`x-locale`), and `translator` to `translatorFor` over the app's catalog, which `withI18n` now aliases as `@jobber-space/i18n-next/catalogs` (the app's `.i18n/catalogs/index.mjs`). An app's `src/i18n/request.ts` can drop the three and its `translator.ts`; one that gives them keeps working as before.
