# @jobber-space/api

## 0.0.5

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

## 0.0.4

### Patch Changes

- f2fe78e: An app's hooks read `meta` by its type: `defineApp<z.output<typeof meta>>(…)` gives every event's `entry.meta` what the
  app's schema makes of an operation's, so a key it doesn't have is a type error. A module of `defineModule` carries its
  API's `meta` as `Module<M>`, and `use` refuses, in the types, one whose `meta` lacks what the app reads. A module of no
  API, or one typed `Module`, fits any app. The events and hooks take the `meta` as a parameter (`RequestEvent<M>`,
  `AppHooks<M>` …); without it, as before, any `meta`.
- 6248932: `@jobber-space/api/app`: an app of modules.
  
  - **Modules:** `defineModule({ name, context, routes, start, stop, around })`. A module is its API's context and
    routes.
  - **The app:** `defineApp({ prefix, statusCodes, translate, problem, report, limits })`. It starts its modules in order
    and stops them in reverse. A module that fails to start stops the ones already started. Each `stop` has its own time
    limit.
  - **Requests:** each request gets one id, goes through every module's `around`, and reaches the module whose routes
    have its path. Every answer carries `nosniff`.
  - **What a module inherits:** the app's texts, problem, report and limits, where its context gives none.
  - **Paths:** the prefix is the app's alone. Two modules whose paths could be one address throw as the second joins.
  - **Hooks:** `.on('request' | 'response' | 'start' | 'stop', hook)` is a module at its place. `.on('error', hook)`
    sees every unexpected error of a request, wherever it is hooked.
  - **Built-in modules:** `cors()`, `health()` (`/health` and `/ready`) and `requestLog()`.
  - **Fix:** routes written with one context no longer type-check where another context's are expected.
- ba32791: The core for an app of modules: codes, statuses, the request's id and connection, limits.
  
  - **An operation's codes now add to the common codes of their status.** Before, they replaced them. `only([…])` keeps an
    operation's own codes alone. A `Refusal` without a code that relied on an operation's one code at a common status
    is undeclared once both have codes there.
  - `defineContracts(…, { statusCodes })` gives the codes of the statuses no operation names: a 404, a 413, a 500. The
    context's `statusCode` still wins.
  - `defineContract(operations, { meta, headers })`: what every operation of a contract has, unless it says otherwise.
  - Each request has an id: the caller's `x-request-id` when it fits, a new one when not (`requestIdHeader`). It goes
    back on every answer.
  - `server.fetch(request, { ip, host })` takes what the adapter knows of the connection, and `exchangeOf(request)` gives
    it to the hooks and handlers, with the id.
  - `server.refuse(error, request)` answers an error from before the API (an adapter's 413) as the API would.
  - These hooks get more arguments:
    - `refusalOf(error, request, entry)`;
    - `problem(problem, request, entry, headers)`;
    - `report(report, request)`.
  - A `Refusal` carries `headers` (a `Retry-After`).
  - `limits: { json, form }`: a body is counted as it is read, and one over its limit is a 413. The defaults are 1 MiB
    for JSON and 10 MiB for an upload. Before, there was no limit.
  - A client's problem type is what its `fallback` returns.
  - `ProblemSchema`, `PROBLEM_MEDIA_TYPE`, `fieldsOf` and `JoinApis` come from the root.
- 4500796: `defineMeta()`'s `defineContract` and `defineContracts` are functions, not methods, so an app takes them apart as the
  README writes it (`export const { defineContract, defineContracts } = defineMeta(meta)`) without a linter's
  `unbound-method` warning. Nothing else changes: they never read `this`.
- 528e58f: The sources laid out a file a part, with no change to what the package offers or does: the router, a request's reading
  and an operation's run apart in the server, the routes apart from the context, each operation's entry apart from the
  contract, the module apart from the app. The app takes the server's internals through one file, which lint keeps.
- 3d2cf8a: The server's helpers, in `@jobber-space/api/server`:
  
  - **`events(source)`:** a stream of events from a callback. It starts at the first read and stops once the client
    leaves. It ends with `end()`, `end(error)` or the source's promise.
  - **`contentDisposition(filename, inline?)`:** a file's `Content-Disposition`. A name that isn't plain ASCII is given
    as RFC 6266's `filename*`. A `bytes()` answer takes its `Blob`'s own type when the handler set no `Content-Type`.
  - **`duty(request, name)`:** what a handler must do before it succeeds. The app's own object calls `done()` where the
    work is done. A success with a duty not done is a 500 and an `error` report.
  - **`rateLimiter({ store })`:** counts by the caller's address and by a value, with the store swappable (`memoryStore()`
    by default). An IPv6 caller counts by its /64, and IPv4 inside IPv6 counts as IPv4. A request over a limit is refused
    with a 429 and its `Retry-After`.
