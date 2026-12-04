/*
 * The locale of a request and what the app's proxy.ts answers for it. By default every page's
 * address carries its locale, the default one's included (next-intl's `localePrefix: 'always'`):
 * `/en/orders`, `/ro/orders`. With `localePrefix: 'as-needed'`, the default locale's address has
 * none: `/orders`, `/ro/orders`. A pure function of the request, no Next import: ./routing.ts
 * turns its answer into a NextResponse, and test/locale-routing.test.ts holds it to a table.
 *
 * - A prefix written as the locale is (`/ro/orders`): the page, in that locale.
 * - A prefix in another case (`/RO/orders`): a redirect to the locale's own (`/ro/orders`).
 * - No prefix (an old bookmark, a shared link, the manifest's `/`): the locale from a known one in
 *   the NEXT_LOCALE cookie, then `Accept-Language`, then the default, and one redirect to
 *   `/<locale><path><query>`. Links inside the app always carry their locale, so the router's
 *   requests never get here but from such an address.
 * - With `as-needed`, an address without a prefix whose locale is the default one is its page:
 *   the proxy rewrites it to `/<default><path>`, the folder of the app's pages. The default
 *   locale's prefix (`/en/orders`) redirects to the address without it, and its cookie goes with
 *   the redirect, or the cookie of another locale would send the next request away from it.
 * - The cookie follows the locale of a page opened as a document.
 *
 * The decoding and sanitizing of the path are next-intl 4.15.3's, copied verbatim, as are the
 * helpers that find and strip the prefix (NOTICE.md): a sign-in's `?next=` is often built from
 * the path, so an address that resolves to another origin must not survive them. Changing a rule changes where
 * people land and which language they keep for the whole session; change the table with it.
 */

import { match } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

import type { LocalePrefix } from './locales.js';

/** The UI locales, in their order, and the one an address without a prefix falls back to. */
export interface LocaleRouting<L extends string> {
  locales: readonly L[];
  defaultLocale: L;
  /** Whether the default locale's addresses carry its prefix: `always` by default. */
  localePrefix?: LocalePrefix;
}

export interface LocaleRequest {
  /** `request.nextUrl.pathname`, as Next gives it (still percent-encoded). */
  pathname: string;
  /** `request.nextUrl.search`: `''` or `?…`. */
  search: string;
  /** The NEXT_LOCALE cookie's value; `undefined` without the cookie, `''` for an empty one. */
  cookie: string | undefined;
  /** The `Accept-Language` header, `null` without it. */
  acceptLanguage: string | null;
  /** The `Sec-Fetch-Dest` header, `null` without it. */
  secFetchDest: string | null;
}

export interface LocaleRoute<L extends string> {
  /**
   * `redirect` (307) to `url`; `next`, the address is the page's; `rewrite`, the page is at `url`
   * (`as-needed`'s default locale, `/orders` at `/en/orders`). The page gets `localeHeader`.
   */
  action: 'redirect' | 'next' | 'rewrite';
  /** The path and query to redirect or rewrite to; for `next`, the request's own. */
  url: string;
  /**
   * The address's locale, or the one a redirect leads to; `null` for a path that can't be
   * decoded (`/%`), passed on untouched: Next answers it 400.
   */
  locale: L | null;
  /** The NEXT_LOCALE cookie to set on the response, when it should change. */
  cookie?: L;
}

// Only the path and query are kept: every address here starts with one `/`, so the origin
// a URL is resolved against never shows.
const BASE = 'http://localhost';

