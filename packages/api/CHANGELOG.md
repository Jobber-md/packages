# @jobber-space/api

## 0.0.4

### Patch Changes

- adad65c: An app of modules, served on Node, with policies by `meta`. What an app on 0.0.3 changes is listed first.

  **To change, from 0.0.3:**

  - **A context is served by an app.** `context.server(routes)` and `Server` are gone:
    `defineApp(options).use(defineModule({ name, context, routes }))`, and an adapter calls `app.fetch(request, { ip,
    host })`. On Node, `serve(app, { port, trustProxy })` from `@jobber-space/api/node` is the adapter.
  - **What the whole app says moves to `defineApp`:** `prefix`, and the codes of statuses no operation names,
    `statusCodes: { 404: 'errors.not-found', … }` instead of the context's `statusCode(status)`. `translate`, `problem`,
    `limits` and `keepAliveMs` may be said there once for every module; a context's own wins.
  - **`context(request, entry)` has no `headers`.** A refusal carries its own (`new Refusal({ status: 401, headers: {
    'www-authenticate': 'Bearer' } })`), and a `rateLimiter` sets `RateLimit-*` on the answer of every request it counted.
  - **`after` is gone:** what a handler must do before it succeeds is a `duty(request, name)` the context gives, done
    where the work is (`duty.done()`); a success with a duty owed is a 500.
  - **`report` is gone:** `.on('report', ({ report }) => …)` sees every report, `.on('error')` every unexpected error.
  - **`refusalOf(error, request, entry)`** and **`problem(problem, request, entry, headers)`** take more arguments.
  - **`json<T>()` is gone:** a body or an event's data is a schema, `z.unknown()` for one nothing checks.
  - **An operation's codes add to the common codes of their status;** before, they replaced them. A `Refusal` without a
    code, at a status where both now have codes, is undeclared: give it its code.

  **New:**

  - **`@jobber-space/api/app`:** `defineApp`, `defineModule`, `cors()`, `health()`. Modules start in order and stop in
    reverse, each `stop` within `stopMs`. One router of every module's routes finds a request's operation before anything
    runs; two modules whose paths could be one address throw as the second joins. Every request has an id (the caller's
    `x-request-id` when it fits) on its answer, with `nosniff`.
  - **Hooks:** `.on('request' | 'response' | 'start' | 'stop' | 'error' | 'report', hook)`. Every event has the
    operation as `entry`; `defineApp<z.output<typeof meta>>()` types its `meta`. A `request` or `response` hook may
    `return fail(503, 'errors.maintenance')` or a `Response`.
  - **Macros by `meta` key,** in `defineContext({ macros })` or `defineApp({ macros })`, typed by the value the key
    takes: `timeout()` (a 504), `cacheControl()` and `rateLimit(limiter, rules)`, or the app's own `Macro<V>`.
  - **Helpers in `/server`:** `events(source)` (a stream from a callback, stopped once the client leaves),
    `contentDisposition(filename)`, `duty`, `rateLimiter({ store })` with `memoryStore()`, and `exchangeOf(request)` for a
    request's id and caller.
  - **Limits:** `limits: { json, form }` counts a body as it is read; past it, a 413 (1 MiB and 10 MiB by default).
  - **An upload read as it comes:** `formData({ stream: true, fileSize, files })` hands the handler its parts in order,
    each file a `ReadableStream`.
  - **`@jobber-space/api/node`:** `serve(app, { port, trustProxy, drainMs, signals })` starts the app and listens; on
    `SIGTERM` it takes no more requests, ends the open streams, waits for those under way and stops the app.
    `requestListener(app)` is for a server of the app's own.
  - **The client:** its problem type is what `fallback` returns. README shows an app tested through its client over
    `app.fetch`, and a page against a mock app.
  - **Fixed:** a stream of events the caller leaves takes nothing more (no `ERR_INVALID_STATE`); routes written with one
    context no longer type-check where another's are expected; `defineMeta()`'s definers can be taken apart without a
    lint warning.

## 0.0.3

### Patch Changes

- ba6d813: `defineMeta(schema)` gives the app's `defineContract` and `defineContracts`, which check every operation's `meta` where it is written, a misspelt key too; `defineContracts` no longer takes `meta`. `/client` exports `StreamPathOf` and `SubscribeInputOf`, and a problem without a `detail` is refused with its title or code as one.
- e6a2aaa: A param its schema refuses is answered as an address no operation has, the status's 404 problem (`http-404`, or `statusCode`'s), never the operation's only 404 code, which may be a `common` one of another record. A `Refusal` of 404 without a code is reported as undeclared like any other status.

## 0.0.2

### Patch Changes

- 2078b69: The client holds up where the network and the app's hooks don't:
  
  - A response body the network cuts after its headers is a `network` failure; before, the call threw a `TypeError`.
  - What `onResponse` throws is the call's to throw; before, a `TypeError` of the hook came back as a `network` failure.
  - A subscription that is closed hands on no more events, not even those already read; before, a client without `validate` still handed on the rest of the chunk.
  - A subscription's request without an answer is given up after `idleMs` and tried again, as a silent stream is; before, a connection left half open held it for good.
  - A subscription answered 204 is closed, as an `EventSource` is; before, it was reopened forever.
  - A subscription's success that isn't `text/event-stream` (a proxy's page) opens nothing and is tried again; before, it called `onOpen` and was read as a stream.
  - What the client's `headers`, `fetch` or `onResponse` throws in a subscription goes to `onError`; before, it was retried in silence.
  - An empty `id:` sends no `Last-Event-ID` back, as an `EventSource` does.
- 91f5204: An event's handler that throws no longer silences the events after it. A call with `events` hands every event to its handler and rejects with the first error once the stream ends. A subscription gives the error to its new `onError`, or without it reports it as an event listener's error (`reportError` in a browser, an uncaught error where there is none). Before, every later event was lost, and a subscription raised an unhandled rejection on each reopening.
- a0489ac: A stream of events no longer stalls after events it drops: when two or more in a row weren't in the contract or failed their schema, the next one waited for the keep-alive (25 seconds by default). The server now reads on until it has an event to send.

## 0.0.1

### Patch Changes

- f575e7a: A new package, the successor of `@jobber-space/api-contract`. A contract is a list of a resource's operations by method and full path (`defineContract`), joined into the API by `defineContracts`, with the errors every operation may answer (`common`) and the schema of the app's `meta`. A success (2xx) answers its body (a schema, `json<T>()`, `null`, `bytes()`, `stream({ … })`); an error answers its code, the key of its text, and is a problem of RFC 9457 (`application/problem+json`). The server answers the web's `Request` with the app's context over its API (`defineContext(api, { context, after, translate, problem, … })`, `app.routes(contract)`, `app.server(routes)`), with 405 and `HEAD`; each route's path is split once, as the server starts, and a request is matched only against the routes of as many segments. The client (`defineClient<typeof api>()(options)`) is named by the API's type, so a page carries no contract unless it checks (`validate: api`); it calls by method and path and gives a result, or the data and an `ApiError` with `throw: true`; a stream is read to its end by a call with `events`, or kept open with `subscribe`. Every type an app's declarations name is exported.
