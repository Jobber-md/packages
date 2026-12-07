---
'@jobber-space/i18n-next': patch
---

The NEXT_LOCALE cookie is kept a year instead of the browser's session, so a language picked once is still there after the browser closes. `defineLocales({ localeCookieMaxAge })` sets another time in seconds, or `'session'` for the old behaviour; `localeCookie(locale, maxAge?)` takes the same.
