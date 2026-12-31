# @jobber-space/api

## 0.0.8

### Patch Changes

- 4accebd: The source is in smaller files, one per part. Nothing changes for an app: the entries, their names and types, and what they do are the same.
- 75a2c6c: Type assertions the compiler doesn't need are gone from the source. Nothing changes for an app: the parts, their types and what they do are the same.

## 0.0.7

### Patch Changes

- 0a78f96: A stream of events and a file read as it is sent run in their request's context again. In 0.0.6 what a module's `around`
  or a `wrap` keeps in an `AsyncLocalStorage` (a company, a transaction, a user) was gone from the first event on.

## 0.0.6

### Patch Changes

- 0ab109f: Over `/node`, a file's bytes and a stream of events are written straight to the socket: a file of 1 MB takes about a
  third of the processor's time it did, an event about a quarter less, and a file's bytes and a `Blob` have their
  `Content-Length`. A `bytes()` answer may be any `AsyncIterable` of bytes, `createReadStream(path)` as it is. A stream of
  events opens before its first event, and one whose client left before it was ready is let go. The bytes of an answer
  are no longer copied: don't change them after.
- 6cd2fbb: The server's side (`/server`, `/app`, `/node`) runs on Node alone: no longer in a browser or on an edge runtime. The
  contract and the client run in a browser as before, and handlers still get the web's `Request`. A signed cookie is
  checked by Node's own HMAC, so a request with one takes about a third less of the processor's time, and a streamed
  upload about 40% less. A mock that ran in the page (`fetch: … => mock.fetch(…)`) is served beside it: `serve(mock, { port: 3001 })`.
- 9097e2f: A hook or a middleware that reads an answer's body and gives none back gets a 500 and a report, over `/node` and from
  `app.fetch` alike; read `response.clone()` instead. Over `/node`, a request's address always has the host its `Host` or
  a trusted proxy says: `GET //example.com/a` was read as another host's.
- b2fc599: `/node` answers with about 40% less of the processor's time and less than half the memory under load. The request it
  gives is made as it is asked for, a JSON body is read with no stream between, and a JSON answer is written at once with
  its `Content-Length`. A body cut at its limit (413) no longer breaks the connection for the next request. What changes
  for an app: over `/node`, `new Request(request)` and `fetch(request)` throw; hand on `request.clone()`, or
  `new Request(url, request)`.
- 64cdc93: An upload read as it comes (`formData({ stream: true, … })`) is read from Node's own request, for about 14% less of the
  processor's time. Nothing changes for an app.
- 5cce174: The server's side is one entry: `@jobber-space/api/app` and `@jobber-space/api/node` are gone, and all they had is in
  `@jobber-space/api/server`, by the same names. In an app, rename the two in its imports:
  `git grep -lE "@jobber-space/api/(app|node)" | xargs perl -pi -e 's#(\@jobber-space/api)/(app|node)\b#$1/server#g'`,
  then join the imports of a file that has several of the entry.

## 0.0.5

### Patch Changes

- 9c01a23: What an app had to do around the package, it now says to it.
  
  - **A JSON body is read only of a JSON type** (`application/json`, `…+json`): another type is a 415, so a form another site posts as `text/plain` is never read as JSON. A key that reaches a prototype (`__proto__`, a `constructor` with a `prototype`), at any depth, is a 400. A body of optional fields a caller may leave out says so in its schema (`.default({})`).
  - **`app.refuse` goes through every module's `around` and hook,** as any request: CORS marks its answer, a module's storage is there for its texts.
  - **A module's `drain`** (and `.on('drain')`, `app.drain()`) runs as the server takes no more requests, beside those under way: a worker that takes no more jobs and finishes its own. `stop()` drains first, unless the app was; `serve` drains while it waits for the requests under way.
  - **`serve` ends the process by the signal it got** (143 for `SIGTERM`), as a supervisor expects, not with 0.
  - **`RateStore.hit(key, limit)` gets the whole limit,** no longer `ttlMs` alone: a store of the app's own changes its signature. A limit's `blockMs` refuses the caller that went over it for that long at least, counting nothing meanwhile.
  - **`rateLimiter({ refusal })`** says the 429's values and details from `{ limit, retryAfter, availableAt }`: when the caller may ask again. Its code stays the rule's.
  - **`rateLimit` counts by a value of the request** (`by.value`), its body too: a macro's `body()` reads the JSON body once, and the handler gets the same.
  - **`duty`'s `owe()`** owes a duty again once done: a check asked for after another passed.
  - A field named as an object's own key (`constructor`) is a field like another in a problem's `fields`.
