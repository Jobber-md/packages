---
'@jobber-space/api': patch
---

Macros: what an operation's `meta` asks of it, by key, around its context and handler. `defineContext({ macros })` and
`defineApp({ macros })` take a macro per key of the app's `meta`, typed by the value the key takes; a context's wins
over the app's under a key. Three come with the package, in `@jobber-space/api/server`:

- **`timeout()`:** `meta: { timeoutMs: 5000 }` answers a 504 by its status's code once the operation takes longer.
- **`cacheControl()`:** `meta: { cache: 'private, max-age=60' }` sets a success's `Cache-Control`, unless its handler
  did.
- **`rateLimit(limiter, rules)`:** `meta: { rateLimit: 'sign-in' }` counts the request by the caller's address, by the
  rule of that name, before its context.

Every answer of a request a `rateLimiter` counted carries `RateLimit-Limit`, `RateLimit-Remaining` and
`RateLimit-Reset` by the limit nearest. The context's `headers` parameter is gone: a refusal's headers go with it
(`new Refusal({ status: 401, headers: { 'www-authenticate': 'Bearer' } })`), and a rate's are the limiter's.
