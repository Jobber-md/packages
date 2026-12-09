# @jobber-space/i18n-next

[`@jobber-space/i18n`](../i18n) in a Next.js app (App Router): every page's address carries its locale and the proxy
answers for it, client components get a provider and hooks, server components get the translator and the formatter of
the request, and links and redirects are typed by the app's pages. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/i18n @jobber-space/i18n-next
```

`next` (16.4 or later), `react` (19.2 or later) and `@jobber-space/i18n` (the version this one was released with) are
peers. The texts, `m()`, the translators and the formatter are `@jobber-space/i18n`'s; this package is their React and
Next side. The engine is a peer because an app has one: two copies keep two registries of texts, and a page loses the
texts of one of them without an error. pnpm installs it with this package if the app doesn't name it, and a different
version fails the install (`strictPeerDependencies`).

## Setting it up

**1. The app's languages,** `src/i18n/locales.ts`:

```ts
import { defineLocales } from '@jobber-space/i18n-next/locales';

const config = defineLocales({
  locales: ['en', 'ro'],
  defaultLocale: 'en',
  // The languages that write a language's name small mid-sentence («în română»).
  lowercaseLanguageNames: ['ro'],
  // Optional: the default locale's addresses without a prefix, `/orders` and `/ro/orders`.
  localePrefix: 'as-needed',
  // Optional: how long the NEXT_LOCALE cookie keeps a picked language, in seconds (a year by
  // default), or 'session'.
  localeCookieMaxAge: 60 * 60 * 24 * 30,
});

declare module '@jobber-space/i18n-next/locales' {
  interface Register {
    locales: typeof config.locales;
  }
}

export default config;
```

**2. The request's zones,** `src/i18n/request.ts`:

```ts
import { defineRequestConfig } from '@jobber-space/i18n-next/request';

export default defineRequestConfig({
  timeZone: {
    // A constant: the static shells' zone, and the zone where perRequest gives none.
    fallback: 'Europe/Bucharest',
    // Optional: the zone of this request, such as the signed-in user's.
    perRequest: getUserTimeZone,
  },
});
```

The rest has defaults, which an app overrides only to do otherwise:

| Option         | By default                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| `locale`       | the root param of the app's pages, `locale` of `next/root-params` for `app/[locale]`                      |
| `actionLocale` | in a Server Action, which can't read the root param: the locale the proxy put on the request (`x-locale`) |
| `translator`   | `translatorFor` of `@jobber-space/i18n/translator` over the app's catalog, every locale's                 |

The pages are under `app/[locale]` (or `src/app/[locale]`, or a route group's `app/(site)/[locale]`). A folder of
another name is `withI18n`'s `localeParam`, `[lang]` is `localeParam: 'lang'`. Turbopack fails a build that imports a
root param the app doesn't have, so `withI18n` writes the module that reads it (`.i18n/root-locale.mjs`) only when it
finds the folder. Without it, an app gives its own `locale`:

```ts
import { lang } from 'next/root-params';

export default defineRequestConfig({ locale: lang, timeZone: { fallback: 'Europe/Bucharest' } });
```

**3. The config,** `next.config.ts`:

```ts
import { withI18n } from '@jobber-space/i18n-next/plugin';

