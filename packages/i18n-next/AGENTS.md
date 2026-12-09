# `@jobber-space/i18n-next`

`@jobber-space/i18n` in a Next.js app (`README.md`): routing by locale, the client's provider and hooks, the server's
getters, typed navigation. React through `createElement`, no JSX: the package builds with `tsc` alone.

- **The app gives what is its own,** by two files its `next.config.ts` aliases: its languages
  (`./locales-config`, `defineLocales`) and its request's zones (`./request-config`, `defineRequestConfig`), with the
  locale, the action's locale and the translator only to override the defaults (the root param, `x-locale`, the app's
  catalog), which `withI18n` aliases too (`./root-locale`, `./catalogs`), and in `next dev` its pseudo-locale
  (`./pseudo-locale`, none in a build). The package holds no language, no zone, no
  text; its stand-ins throw outside an app's build.
- **No root param by name in the package.** Turbopack fails a build that imports one the app lacks: `withI18n` writes
  the module that reads it (`.i18n/root-locale.mjs`) only when it finds the app's folder, `[locale]` or `localeParam`.
- **Only Next's public modules.** `next/link`, `next/navigation`, `next/server`, `next/headers`, `next/constants.js` (with its
  extension: Node loads the plugin itself, and Next has no `exports` map); a type Next doesn't export is derived
  from what it does (`navigation-client.ts`), never imported from `next/dist`.
- **`./client` has two builds,** `client.ts` and `client.react-server.ts` (the `react-server` condition), with the same
  names and types: `client-exports.check.ts` fails the type check when they differ.
- **The hrefs are types of Next's `AppRoutes`** (`Pathname`, `src/navigation-types.check.ts`), and `localPath` is a
  pure function with a table (`checkLocalPath`, `test/local-path.test.ts`): it decides where a sign-in sends someone.
- **The routing is a pure function with a table** (`locale-routing.ts`, `test/locale-routing.test.ts`), one for each
  `localePrefix` (`always`, `as-needed`); the links follow the same setting (`app-path.ts`). Its path
  sanitizing is next-intl's, copied (`NOTICE.md`): it keeps a sign-in's `?next=` on this origin. A change to a rule
  changes where people land; change the table with it.
- **`.` is the engine, every name of `@jobber-space/i18n` re-exported by name and nothing else,** and
  `bin/i18n-messages.mjs` its command: a package that depends on this one alone names the engine by it, and the compiler
  adds that package's keys to it (`test/engine.test.ts`). Never `export *`: a name the engine adds is added to the list
  (the test compares the values), and `MessageValues` and `MailMessageValues` stay in it, or TypeScript doesn't merge
  the keys into the engine's.
- **One message resolver per page** (the engine's `setMessageResolver`): a `LocaleProvider` adds its own through
  `message-resolvers.ts` and the deepest one mounted wins, so a nested one never clears the root's. Nothing else sets it.
- **`./server` imports `server-only`.** What a client component may import never reaches it.
- **`./plugin` runs in Node as the app's config loads** (`withI18n`), never in a page: it imports the engine's compiler
  (`@jobber-space/i18n/compiler`), so the app's scripts don't run `i18n-messages`. `test/plugin.test.ts` holds what it
  gives Next.
