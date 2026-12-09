---
'@jobber-space/api': patch
---

One way to say each thing: what an app says once is said to its app, and a context is served by a module.

- **`context.server()` is gone,** with `Server`: a module of `@jobber-space/api/app` serves a context's routes
  (`defineApp().use(defineModule({ name, context, routes }))`), and `app.fetch` and `app.refuse` are what an adapter
  calls.
- **The codes of statuses no operation names are the app's alone:** `defineApp({ statusCodes })`. The API's
  `statusCodes` (`defineContracts(…, { statusCodes })`), `StatusCodes` and the context's `statusCode(status)` are gone.
- **`prefix` and `requestIdHeader` are the app's alone,** no longer a context's.
- **A report goes to `.on('report')`,** wherever it is hooked: the context's and the app's `report` option are gone.
  `.on('error')` still sees every unexpected error.
- **`after` is gone:** what a handler owes is a `duty(request, name)` its context gives.
- **`requestLog` is gone,** with `RequestLine`: `.on('response', ({ id, request, response, ms }) => …)` logs a request.