export default withI18n(config);
```

`withI18n` compiles the app's texts as Next loads the config: `next build` and `next typegen` fail on a problem in them,
as `i18n-messages` did, and `next dev` compiles them again on every change, the app's own and those of the packages of
its workspace it shows. The app's scripts no longer run `i18n-messages`: `"build": "next build"`,
`"typecheck": "next typegen && tsc --noEmit"`. A package of the workspace that isn't a Next app (an API, a library)
still runs it before its own `tsc`.

It also gives the config what it would otherwise say itself:

| What                                        | How                                                                                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| the aliases to the app's two files          | `turbopack.resolveAlias`, `./src/i18n/locales.ts` and `./src/i18n/request.ts`                  |
| the alias to the app's catalog              | `turbopack.resolveAlias`, `.i18n/catalogs/index.mjs`, for the default translator               |
| the alias to the app's root param           | `turbopack.resolveAlias`, `.i18n/root-locale.mjs`, for the default locale                      |
| the alias to the app's pseudo-locale        | `turbopack.resolveAlias`, `.i18n/pseudo-locale.mjs`, in `next dev` with `pseudoLocale`         |
| the loader over the app's catalog           | `@jobber-space/i18n/loader` in `turbopack.rules['*.{js,jsx,mjs,ts,tsx}']`, after the app's own |
| the installed packages whose texts it shows | `transpilePackages`                                                                            |

| Option         | What                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------- |
| `locales`      | the app's file with `defineLocales`, `./src/i18n/locales.ts` by default                       |
| `request`      | the app's file with `defineRequestConfig`, `./src/i18n/request.ts` by default                 |
| `localeParam`  | the root param that holds the locale, the folder of the app's pages: `locale` by default      |
| `packages`     | the project's packages that stand for the engine, besides this one (the loader's `packages`)  |
| `root`         | the app's folder, the current one by default                                                  |
| `pseudoLocale` | `true`: in `next dev`, one more locale after the app's, its texts accented and longer (below) |

An alias the config gives itself wins. A config that still names `@jobber-space/i18n/loader` fails: the loader would run
twice. The app's package.json names its catalog (`"i18n": { "catalog": ".i18n" }`, `@jobber-space/i18n`'s README).

**A pseudo-locale in `next dev`.** `withI18n(config, { pseudoLocale: true })` compiles the catalog with one more locale
after the app's, the default one's texts accented, lengthened and in brackets (`[Ĥééļļöö {name}]`), and the app takes
it as one of its own: its pages are at `/en-XA/…`, and the language switch lists it. A text that isn't translated, and a
layout that breaks with longer words, show at a glance. Its code is the default locale's language in the region `XA`, so
its plurals are the language's, and `Intl` names it ("English (Pseudo-Accents)"). Never in a build: `next build`
compiles without it, and the pages don't know it in production.

**4. The root layout** of `app/[locale]` renders `LocaleProvider` from `@jobber-space/i18n-next/client` with `locale`,
`timeZone` (the fallback zone) and, when the app reads one, `requestTimeZone` (the same reader's promise, not awaited).

A part of a page whose zone is its own (each company's, `/company/[company]`) wraps its subtree in `TimeZoneProvider`
of `@jobber-space/i18n-next/client`, with the zone or its promise: `useFormatter()` below it writes dates in that zone,
and the nearest provider wins. Server components keep the request's zone (`getFormatter()`); one that formats the
segment's dates makes its own formatter, `createFormatter({ locale, timeZone })` of `./server`. A nested
`LocaleProvider` is safe too: the deepest one writes the page's messages made by `m()`, and when it unmounts the one
above it does again.

**5. The proxy,** `src/proxy.ts`, with the app's own rules between the two calls:

```ts
import { localeResponse, routeRequestLocale, splitLocale } from '@jobber-space/i18n-next/routing';

export function proxy(request: NextRequest) {
  const route = routeRequestLocale(request);

  if (route.action === 'redirect') {
    return localeResponse(request, route);
  }

  const { locale, prefix, path } = splitLocale(request, route);
  // … the app's own rules (sign-in, hosts) on `path`; `${prefix}/sign-in` is a page's address.

  return localeResponse(request, route);
}
```

An address without a locale redirects once to `/<locale><path>`: the locale from the `NEXT_LOCALE` cookie, then
`Accept-Language`, then the default. The cookie follows the locale of a page opened as a document, and keeps it a
year (`localeCookieMaxAge`), so a language picked once is still there after the browser closes.

With `localePrefix: 'as-needed'` (`defineLocales`, as next-intl's), the default locale's addresses have no prefix:

| Address      | The proxy's answer                                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `/orders`    | the page `/<default>/orders` by a rewrite, when the locale found is the default one; else a redirect to `/<locale>/orders` |
| `/en/orders` | a redirect to `/orders` for the default locale `en`, with its cookie; another locale's page as it is                       |

Links, `redirect` and the router write the default locale's addresses without the prefix too, and `splitLocale` gives
its `prefix` as `''`.

**6. Navigation,** `src/i18n/navigation.ts`, bound once to the app's pages, Next's generated `AppRoutes`, so a wrong
address or a missing param fails the type check:

```ts
import { createNavigation } from '@jobber-space/i18n-next/navigation';

import type { AppRoutes } from '../../.next/types/routes';

