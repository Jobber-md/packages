/*
 * The table of src/locale-routing.ts: a request → the app's proxy's answer. next-intl's own
 * test suite guarded this behaviour before it became this package's code, and it holds the
 * sanitizing that keeps a sign-in's `?next=` on this origin.
 *
 * The prefix rules' rows are written for `localePrefix: 'always'`. The
 * sanitizing rows' expected answers are next-intl 4.15.3's, generated once from its middleware
 * (a one-off script, not in the repository): their inputs are answered alike under its
 * `as-needed` and here. The request is as Next gives it to the proxy: `request.nextUrl`'s path
 * still percent-encoded (Next's URL parser has already made a raw `\` a `/` and stripped a raw
 * TAB, LF and CR).
 *
 * Run: pnpm --filter @jobber-space/i18n-next test (part of `pnpm check`).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { routeLocale } from '../dist/locale-routing.js';
import type { LocaleRoute } from '../dist/locale-routing.js';

const routing = { locales: ['ro', 'ru', 'en'], defaultLocale: 'ro' } as const;

type Locale = (typeof routing.locales)[number];

interface Row {
  why: string;
  request: {
    /** The path and query. */
    url: string;
    /** NEXT_LOCALE; `undefined` without the cookie. */
    cookie: string | undefined;
    acceptLanguage: string | null;
    secFetchDest: string | null;
  };
  route: LocaleRoute<Locale>;
}