/** The locale and the answer for a request. */
export function routeLocale<L extends string>(
  request: LocaleRequest,
  routing: LocaleRouting<L>,
): LocaleRoute<L> {
  const { pathname, search } = request;

  let unsafeExternalPathname: string;

  try {
    unsafeExternalPathname = decodePathname(pathname);
  } catch {
    // An invalid pathname goes on to Next, which answers it 400.
    return { action: 'next', url: `${pathname}${search}`, locale: null };
  }

  // Malicious URIs sanitized against open redirects: decodeURI doesn't escape an encoded
  // backslash ('%5C', '%5c').
  const externalPathname = sanitizePathname(unsafeExternalPathname);

  const unprefixedPathname = getNormalizedPathname(externalPathname, routing.locales);
  const pathnameMatch = getPathnameMatch(externalPathname, routing.locales);

  // On documents only: the router's prefetches and revalidations, `Sec-Fetch-Dest: empty`,
  // may ask for the locale just switched away from (Next 16.3 and later), and a switch by a
  // client-side navigation writes the cookie in the browser.
  const isDocument = request.secFetchDest === null || request.secFetchDest === 'document';
  const withCookie = (route: LocaleRoute<L>, locale: L): LocaleRoute<L> =>
    isDocument && request.cookie !== locale ? { ...route, cookie: locale } : route;

  const to = (action: 'redirect' | 'rewrite', url: string, locale: L): LocaleRoute<L> => {
    const target = new URL(url, BASE);

    target.pathname = normalizeTrailingSlash(target.pathname);

    return { action, url: `${target.pathname}${target.search}`, locale };
  };

  const asNeeded = routing.localePrefix === 'as-needed';
  // The prefix an address of `locale` is written with: none for the default one with `as-needed`.
  const prefixOf = (locale: L): string | undefined =>
    asNeeded && locale === routing.defaultLocale ? undefined : `/${locale}`;

  if (!pathnameMatch) {
    const locale = detectLocale(request, routing);

    if (prefixOf(locale) === undefined) {
      // The default locale's own address: its page is in the folder of the locale.
      return withCookie(
        to('rewrite', formatPathname(unprefixedPathname, `/${locale}`, search), locale),
        locale,
      );
    }

    return to('redirect', formatPathname(unprefixedPathname, `/${locale}`, search), locale);
  }

  const { locale } = pathnameMatch;

  if (!pathnameMatch.exact || prefixOf(locale) === undefined) {
    // `/RU/tests`: the prefix written as the locale is. `/en/tests` with `as-needed`, the
    // default locale: the address without it, and the cookie, or another locale's would send
    // the next request away from it.
    const route = to(
      'redirect',
      formatPathname(unprefixedPathname, prefixOf(locale), search),
      locale,
    );

    return prefixOf(locale) === undefined ? withCookie(route, locale) : route;
  }

  return withCookie({ action: 'next', url: `${pathname}${search}`, locale }, locale);
}

/**
 * The locale for an address without one: a known locale in the cookie, then
 * `Accept-Language`, then the default. Also the proxy's for a path that can't be decoded.
 */
export function detectLocale<L extends string>(
  request: Pick<LocaleRequest, 'cookie' | 'acceptLanguage'>,
  routing: LocaleRouting<L>,
): L {
  return (
    routing.locales.find((known) => known === request.cookie) ??
    acceptLanguageLocale(request.acceptLanguage, routing) ??
    routing.defaultLocale
  );
}

/** The UI locale `Accept-Language` asks for, `undefined` when it names none Intl knows. */
function acceptLanguageLocale<L extends string>(
  header: string | null,
  { locales, defaultLocale }: LocaleRouting<L>,
): L | undefined {
  const languages = new Negotiator({
    headers: { 'accept-language': header || undefined },
  }).languages();

  try {
    // Longest first: a workaround for https://github.com/formatjs/formatjs/issues/4469.
    const ordered = locales.toSorted((a, b) => b.length - a.length);
    const matched = match(languages, ordered, defaultLocale);

    return locales.find((known) => known.toLowerCase() === matched.toLowerCase());
  } catch {
    // An invalid language.
    return undefined;
  }
}

// Copied from next-intl 4.15.3 (middleware/utils.js, shared/utils.js), with the routing above.

