/*
 * The names the proxy and the browser share, apart from ./locale-routing.ts so that a link's
 * code (./localized-path.ts) doesn't bring the `Accept-Language` matcher to the browser.
 */

/** The locale's cookie: a session cookie for the whole site, `SameSite=Lax`. */
export const localeCookieName = 'NEXT_LOCALE';

/**
 * The request header the proxy puts the locale in, for the request's own render: an app may
 * pass it on to its API as `Accept-Language`, and its request config reads it in a Server
 * Action (`actionLocale`).
 */
export const localeHeader = 'x-locale';