const table: Row[] = [
  {
    why: 'the root, nothing to go by: ro',
    request: { url: '/', cookie: undefined, acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ro', locale: 'ro' },
  },
  {
    why: 'the root, Accept-Language ru',
    request: { url: '/', cookie: undefined, acceptLanguage: 'ru', secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru', locale: 'ru' },
  },
  {
    why: 'the cookie before Accept-Language',
    request: { url: '/', cookie: 'en', acceptLanguage: 'ru', secFetchDest: 'document' },
    route: { action: 'redirect', url: '/en', locale: 'en' },
  },
  {
    why: 'an unknown locale in the cookie is ignored; ro-MD is ro',
    request: { url: '/', cookie: 'xx', acceptLanguage: 'ro-MD', secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ro', locale: 'ro' },
  },
  {
    why: "an empty cookie is ignored; Accept-Language's first match",
    request: { url: '/', cookie: '', acceptLanguage: 'en-US,ru;q=0.8', secFetchDest: 'document' },
    route: { action: 'redirect', url: '/en', locale: 'en' },
  },
  {
    why: 'Accept-Language * matches none: ro',
    request: { url: '/', cookie: undefined, acceptLanguage: '*', secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ro', locale: 'ro' },
  },
  {
    why: 'a language with no match: ro',
    request: { url: '/', cookie: undefined, acceptLanguage: 'de', secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ro', locale: 'ro' },
  },
  {
    why: "the root's redirect keeps the query",
    request: { url: '/?page=2', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru?page=2', locale: 'ru' },
  },
  {
    why: "the router's request without a prefix detects too",
    request: { url: '/tests', cookie: 'ru', acceptLanguage: null, secFetchDest: 'empty' },
    route: { action: 'redirect', url: '/ru/tests', locale: 'ru' },
  },
  {
    why: 'a trailing slash dropped on the way',
    request: { url: '/tests/', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ro/tests', locale: 'ro' },
  },
  {
    why: 'a page with a query, the locale from Accept-Language',
    request: {
      url: '/manage/tests?page=2',
      cookie: undefined,
      acceptLanguage: 'ru-RU,ro;q=0.9',
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/manage/tests?page=2', locale: 'ru' },
  },
  {
    why: "sign-in's ?next= kept as it is",
    request: {
      url: '/sign-in?next=%2Ftests&q=a%20b',
      cookie: undefined,
      acceptLanguage: 'ru',
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/sign-in?next=%2Ftests&q=a%20b', locale: 'ru' },
  },
  {
    why: 'an emailed link with a dot',
    request: {
      url: '/invite/abc.def',
      cookie: 'en',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/en/invite/abc.def', locale: 'en' },
  },
  {
    why: 'a path that only starts like a locale has no prefix',
    request: { url: '/rux', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ro/rux', locale: 'ro' },
  },
  {
    why: 'nor does a region',
    request: {
      url: '/ru-ru/tests',
      cookie: undefined,
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ro/ru-ru/tests', locale: 'ro' },
  },
  {
    why: 'the root in ro is the page, and the cookie is written',
    request: { url: '/ro', cookie: undefined, acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/ro', locale: 'ro', cookie: 'ro' },
  },
  {
    why: 'the cookie already says ro',
    request: { url: '/ro/tests', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/ro/tests', locale: 'ro' },
  },
  {
    why: 'the prefix wins over the cookie, which follows it',
    request: {
      url: '/ro/tests?page=2',
      cookie: 'ru',
      acceptLanguage: 'ru',
      secFetchDest: 'document',
    },
    route: { action: 'next', url: '/ro/tests?page=2', locale: 'ro', cookie: 'ro' },
  },
  {
    why: "the router's request writes no cookie",
    request: { url: '/ru/tests', cookie: 'ro', acceptLanguage: null, secFetchDest: 'empty' },
    route: { action: 'next', url: '/ru/tests', locale: 'ru' },
  },
  {
    why: 'nor does any other destination but a document',
    request: { url: '/ru/tests', cookie: 'ro', acceptLanguage: null, secFetchDest: 'image' },
    route: { action: 'next', url: '/ru/tests', locale: 'ru' },
  },
  {
    why: 'no Sec-Fetch-Dest counts as a document',
    request: { url: '/en/tests', cookie: undefined, acceptLanguage: null, secFetchDest: null },
    route: { action: 'next', url: '/en/tests', locale: 'en', cookie: 'en' },
  },
  {
    why: 'an unknown cookie is replaced, whatever Accept-Language says',
    request: { url: '/en/tests', cookie: 'xx', acceptLanguage: 'en', secFetchDest: 'document' },
    route: { action: 'next', url: '/en/tests', locale: 'en', cookie: 'en' },
  },
  {
    why: 'Accept-Language has no say on a prefixed address',
    request: { url: '/ru/tests', cookie: 'ru', acceptLanguage: 'en', secFetchDest: 'document' },
    route: { action: 'next', url: '/ru/tests', locale: 'ru' },
  },
  {
    why: 'a trailing slash after a prefix passes on to Next',
    request: { url: '/ru/tests/', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/ru/tests/', locale: 'ru' },
  },
  {
    why: 'a prefix in another case to the canonical one',
    request: { url: '/RU', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru', locale: 'ru' },
  },
  {
    why: "ro's prefix in another case, the query kept",
    request: {
      url: '/Ro/tests?page=2',
      cookie: 'ro',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ro/tests?page=2', locale: 'ro' },
  },
  {
    why: 'and without the trailing slash',
    request: { url: '/EN/', cookie: 'en', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/en', locale: 'en' },
  },
  {
    why: "the case's redirect writes no cookie: the page it leads to does",
    request: { url: '/RU/tests', cookie: 'en', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/tests', locale: 'ru' },
  },
  {
    why: 'an encoded prefix is a prefix',
    request: { url: '/%72%75/tests', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/%72%75/tests', locale: 'ru', cookie: 'ru' },
  },
  // Sanitizing: the expected answers are next-intl 4.15.3's (see above).
  {
    why: 'a raw backslash, made a slash by the URL parser: slashes collapse',
    request: { url: '//evil.com', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/evil.com', locale: 'ru' },
  },
  {
    why: 'consecutive slashes collapse',
    request: { url: '//evil.com', cookie: 'en', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/en/evil.com', locale: 'en' },
  },
  {
    why: 'three slashes collapse',
    request: {
      url: '///evil.com/tests',
      cookie: 'ru',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/evil.com/tests', locale: 'ru' },
  },
  {
    why: 'an encoded backslash stays encoded',
    request: { url: '/%5Cevil.com', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/%5Cevil.com', locale: 'ru' },
  },
  {
    why: 'an encoded backslash, lower case, stays encoded',
    request: { url: '/%5cevil.com', cookie: 'en', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/en/%5Cevil.com', locale: 'en' },
  },
  {
    why: 'an encoded backslash, the locale from Accept-Language',
    request: {
      url: '/%5Cevil.com',
      cookie: undefined,
      acceptLanguage: 'ru',
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/%5Cevil.com', locale: 'ru' },
  },
  {
    why: 'an encoded backslash before a slash',
    request: { url: '/%5C/evil.com', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/%5C/evil.com', locale: 'ru' },
  },
  {
    why: 'an encoded backslash after a prefix in another case',
    request: {
      url: '/RU/%5Cevil.com',
      cookie: 'ru',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/%5Cevil.com', locale: 'ru' },
  },
  {
    why: 'an encoded TAB is stripped',
    request: { url: '/%09/evil.com', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/evil.com', locale: 'ru' },
  },
  {
    why: 'an encoded LF is stripped',
    request: { url: '/%0A/evil.com', cookie: 'en', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/en/evil.com', locale: 'en' },
  },
  {
    why: 'an encoded CR is stripped',
    request: { url: '/%0D/evil.com', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/evil.com', locale: 'ru' },
  },
  {
    why: 'an encoded LF after a prefix in another case',
    request: {
      url: '/Ru/%0a/evil.com',
      cookie: 'ru',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/evil.com', locale: 'ru' },
  },
  {
    why: 'consecutive slashes after a prefix in another case',
    request: { url: '/RU//evil.com', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/evil.com', locale: 'ru' },
  },
  {
    why: 'encoded slashes stay encoded',
    request: {
      url: '/%2F%2Fevil.com',
      cookie: 'ru',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/%2F%2Fevil.com', locale: 'ru' },
  },
  {
    why: 'encoded slashes after a prefix: the page',
    request: {
      url: '/ru/%2F%2Fevil.com',
      cookie: 'ru',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'next', url: '/ru/%2F%2Fevil.com', locale: 'ru' },
  },
  {
    why: '%25 stays encoded',
    request: { url: '/a%25b', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/a%25b', locale: 'ru' },
  },
  {
    why: '%25 stays encoded after a prefix in another case',
    request: { url: '/RU/a%25b', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/a%25b', locale: 'ru' },
  },
  {
    why: 'a decoded character is encoded again',
    request: { url: '/%E7%B4%84', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/%E7%B4%84', locale: 'ru' },
  },
  {
    why: "a path that can't be decoded passes on untouched: Next answers 400",
    request: { url: '/%', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/%', locale: null },
  },
  {
    why: 'the same after a prefix',
    request: { url: '/ru/%', cookie: 'ru', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/ru/%', locale: null },
  },
];

for (const { why, request, route } of table) {
  const { url, ...rest } = request;
  const query = url.indexOf('?');

  const pathname = query === -1 ? url : url.slice(0, query);
  const search = query === -1 ? '' : url.slice(query);

  test(`${url} — ${why}`, () => {
    assert.deepEqual(routeLocale({ pathname, search, ...rest }, routing), route);
  });
}

/*
 * `localePrefix: 'as-needed'`: the default locale's addresses have no prefix. The proxy rewrites
 * them to the folder of the locale, and the default locale's prefix redirects to the address
 * without it, the cookie with it.
 */
const asNeeded = { ...routing, localePrefix: 'as-needed' } as const;

const asNeededTable: Row[] = [
  {
    why: 'the root, nothing to go by: the default locale, rewritten, its cookie set',
    request: { url: '/', cookie: undefined, acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'rewrite', url: '/ro', locale: 'ro', cookie: 'ro' },
  },
  {
    why: 'a page of the default locale, its cookie already set',
    request: {
      url: '/orders?page=2',
      cookie: 'ro',
      acceptLanguage: 'ru',
      secFetchDest: 'document',
    },
    route: { action: 'rewrite', url: '/ro/orders?page=2', locale: 'ro' },
  },
  {
    why: "the router's request sets no cookie",
    request: { url: '/orders', cookie: undefined, acceptLanguage: null, secFetchDest: 'empty' },
    route: { action: 'rewrite', url: '/ro/orders', locale: 'ro' },
  },
  {
    why: 'another locale in the cookie: a redirect to its prefix',
    request: { url: '/orders', cookie: 'ru', acceptLanguage: 'ro', secFetchDest: 'document' },
    route: { action: 'redirect', url: '/ru/orders', locale: 'ru' },
  },
  {
    why: 'another locale in Accept-Language, no cookie: a redirect to its prefix',
    request: {
      url: '/orders?x=1',
      cookie: undefined,
      acceptLanguage: 'en',
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/en/orders?x=1', locale: 'en' },
  },
  {
    why: "the default locale's prefix: the address without it, with its cookie",
    request: {
      url: '/ro/orders?x=1',
      cookie: 'ru',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/orders?x=1', locale: 'ro', cookie: 'ro' },
  },
  {
    why: "the default locale's prefix alone is the root",
    request: { url: '/ro', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/', locale: 'ro' },
  },
  {
    why: "the default locale's prefix in capitals",
    request: {
      url: '/RO/orders',
      cookie: undefined,
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/orders', locale: 'ro', cookie: 'ro' },
  },
  {
    why: "another locale's prefix in capitals keeps its prefix",
    request: {
      url: '/RU/orders',
      cookie: undefined,
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/ru/orders', locale: 'ru' },
  },
  {
    why: "another locale's page, as with `always`",
    request: { url: '/ru/orders', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/ru/orders', locale: 'ru', cookie: 'ru' },
  },
  {
    why: 'a prefix and two slashes stay on this origin',
    request: { url: '/ro//evil.com', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'redirect', url: '/evil.com', locale: 'ro' },
  },
  {
    why: 'two slashes without a prefix are rewritten on this origin',
    request: { url: '//evil.com', cookie: 'ro', acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'rewrite', url: '/ro/evil.com', locale: 'ro' },
  },
  {
    why: 'a backslash stays encoded',
    request: {
      url: '/ro/%5Cevil.com',
      cookie: 'ro',
      acceptLanguage: null,
      secFetchDest: 'document',
    },
    route: { action: 'redirect', url: '/%5Cevil.com', locale: 'ro' },
  },
  {
    why: "a path that can't be decoded goes on to Next",
    request: { url: '/%', cookie: undefined, acceptLanguage: null, secFetchDest: 'document' },
    route: { action: 'next', url: '/%', locale: null },
  },
];

for (const { why, request, route } of asNeededTable) {
  const { url, ...rest } = request;
  const query = url.indexOf('?');

  const pathname = query === -1 ? url : url.slice(0, query);
  const search = query === -1 ? '' : url.slice(query);

  test(`as-needed: ${url} — ${why}`, () => {
    assert.deepEqual(routeLocale({ pathname, search, ...rest }, asNeeded), route);
  });
}
