# @jobber-space/i18n-next

## 0.1.2

### Patch Changes

- 75a2c6c: Type assertions the compiler doesn't need are gone from the source. Nothing changes for an app: the parts, their types and what they do are the same.
- Updated dependencies [75a2c6c]
  - @jobber-space/i18n@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies [6617a33]
  - @jobber-space/i18n@0.1.1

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

### Patch Changes

- Updated dependencies [c9fe69b]
  - @jobber-space/i18n@0.1.0

## 0.0.6

### Patch Changes

- 1b30104: A pseudo-locale for development: `withI18n(config, { pseudoLocale: true })` compiles the catalog in `next dev` with one more locale after the app's, the default one's texts accented, lengthened and in brackets (`[Ĥééļļöö {name}]`), its ICU kept, and the app takes it as one of its own (`/en-XA/…`). Its code is the default locale's language in the region `XA`, so its plurals are the language's. `compileMessages` of `@jobber-space/i18n/compiler` takes `pseudoLocale` too, and `describeOwner` gives the code. Never in a build: what `i18n-messages` and `next build` write doesn't change.
- fe90218: Dependencies updated: `lucide-react` ^1.89.0 (components and editor), Tiptap ^3.35.2 (editor), `@babel/parser` ^8.1.6 and `icu-minify` ^4.16.0 (i18n), `@formatjs/intl-localematcher` ^0.10.4 (i18n-next).
- Updated dependencies [1b30104]
- Updated dependencies [c606203]
- Updated dependencies [fe90218]
  - @jobber-space/i18n@0.0.10

## 0.0.5

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.
- Updated dependencies [fdc0f42]
  - @jobber-space/i18n@0.0.9

## 0.0.4

### Patch Changes

- 27830b2: The engine (`.`) and its registry (`./registry`) are re-exported by name instead of `export *`: the same names, and
  `MessageValues` and `MailMessageValues` still take an app's keys through `declare module '@jobber-space/i18n-next'`.
- Updated dependencies [25e0ab4]
  - @jobber-space/i18n@0.0.8

## 0.0.3

### Patch Changes

