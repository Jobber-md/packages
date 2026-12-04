# @jobber-space/i18n

## 0.0.6

### Patch Changes

- 88d36b0: Types are imported and exported apart from values. `@jobber-space/oxlint-plugin` gets `jobber-space/separate-type-exports` (in `recommended`): `export type { ButtonProps }` beside `export { Button }`, never `export { Button, type ButtonProps }`. `@jobber-space/config`'s base now holds the imports the same way, for every project (`import/consistent-type-specifier-style`, `typescript/consistent-type-imports` with separate type imports), as the kit did on its own. A project on these versions runs `oxlint --fix` once: both rules fix themselves, except an export with a comment among its names, which is split by hand. The kit's packages split their own exports; what they export is unchanged.

## 0.0.5

### Patch Changes

- 862028c: Dependencies updated: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.24 and `lucide-react` 1.87.0 (components and editor), `@babel/parser` 8.1.5 (i18n). lucide-react stays an exact version: an app on another one gets a second copy of the icons it uses.

## 0.0.4

### Patch Changes

- 2a56cf2: The settings in package.json are one object, `"i18n"`: `i18nMessages` is now `messages` of it, `i18nCatalog` is `catalog`, the list `i18nLocales` is `locales`, and `"i18nLocales": true` is `"generateLocales": true`. The former names, an unknown setting and a value that doesn't fit fail `i18n-messages`, which says what to write instead. Every package.json that names them has to change with the update; what is generated stays the same, but for the first line of `src/generated/locales.ts`.

## 0.0.3

### Patch Changes

- 8a35703: The package's page on npm leads to its own README.

## 0.0.2

### Patch Changes

- c4c3011: The languages may be named once for a workspace, `"i18nLocales"` in its root's package.json; a package asks for them as code with `"i18nLocales": true`. `src/generated/locales.ts` has `isLocale` too. A package that depends on the engine itself gets its keys' types under the engine's name, even where another package stands for the engine. Nothing to change in a project that names the languages as before.

## 0.0.1

### Patch Changes

- fd06529: `@jobber-space/i18n`, a new package: the compiler `i18n-messages`, the translators (`/translator`, `/mail-translator`, `/page-translator`), `m()` and the code helpers, `/formatter` and the Turbopack `/loader`. The languages are the project's (`"i18nLocales"`).
