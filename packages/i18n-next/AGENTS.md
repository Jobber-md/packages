# `@jobber-space/i18n-next`

`@jobber-space/i18n` in a Next.js app (`README.md`): routing by locale, the client's provider and hooks, the server's
getters, typed navigation. React through `createElement`, no JSX: the package builds with `tsc` alone.

- **The app gives what is its own,** by two files its `next.config.ts` aliases: its languages
  (`./locales-config`, `defineLocales`) and its request's locale, zones and translator (`./request-config`,
  `defineRequestConfig`). The package holds no language, no zone, no text; its stand-ins throw outside an app's build.
- **Only Next's public modules.** `next/link`, `next/navigation`, `next/server`; a type Next doesn't export is derived
  from what it does (`navigation-client.ts`), never imported from `next/dist`.
- **`./client` has two builds,** `client.ts` and `client.react-server.ts` (the `react-server` condition), with the same
  names and types: `client-exports.check.ts` fails the type check when they differ.
- **The routing is a pure function with a table** (`locale-routing.ts`, `test/locale-routing.test.ts`). Its path
  sanitizing is next-intl's, copied (`NOTICE.md`): it keeps a sign-in's `?next=` on this origin. A change to a rule
  changes where people land; change the table with it.
- **`./server` imports `server-only`.** What a client component may import never reaches it.
