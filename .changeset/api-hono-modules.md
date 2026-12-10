---
'@jobber-space/api': patch
---

A module answers its contract as a Hono app is written: `new Api({ name, contract }).use(auth).get('/tests', handler)`, joined with `defineApp().use(module)`. There is no server any more: `defineServer`, `.macro`, `server.routes()`, `Routes` and `defineModule` are gone.

- Middleware replaces macros. `middleware(fn)` adds what `fn` returns to the handler's input, typed, or refuses by throwing; `wrap((input, next) => …)` is around what comes after it. `.use(m)` reaches the routes written after it, before the request's parts are checked; a route's own middleware, given before its handler (`.post(path, m, handler)`), runs once they are, typed by them.
- `timeout(ms)` and `cacheControl(value)` are middleware. `rateLimiter({ store, refusal })` says once where requests are counted, and gives `rateLimit(limits)`, a middleware; limits of one `name` count together wherever they run, which replaces `every`.
- What every module answers with (`common`, `refusalOf`, `translate`, `problem`, `limits`, `keepAliveMs`) is said once to `defineApp`; a module gives its own in `new Api({ … })` where it differs. `ServerOptions` is `ApiOptions`.
- A route of a path outside the contract, or a second route of one operation, throws as it is written; an operation without a route, as the app joins the module.
- The contracts' joined type `Api` is `ApiContracts`, and its init `ContractsInit`: `Api` is the module.
- A module without routes is any object with a name (`{ name, start, stop, around }`).
