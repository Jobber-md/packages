# @jobber-space/i18n

## 0.1.2

### Patch Changes

- 75a2c6c: Type assertions the compiler doesn't need are gone from the source. Nothing changes for an app: the parts, their types and what they do are the same.

## 0.1.1

### Patch Changes

- 6617a33: Dependencies updated: `libphonenumber-js` ^1.13.19 (components), Tiptap ^3.35.3 (editor), `@babel/parser` ^8.1.9 (i18n).

## 0.1.0

### Minor Changes

- c9fe69b: An app sets up its languages in package.json and the rest in `withI18n(config, { timeZone })`: `src/i18n/locales.ts`,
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

## 0.0.10

### Patch Changes

- 1b30104: A pseudo-locale for development: `withI18n(config, { pseudoLocale: true })` compiles the catalog in `next dev` with one more locale after the app's, the default one's texts accented, lengthened and in brackets (`[Ĥééļļöö {name}]`), its ICU kept, and the app takes it as one of its own (`/en-XA/…`). Its code is the default locale's language in the region `XA`, so its plurals are the language's. `compileMessages` of `@jobber-space/i18n/compiler` takes `pseudoLocale` too, and `describeOwner` gives the code. Never in a build: what `i18n-messages` and `next build` write doesn't change.
- c606203: `i18n-messages --unused` (`--workspace` for every owner) lists the keys of an owner's own texts that no source names, its own code's or that of a workspace package that depends on it, and fails if there are any; `unusedMessages` of `./compiler` is the same for a script. A use is what the loader takes as one, and a string `codeKey` is given counts as the key it spells. What `i18n-messages` writes doesn't change.
- fe90218: Dependencies updated: `lucide-react` ^1.89.0 (components and editor), Tiptap ^3.35.2 (editor), `@babel/parser` ^8.1.6 and `icu-minify` ^4.16.0 (i18n), `@formatjs/intl-localematcher` ^0.10.4 (i18n-next).

## 0.0.9

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.

## 0.0.8

### Patch Changes

- 25e0ab4: The docs of a package that stands for the engine (README, `i18n-messages`) say it re-exports the engine's names one by one, `MessageValues` and `MailMessageValues` among them, rather than `export *`.

## 0.0.7

### Patch Changes

- 1357f1a: What the packages bring is a range now, `^1.2.3`, not an exact version: `tailwind-variants`, `cn`, `country-flag-icons`, `libphonenumber-js` and `lucide-react` (components), every `@tiptap/*` (editor), `@standard-schema/spec` (form, api-contract), `@babel/parser` and `icu-minify` (i18n). An app dedupes them with its own copies and takes a fix without a release of the kit; its lockfile still decides what it installs. ui-sdk's betas stay exact. `@jobber-space/config` takes `@jobber-space/oxlint-plugin` as `workspace:^`, the same version while on `0.0.x`.
- 3861ba2: `i18n-messages` (and `withI18n` of `@jobber-space/i18n-next`) writes one more file into an app's catalog, `.i18n/catalogs/index.mjs`: every locale's catalog under its code, `{ de, fr }`, the JSON imported with its type. Nothing else it writes changes; an app's `.i18n/` is not in git, so a project has nothing to commit.
- 0e23483: The compiler of texts is a module too, `@jobber-space/i18n/compiler`: `compileMessages({ root, workspace })`, `watchMessages(…)` and `describeOwner(root)`, what `i18n-messages` runs, for a script or a bundler's config. `i18n-messages` writes the same files as before; with `--watch` it also watches the texts of the workspace's packages an app joins into its catalog, not only the app's own.
  
  A project of one package whose `pnpm-workspace.yaml` lists no packages (only pnpm's settings, such as `overrides`) is that package, as without the file: it had no owner of texts, and `i18n-messages` failed with "owns no texts and joins none".
- f87da76: What `i18n-messages` writes changes for a package that owns texts, depends on `@jobber-space/i18n-next` and not on `@jobber-space/i18n`, and takes its locales from no package that stands for the engine: its `src/generated/values.ts` adds the keys to `@jobber-space/i18n-next` (`declare module '@jobber-space/i18n-next'`), which re-exports the engine, where it named `@jobber-space/i18n`, which didn't resolve there. An app in that case gets the same change. Every other package writes what it did.
- 3ba1677: A list as a value is written in the message's locale with `Intl.ListFormat` (`ru, en и ro`), not joined with commas; a plain argument's type is `string | number | readonly string[]`, and `t.rich` takes a list too. A boolean in a plain argument is an error in every build (icu-minify's development build threw, its production one wrote "true"); a select with a `true` or `false` case takes a boolean, and its type now says so (`'true' | boolean | (string & {})`). `i18n-messages` writes these types into `src/generated/values.ts`, so the file changes for every project that has a plain argument or such a select; nothing to commit, it isn't in git.
- 4b2bbda: A value a message names and doesn't get (`undefined` as the code runs) no longer writes "undefined" in production. Outside production it is an error naming the key and the value, in both builds of icu-minify; in production the text keeps the message as written where it lacks (`Welcome, Ana {surname}`), or is the whole message as written where a plural, a date or a tag lacks its value (the key in the browser, which has the texts compiled), and `console.error` says so once per key. `t.template(key)` on the server's translator (`translatorFor`, `getTranslations`) and the letters' is the message as written, or `undefined` when the catalog has no such key.
- bbddd4a: A locale per request on Node: `@jobber-space/i18n/node` gives `withLocale(locale, fn)` and `currentLocale()` over `AsyncLocalStorage`, and `fromCurrentLocale(createTranslator)`, a resolver for `setMessageResolver` that writes zod's issues and the messages made by `m()` in the language of the request they run in. Outside any `withLocale` a message stays its key and values, as before. `node:async_hooks` is imported by this entry alone, so a page never pulls it. The README shows a request handler and a middleware with it, and how a package's own texts reach the apps that use it, in Next and in Node.
- c9cd543: `i18n-messages` (and `withI18n` of `@jobber-space/i18n-next`) fails on a plural that lacks a case its locale has, as icu-minify would write it with `other` ("2 файлов"): `messages/ru/home.json: home.files: {count, plural} lacks plural case few (2, 3, …), many (0, 5, …) of ru`. Every locale is checked, the default one too, cardinals and ordinals. An exact case that takes all of a case's numbers stands for it (`=1` for en's `one`), and one case alone may be left to `other` where `other` has no whole numbers (ru's `many`). **Catalogs that passed may fail now:** an app fixes the messages it names when it updates.
- 0622726: The translators' `has`, `find`, `text` and `template` are typed as properties, not methods: passing one on (`messageKey(message, t.has)`) no longer trips an app's type-aware lint (`unbound-method`). Calls are the same.
- eb6f866: `watchMessages` (and `i18n-messages --watch`, `withI18n` under `next dev`) starts watching the texts before its first compile: a text saved while that compile ran was not compiled until the next change. What it writes is the same.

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
