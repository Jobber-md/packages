---
'@jobber-space/api': patch
---

A server and its macros replace the context, and a route says what it runs: who may call, a time limit, a cache, its
rate limits (#205). Breaking:

- **`defineServer(api, options)`** replaces `defineContext`. `.macro(name, { default, needs, derive, beforeHandle,
  around })` gives back a server with one more macro: `derive` adds to the handler's input before the request is
  checked, `beforeHandle` refuses after, `around` wraps the answer. A route turns a macro on by a value under its name
  (`.post('/sign-in', { auth: false, rateLimit: […] }, handler)`), off by `false`; one with a `default` is on wherever a
  route says nothing. A route's options are typed by its server and its input: a name of no macro, a value of another
  type, a macro whose `needs` the route turns off, are type errors.
- **`rateLimit({ store, refusal, every })`** is a macro whose value at a route is a list of limits, `{ limit, windowMs,
  blockMs?, key? }`: by the caller's address, or by what `key` reads of the checked input (`body.email`, a caller's id);
  `limit` may be read of the input too. `every` are limits each route counts beside its own. `rateLimiter`, its rules
  and `limits.count` are gone; a `RateStore` takes `windowMs` for `ttlMs`.
- **`timeout({ default })`** and **`cacheControl()`** are macros a route gives its value: `{ timeoutMs: 5000 }`,
  `{ cache: 'private, max-age=60' }`. Macros by a `meta` key, and `defineApp({ macros })`, are gone.
- **`defineModule({ server, routes })`** takes the server its routes were written with, for `context`; routes of another
  server are a type error, and throw as the module joins.
