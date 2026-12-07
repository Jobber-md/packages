import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { localeCookieName, localeHeader } from './locale-names.js';
import { detectLocale, routeLocale } from './locale-routing.js';
import type { LocaleRoute } from './locale-routing.js';
import { defaultLocale, localeCookieMaxAge, localePrefix, locales } from './locales-of-app.js';
import type { Locale } from './locales-of-app.js';

/*
 * The request's locale as the app's proxy.ts answers it: every page's address
 * carries its locale (the default one's none, with `localePrefix: 'as-needed'`); one without it
 * redirects to it, the locale from the NEXT_LOCALE cookie or `Accept-Language`
 * (./locale-routing.ts, a pure function the table in
 * test/locale-routing.test.ts holds). The proxy keeps its own rules (sign-in, hosts) between `routeRequestLocale` and `localeResponse`:
 *
 *   const route = routeRequestLocale(request);
 *   if (route.action === 'redirect') return localeResponse(request, route);
 *   const { prefix, path } = splitLocale(request, route);
 *   …
 *   return localeResponse(request, route);
 */

export { localeCookieName, localeHeader } from './locale-names.js';
export { detectLocale, routeLocale } from './locale-routing.js';
export type { LocaleRequest, LocaleRoute, LocaleRouting } from './locale-routing.js';

/** The request's answer: the redirect to its locale, or its page in the locale of its address. */
export function routeRequestLocale(request: NextRequest): LocaleRoute<Locale> {
  return routeLocale(
    {
      pathname: request.nextUrl.pathname,
      search: request.nextUrl.search,
      cookie: request.cookies.get(localeCookieName)?.value,
      acceptLanguage: request.headers.get('accept-language'),
      secFetchDest: request.headers.get('sec-fetch-dest'),
    },
    { locales, defaultLocale, localePrefix },
  );
}

/** The locale a request without one of its own goes by: the NEXT_LOCALE cookie, `Accept-Language`, ro. */
export function detectRequestLocale(request: NextRequest): Locale {
  return detectLocale(
    {
      cookie: request.cookies.get(localeCookieName)?.value,
      acceptLanguage: request.headers.get('accept-language'),
    },
    { locales, defaultLocale },
  );
}

// A page's address with its locale: `/en/orders`, `/ro/orders`.
const prefixed = new RegExp(`^/(${locales.join('|')})(/.*)?$`);

/**
 * The locale, its prefix and the path after it, of an address `routeRequestLocale` has passed
 * (its prefix found on the decoded path: one written encoded, `/%72%75/…`, is kept whole), for
 * the proxy's own rules: `/ru/tests` is `{ locale: 'ru', prefix: '/ru', path: '/tests' }`. The
 * prefix is the address's: `''` for the default locale with `localePrefix: 'as-needed'`, so
 * `${prefix}/sign-in` is the page's address in either. A path that can't be decoded has no
 * locale of its own: the one it is written with, else the cookie's or `Accept-Language`'s, as an
 * address without a prefix.
 */
export function splitLocale(
  request: NextRequest,
  route: LocaleRoute<Locale>,
): { locale: Locale; prefix: string; path: string } {
  const { pathname } = request.nextUrl;
  const match = prefixed.exec(pathname);
  const locale =
    route.locale ?? locales.find((known) => known === match?.[1]) ?? detectRequestLocale(request);
  const unprefixed = localePrefix === 'as-needed' && locale === defaultLocale;

  return {
    locale,
    prefix: unprefixed ? '' : `/${locale}`,
    path: match ? (match[2] ?? '/') : pathname,
  };
}

/**
 * The route as Next's response: the redirect, or the page (by a rewrite, for the default
 * locale's address with `localePrefix: 'as-needed'`) with the locale in `x-locale` on the request
 * (`localeHeader`, for the app's request config and its API); the NEXT_LOCALE cookie when it
 * changes.
 */
export function localeResponse(request: NextRequest, route: LocaleRoute<Locale>): NextResponse {
  // A path that can't be decoded: Next answers it 400.
  if (route.locale === null) {
    return NextResponse.next();
  }

  let response: NextResponse;

  if (route.action === 'redirect') {
    response = NextResponse.redirect(new URL(route.url, request.url));
  } else {
    const headers = new Headers(request.headers);

    headers.set(localeHeader, route.locale);

    response =
      route.action === 'rewrite'
        ? NextResponse.rewrite(new URL(route.url, request.url), { request: { headers } })
        : NextResponse.next({ request: { headers } });
  }

  if (route.cookie) {
    // For the whole site (the path is `/` by default) and as long as the app says, as the
    // language switch writes it in the browser (./localized-path.ts's localeCookie).
    response.cookies.set(localeCookieName, route.cookie, {
      sameSite: 'lax',
      ...(localeCookieMaxAge === 'session' ? {} : { maxAge: localeCookieMaxAge }),
    });
  }

  return response;
}
