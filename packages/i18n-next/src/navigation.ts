import { redirect as nextRedirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { localizedPath } from './app-path.js';
import { locales } from './locales-of-app.js';
import type { Locale } from './locales-of-app.js';
import { checkLocalPath } from './localized-path.js';
import type { AnyHref, Href, LinkHref, LocalPath, LocalPathOptions } from './localized-path.js';
import { Link, useRouter } from './navigation-client.js';
import type { LinkProps, Router } from './navigation-client.js';

/*
 * Links, redirects and navigation of the app, as next-intl's createNavigation: a static page is
 * its pathname, `href="/orders"`; a page with params is an object,
 * `{ pathname: '/orders/[orderId]', params: { orderId } }`, with the query in `query`. The
 * address is the page's in a locale, its prefix always there (./localized-path.ts). The app's
 * src/i18n/navigation.ts binds the hrefs to its pages once, `createNavigation<AppRoutes>()` with
 * Next's generated routes, so that a wrong address or a missing param fails its type check.
 */

export { localizedPath } from './app-path.js';
export { isLocalizable, localeCookie } from './localized-path.js';
export type {
  AnyHref,
  Href,
  LinkHref,
  LocalPath,
  LocalPathOptions,
  Pathname,
  StaticPathname,
} from './localized-path.js';
export { Link, useCurrentPath, useRouter } from './navigation-client.js';
export type { LinkProps, Router } from './navigation-client.js';

/** next/navigation's redirect to an href in `locale` (a server component, an action, a client one). */
export function redirect(
  args: { href: AnyHref; locale: Locale },
  type?: Parameters<typeof nextRedirect>[1],
): never {
  return nextRedirect(localizedPath(args), type);
}

/**
 * A path a request names to go to later, a sign-in's `?next=`, if it is a safe path of this site
 * (`checkLocalPath` of ./localized-path.ts, with the app's locales); `undefined` if not. Any of
 * the app's links and redirects takes it: `redirect({ href: localPath(next) ?? '/', locale })`.
 */
export function localPath(value: unknown, options?: LocalPathOptions): LocalPath | undefined {
  return checkLocalPath(value, locales, options);
}

/**
 * The navigation of an app whose routes are `Routes`, its locale the root param `Param`: the same
 * functions, their hrefs typed.
 */
export interface Navigation<Routes extends string, Param extends string = 'locale'> {
  Link: (props: LinkProps<LinkHref<Routes, Param>>) => ReactNode;
  useRouter: () => Router<Href<Routes, Param>>;
  redirect: (
    args: { href: Href<Routes, Param>; locale: Locale },
    type?: Parameters<typeof nextRedirect>[1],
  ) => never;
}

/**
 * The navigation bound to the app's pages: `Routes` is Next's `AppRoutes`, whose `/[locale]` and
 * catch-all `[...rest]` the hrefs leave out (`Pathname`), or the pages already without them.
 * `Param` is the root param of the locale when the app's folder isn't `[locale]`:
 * `createNavigation<AppRoutes, 'lang'>()`. Only the types change: `Link` stays the client
 * module's own, so a server component renders it as one.
 */
export function createNavigation<
  Routes extends string,
  Param extends string = 'locale',
>(): Navigation<Routes, Param> {
  return { Link, useRouter, redirect } as Navigation<Routes, Param>;
}
