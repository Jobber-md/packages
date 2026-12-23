import { redirect as nextRedirect } from 'next/navigation';

import { localizedPath } from './app-path.js';
import { locales } from './locales.js';
import type { Locale } from './locales.js';
import { checkLocalPath } from './localized-path.js';
import type { AnyHref, Href, LocalPath, LocalPathOptions } from './localized-path.js';

/*
 * Links, redirects and navigation of the app, as next-intl's: a static page is its pathname,
 * `href="/orders"`; a page with params is an object,
 * `{ pathname: '/orders/[orderId]', params: { orderId } }`, with the query in `query`. The
 * address is the page's in a locale (./localized-path.ts). The hrefs are the app's pages, by the
 * types `withI18n` writes into its src/generated/i18n.ts, so that a wrong address or a missing
 * param fails its type check.
 */

export { localeCookie, localizedPath } from './app-path.js';
export { isLocalizable } from './localized-path.js';
export type {
  AnyHref,
  Href,
  LinkHref,
  LocalPath,
  LocalPathOptions,
  Pathname,
  StaticPathname,
} from './localized-path.js';
export { Link, useCurrentPath, useLocaleSwitch, useRouter } from './navigation-client.js';
export type { LinkProps, LocaleSwitch, Router } from './navigation-client.js';

/** next/navigation's redirect to an href in `locale` (a server component, an action, a client one). */
export function redirect(
  { href, locale }: { href: Href; locale: Locale },
  type?: Parameters<typeof nextRedirect>[1],
): never {
  return nextRedirect(localizedPath({ href: href as AnyHref, locale }), type);
}

/**
 * A path a request names to go to later, a sign-in's `?next=`, if it is a safe path of this site
 * (`checkLocalPath` of ./localized-path.ts, with the app's locales); `undefined` if not. Any of
 * the app's links and redirects takes it: `redirect({ href: localPath(next) ?? '/', locale })`.
 */
export function localPath(value: unknown, options?: LocalPathOptions): LocalPath | undefined {
  return checkLocalPath(value, locales, options);
}
