# `@jobber-space/i18n-next`

`@jobber-space/i18n` in a Next.js app (`README.md`): routing by locale, the client's provider and hooks, the server's
getters, typed navigation. React through `createElement`, no JSX: the package builds with `tsc` alone.

- **An app sets up nothing twice.** Its languages are package.json's, the rest is `withI18n`'s options, and
  `withI18n` writes both into the app's `.i18n/config.mjs`, aliased to `./app-config` for the server, the browser and
  the proxy; the catalog (`./catalogs`) and the root param (`./root-locale`) go the same way. The one file an app may
  have is `src/i18n/request.ts` (`./request`). A new setting is an option of `withI18n`, never a file. The package holds
  no language, no zone and no text; its stand-ins throw outside an app's build.
- **`getRequestTimeZone` is an export, not an option of a call:** it is read when it is called, so an app's reader may
  import what uses `./server` without a cycle that breaks.
- **`useLocaleSwitch` reads the address on the click,** never by `usePathname()`: a menu in the layout would stop the
  prerender of every page with params.
- **No root param by name in the package.** Turbopack fails a build that imports one the app lacks: `withI18n` writes
  the module that reads it (`.i18n/root-locale.mjs`) only when it finds the app's folder, `[locale]` or `localeParam`.
- **Only Next's public modules.** `next/link`, `next/navigation`, `next/server`, `next/headers`, `next/constants.js` (with its
  extension: Node loads the plugin itself, and Next has no `exports` map); a type Next doesn't export is derived
  from what it does (`navigation-client.ts`), never imported from `next/dist`.
- **`./client` has two builds,** `client.ts` and `client.react-server.ts` (the `react-server` condition), with the same
  names and types: `client-exports.check.ts` fails the type check when they differ.
- **The hrefs are types of Next's `AppRoutes`,** which `withI18n` registers for the app (`Register`,
  `src/generated/i18n.ts`; any string without it) (`Pathname`, `src/navigation-types.check.ts`), and `localPath` is a
  pure function with a table (`checkLocalPath`, `test/local-path.test.ts`): it decides where a sign-in sends someone.
- **The routing is a pure function with a table** (`locale-routing.ts`, `test/locale-routing.test.ts`), one for each
  `localePrefix` (`always`, `as-needed`); the links follow the same setting (`app-path.ts`). Its path
  sanitizing is next-intl's, copied (`NOTICE.md`): it keeps a sign-in's `?next=` on this origin. A change to a rule
  changes where people land; change the table with it.
- **One message resolver per page** (the engine's `setMessageResolver`): a `LocaleProvider` adds its own through
  `message-resolvers.ts` and the deepest one mounted wins, so a nested one never clears the root's. Nothing else sets it.
- **`./server` imports `server-only`.** What a client component may import never reaches it.
- **`./plugin` runs in Node as the app's config loads** (`withI18n`), never in a page: it imports the engine's compiler
  (`@jobber-space/i18n/compiler`), so the app's scripts don't run `i18n-messages`. `test/plugin.test.ts` holds what it
  gives Next.
- **A breaking change comes with its codemod** (`codemod/<version>.mjs`, `test/codemod.test.mjs`) and a line in README's
  table, and is tried on a copy of an app: `pnpm pack`, `next typegen`, `tsc`, `next build`, `next start`.
