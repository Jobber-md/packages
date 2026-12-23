import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// The app's config, by the module withI18n writes for it (./app-config.ts).
import config from '@jobber-space/i18n-next/app-config';

import { localizedPath } from './app-path.js';
import { localeCookieName, localeHeader } from './locale-names.js';
import { detectLocale, routeLocale } from './locale-routing.js';
import type { LocaleRoute } from './locale-routing.js';
import { defaultLocale, isLocale, locales } from './locales.js';
import type { Locale } from './locales.js';

/*
 * The request's locale as the app's proxy.ts answers it (`localeProxy`): every page's address
 * carries its locale (the default one's none, with `localePrefix: 'as-needed'`); one without it
 * redirects to it, the locale from the NEXT_LOCALE cookie or `Accept-Language`
 * (./locale-routing.ts, a pure function the table in test/locale-routing.test.ts holds).
 */

export { localeCookieName, localeHeader } from './locale-names.js';

/** What a rule of the app's own goes by, once the address has its locale. */
export interface LocaleProxyPage {
  /** The page's language. */
  locale: Locale;
  /** The page's path without its locale: `/orders` of `/ro/orders`. */
  path: string;
  /** The address of a path in the page's language, for a redirect: `url('/sign-in')`. */
  url: (path: string) => URL;
}

/**
 * The app's own rule (sign-in, a closed workspace): its answer instead of the page, a redirect or
 * a refusal, or nothing for the page.
 */
export type LocaleProxyRule = (
  page: LocaleProxyPage,
) => NextResponse | undefined | void | Promise<NextResponse | undefined | void>;

/**
 * The answer of the app's proxy.ts: a redirect to the address with its locale, so that `rule` always
 * has one and nobody is redirected twice; then what `rule` answers; else the page, its locale in
 * `x-locale` on the request (`localeHeader`, for a Server Action and for the app's API) and in the
 * NEXT_LOCALE cookie.
 *
 *   export function proxy(request: NextRequest) {
 *     return localeProxy(request, ({ path, url }) => {
 *       if (!isPublic(path) && !request.cookies.has('session')) {
 *         return NextResponse.redirect(url('/sign-in'));
 *       }
 *     });
 *   }
 */
export async function localeProxy(
  request: NextRequest,
  rule?: LocaleProxyRule,
): Promise<NextResponse> {
  const route = routeRequestLocale(request);

  if (rule && route.action !== 'redirect') {
    const { locale, path } = splitLocale(request, route);
    const answer = await rule({
      locale,
      path,
      url: (href) => new URL(localizedPath({ href, locale }), request.url),
    });

    if (answer) {
      return answer;
    }
  }

  return localeResponse(request, route);
}

/** The request's answer: the redirect to its locale, or its page in the locale of its address. */
function routeRequestLocale(request: NextRequest): LocaleRoute<string> {
  return routeLocale(
    {
      pathname: request.nextUrl.pathname,
      search: request.nextUrl.search,
      cookie: request.cookies.get(localeCookieName)?.value,
      acceptLanguage: request.headers.get('accept-language'),
      secFetchDest: request.headers.get('sec-fetch-dest'),
    },
    config,
  );
}

/** The locale a request without one of its own goes by: the NEXT_LOCALE cookie, `Accept-Language`, the default. */
function detectRequestLocale(request: NextRequest): Locale {
  const locale = detectLocale(
    {
      cookie: request.cookies.get(localeCookieName)?.value,
      acceptLanguage: request.headers.get('accept-language'),
    },
    config,
  );

  return isLocale(locale) ? locale : defaultLocale;
}

// A page's address with its locale: `/en/orders`, `/ro/orders`.
const prefixed = new RegExp(`^/(${locales.join('|')})(/.*)?$`);

/**
 * The locale and the path after it of an address `routeRequestLocale` has passed (its prefix found
 * on the decoded path: one written encoded, `/%72%75/…`, is kept whole): `/ru/tests` is
 * `{ locale: 'ru', path: '/tests' }`. A path that can't be decoded has no locale of its own: the one
 * it is written with, else the cookie's or `Accept-Language`'s, as an address without a prefix.
 */
function splitLocale(
  request: NextRequest,
  route: LocaleRoute<string>,
): { locale: Locale; path: string } {
  const { pathname } = request.nextUrl;
  const match = prefixed.exec(pathname);
  const locale = [route.locale, match?.[1]].find(isLocale) ?? detectRequestLocale(request);

  return { locale, path: match ? (match[2] ?? '/') : pathname };
}

/**
 * The route as Next's response: the redirect, or the page (by a rewrite, for the default
 * locale's address with `localePrefix: 'as-needed'`) with the locale in `x-locale` on the request
 * (`localeHeader`); the NEXT_LOCALE cookie when it
 * changes.
 */
function localeResponse(request: NextRequest, route: LocaleRoute<string>): NextResponse {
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
      ...(config.localeCookieMaxAge === 'session' ? {} : { maxAge: config.localeCookieMaxAge }),
    });
  }

  return response;
}