- d553c90: The client's `cookies`, for a server that renders a page and calls the API for it: `get()` gives the `Cookie` header of every call and of a subscription, and `set(cookie)` gets each cookie a response sets, in order, before `onResponse`, read as a browser reads its `Set-Cookie` (`SetCookie`: its value decoded, its attributes in the shape a framework sets, so in Next.js `(await cookies()).set(cookie)`). A call's own `cookie` header wins over it.
- 56deced: `defineCookie(name, options)` in `/server`: a cookie's name and attributes said once, safe unless said otherwise (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`), read of a request, set and cleared on an answer's headers, in a handler or a macro. A clear carries the attributes of the set. With `secrets`, its value is signed (HMAC-SHA-256): the first secret signs, every one checks, and a `null` lets unsigned values through while an app moves to signed cookies.
- 52b0272: A module answers its contract as a Hono app is written: `new Api({ name, contract }).use(auth).get('/tests', handler)`, joined with `defineApp().use(module)`. There is no server any more: `defineServer`, `.macro`, `server.routes()`, `Routes` and `defineModule` are gone.
  
  - Middleware replaces macros. `middleware(fn)` adds what `fn` returns to the handler's input, typed, or refuses by throwing; `wrap((input, next) => …)` is around what comes after it. `.use(m)` reaches the routes written after it, before the request's parts are checked; a route's own middleware, given before its handler (`.post(path, m, handler)`), runs once they are, typed by them.
  - `timeout(ms)` and `cacheControl(value)` are middleware. `rateLimiter({ store, refusal })` says once where requests are counted, and gives `rateLimit(limits)`, a middleware; limits of one `name` count together wherever they run, which replaces `every`.
  - What every module answers with (`common`, `refusalOf`, `translate`, `problem`, `limits`, `keepAliveMs`) is said once to `defineApp`; a module gives its own in `new Api({ … })` where it differs. `ServerOptions` is `ApiOptions`.
  - A route of a path outside the contract, or a second route of one operation, throws as it is written; an operation without a route, as the app joins the module.
  - The contracts' joined type `Api` is `ApiContracts`, and its init `ContractsInit`: `Api` is the module.
  - A module without routes is any object with a name (`{ name, start, stop, around }`).
- c4309e3: A contract says what both sides know, and no more: `meta` and `defineMeta` are gone. Breaking:
  
  - **No `meta`.** An operation has no `meta`, an `Entry` none, and `defineMeta`, `Definers`, `KnownMeta` and `Meta`
    are no longer exported. What a route runs on the server (who may call, the roles it needs, a rate) is said at the
    route, by its server's macros: `.get('/health', { auth: false }, handler)`, not `meta: { public: true }`.
  - **`defineApp()` takes no type argument,** and its hooks no `entry.meta`: `App`, `Module`, `AppHooks` and the hook
    events are no longer generic. A hook's rule reads the operation's address, method or path; a rule of one route is a
    macro.
- f2c31c8: A path is matched segment by segment from the left, an exact segment before a param at each, however many params follow. Two modules may now have paths of one shape when a param's schema refuses the other's exact segment (`/users/:user` of a UUID and `/users/export`); only paths that may truly be one address refuse to join.
- 41f1f23: A server and its macros replace the context, and a route says what it runs: who may call, a time limit, a cache, its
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
- f6b0d7f: Two names are no longer exported, as no app uses them:
  
  - `Answers`, the type of an operation's `response`: an app's declarations don't need it.
  - `fieldsOf`, which the server makes a 400's `fields` with: code that checks before the API does builds its own.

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