- 6bc257a: Macros: what an operation's `meta` asks of it, by key, around its context and handler. `defineContext({ macros })` and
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
- 0c85aef: `@jobber-space/api/node`: an app on `node:http`. `serve(app, { port, trustProxy })` starts the app, listens, and on
  `SIGINT` or `SIGTERM` takes no more requests, ends the open streams of events, waits for the requests under way
  (`drainMs`) and stops the app; a second signal ends the process at once. `trustProxy` (`['private']`, addresses,
  subnets, or a function) says whose `X-Forwarded-For`, `-Host` and `-Proto` count; the app gets the caller's `{ ip, host }`.
  A client that leaves aborts its request and cancels its answer. `requestListener(app, { trustProxy })` is for a server of
  the app's own.
- 4476867: An app's `request` and `response` hooks refuse by a code: `return fail(503, 'errors.maintenance')`, as a handler does.
  A refusal made before an operation is found (a hook, a module's `around`, an adapter's) is the app's own: its text is
  its code's, from the app's `translate`, no longer its status's. Only a `Response` a hook returns is an answer: anything
  else it returns by chance changes nothing, and its type says so.
- 5e28b09: README: an app tested through its client with no network, and a page against a mock app of the contracts it needs. Both
  are the client's own `fetch` over `app.fetch`, with no function of their own; a test runs them as they are written.
- 2582698: One way to say each thing: what an app says once is said to its app, and a context is served by a module.
  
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
- 49598f8: An app finds a request's operation once, before anything runs: one router of every module's routes, instead of a
  server per module asked in turn. Every hook's event has it as `entry`, with the `meta` its contract says, so an app's
  rule by `meta` is a `request` hook: `({ entry, fail }) => entry?.meta.internal ? fail(403, 'errors.staff-only') :
  undefined`. The order of a request is written down: its id, its operation, each `around` and hook in the order of
  `use`, the operation itself or the app's 404 or 405, and the answer's headers.
- 887515e: A stream of events the caller leaves while its next event is awaited takes nothing more: no `ERR_INVALID_STATE` reported as an error for every closed tab.
- 9c7e32a: An upload read as it comes: `formData({ stream: true, fileSize, files })` hands the handler its parts in order, each file a `ReadableStream`, with a 413 past a file's size, past its count, or past `limits.form` for what is held in memory. Nothing of it needs Node: the app writes a file where it wants.
- 30d8cb1: Less to learn in a contract: what no app used is gone.
  
  - **`json<T>()` is gone:** every body and every event's data is a schema, so the server checks what it sends and the
    client what it reads. `z.unknown()` is a body nothing checks.
  - **`only([…])` is gone:** an operation's codes add to the API's common ones of their status, always.
  - **A contract's defaults are gone** (`defineContract(operations, defaults)`, `ContractDefaults`, `WithDefaults`): what
    most operations' `meta` says is the meta schema's default (`z.enum([…]).default('signed-in')`), and each operation
    names its own headers.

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
