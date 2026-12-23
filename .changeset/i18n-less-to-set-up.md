---
'@jobber-space/i18n': minor
'@jobber-space/i18n-next': minor
---

An app sets up its languages in package.json and the rest in `withI18n(config, { timeZone })`: `src/i18n/locales.ts`,
`navigation.ts` and `request.ts`, the aliases and the loader in next.config.ts are gone. Breaking, with no old API kept;
`node node_modules/@jobber-space/i18n-next/codemod/0.1.mjs <package>…` moves the settings and the imports and lists the
rest, and "From 0.0.x" in both READMEs says what took the place of what. Both packages share one version from now on.

- **`@jobber-space/i18n-next`**
  - `withI18n` takes `timeZone` (required), `localePrefix` and `localeCookieMaxAge`; `defineLocales`,
    `defineRequestConfig` and the options `locales`, `request` and `packages` are gone. A zone per request is
    `src/i18n/request.ts` exporting `getRequestTimeZone`.
  - `./navigation` exports `Link`, `useRouter` and `redirect` typed by the app's pages: `createNavigation` is gone. New:
    `useLocaleSwitch()`.
  - `./locales` exports the app's `locales`, `defaultLocale`, `isLocale` and `Locale`.
  - `./server` has the root layout's `I18nProvider`, `requireLocale()` and `generateStaticParams`.
  - `./routing` has `localeProxy(request, rule?)` in place of `routeRequestLocale`, `splitLocale` and `localeResponse`.
  - `useLanguageName()` of `./client` takes the place of `./language-name`. The engine isn't re-exported any more, nor is
    `i18n-messages`: import them from `@jobber-space/i18n`.
- **`@jobber-space/i18n`**
  - The settings `catalog` and `generateLocales` are gone: a Next app is known by its next.config, a Node app says
    `"app": true`, and `src/generated/locales.ts` is written for every package but a Next app.
  - `i18n-messages` writes a Node app's `createTranslator`, `catalogs` and `Messages` into `src/generated/translator.ts`,
    and the letters' `createMailTranslator` into `src/generated/mail-translator.ts`; its `.i18n/` is written no more.
  - `languageName(format, code, locale)` takes the place of `languageNameIn`. A package can't stand for the engine any
    more, and the loader's `packages` is gone.
