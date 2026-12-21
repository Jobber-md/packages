# @jobber-space/api

An HTTP API described a resource at a time: each operation's method and full path, the schemas of what it takes, and
every answer it gives by status. A success is its body; an error is its code, which is also the key of its text in the
app's languages. The server answers by the contracts, a module a contract, with what its middleware adds; the client calls by method and path and
gives each result as plain data, or throws where the app asks it to. Schemas are
[Standard Schema](https://standardschema.dev): zod, valibot, arktype. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL; the other packages of the kit don't
need it.

```sh
pnpm add @jobber-space/api
```

| Entry                      | What it is                                                                              |
| -------------------------- | --------------------------------------------------------------------------------------- |
| `@jobber-space/api`        | `defineContract`, `defineContracts` and the bodies: `bytes()`, `stream()`               |
| `@jobber-space/api/client` | `defineClient`, `createHref`, `ApiError`, and `subscribe` to a stream                   |
| `@jobber-space/api/server` | `middleware`, `wrap`, `rateLimiter`: what runs before a handler; refusals, helpers      |
| `@jobber-space/api/app`    | `Api`, `defineApp`: a module of a contract, an app of modules; `cors`, `health`         |
| `@jobber-space/api/node`   | `serve`, `requestListener`: an app on `node:http`, behind its proxies, stopped in order |

The contract and the client run in a browser and on Node. The server's side (`/server`, `/app`, `/node`) runs on Node
alone, not in a browser and not on an edge runtime; its handlers still get the web's `Request`, and `app.fetch` answers
one with a `Response`, so a test needs no network and a framework on Node can call it.

## A contract

A resource's operations are a list, in a file of their own:

```ts
import * as z from 'zod';

import { defineContract } from '@jobber-space/api';

const Flow = z.object({ id: z.string(), name: z.string() });

export const flows = defineContract([
  {
    method: 'GET',
    path: '/flows',
    query: z.object({ page: z.coerce.number<number>().optional() }),
    response: { 200: z.array(Flow), 403: 'flows.list.forbidden' },
  },
  {
    method: 'POST',
    path: '/flows/:flow/publish',
    params: z.object({ flow: z.uuid() }),
    body: z.object({ note: z.string().optional() }),
    response: {
      200: Flow,
      202: null,
      403: 'flows.publish.forbidden',
      409: ['flows.publish.empty', 'flows.closed'],
    },
  },
]);
```

The API is every contract, and the errors any operation may answer without naming them:

```ts
import { defineContracts } from '@jobber-space/api';

export const api = defineContracts([flows, people, health], {
  common: { 400: 'errors.validation', 401: 'errors.session-required', 409: 'errors.stale' },
});
```

An operation's codes at a status add to the common ones there: `409: ['flows.publish.empty', 'flows.closed']` above
answers `errors.stale` too. A code named twice is one code.

The codes of the statuses no operation names (an address that isn't there, a body too large, a bug) are the app's:
`defineApp({ statusCodes })`, in "An app of modules".

An operation:

| Field      | What it is                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------------- |
| `method`   | `GET`, `POST`, `PUT`, `PATCH` or `DELETE`.                                                                      |
| `path`     | Absolute and whole; a `:name` is a segment: `/flows/:flow`. The same text in the route and in the call.         |
| `params`   | A schema of all the path's params; without it each is a string, as the path gives it.                           |
| `query`    | A schema of the query. Its values come as strings: coerce what isn't one, `z.coerce.number<number>()`.          |
| `headers`  | A schema of the operation's own headers, lowercase.                                                             |
| `body`     | A schema of the JSON body, or `formData()` for an upload: read whole, or as it comes ("An upload as it comes"). |
| `response` | By status. A success: a schema, `null` (no body), `bytes()` or `stream({ … })`. An error: its code, or several. |

A contract says what both sides know: the address, what it takes, what it answers. What a route runs on the server
(who may call, the roles it needs, a rate) is said at the route, by middleware ("Middleware"): it never reaches a
page.

An error's code names why it was refused, and its text says it in the caller's language: "You can't publish flows",
not "Forbidden". Two operations may share a code (`flows.not-found`); a status refused for several reasons lists them.
A path that isn't absolute, two operations at one address, a success (2xx) that answers codes or an error that answers
a body throw as the contract is made.

## The server

A module answers its contract, as a Hono app is written: `new Api({ name, contract })`, its middleware with `.use`, and
each operation's route by its method and full path. A route file knows the dozen paths of its resource, not the API's
hundreds. Middleware runs before a handler: it adds to what the handler gets (who is asking), refuses a request (a rate
over its limit), or wraps the answer (a time limit). The app (`@jobber-space/api/app`) joins the modules and says once
what every one answers with.

```ts
import { Api } from '@jobber-space/api/app';
import { duty, middleware, rateLimiter, Refusal, timeout } from '@jobber-space/api/server';
import type { MiddlewareInput } from '@jobber-space/api/server';

// Who is asking, and what they may do. A handler that never asks `access` is a bug, answered 500.
export const auth = middleware(async ({ request }) => {
  const session = await sessionOf(request);

  // A refusal's headers go with its answer.
  if (!session) throw new Refusal({ status: 401, headers: { 'www-authenticate': 'Bearer' } });

  return { session, access: new Access(session, duty(request, 'access')) };
});

// A role a route asks for, once someone is signed in: it names what it needs of the input.
export const role = (name: Role) =>
  middleware(({ session }: MiddlewareInput & { session: Session }) => {
    if (!session.roles.includes(name)) throw new Refusal({ status: 403 });
  });

export const rateLimit = rateLimiter({ store: redisStore });

export const flowsModule = new Api({ name: 'flows', contract: flowContract })
  .use(timeout(30_000))
  .use(auth)
  .get('/flows', async ({ query, access, fail, response }) => {
    if (!access.can('flows.read')) return fail(403, 'flows.list.forbidden');

    return response(200, await listFlows(query.page));
  })
  .post(
    '/flows/:flow/publish',
    role('editor'),
    async ({ params, body, access, fail, response }) => {
      if (!access.can('flows.publish')) return fail(403, 'flows.publish.forbidden');

      return response(200, await publish(params.flow, body.note));
    },
  );

// Open to anyone: no `auth` before its route.
export const authModule = new Api({ name: 'auth', contract: authContract }).post(
  '/auth/sign-in',
  rateLimit([
    { limit: 200, windowMs: millisecondsOf({ minutes: 1 }) },
    // By the account the body names too, once it passed its schema.
    {
      limit: 10,
      windowMs: millisecondsOf({ minutes: 15 }),
      key: ({ body }) => body.email.toLowerCase(),
    },
  ]),
  async ({ body, response }) => response(204, await signIn(body)),
);
```

Every request has an id: the caller's `x-request-id` when it fits (visible ASCII, at most 128 characters), a new one
when not. It goes back on every answer, where the client reads it, and the hooks and handlers have it, with the
connection, from `exchangeOf(request)`: `{ id, ip, host }`.

A handler gets what its middleware adds, the request's parts once they passed their schemas (`params`, `query`, `headers`, `body`),
the `request` itself, the answer's `responseHeaders`, and two answers:

- `response(status, body)`: a success its operation declares, the body as the status's schema takes it. It is checked
  as it leaves, and the schema's output is what is sent: what the schema doesn't name (a password's hash) never leaves.
  A stream of events is an `AsyncIterable` of `{ event, data }`; a file a `Blob`, a stream of bytes or a string.
- `fail(status, code)`: an error its operation declares, with one of its codes. It throws, so write `return fail(…)`.

A `Refusal` without a code, as the `auth` middleware's 401 above, takes its operation's one code at that status, a `common` one
too; at a status of no code or of several, it is undeclared. A `Refusal`, or an error that extends it, needs no
`refusalOf`; its `headers` go with its answer.

A JSON body is read only when its `Content-Type` is JSON (`application/json`, or a type over it, `…+json`); another
type is a 415. None at all is `undefined`, for its schema to judge: a body a caller may leave out says so in its schema
(`.default({})`, `.optional()`), and the client's types say it too. A key that reaches a prototype (`__proto__`, a
`constructor` with a `prototype`), at any depth, is a 400.

What the server answers by itself:

| When                                                                   | Answer                                                               |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------- |
| A query, header or body its schema refuses                             | 400: the common code, each field's text by path, the first as detail |
| A param its schema refuses                                             | 404, as an address no operation has, not an operation's code         |
| A body over its limit (`limits`: JSON 1 MiB, an upload 10 MiB)         | 413, the status's code, counted as it is read, before the handler    |
| A JSON body of another type (`text/plain`, a form)                     | 415: never read as JSON, so another site's form can't post it        |
| A JSON body with a key that reaches a prototype (`__proto__`)          | 400, the key's path                                                  |
| An error thrown deep in the work (`refusalOf` makes it one)            | its status, its code's text                                          |
| A refusal its operation doesn't declare                                | its status and code, the status's text, and a report                 |
| An answer the contract doesn't allow, or an error that isn't a refusal | 500, and a report                                                    |
| An address no operation has                                            | 404                                                                  |
| An address by a method it doesn't have                                 | 405, with `Allow`                                                    |
| A `HEAD` of a GET                                                      | the GET's status and headers, no body                                |

Every error is a problem of [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457), `application/problem+json`:

```json
{
  "type": "about:blank",
  "title": "Conflict",
  "status": 409,
  "detail": "The flow is closed since May",
  "code": "flows.closed"
}
```

`detail` is the code's text in the caller's language: a 400's fields too, each issue's message a key of `translate`
with the issue as its values. `code`, and for a 400 `fields` (each field's texts by dotted path)
and `details` (the issues), are its extension members. A problem is `about:blank`, titled by its status; the server's
`problem` gives it back as the app wants it: a `type` that links to a page about the code, a `title` in the caller's
language, an `instance`, members of its own. Without `translate` a key is its own text: an API in one language may name
its errors by their text.

A route throws as it is written when its path isn't in the module's contract, when its operation has a route already,
or when it doesn't end with its handler; the types refuse a path outside the contract too. A module throws as it joins
its app when an operation of its contract has no route. A report (a refusal not declared, an answer not allowed, a bug)
goes to the app's `.on('report')`.

### Middleware

Middleware runs in the order it is written, as Hono's does:

- **`.use(m)` reaches the routes written after it,** not those before: a route open to anyone is written before
  `.use(auth)`. A module's middleware runs before the request's parts are checked, so who asks is known before what they
  sent: a 401 before a 400.
- **A route's own middleware** is given before its handler, up to three (`.post(path, role('editor'), handler)`), and
  runs once the parts passed their schemas: its input has `params`, `query`, `headers` and `body`, typed by the route.
- **`middleware(fn)`** adds what `fn` returns to the input of what comes after it, the handler's too, typed; it refuses
  by throwing a `Refusal`, answered as its operation declares. A middleware that reads what another adds names it in
  its parameter's type (`MiddlewareInput & { session: Session }`): `.use` before that one is a type error.
- **`wrap((input, next) => …)`** is around everything after it, and answers by calling `next`, or by itself. A refusal
  after it comes back from `next()` as its answer: a cache rule or a log sees every response.

`MiddlewareInput` is what every middleware gets: the `request`, its operation's `entry`, and the answer's
`responseHeaders`.

| Middleware                              | What it does                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------- |
| `timeout(ms)`                           | A 504 by its status's code once the operation takes longer; the handler goes on |
| `cacheControl(value)`                   | A `Cache-Control` on a success whose handler set none; a refusal is never kept  |
| `rateLimiter({ store, refusal })(list)` | Counts each limit of the list; over one, a 429                                  |

**`rateLimiter`** says once where requests are counted: `memoryStore()` for one process (the default), the app's own (a
database, Redis) for several, through `hit(key, { limit, windowMs, blockMs })`. What it gives, `rateLimit(limits)`, is a
middleware. A limit is `{ limit, windowMs, blockMs?, key?, name? }`: without `key` it counts by the caller's address
(the adapter's, `fetch(request, { ip })`, keyed as one caller: IPv4 inside IPv6 as IPv4, IPv6 by its /64); with it, by
what `key` reads of the input, and a `key` that gives `undefined` doesn't count the request. At a route, `key` reads the
route's checked parts (`({ body }) => body.email`); at a module, what the middleware before it added (`({ session }) =>
session.id`). `limit` may be read of the input too: a caller's own rate. Each route counts a limit on its own, by its
address and the limit's place; limits of one `name` count together wherever they run, a caller's whole rate:
`.use(rateLimit([{ name: 'all', limit: 600, windowMs: 60_000, key: ({ session }) => session.id }]))`. A request over a
limit is a 429, its `Retry-After`, and `{ limit, retryAfter }` for its text; `refusal({ limit, retryAfter, availableAt
})` says its values and details instead: when the caller may ask again, for a page that counts down. A limit with
`blockMs` refuses the caller that went over it for that long at least (until its window ends, if it ends later), and
counts nothing meanwhile. Every answer of a request it counted tells the caller where it stands by the limit nearest:
`RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` (seconds).

### An upload as it comes

`formData()` reads the upload whole, within `limits.form`, and the handler gets a `FormData`. A file too large to hold
in memory is read as it comes: `formData({ stream: true, fileSize })`. The handler gets the parts in the order they were
sent, each file a stream it writes where it wants (a disk, a bucket), and the server reads the body only as far as the
handler does. The client sends a `FormData` either way.

```ts
// The contract: a file of at most 25 MiB, one by default (`files`).
{ method: 'POST', path: '/imports', body: formData({ stream: true, fileSize: 25 * MiB }), response: { 201: Import } }

// The route: a field is `{ kind: 'field', name, value }`, a file `{ kind: 'file', name, filename, type, stream }`.
.post('/imports', async ({ body, response }) => {
  const fields: Record<string, string> = {};
  let file: string | undefined;

  for await (const part of body) {
    if (part.kind === 'field') fields[part.name] = part.value;
    else file = await storage.save(part.stream, safeName(part.filename));
  }

  return response(201, await startImport(fields, file));
})
```

| What                                                 | Its limit             | Past it                           |
| ---------------------------------------------------- | --------------------- | --------------------------------- |
| A file's bytes                                       | `fileSize`            | 413: the file's stream fails      |
| How many files                                       | `files`, 1 by default | 413, as the one more is asked for |
| All the rest, held in memory: fields, parts' headers | `limits.form`, 10 MiB | 413, as the part is asked for     |
| A `Content-Length` over `files × fileSize + form`    |                       | 413, before the handler           |
| A body that isn't multipart, or ends before its end  |                       | 400                               |

A 413 is the status's code, as any body over its limit. Once the body broke a limit or isn't a form, the answer is that
refusal whatever the handler made of it: what it wrote of a file it removes itself (`finally`).

A file is read before the next part: a file the handler asks past is read past (and still counted), and its stream
fails. A file it keeps as it leaves the loop is still read. Once the handler answers, the rest of the body is left
unread, and a file still open fails. A urlencoded form is its fields alone.

### Helpers

What a handler answers with, and what it must do, from `@jobber-space/api/server`:

```ts
// A stream of events from a callback: started at the first read, stopped once the client leaves.
.get('/answers/:answer', ({ response }) =>
  response(200, events((emit, signal, end) => {
    model.answer({ signal, onToken: (text) => emit('token', { text }), onDone: () => end() });
  })))

// A file: its type is its Blob's, its name any language's (RFC 6266's `filename*`).
.get('/invoices/:invoice', ({ response, responseHeaders }) => {
  responseHeaders.set('content-disposition', contentDisposition('Счёт 42.pdf'));
  return response(200, new Blob([pdf], { type: 'application/pdf' }));
})
```

- **`events(source)`** is the `AsyncIterable` a stream answers with, from a callback. `source(emit, signal, end)`
  emits events by the contract's names; it ends with `end()`, `end(error)`, or the promise it returns. A function it
  returns keeps the stream open until the client leaves, and is called then: an `unsubscribe`. Events wait in order
  until they are sent.
- **`contentDisposition(filename, inline?)`** is the `Content-Disposition` of a file: its name in plain ASCII, and in
  UTF-8 as `filename*` when it isn't one. A `bytes()` answer's type is a `Content-Type` the handler set, its `Blob`'s
  own, or `application/octet-stream`.
- **`duty(request, name)`** is what a handler must do before it succeeds. The app's own object takes it and calls
  `done()` where the work is done: asking for access, not reading the object. A success with a duty of its request not
  done is a 500 and an `error` report: a programming error, never a request that passes unchecked. A refusal owes none;
  a middleware gives the duty only where it is due: a route it doesn't run at owes none.

  ```ts
  const auth = middleware(({ request }) => ({ access: new Access(duty(request, 'access')) }));
  ```

  `owe()` owes it again once done: a check that passed, then another asked for since (a permission checked once its
  record is loaded). The object that holds the duty calls both, however deep in the app's code its check is.

### A cookie

A cookie is defined once, its name and attributes, and read of a request, set and cleared on an answer's headers, in a
handler or a middleware. A clear carries the attributes of the set, so the browser clears the cookie that was set:

```ts
export const sessionCookie = defineCookie('session', {
  maxAge: 30 * 24 * 60 * 60, // seconds, as Max-Age
  prefix: 'host', // __Host-session: over HTTPS, this host alone, at /
  secrets: [env.COOKIE_SECRET, env.COOKIE_SECRET_BEFORE],
});

const auth = middleware(async ({ request, responseHeaders }) => {
  const session = await sessions.find(await sessionCookie.read(request));

  if (!session) {
    sessionCookie.clear(responseHeaders); // goes with the 401
    throw new Refusal({ status: 401 });
  }

  return { session };
});

new Api({ name: 'sessions', contract: sessionContract })
  // Before `auth`: open to anyone.
  .post('/sign-in', async ({ body, responseHeaders, response }) => {
    await sessionCookie.set(responseHeaders, await signIn(body));
    return response(204);
  })
  .use(auth)
  .get('/me', ({ session, response }) => response(200, session.person));
```

- **Safe unless said otherwise:** `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, and no `Max-Age` (until the browser
  is closed). Most browsers take a `Secure` cookie from `http://localhost`; an app that serves another plain HTTP host
  in development says `secure: false` there.
- **What a browser would refuse is thrown as it is defined:** a name that isn't a token, a `path` or `domain` with a
  `;`, `sameSite: 'none'` without `secure`, a prefix its attributes break. A value over 4096 bytes, which a browser drops
  without a word, is thrown as it is set.
- **A value is a string,** encoded as it is set and decoded as it is read; `read` gives `undefined` for none. An app
  writes what it keeps in it (an id, a JSON) and checks it as it reads it.
- **An answer has one `Set-Cookie` of a cookie,** the last one written: a clear, then a set, sends the set.
- **`secrets` sign the value** (HMAC-SHA-256 of Web Crypto, the cookie's name signed with it): a value the server
  didn't set, or a value of another cookie, reads as `undefined`. The first secret signs and every one checks: a new
  key goes first, the old ones after it until the cookies they signed have expired. A `null` after them lets an
  unsigned value through, while an app moves to signed cookies; a signature that doesn't check never does. A signature
  hides nothing: the browser reads the value.
- **A server that renders a page** passes its cookies on to the API and back with the client's `cookies` ("The
  client").

## An app of modules

An app of several parts (its resources, an extension's) is an app of modules. The app owns the process's life and the
request; each module is what it starts, stops and wraps every request in, and an `Api`, the contract it answers.

```ts
import { cors, defineApp, health } from '@jobber-space/api/app';
import type { Module } from '@jobber-space/api/app';

// A module without routes: any object with a name.
const database: Module = {
  name: 'database',
  start: () => db.connect(),
  stop: () => db.close(),
  around: (request, next) => storage.run(new Map(), next),
};

const app = defineApp({
  prefix: '/api',
  statusCodes: { 404: 'errors.not-found', 413: 'errors.too-large' },
  // The errors any operation may answer, as the client's contracts say them.
  common: api.common,
  // An app's own error as a refusal, with headers of its own: a `Retry-After`.
  refusalOf: (error, request, entry) =>
    error instanceof DomainError ? { status: error.status, code: error.code } : null,
  translate: (key, request, values) => t(languageOf(request), key, values),
  // Every problem before it is sent, and the answer's headers: a page about the code, a language.
  problem: (problem, request, entry, headers) => {
    headers.set('content-language', languageOf(request));

    return { ...problem, traceId: exchangeOf(request).id };
  },
  limits: { json: 100 * 1024, form: 20 * 1024 * 1024 },
})
  .use(cors({ origin: 'https://app.example.com', credentials: true }))
  .use(health())
  .on('response', ({ id, request, response, ms }) =>
    log.info({ id, path: new URL(request.url).pathname, status: response.status, ms }),
  )
  .on('report', ({ id, report }) => log.warn({ id, ...report }))
  .use(database)
  .use(flowsModule)
  .use(authModule)
  .use(billing(database)); // a module that needs another is made with it

// On Node: the app started, a server listening, both stopped on SIGTERM (On Node, below).
await serve(app, { port: 3000, trustProxy: ['private'] });
```

- **One request, one path,** in this order:
  1. its id, the caller's when it fits, and its connection (`app.fetch(request, { ip, host })`);
  2. its operation, from one router of every module's routes, before anything runs: the hooks know it as `entry`.
     The path is matched segment by segment from the left, an exact segment before a param at each, however many
     params follow (`/flows/drafts/:draft` before `/flows/:flow/steps`); a route the rest doesn't match is passed by
     for the next;
  3. every module's `around` and hook, in the order of `use`;
  4. the operation: its module's middleware written before its route, the request's parts by their schemas, the
     route's own middleware, the handler, its duties, the answer by its status's schema; or the app's own 405 (with
     `Allow`) or 404;
  5. back out through each `around` and `response` hook, and every answer carries the id and
     `X-Content-Type-Options: nosniff`.
- **What the app says once.** `common`, `refusalOf`, `translate`, `problem`, `limits` and `keepAliveMs` are every
  module's, unless it gives its own (`new Api({ name, contract, problem })`). The prefix, `requestIdHeader` and `statusCodes` are the app's alone. `statusCodes` are the codes of the
  statuses no operation names: an address no module has, a body too large, a bug, `app.refuse(error, request)` for the
  adapter's own. A status without one is `http-<status>`. `prefix: '/api'` serves `/api/flows`, never `/apix/flows`.
  A path outside it that no module answers is the app's 404; a page's plain 404 is a `request` hook's, which knows the
  prefix as the app does.
- **An adapter** gives the app what `Request` doesn't carry, the caller's address and host, as it trusts them (a proxy's
  `X-Forwarded-For` only from the proxy): `app.fetch(request, { ip, host })`. What the adapter refuses itself, before
  the app (a body larger than it takes), it answers as the app would: `app.refuse(new Refusal({ status: 413 }),
  request)`, through every module's `around` and hook (CORS, a request's storage), to no operation.
- **A path is one module's.** Two modules with paths that may be one address throw as the second joins, by any
  method: `/bills/:bill` and `/bills/:id`, or `/users/:user` and `/users/export` while the param's schema takes
  `export`. Where a param's schema refuses the other's exact segment (`/users/:user` of a UUID), they are two addresses,
  and each module keeps its own; a schema that validates asynchronously can't tell, so its paths may be one. Two
  modules of one name throw too, and so does a module added after the app started.
- **Start and stop.** `start()` starts the modules in the order of `use`; one that fails stops those started, in
  reverse, and its error is thrown. `drain()` runs every started module's `drain` at once, as the server takes no more
  requests, beside those under way: a worker that takes no more jobs and finishes its own. `stop()` drains, unless the
  app was, then stops the modules in reverse. Each `drain` and `stop` has its `stopMs` (the app's, 10 s by default):
  one that fails or takes too long keeps no other from going on, and their errors are thrown together after.
- **A module is any object with a name**: `start`, `drain`, `stop`, `stopMs` and `around` are each optional. `around(request,
  next, app)` answers by calling `next`, or by itself; `app.status` is where the app is in its life (`idle`, `starting`,
  `running`, `stopping`, `stopped`).

### Hooks

`.on(event, hook)` is a module at its place in the chain, written as one function. `error` and `report` are the app's
alone: they see every unexpected error, and every report, of a request, wherever they are hooked. Every event has the
request, its `id`, its connection, and its operation as `entry`: its address, method and path. A rule of one route is a
middleware of its module; a hook's rule is the whole app's.

```ts
app.on('request', ({ entry, request, fail }) => {
  if (entry?.path.startsWith('/admin/') && !isStaff(request)) {
    return fail(403, 'errors.staff-only');
  }
});
```

```ts
app
  .use(core)
  .on('request', ({ request, id, ip }) => log.info({ id, ip, path: new URL(request.url).pathname }))
  .on('response', ({ id, response, ms }) => metrics.observe(response.status, ms))
  .on('error', ({ error, id }) => tracker.capture(error, { id }))
  .use(billing(core));
```

A `request` or `response` hook answers by returning a `Response`, or refuses by its code with `fail`, as a handler does:

```ts
app.on('request', ({ fail }) => {
  if (maintenance.on) {
    return fail(503, 'errors.maintenance', { values: { time: maintenance.until } });
  }
});
```

A hook's refusal is the app's own: no contract declares its code, and the app's `translate` gives its text. Anything
else a hook returns is no answer, so a `cache.set(…)` returned by chance changes nothing. To wrap what comes after it
(a time, a request's storage, a `finally`), a module has its `around`.

| Hook       | When                                                    | What it gives                                        |
| ---------- | ------------------------------------------------------- | ---------------------------------------------------- |
| `request`  | before the modules after it                             | a `Response` or `fail(…)`: the answer, they see none |
| `response` | once the modules after it answered, with `ms`           | a `Response` or `fail(…)`: it replaces theirs        |
| `error`    | an error of a handler, a middleware or an `around`      | nothing: the answer is the app's 500                 |
| `report`   | a refusal not declared, an answer not allowed, a bug    | nothing: the answer is made                          |
| `start`    | as a module's `start`, at its place                     | —                                                    |
| `drain`    | as a module's `drain`, beside the others                | —                                                    |
| `stop`     | as a module's `stop`, at its place in the reverse order | —                                                    |

What a module's middleware adds (who is asking) stays inside the module: its middleware and its handlers. A hook sees
the operation, not a route's middleware.

### Built-in modules

| Module            | What it does                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| `cors(options)`   | Answers a preflight, marks each answer to an origin that may call (`origin`, `credentials`, `methods`, `expose`).     |
| `health(options)` | `/health` while the process runs; `/ready` 200 while the app runs, 503 before and while it stops. Outside the prefix. |

## On Node

`@jobber-space/api/node` puts an app on `node:http`, as `@hono/node-server` puts Hono's: each request made the web's,
each answer written back as it comes.

```ts
import { serve } from '@jobber-space/api/node';

const server = await serve(app, { port: 3000, trustProxy: ['private'] });
```

- **`serve(app, options)`** starts the app, then listens; a port it can't take stops the app and throws. It returns
  `{ server, port, stop }`: `port` is the one it took for `port: 0`.
- **The caller** goes to the app as `{ ip, host }`. `trustProxy` lists the proxies whose `X-Forwarded-For`, `-Host` and
  `-Proto` count: addresses, subnets (`10.0.0.0/8`), and `private` for loopback and the private networks; or a function
  of a proxy's address. The address is the first one, walking back from the socket, that isn't a trusted proxy. The
  host is given without its port. Without `trustProxy`, the socket's address and the request's `Host`.
- **Stop.** `SIGINT` and `SIGTERM` (`signals`, `false` for none) stop it, then end the process by that signal, as its
  supervisor expects (143 for `SIGTERM`); a second signal ends it at once. `stop()` takes no more requests and closes
  each idle connection, ends every open stream of events (its client reconnects elsewhere), drains the app while it
  waits up to `drainMs` (10 s) for the requests under way, then stops the app.
- **A client that leaves** aborts its request's `signal` and cancels its answer's body: a stream's source stops.
- **A body cut at its limit** is a 413 on a connection that lives: what is left of it is read past, and the next request
  comes.
- **The request is the web's, made as it is asked for.** Its address, method, headers and JSON body are read from Node's
  own, and the rest of a `Request` is there once something reads it. One limit: the platform's own constructor doesn't
  take it, so `new Request(request)` and `fetch(request)` throw. A request handed on is `request.clone()`, or
  `new Request(url, request)` for another address.
- **A JSON answer** is written at once, with its `Content-Length`; so are a file's bytes, not copied: don't change them
  after. A `Blob` has its size too.
- **A file of the disk** is an answer as it is, `response(200, createReadStream(path))`, or any `AsyncIterable` of bytes:
  read as the client takes it, and let go once the client leaves. An error before its first bytes (no such file) is a
  500; a later one cuts the answer, and both are reported. Its size is yours to say:
  `responseHeaders.set('content-length', String(size))`.
- **A stream of events** opens before its first event. A hook that only changes a header sets it on `response.headers`:
  a new `Response` of its body is sent too, through the web's stream, which costs more.
- **An answer's body is read once,** by its client. A hook or a middleware that wants it reads `response.clone()`: one
  that reads the answer itself, and gives none back, makes it a 500, with a report.
- **A server of the app's own** (HTTPS, a port it shares) takes `requestListener(app, { trustProxy })`; starting and
  stopping are then the app's.

`serve` takes any `{ fetch(request, connection), start?, drain?, stop? }`.

## The client

```ts
import { defineClient } from '@jobber-space/api/client';

const http = defineClient<typeof api>()({
  baseUrl: '/api',
  headers: () => ({ 'accept-language': document.documentElement.lang }),
  fallback: (failure) => ({ code: failure.kind, detail: unavailable }),
});

const result = await http.post('/flows/:flow/publish', { params: { flow }, body: { note } });

if (!result.ok) {
  return show(result.error.detail);
}

result.data.name;
```

The client is named by the API's type alone, `typeof api`, so a page's bundle carries no contract and no schema. The
API itself goes to a checking client only: `validate: api`, or `validate: dev ? api : undefined` to check in
development alone.

A call names its method and full path. `params`, `query`, `headers` and `body` are typed by the operation, and a part
with nothing required may be left out. The result is plain data, which a Server Action returns as it is:

| `ok` / `kind`        | When                                                                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ok: true`           | A 2xx: `status` and `data`, typed by the status. Nothing is `undefined`, a file a `Blob`.                                                            |
| `kind: 'refused'`    | A problem with a code: `status`, `error` with one of the status's codes, `requestId`. Without a `detail`, its `title`, or else its code, is one.     |
| `kind: 'unexpected'` | A status the operation doesn't declare, an error that isn't a problem (a proxy's page), or, on a checking client, a code the status doesn't declare. |
| `kind: 'network'`    | No response, or a body cut after its headers: `message`.                                                                                             |
| `kind: 'invalid'`    | On a checking client: a part (`params` … `body`, or `response`) its schema refused, `issues`.                                                        |

With `fallback`, every failure carries an `error`, the server's or the one it made, so a page reads one shape:
`result.error.detail`. Its type is what `fallback` returns: `(failure): Problem<AppCode> => …` gives every failure the
app's codes.

An app of several modules, each with its API, calls them all with one client:
`defineClient<JoinApis<[typeof core, typeof billing]>>()`. Each operation keeps its own API's common codes.

Where code expects a throw (a query function, a route's loader, an error boundary), a client with `throw: true` gives
the data of a success and throws an `ApiError` with the failure, after `onFailure`. Code that needs both makes two
clients of the same options:

```ts
const loud = defineClient<typeof api>()({ ...options, throw: true });

useQuery({ queryKey: ['flows'], queryFn: () => loud.get('/flows') }); // the list, or an ApiError
const result = await http.post('/flows/:flow/publish', { params: { flow }, body }); // a result
```

A thrown error loses what the types knew of its codes, and Next.js sends a Server Action's thrown error to the browser
as a digest alone, without its message or its failure: a form and a Server Action take the result.

| Option            | What it does                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `baseUrl`         | The API's root: `/api`, or `http://localhost:4000/api` on a server.                         |
| `headers`         | Headers for every request, asked per call; a call's own win.                                |
| `cookies`         | On a server: the page's cookies sent with every call, the API's handed back (below).        |
| `init`            | Merged into every `fetch`: `{ cache: 'no-store' }`. A call has its own `init` too.          |
| `fetch`           | Defaults to the global one.                                                                 |
| `validate`        | The API (`api`): requests are checked before they go, responses by their status.            |
| `requestIdHeader` | Defaults to `x-request-id`.                                                                 |
| `fallback`        | The error body of a failure the server sent none for.                                       |
| `onResponse`      | Every response, before its result. What it throws, the call does.                           |
| `onFailure`       | Every failure, before it is given, with its error body; what it throws replaces the result. |
| `throw`           | `true`: calls give a success's data and throw an `ApiError` for a failure.                  |

A call's headers are never required, in the types either, even those the operation's schema requires: the client's
`headers()` gives the usual ones (a tenant, a language), which the types of a call can't see. A checking client checks
them all, the client's and the call's, by the schema before the request goes, and gives one it lacks as `invalid`
(`part: 'headers'`); the server refuses it with a 400.

A browser sends a page's cookies and keeps what the API sets on its own (`init: { credentials: 'include' }` on another
origin, with `cors({ credentials: true })`). A server that renders the page calls the API for it, and passes them on
itself: `cookies.get()` gives the `Cookie` header of every call, and `cookies.set(cookie)` gets each cookie a response
sets, in order, before `onResponse`, read as a browser reads its `Set-Cookie`. The cookie's shape is the one a
framework sets, its value decoded, so in Next.js:

```ts
import { cookies } from 'next/headers';

export const http = defineClient<typeof api>()({
  baseUrl: 'http://localhost:4000/api',
  cookies: {
    get: async () => (await cookies()).toString(),
    set: async (cookie) => (await cookies()).set(cookie),
  },
});
```

A call's own `cookie` header wins over `get()`, which wins over the one `headers()` gives. What `set` throws is the
call's to throw: Next.js sets a cookie in a Server Action or a Route Handler alone, so a client a Server Component calls
with leaves `set` out, or one of its own does.

A call's types by its address, for a form's input, a loader's data or a Server Action's result:
`CallInputOf<typeof api, 'POST', '/flows/:flow/publish'>`, `ResultOf<typeof api, 'GET', '/flows'>` and
`DataOf<typeof api, 'GET', '/flows'>`, from `/client`.

Code that reads a problem outside a client (a proxy's route, a test) checks it with `ProblemSchema`, a Standard Schema
of no library, by its media type, `PROBLEM_MEDIA_TYPE`.

`http.href(path, input)` is the address of a GET, for a link to a file; `createHref<typeof api>('/api')` gives the same
function without a client.

## Tests and mocks

The client takes any `fetch`, and the app answers the web's `Request`, so a client over an app needs no network and no
function of its own: `fetch: (input, init) => app.fetch(new Request(input, init))`. The base URL is any absolute one.

**An app tested through its client.** Every call goes through the app's whole path (its hooks, a module's middleware,
the handler), and a checking client checks every answer by the contract.

```ts
const http = defineClient<typeof api>()({
  baseUrl: 'http://app.test/api',
  validate: api,
  fetch: (input, init) => app.fetch(new Request(input, init), { ip: '203.0.113.7' }),
});

await app.start();
const created = await http.post('/notes', { body: { text: 'Buy milk' } });
```

**A page against a mock.** A mock is an app of the contracts the page needs, on a port of its own: its handlers give
invented data, their answers checked by the same schemas. An address the mock doesn't have is its 404 (`http-404`).

```ts
const mock = defineApp({ common })
  .use(cors({ origin: 'http://localhost:3000' }))
  .use(
    new Api({ name: 'mock', contract: notes }).get('/notes/:note', ({ response }) =>
      response(200, { id: 'n1', text: 'Buy milk' }),
    ),
  );

await serve(mock, { port: 3001 });

// In the page:
const http = defineClient<typeof api>()({ baseUrl: 'http://localhost:3001' });
```

`test/recipes.test.ts` runs both, as they are written here.

## Server-sent events

An operation whose success is `stream({ … })` is a call like any other, with a handler per event. The result comes
when the stream ends: a success with nothing in it, since the events went to their handlers, or a failure as any call's;
a stream the network cut is a `network` failure after the events that came. A handler that throws stops no other
event: every event still goes to its handler, and the call rejects with the first error once the stream ends.

```ts
// Read once, to its end: an AI's reply to a message.
const result = await http.post('/chats/:chat/messages', {
  params: { chat },
  body: { text },
  events: { delta: (data) => append(data.text) },
});
```

A stream kept open is `subscribe` of `/client`: a page that keeps none open doesn't import it, so its bundle carries
none of it. It takes the client's address, `headers`, `init`, `fetch`, `onResponse` and `validate`, and returns the
function that closes it:

```ts
import { subscribe } from '@jobber-space/api/client';

const close = subscribe(http, '/companies/:company/events', {
  params: { company },
  events: { campaign: (data) => update(data) },
});
```

An app's own function over it names a stream by the API's type: `StreamPathOf<typeof api>` is the paths of its
streams, and `SubscribeInputOf<typeof api, Path>` what `subscribe` takes for one, both from `/client`.

```ts
import type { StreamPathOf, SubscribeInputOf } from '@jobber-space/api/client';

export function openEvents<Path extends StreamPathOf<typeof api>>(
  path: Path,
  input: SubscribeInputOf<typeof api, Path> & { readonly enabled: boolean },
): () => void {
  return input.enabled ? subscribe(http, path, input) : () => {};
}
```

A subscription is reopened after 3 s, doubling up to a minute, with the server's `retry:` and `Retry-After`
honoured and `Last-Event-ID` sent back; so is a success that isn't `text/event-stream` (a proxy's page). A 4xx other
than 408 and 429, a 204 (the server's "nothing to follow"), or a request a checking client refuses, closes it. The
server sends a comment every 25 s (`keepAliveMs`), so a stream without a byte for a minute, or a request without an
answer, is reopened; in a tab hidden for a minute it is closed until the tab is shown.
`reopen: { firstMs, lastMs, idleMs, hiddenMs }` changes each of them. With `validate`, each event's data passes its
schema or is dropped; the server drops one its schema refuses, and reports it. Once closed, no event is handed on, not
even one already read. A handler that throws stops no other event either: the error goes to `onError`, or without it
is reported as an event listener's (`reportError` in a browser, an uncaught error where there is none); so does what
the client's `headers`, `fetch` or `onResponse` throws, and the stream is tried again.

## License

MIT
