# @jobber-space/i18n-next

[`@jobber-space/i18n`](../i18n) in a Next.js app (App Router): every page's address carries its locale and the proxy
answers for it, client components get a provider and hooks, server components get the translator and the formatter of
the request, and links and redirects are typed by the app's pages. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/i18n @jobber-space/i18n-next
```

`next` (16.4 or later), `react` (19.2 or later) and `@jobber-space/i18n` (the same version) are peers. The texts, `m()`,
the translators and the formatter are `@jobber-space/i18n`'s; this package is their React and Next side. The engine is a
peer because an app has one: two copies keep two registries of texts, and a page loses the texts of one of them without
an error.

## Setting it up

**1. The languages and the texts,** in package.json, the default language first. In a workspace, `locales` is in the
root's package.json and `messages` in the app's:

```json
{
  "i18n": {
    "locales": ["en", "ro"],
    "messages": "messages"
  }
}
```

The texts are `messages/<locale>/<namespace>.json` ([`@jobber-space/i18n`](../i18n)'s README, "Texts").

**2. The config,** `next.config.ts`, with the app's time zone:

```ts
import { withI18n } from '@jobber-space/i18n-next/plugin';

export default withI18n(config, { timeZone: 'Europe/Bucharest' });
```

**3. The root layout,** `src/app/[locale]/layout.tsx`:

```tsx
import { I18nProvider, requireLocale } from '@jobber-space/i18n-next/server';

export { generateStaticParams } from '@jobber-space/i18n-next/server';

