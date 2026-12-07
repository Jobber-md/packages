---
'@jobber-space/i18n': patch
---

A locale per request on Node: `@jobber-space/i18n/node` gives `withLocale(locale, fn)` and `currentLocale()` over `AsyncLocalStorage`, and `fromCurrentLocale(createTranslator)`, a resolver for `setMessageResolver` that writes zod's issues and the messages made by `m()` in the language of the request they run in. Outside any `withLocale` a message stays its key and values, as before. `node:async_hooks` is imported by this entry alone, so a page never pulls it. The README shows a request handler and a middleware with it, and how a package's own texts reach the apps that use it, in Next and in Node.
