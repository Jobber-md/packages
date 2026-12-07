/*
 * The names the proxy and the browser share, apart from ./locale-routing.ts so that a link's
 * code (./localized-path.ts) doesn't bring the `Accept-Language` matcher to the browser.
 */

/** The locale's cookie: for the whole site, `SameSite=Lax`, kept `localeCookieMaxAge` seconds. */
export const localeCookieName = 'NEXT_LOCALE';

/**
 * How long the locale's cookie keeps a person's language when the app's `defineLocales` says
 * nothing: a year, so a language picked once is still theirs after the browser closes.
 */
export const defaultLocaleCookieMaxAge = 60 * 60 * 24 * 365;

/**
 * The request header the proxy puts the locale in, for the request's own render: an app may
 * pass it on to its API as `Accept-Language`, and its request config reads it in a Server
 * Action (`actionLocale`).
 */
export const localeHeader = 'x-locale';