export const { Link, useRouter, redirect } = createNavigation<AppRoutes>();
```

The hrefs leave out `/[locale]` (the navigation adds the page's locale) and a catch-all `[...rest]`, the page that
answers an address no other page has; an optional catch-all, `[[...slug]]`, stays. A static page is its pathname,
`href="/orders"`; a page with params is an object, `{ pathname: '/orders/[orderId]', params: { orderId } }`, with
`query` and, for a link, `hash`. Pages under another folder name it: `createNavigation<AppRoutes, 'lang'>()`, and the
same second parameter in the types. The types an app names are the same functions of `AppRoutes`:

| Type                        | What                                                                      |
| --------------------------- | ------------------------------------------------------------------------- |
| `Pathname<AppRoutes>`       | the pages without their locale, `'/' \| '/orders' \| '/orders/[orderId]'` |
| `StaticPathname<AppRoutes>` | those without params, an href as they are                                 |
| `Href<AppRoutes>`           | where a redirect or the router goes                                       |
| `LinkHref<AppRoutes>`       | where a link goes: an `Href` and a fragment                               |

**A sign-in's `?next=`:** `localPath(value, { except })` gives the path back, resolved, if it is safe to go to, and
`undefined` if not. It starts with one `/` and stays on this origin once resolved (`//evil.com`, `/\evil.com` and a TAB
a browser drops don't), isn't Next's (`/api`, `/_next`) nor the app's `except` (a path and all below it, or a RegExp),
and carries no locale and no `[`. Every href takes it, so the redirect goes to it in a locale:

```ts
redirect({ href: localPath(searchParams.next, { except: ['/sign-in'] }) ?? '/', locale });
```

## Entries

| Entry                                   | What                                                                                                                                                                                                                                                                                   |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@jobber-space/i18n-next`               | the engine (`@jobber-space/i18n`): `m`, `codeKey`, `MessageValues` and the rest, for a package that depends on this one alone                                                                                                                                                          |
| `@jobber-space/i18n-next/client`        | `LocaleProvider`, `TimeZoneProvider` (a subtree's zone), `useLocale`, `useTranslations` (`t(key, values)`, `t.rich`, `t.has`, `t.find`, `t.text`), `useFormatter` (suspends until the request's zone is known), `useConfigFormatter` (the fallback zone), `useNow`, `clientTranslator` |
| `@jobber-space/i18n-next/server`        | `getLocale`, `getTranslations(locale?)` (`t.template(key)` too), `getFormatter`, `getTimeZone`, `getNow`, `createFormatter`                                                                                                                                                            |
| `@jobber-space/i18n-next/locales`       | `defineLocales`, `Register`, `Locale`                                                                                                                                                                                                                                                  |
| `@jobber-space/i18n-next/request`       | `defineRequestConfig` and its types                                                                                                                                                                                                                                                    |
| `@jobber-space/i18n-next/routing`       | `routeRequestLocale`, `splitLocale`, `localeResponse`, `detectRequestLocale`; the pure `routeLocale` and `detectLocale`; `localeCookieName`, `localeHeader`                                                                                                                            |
| `@jobber-space/i18n-next/navigation`    | `createNavigation<AppRoutes>()`, `Link`, `useRouter` (`options.locale` for a language switch), `redirect`, `useCurrentPath`, `localPath`, `localizedPath`, `localeCookie`, `Pathname`, `StaticPathname`, `Href`, `LinkHref`, `LocalPath`                                               |
| `@jobber-space/i18n-next/plugin`        | `withI18n(config, options)`, for the app's `next.config.ts`: its texts compiled, the aliases and the loader added                                                                                                                                                                      |
| `@jobber-space/i18n-next/registry`      | the engine's registry (`@jobber-space/i18n/registry`), by which the loader brings texts to a package that depends on this one                                                                                                                                                          |
| `@jobber-space/i18n-next/language-name` | `languageName(format, code, uiLocale)`: a language's name, the same on the server and in every browser                                                                                                                                                                                 |

A shared component without `'use client'` that a server component renders calls the same hooks: the `react-server`
export condition gives it a build of `./client` that reads the request instead of a context. Both builds export the
same names and types; a type check fails when they differ.

`./server` imports `server-only`: a client component that imports it fails the build instead of bringing the server
translator and every locale's catalog into the browser.

## Texts in a package that uses this one

`@jobber-space/i18n/loader` brings texts to the modules of a package that depends on the engine or on a package that
stands for it, and `withI18n` names this one: a package that depends on `@jobber-space/i18n-next` alone gets its texts
through `@jobber-space/i18n-next/registry`. One that owns texts (`"messages"`) doesn't list `@jobber-space/i18n` either
(pnpm installs it as this package's peer): this package re-exports the engine by name, and `i18n-messages`, which it gives the
package too, adds the types of its keys through it: `"typecheck": "i18n-messages && tsc --noEmit"`.

```ts
// src/generated/values.ts, which i18n-messages writes
declare module '@jobber-space/i18n-next' {
  interface MessageValues {
    'cart.total': { count: number };
  }
}
```

Its code takes the engine's values by this name too: `import { m } from '@jobber-space/i18n-next'`. A package that
lists the engine keeps adding its keys to `@jobber-space/i18n`.

## License

MIT. Parts of the locale routing come from next-intl, under MIT too: `NOTICE.md`.