- 3ba1677: A list as a value is written in the message's locale with `Intl.ListFormat` (`ru, en и ro`), not joined with commas; a plain argument's type is `string | number | readonly string[]`, and `t.rich` takes a list too. A boolean in a plain argument is an error in every build (icu-minify's development build threw, its production one wrote "true"); a select with a `true` or `false` case takes a boolean, and its type now says so (`'true' | boolean | (string & {})`). `i18n-messages` writes these types into `src/generated/values.ts`, so the file changes for every project that has a plain argument or such a select; nothing to commit, it isn't in git.
- 4b2bbda: A value a message names and doesn't get (`undefined` as the code runs) no longer writes "undefined" in production. Outside production it is an error naming the key and the value, in both builds of icu-minify; in production the text keeps the message as written where it lacks (`Welcome, Ana {surname}`), or is the whole message as written where a plural, a date or a tag lacks its value (the key in the browser, which has the texts compiled), and `console.error` says so once per key. `t.template(key)` on the server's translator (`translatorFor`, `getTranslations`) and the letters' is the message as written, or `undefined` when the catalog has no such key.
- e3647fd: `defineLocales({ localePrefix: 'as-needed' })`: the default locale's addresses have no prefix, as next-intl's `as-needed` (`/orders` and `/ro/orders`). The proxy rewrites such an address to the folder of the default locale when that is the locale it finds (the cookie, then `Accept-Language`), and redirects the default locale's prefix (`/en/orders`) to the address without it, with its cookie. `Link`, `redirect`, the router and `localizedPath` write the default locale's addresses without the prefix; `splitLocale` gives its `prefix` as `''`, and now the `locale` too. `localePrefix` is `always` by default: nothing changes for an app that doesn't set it.
- 1357f1a: `@jobber-space/i18n` is a peer dependency now, not a dependency: an app has one engine, and a different version fails the install (`strictPeerDependencies`) instead of bringing a second copy, whose registry of texts a page doesn't read. The version is the one this package is released with. pnpm installs it with this package when the app doesn't name it, so a package that depends on `@jobber-space/i18n-next` alone keeps working. `@formatjs/intl-localematcher`, `negotiator` and `server-only` are ranges.
- f87da76: `@jobber-space/i18n-next` re-exports the engine (`export * from '@jobber-space/i18n'`) and gives its command, `i18n-messages`: a package that owns texts and depends on `@jobber-space/i18n-next` alone compiles them and type-checks its keys without listing `@jobber-space/i18n` too, and takes `m`, `codeKey` and the rest from `@jobber-space/i18n-next`.
- 3861ba2: `createNavigation<AppRoutes>()` takes Next's generated routes as they are: the hrefs leave out `/[locale]` and a catch-all `[...rest]` themselves, so an app's `src/i18n/navigation.ts` no longer writes its own `WithoutLocale` type; pages under another folder name it, `createNavigation<AppRoutes, 'lang'>()`. `Href`, `LinkHref` and the new `Pathname` and `StaticPathname` are functions of the same routes (routes already without their locale still work, but a catch-all `[...x]` is now left out of them). `localPath(value, { except })` checks a sign-in's `?next=`: one leading `/`, on this origin once resolved, not `/api` or `/_next`, no locale and no `[`; every href, and so `redirect`, takes what it gives.
- e203c58: The package no longer ships its type tests (`src/*.check.ts` and their `dist/*.check.js`): nothing imported them, and an app's code doesn't change.
- 0e23483: `withI18n(config)` of `@jobber-space/i18n-next/plugin`, for the app's `next.config.ts`: it compiles the app's texts as `next build`, `next typegen` and `next dev` load the config (and again on every change in `next dev`), and adds the aliases to `src/i18n/locales.ts` and `src/i18n/request.ts`, the loader over the app's catalog and the installed packages whose texts it shows to `transpilePackages`. An app that takes it drops `i18n-messages` from its scripts, the two aliases and `@jobber-space/i18n/loader` from its config (a config that still names the loader fails: it would run twice).
- 3861ba2: `@jobber-space/i18n-next/registry` re-exports the engine's registry, and `withI18n` names this package to the loader (`packages`): a package that depends on `@jobber-space/i18n-next` and not on `@jobber-space/i18n` gets its texts, where its keys used to show as they are.
- 3861ba2: `defineRequestConfig` needs only the zones: `locale` defaults to the root param of the app's pages, read through `next/root-params` by a module `withI18n` writes when it finds the folder (`app/[locale]`, or another name with `withI18n`'s `localeParam`; an app without the folder gives its own `locale` and builds as before), `actionLocale` to the locale the proxy puts on the request (`x-locale`), and `translator` to `translatorFor` over the app's catalog, which `withI18n` now aliases as `@jobber-space/i18n-next/catalogs` (the app's `.i18n/catalogs/index.mjs`). An app's `src/i18n/request.ts` can drop the three and its `translator.ts`; one that gives them keeps working as before.
- 030e52e: `TimeZoneProvider` of `./client` gives a part of a page its own zone (a segment's, `/company/[company]`), as a string or a promise: `useFormatter()` below it writes dates in that zone, and the nearest provider wins. Server components keep the request's zone. A nested `LocaleProvider` no longer clears the page's message resolver when it unmounts: the deepest one mounted writes the messages made by `m()`, and the one above it does again once it is gone.
- 417d22f: The NEXT_LOCALE cookie is kept a year instead of the browser's session, so a language picked once is still there after the browser closes. `defineLocales({ localeCookieMaxAge })` sets another time in seconds, or `'session'` for the old behaviour; `localeCookie(locale, maxAge?)` takes the same.
- 0622726: Code that the kit's new type-aware lint flagged, written so its types say what it does (a store's `subscribe` as an arrow function, Next's router methods called on the router). Nothing changes for an app.
- Updated dependencies [1357f1a]
- Updated dependencies [3861ba2]
- Updated dependencies [0e23483]
- Updated dependencies [f87da76]
- Updated dependencies [3ba1677]
- Updated dependencies [4b2bbda]
- Updated dependencies [bbddd4a]
- Updated dependencies [c9cd543]
- Updated dependencies [0622726]
- Updated dependencies [eb6f866]
  - @jobber-space/i18n@0.0.7

## 0.0.2

### Patch Changes

- 88d36b0: Types are imported and exported apart from values. `@jobber-space/oxlint-plugin` gets `jobber-space/separate-type-exports` (in `recommended`): `export type { ButtonProps }` beside `export { Button }`, never `export { Button, type ButtonProps }`. `@jobber-space/config`'s base now holds the imports the same way, for every project (`import/consistent-type-specifier-style`, `typescript/consistent-type-imports` with separate type imports), as the kit did on its own. A project on these versions runs `oxlint --fix` once: both rules fix themselves, except an export with a comment among its names, which is split by hand. The kit's packages split their own exports; what they export is unchanged.
- Updated dependencies [88d36b0]
  - @jobber-space/i18n@0.0.6

## 0.0.1

### Patch Changes

- ebfbca1: A new package: `@jobber-space/i18n` in a Next.js app. The locale in every address and the proxy that answers for it, `LocaleProvider` and the hooks of client components (with a `react-server` build for shared components), the translator, formatter and time zones of server code, typed links and redirects, a language's name. The app gives its languages (`defineLocales`) and its request config (`defineRequestConfig`) by two aliases of its `next.config.ts`.
- Updated dependencies [862028c]
  - @jobber-space/i18n@0.0.5
