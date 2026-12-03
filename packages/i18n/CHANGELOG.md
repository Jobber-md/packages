# @jobber-space/i18n

## 0.0.3

### Patch Changes

- 8a35703: The package's page on npm leads to its own README.

## 0.0.2

### Patch Changes

- c4c3011: The languages may be named once for a workspace, `"i18nLocales"` in its root's package.json; a package asks for them as code with `"i18nLocales": true`. `src/generated/locales.ts` has `isLocale` too. A package that depends on the engine itself gets its keys' types under the engine's name, even where another package stands for the engine. Nothing to change in a project that names the languages as before.

## 0.0.1

### Patch Changes

- fd06529: `@jobber-space/i18n`, a new package: the compiler `i18n-messages`, the translators (`/translator`, `/mail-translator`, `/page-translator`), `m()` and the code helpers, `/formatter` and the Turbopack `/loader`. The languages are the project's (`"i18nLocales"`).
