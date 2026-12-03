---
'@jobber-space/i18n': patch
---

The settings in package.json are one object, `"i18n"`: `i18nMessages` is now `messages` of it, `i18nCatalog` is `catalog`, the list `i18nLocales` is `locales`, and `"i18nLocales": true` is `"generateLocales": true`. The former names, an unknown setting and a value that doesn't fit fail `i18n-messages`, which says what to write instead. Every package.json that names them has to change with the update; what is generated stays the same, but for the first line of `src/generated/locales.ts`.