export default async function RootLayout({ children }: LayoutProps<'/[locale]'>) {
  return (
    <html lang={await requireLocale()}>
      <body>
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
```

`requireLocale()` answers 404 to a segment that is none of the app's languages.

**4. The proxy,** `src/proxy.ts`:

```ts
import type { NextRequest } from 'next/server';

import { localeProxy } from '@jobber-space/i18n-next/routing';

export function proxy(request: NextRequest) {
  return localeProxy(request);
}

export const config = { matcher: ['/((?!api|_next|.*\\..*).*)'] };
```

That is all of it. `.i18n/` and `src/generated/` are written for the app and don't go into git.

## In the code

```tsx
import { useFormatter, useTranslations } from '@jobber-space/i18n-next/client';
import { Link } from '@jobber-space/i18n-next/navigation';

export function OrderRow({ order }: { order: Order }) {
  const t = useTranslations();
  const format = useFormatter();

  return (
    <Link href={{ pathname: '/orders/[orderId]', params: { orderId: order.id } }}>
      {t('orders.placed', { date: format.dateTime(order.placedAt, { dateStyle: 'medium' }) })}
    </Link>
  );
}
```

A server component takes the same from `./server`: `await getTranslations()`, `await getFormatter()`. A shared component
without `'use client'` that a server component renders calls the same hooks: the `react-server` export condition gives
it a build of `./client` that reads the request instead of a context.

| Entry                                | What                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@jobber-space/i18n-next/plugin`     | `withI18n(config, options)`, for next.config.ts                                                                                                                                                                                                                                                                                       |
| `@jobber-space/i18n-next/server`     | `I18nProvider`, `requireLocale`, `generateStaticParams`, for the root layout; `getLocale`, `getTranslations(locale?)`, `getFormatter`, `getTimeZone`, `getNow`, `createFormatter`                                                                                                                                                     |
| `@jobber-space/i18n-next/client`     | `useLocale`, `useTranslations` (`t(key, values)`, `t.rich`, `t.has`, `t.find`, `t.text`), `useFormatter` (suspends until the request's zone is known), `useConfigFormatter` (the app's zone, at once), `useLanguageName`, `useNow`, `clientTranslator`; `TimeZoneProvider` and `LocaleProvider`, for a part of a page or a tree apart |
| `@jobber-space/i18n-next/navigation` | `Link`, `useRouter`, `redirect`, `useLocaleSwitch`, `useCurrentPath`, `localPath`, `localizedPath`, `localeCookie`, and the types `Pathname`, `StaticPathname`, `Href`, `LinkHref`, `LocalPath`                                                                                                                                       |
| `@jobber-space/i18n-next/locales`    | `locales`, `defaultLocale`, `isLocale`, `Locale`                                                                                                                                                                                                                                                                                      |
| `@jobber-space/i18n-next/routing`    | `localeProxy(request, rule?)`, `localeCookieName`, `localeHeader`                                                                                                                                                                                                                                                                     |

`./server` imports `server-only`: a client component that imports it fails the build instead of bringing every locale's
catalog into the browser. The other entries in package.json (`./app-config`, `./request`, `./catalogs`, `./root-locale`)
are the names `withI18n` aliases to the app's modules, not for an app's imports.

## Addresses

The pages are Next's own list of them (`AppRoutes`), which `withI18n` registers in `src/generated/i18n.ts`, so a wrong
address, a missing param or an unknown language fails the type check, after `next typegen`. The hrefs leave out
`/[locale]`, which the link adds, and a catch-all `[...rest]`, the page that answers an address no other page has; an
optional catch-all, `[[...slug]]`, stays. A static page is its pathname, `href="/orders"`; a page with params is an
object, `{ pathname, params }`, with `query` and, for a link, `hash`.

An address without a locale redirects once to `/<locale><path>`: the locale from the `NEXT_LOCALE` cookie, then
`Accept-Language`, then the default. The cookie follows the locale of a page opened as a document.

**The app's own rules** (sign-in, a closed workspace) are `localeProxy`'s second argument, asked once the address has its
locale. What it returns is the answer; nothing is the page:

```ts
return localeProxy(request, ({ locale, path, url }) => {
  if (!isPublic(path) && !request.cookies.has('session')) {
    return NextResponse.redirect(url('/sign-in'));
  }

  return undefined;
});
```

**A language switch:**

```tsx
const { locale, locales, switchTo } = useLocaleSwitch();
const languageName = useLanguageName();
```

`switchTo('ro')` opens the same page in the other language, its query and fragment kept, and writes the cookie.

**A sign-in's `?next=`:** `localPath(value, { except })` gives the path back, resolved, if it is safe to go to, and
`undefined` if not. It starts with one `/` and stays on this origin once resolved (`//evil.com`, `/\evil.com` and a TAB
a browser drops don't), isn't Next's (`/api`, `/_next`) nor the app's `except` (a path and all below it, or a RegExp),
and carries no locale and no `[`. Every href takes it:

```ts
redirect({ href: localPath(searchParams.next, { except: ['/sign-in'] }) ?? '/', locale });
```

## Options

| Option of `withI18n` | What                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `timeZone`           | required: the zone of the app's dates, a constant, as neither the server's nor the browser's is right               |
| `localePrefix`       | `'always'` by default; with `'as-needed'` the default locale's addresses have no prefix, `/orders` and `/ro/orders` |
| `localeCookieMaxAge` | how long the cookie keeps a picked language, in seconds: a year by default; `'session'` until the browser closes    |
| `localeParam`        | the folder of the pages, when it isn't `[locale]`: `'lang'` for `app/[lang]`                                        |
| `pseudoLocale`       | `true`: in `next dev`, one more locale, its texts accented and longer (below)                                       |
| `root`               | the app's folder, the current one by default                                                                        |

**A zone of the request** (the signed-in user's, a company's) is one optional file, `src/i18n/request.ts`, that exports
its reader by this name:

```ts
export { getUserTimeZone as getRequestTimeZone } from '#/features/user/queries';
```

`I18nProvider` passes it on as a promise nothing waits for, so a static shell stays static: `useFormatter()` suspends
until it arrives, inside a `<Suspense>`. A part of a page whose zone is its own (`/company/[company]`) wraps its subtree
in `TimeZoneProvider` with the zone or its promise; a server component there makes its formatter with
`createFormatter({ locale, timeZone })`.

**A pseudo-locale.** With `pseudoLocale: true`, `next dev` has one more locale after the app's, the default one's texts
accented, lengthened and in brackets (`[Ĥééļļöö {name}]`), at `/en-XA/…` and in the language switch. A text that isn't
translated, and a layout that breaks with longer words, show at a glance. Never in a build.

**With `as-needed`,** `/orders` is the page of the default locale by a rewrite, or a redirect to `/ro/orders` when the
cookie or `Accept-Language` says so, and `/en/orders` redirects to `/orders`. Links, `redirect` and `url()` follow.

## What `withI18n` does

It compiles the texts as Next loads the config, so the app's scripts don't run `i18n-messages`: `next build` and `next
typegen` fail on a problem in them, and `next dev` compiles them again on every change, those of the workspace's packages
too. And it adds to the config:

- the loader that brings a page only the texts its code names, after the app's own loaders for `*.{js,jsx,mjs,ts,tsx}`;
- `turbopack.resolveAlias` to the app's config, catalog, root param and `src/i18n/request.ts`; an alias the config gives
  itself wins;
- `transpilePackages`, the installed packages whose texts the app shows.

A package that isn't a Next app (an API, a library) depends on `@jobber-space/i18n` alone and runs `i18n-messages` before
its own `tsc`.

## From 0.0.x

Both packages go to the same version together. Then, for each package whose package.json has `"i18n"`:

```sh
node node_modules/@jobber-space/i18n-next/codemod/0.1.mjs .
```

It moves the settings and the imports, and lists what is left to a person:

| Before                                                              | Now                                                                                                               |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `src/i18n/locales.ts`, `defineLocales`                              | delete it: the languages are package.json's, `localePrefix` and `localeCookieMaxAge` are `withI18n`'s             |
| `src/i18n/request.ts`, `defineRequestConfig`                        | delete it: `timeZone.fallback` is `withI18n`'s `timeZone`; with a `perRequest`, export it as `getRequestTimeZone` |
| `src/i18n/navigation.ts`, `createNavigation<AppRoutes>()`           | delete it, and import from `@jobber-space/i18n-next/navigation`; the types take no parameter                      |
| a translator of the app's own over `.i18n/catalogs/`                | `getTranslations(locale?)`                                                                                        |
| the loader, the aliases and `transpilePackages` in next.config.ts   | delete them: `withI18n(config, { timeZone })`                                                                     |
| `<LocaleProvider locale timeZone requestTimeZone>`                  | `<I18nProvider>` of `./server`                                                                                    |
| `routeRequestLocale`, `splitLocale`, `localeResponse`               | `localeProxy(request, ({ locale, path, url }) => …)`                                                              |
| `languageName` of `./language-name`                                 | `useLanguageName()` of `./client`                                                                                 |
| `@jobber-space/i18n-next` itself, `./registry`, its `i18n-messages` | `@jobber-space/i18n`, which a package that owns texts depends on                                                  |

## License

MIT. Parts of the locale routing come from next-intl, under MIT too: `NOTICE.md`.
