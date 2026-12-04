# @jobber-space/i18n-next

[`@jobber-space/i18n`](../i18n) in a Next.js app (App Router): every page's address carries its locale and the proxy
answers for it, client components get a provider and hooks, server components get the translator and the formatter of
the request, and links and redirects are typed by the app's pages. Part of [web-kit](https://github.com/Jobber-md/web-kit),
by Jobber Space SRL.

```sh
pnpm add @jobber-space/i18n @jobber-space/i18n-next
```

`next` (16.4 or later) and `react` (19.2 or later) are peers. The texts, `m()`, the translators and the formatter are
`@jobber-space/i18n`'s; this package is their React and Next side.

## Setting it up

**1. The app's languages,** `src/i18n/locales.ts`:

```ts
import { defineLocales } from '@jobber-space/i18n-next/locales';

const config = defineLocales({
  locales: ['en', 'ro'],
  defaultLocale: 'en',
  // The languages that write a language's name small mid-sentence («în română»).
  lowercaseLanguageNames: ['ro'],
});

declare module '@jobber-space/i18n-next/locales' {
  interface Register {
    locales: typeof config.locales;
  }
}

export default config;
```

**2. The request's locale, zones and translator,** `src/i18n/request.ts`:

```ts
import { headers } from 'next/headers';
import { locale } from 'next/root-params';

import { defineRequestConfig } from '@jobber-space/i18n-next/request';
import { localeHeader } from '@jobber-space/i18n-next/routing';

import { createTranslator } from './translator';

export default defineRequestConfig({
  locale,
  // A Server Action can't read the root param: the proxy puts the locale on the request.
  actionLocale: async () => (await headers()).get(localeHeader),
  timeZone: {
    // A constant: the static shells' zone, and the zone where perRequest gives none.
    fallback: 'Europe/Bucharest',
    // Optional: the zone of this request, such as the signed-in user's.
    perRequest: getUserTimeZone,
  },
  translator: createTranslator,
});
```

**3. The aliases,** in `next.config.ts`: the package reads both files by these names.

```ts
turbopack: {
  resolveAlias: {
    '@jobber-space/i18n-next/locales-config': './src/i18n/locales.ts',
    '@jobber-space/i18n-next/request-config': './src/i18n/request.ts',
  },
},
```

Without them the package's own stand-ins throw an error that names the missing alias.

**4. The root layout** of `app/[locale]` renders `LocaleProvider` from `@jobber-space/i18n-next/client` with `locale`,
`timeZone` (the fallback zone) and, when the app reads one, `requestTimeZone` (the same reader's promise, not awaited).

**5. The proxy,** `src/proxy.ts`, with the app's own rules between the two calls:

```ts
import { localeResponse, routeRequestLocale, splitLocale } from '@jobber-space/i18n-next/routing';

export function proxy(request: NextRequest) {
  const route = routeRequestLocale(request);

  if (route.action === 'redirect') {
    return localeResponse(request, route);
  }

  const { prefix, path } = splitLocale(request, route);
  // … the app's own rules (sign-in, hosts) on `path`.

  return localeResponse(request, route);
}
```

An address without a locale redirects once to `/<locale><path>`: the locale from the `NEXT_LOCALE` cookie, then
`Accept-Language`, then the default. The cookie follows the locale of a page opened as a document.

**6. Navigation,** `src/i18n/navigation.ts`, bound once to the app's pages so a wrong address or a missing param fails
the type check:

```ts
import { createNavigation } from '@jobber-space/i18n-next/navigation';

// The app's pages without their `[locale]` segment, from Next's generated `AppRoutes`.
export type Pathname = '/' | '/orders' | '/orders/[orderId]';
export const { Link, useRouter, redirect } = createNavigation<Pathname>();
```

## Entries

| Entry                                   | What                                                                                                                                                                                                                                            |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@jobber-space/i18n-next/client`        | `LocaleProvider`, `useLocale`, `useTranslations` (`t(key, values)`, `t.rich`, `t.has`, `t.find`, `t.text`), `useFormatter` (suspends until the request's zone is known), `useConfigFormatter` (the fallback zone), `useNow`, `clientTranslator` |
| `@jobber-space/i18n-next/server`        | `getLocale`, `getTranslations(locale?)`, `getFormatter`, `getTimeZone`, `getNow`, `createFormatter`                                                                                                                                             |
| `@jobber-space/i18n-next/locales`       | `defineLocales`, `Register`, `Locale`                                                                                                                                                                                                           |
| `@jobber-space/i18n-next/request`       | `defineRequestConfig` and its types                                                                                                                                                                                                             |
| `@jobber-space/i18n-next/routing`       | `routeRequestLocale`, `splitLocale`, `localeResponse`, `detectRequestLocale`; the pure `routeLocale` and `detectLocale`; `localeCookieName`, `localeHeader`                                                                                     |
| `@jobber-space/i18n-next/navigation`    | `createNavigation<Pathname>()`, `Link`, `useRouter` (`options.locale` for a language switch), `redirect`, `useCurrentPath`, `localizedPath`, `localeCookie`, `Href`, `LinkHref`                                                                 |
| `@jobber-space/i18n-next/language-name` | `languageName(format, code, uiLocale)`: a language's name, the same on the server and in every browser                                                                                                                                          |

A shared component without `'use client'` that a server component renders calls the same hooks: the `react-server`
export condition gives it a build of `./client` that reads the request instead of a context. Both builds export the
same names and types; a type check fails when they differ.

`./server` imports `server-only`: a client component that imports it fails the build instead of bringing the server
translator and every locale's catalog into the browser.

## Texts in a package that uses this one

`@jobber-space/i18n/loader` brings texts only to the modules of a package that lists `@jobber-space/i18n` among its
dependencies. A package that names keys lists `@jobber-space/i18n` as well as `@jobber-space/i18n-next`; without it its
texts silently disappear (`t()` shows the key).

## License

MIT. Parts of the locale routing come from next-intl, under MIT too: `NOTICE.md`.