/** The locale prefix the path starts with, in any case; `exact` when written as the locale is. */
function getPathnameMatch<L extends string>(
  pathname: string,
  locales: readonly L[],
): { locale: L; prefix: string; exact: boolean } | undefined {
  for (const [locale, prefix] of getLocalePrefixes(locales)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      return { locale, prefix, exact: true };
    }

    const normalizedPathname = pathname.toLowerCase();
    const normalizedPrefix = prefix.toLowerCase();

    if (
      normalizedPathname === normalizedPrefix ||
      normalizedPathname.startsWith(`${normalizedPrefix}/`)
    ) {
      return { locale, prefix, exact: false };
    }
  }

  return undefined;
}

/** The path without its locale prefix (in any case), without a trailing slash. */
function getNormalizedPathname(pathname: string, locales: readonly string[]): string {
  // A trailing slash for the same handling of the root and of nested paths.
  const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const prefixes = getLocalePrefixes(locales).map(([, prefix]) => prefix.replaceAll('/', '\\/'));
  const found = withSlash.match(new RegExp(`^(${prefixes.join('|')})/(.*)`, 'i'));

  const result = found ? `/${found[2]}` : withSlash;

  return result === '/' ? result : normalizeTrailingSlash(result);
}

/** Each locale with its prefix, the longest prefixes first. */
function getLocalePrefixes<L extends string>(locales: readonly L[]): [L, string][] {
  return locales
    .map((locale): [L, string] => [locale, `/${locale}`])
    .toSorted((a, b) => b[1].length - a[1].length);
}

function formatPathname(pathname: string, prefix: string | undefined, search: string): string {
  let result = pathname;

  if (prefix) {
    result = prefixPathname(prefix, result);
  }

  if (search) {
    result += search;
  }

  return result;
}

function prefixPathname(prefix: string, pathname: string): string {
  // No trailing slash: `/ru`, not `/ru/`.
  return /^\/(\?.*)?$/.test(pathname) ? `${prefix}${pathname.slice(1)}` : `${prefix}${pathname}`;
}

function normalizeTrailingSlash(pathname: string): string {
  const [path = '', ...hashParts] = pathname.split('#');
  const hash = hashParts.join('#');

  let normalizedPath = path;

  if (normalizedPath !== '/' && normalizedPath.endsWith('/')) {
    normalizedPath = normalizedPath.slice(0, -1);
  }

  return hash ? `${normalizedPath}#${hash}` : normalizedPath;
}

/**
 * Resolves potential foreign symbols (e.g. /ja/%E7%B4%84 → /ja/約).
 *
 * Similar to how `decodeURI` keeps reserved characters like `%2F` encoded,
 * `%25` is kept encoded too. Otherwise the decoded `%` would end up in
 * redirect and rewrite targets (e.g. /a%25b → /a%b), which are invalid.
 *
 * Throws for malformed pathnames (e.g. /%).
 */
function decodePathname(pathname: string): string {
  return decodeURI(pathname.replace(/%25/g, '%2525'));
}

function sanitizePathname(pathname: string): string {
  // Sanitize malicious URIs, e.g.:
  // '/en/\\example.org'  → '/en/%5Cexample.org'     (backslash → %5C)
  // '/en/\t/example.org' → '/en/example.org'        (WHATWG-stripped TAB)
  // '/en/\n/example.org' → '/en/example.org'        (WHATWG-stripped LF)
  // '/en/\r/example.org' → '/en/example.org'        (WHATWG-stripped CR)
  // '/en////example.org' → '/en/example.org'        (consecutive slashes)
  //
  // U+0009/000A/000D are silently stripped by the WHATWG URL parser
  // (https://url.spec.whatwg.org/#concept-url-parser). Without removing
  // them here, a decoded TAB in a segment separator position causes
  // new URL("/\t/host", base) to collapse to "//host" → open redirect.
  return pathname
    .replace(/\\/g, '%5C')
    .replace(/[\t\n\r]/g, '')
    .replace(/\/+/g, '/');
}
