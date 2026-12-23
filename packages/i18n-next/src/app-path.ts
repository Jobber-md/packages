// The app's config, by the module withI18n writes for it (./app-config.ts).
import config from '@jobber-space/i18n-next/app-config';

import type { Locale } from './locales.js';
import {
  localeCookie as localeCookieFor,
  localizedPath as localizedPathIn,
} from './localized-path.js';
import type { AnyHref } from './localized-path.js';

/*
 * The app's addresses as its links, redirects and router write them: ./localized-path.ts's, with
 * the app's settings (`withI18n`), apart so that the pure module stays testable
 * without the app's languages.
 */

/**
 * An href's address in `locale`, as the app writes it: `/ro/orders`, and `/orders` for the
 * default locale with `localePrefix: 'as-needed'`.
 */
export function localizedPath(args: { href: AnyHref; locale: Locale }): string {
  return localizedPathIn(args, config);
}

/**
 * The NEXT_LOCALE cookie of a language picked in the browser, for `document.cookie`, kept as long as
 * the app says. `useLocaleSwitch()` and the router's `locale` write it themselves.
 */
export function localeCookie(locale: Locale): string {
  return localeCookieFor(locale, config.localeCookieMaxAge);
}
