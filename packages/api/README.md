# @jobber-space/api

An HTTP API described a resource at a time: each operation's method and full path, the schemas of what it takes, and
every answer it gives by status. A success is its body; an error is its code, which is also the key of its text in the
app's languages. The server answers by the contracts, with what its macros add; the client calls by method and path and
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
| `@jobber-space/api/server` | `defineServer`: a server over its API, its macros and its routes                        |
| `@jobber-space/api/app`    | `defineApp`, `defineModule`: an app of modules, their start and stop; `cors`, `health`  |
| `@jobber-space/api/node`   | `serve`, `requestListener`: an app on `node:http`, behind its proxies, stopped in order |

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
(who may call, the roles it needs, a rate) is said at the route, by its server's macros ("Macros"): it never reaches a
page.

An error's code names why it was refused, and its text says it in the caller's language: "You can't publish flows",
not "Forbidden". Two operations may share a code (`flows.not-found`); a status refused for several reasons lists them.
A path that isn't absolute, two operations at one address, a success (2xx) that answers codes or an error that answers
a body throw as the contract is made.

## The server

A server is said once, over its API: its options, and its macros, what a route may run before its handler. A macro
adds to what the handler gets (who is asking), refuses a request (a rate over its limit), or wraps the answer (a time
limit). The routes are written a resource at a time, against its contract alone, so a route file knows the dozen paths
of its resource, not the API's hundreds. A module of the app (`@jobber-space/api/app`) serves them.

```ts
import {
  defineServer,
  duty,
  exchangeOf,
  rateLimit,
  Refusal,
  timeout,
} from '@jobber-space/api/server';

export const server = defineServer(api, {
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
  // Who is asking, and what they may do: on for every route, unless it says `auth: false`. A
  // handler that never asks `access` is a bug, answered 500.
  .macro('auth', {
    default: true,
    derive: async (_on: boolean, { request }) => {
      const session = await sessionOf(request);

      // A refusal's headers go with its answer.
      if (!session) throw new Refusal({ status: 401, headers: { 'www-authenticate': 'Bearer' } });

      return { session, access: new Access(session, duty(request, 'access')) };
    },
  })
  // A role a route asks for, once someone is signed in: `{ role: 'admin' }`.
  .macro('role', {
    needs: ['auth'],
    beforeHandle: (role: Role, { session }) => {
      if (!session.roles.includes(role)) throw new Refusal({ status: 403 });
    },
  })
  .macro('rateLimit', rateLimit({ store: redisStore }))
  .macro('timeoutMs', timeout({ default: 30_000 }));

export const flowRoutes = server
  .routes(flows)
  .get('/flows', async ({ query, access, fail, response }) => {
    if (!access.can('flows.read')) return fail(403, 'flows.list.forbidden');

    return response(200, await listFlows(query.page));
  })
  .post(
    '/flows/:flow/publish',
    { role: 'editor', timeoutMs: 120_000 },
    async ({ params, body, access, fail, response }) => {
      if (!access.can('flows.publish')) return fail(403, 'flows.publish.forbidden');

      return response(200, await publish(params.flow, body.note));
    },
  );

export const authRoutes = server.routes(auth).post(
  '/auth/sign-in',
  {
    auth: false,
    rateLimit: [
      { limit: 200, windowMs: millisecondsOf({ minutes: 1 }) },
      // By the account the body names too, once it passed its schema.
      {
        limit: 10,
        windowMs: millisecondsOf({ minutes: 15 }),
        key: ({ body }) => body.email.toLowerCase(),
      },
    ],
  },
  async ({ body, response }) => response(204, await signIn(body)),
);

export const core = defineModule({
  name: 'core',
  server,
  routes: [flowRoutes, authRoutes, healthRoutes],
});
```

Every request has an id: the caller's `x-request-id` when it fits (visible ASCII, at most 128 characters), a new one
when not. It goes back on every answer, where the client reads it, and the hooks and handlers have it, with the
connection, from `exchangeOf(request)`: `{ id, ip, host }`.

A handler gets what its route's macros add, the request's parts once they passed their schemas (`params`, `query`, `headers`, `body`),
the `request` itself, the answer's `responseHeaders`, and two answers:

- `response(status, body)`: a success its operation declares, the body as the status's schema takes it. It is checked
  as it leaves, and the schema's output is what is sent: what the schema doesn't name (a password's hash) never leaves.
  A stream of events is an `AsyncIterable` of `{ event, data }`; a file a `Blob`, a stream of bytes or a string.
- `fail(status, code)`: an error its operation declares, with one of its codes. It throws, so write `return fail(…)`.

A `Refusal` without a code, as the `auth` macro's 401 above, takes its operation's one code at that status, a `common` one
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

A module throws as it joins its app when an operation has two routes, in it or in another module, or a route's
operation isn't in the API, or a route is another server's; `server.routes(contract)` takes only a contract the API was
joined from, in the types. The app doesn't start (nor answer) while an operation of a server has no route in any of
its modules.
A report (a refusal not declared, an answer not allowed, a bug) goes to the app's `.on('report')`.

### Macros

`.macro(name, init)` gives back a new server, with one more macro: a route turns it on by giving a value under its name,
`false` turns it off, and one with a `default` is on wherever a route says nothing. Each part of `init` is optional:

| Part           | When it runs, for a route it is on                                                        | What it gives                                 |
| -------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| `default`      | —                                                                                         | its value where a route says none             |
| `needs`        | —                                                                                         | the macros before it whose additions it reads |
| `derive`       | before the request's parts are checked, in the order of `.macro`                          | what it adds to the handler's input           |
| `beforeHandle` | once the parts passed their schemas, in the order of `.macro`                             | nothing: it refuses by throwing               |
| `around`       | around everything else, the first outermost: `(value, next, { request, entry, headers })` | the answer, `next()`'s or its own             |

`derive(value, input, at)` gets the request and what the macros before it added; `beforeHandle` gets the checked
parts too (`params`, `query`, `headers`, `body`). A macro reads another's additions only by naming it in `needs`: a
route that turns a needed macro off is a type error, and throws as its module joins. A route's options are typed by the
server: a name it has no macro of, a value of another type, a key of `rateLimit` that reads a field the body hasn't,
are type errors; so is a name given twice to `.macro`. A refusal of a macro is its operation's, answered as it
declares.

| Macro                                  | Its value at a route | What it does                                                                    |
| -------------------------------------- | -------------------- | ------------------------------------------------------------------------------- |
| `timeout({ default? })`                | milliseconds         | A 504 by its status's code once the operation takes longer; the handler goes on |
| `cacheControl()`                       | a `Cache-Control`    | Set on a success whose handler set none; a refusal is never kept                |
| `rateLimit({ store, refusal, every })` | its limits, a list   | Counts each limit once the request is checked; over one, a 429                  |

**`rateLimit`** counts requests in a store: `memoryStore()` for one process, the app's own (a database, Redis) for
several, through `hit(key, { limit, windowMs, blockMs })`. A limit is `{ limit, windowMs, blockMs?, key? }`: without
`key` it counts by the caller's address (the adapter's, `fetch(request, { ip })`, keyed as one caller: IPv4 inside IPv6
as IPv4, IPv6 by its /64); with it, by what `key` reads of the route's input, and a `key` that gives `undefined` doesn't
count the request. `limit` may be read of the input too: a caller's own rate. A request over a limit is a 429, its
`Retry-After`, and `{ limit, retryAfter }` for its text; `refusal({ limit, retryAfter, availableAt })` says its values
and details instead: when the caller may ask again, for a page that counts down. A limit with `blockMs` refuses the
caller that went over it for that long at least (until its window ends, if it ends later), and counts nothing
meanwhile. `every` are limits every route counts beside its own, unless it says `rateLimit: false`, read of what the
macros before it add: `rateLimit<{ caller?: Caller }>({ every: [{ limit: ({ caller }) => caller?.rate ?? 60, … }] })`.
Every answer of a request it counted tells the caller where it stands by the limit nearest: `RateLimit-Limit`,
`RateLimit-Remaining`, `RateLimit-Reset` (seconds). The limits and their numbers are the app's, written at its routes.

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
  a macro gives the duty only where it is due: a route that turns it off owes none.

  ```ts
  .macro('auth', {
    default: true,
    derive: (_on: boolean, { request }) => ({ access: new Access(duty(request, 'access')) }),
  })
  ```

  `owe()` owes it again once done: a check that passed, then another asked for since (a permission checked once its
  record is loaded). The object that holds the duty calls both, however deep in the app's code its check is.

### A cookie

A cookie is defined once, its name and attributes, and read of a request, set and cleared on an answer's headers, in a
handler or a macro. A clear carries the attributes of the set, so the browser clears the cookie that was set:

```ts
export const sessionCookie = defineCookie('session', {
  maxAge: 30 * 24 * 60 * 60, // seconds, as Max-Age
  prefix: 'host', // __Host-session: over HTTPS, this host alone, at /
  secrets: [env.COOKIE_SECRET, env.COOKIE_SECRET_BEFORE],
});

.macro('auth', {
  default: true,
  derive: async (_on: boolean, { request }, { headers }) => {
    const session = await sessions.find(await sessionCookie.read(request));

    if (!session) {
      sessionCookie.clear(headers); // goes with the 401
      throw new Refusal({ status: 401 });
    }

    return { session };
  },
})

.post('/sign-in', { auth: false }, async ({ body, responseHeaders, response }) => {
  await sessionCookie.set(responseHeaders, await signIn(body));
  return response(204);
})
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

An app of several parts (a core and its extensions, each with its API) is an app of modules. The app owns the process's
life and the request; each module is its API's server and routes, and what it starts, stops and wraps every request
in.

```ts
import { cors, defineApp, defineModule, health } from '@jobber-space/api/app';

export const core = defineModule({
  name: 'core',
  server: coreServer, // defineServer(coreApi, { refusalOf, … }).macro(…)
  routes: [flowRoutes, peopleRoutes],
  start: () => db.connect(),
  stop: () => db.close(),
  around: (request, next) => storage.run(new Map(), next),
});

const app = defineApp({
  prefix: '/api',
  statusCodes: { 404: 'errors.not-found', 413: 'errors.too-large' },
  translate,
  problem,
})
  .use(cors({ origin: 'https://app.example.com', credentials: true }))
  .use(health())
  .on('response', ({ id, request, response, ms }) =>
    log.info({ id, path: new URL(request.url).pathname, status: response.status, ms }),
  )
  .on('report', ({ id, report }) => log.warn({ id, ...report }))
  .use(core)
  .use(billing(core)); // a module that needs another is made with it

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
  4. the operation: its route's macros' `around`, their `derive`, the request's parts by their schemas, their
     `beforeHandle`, the handler, its duties, the answer by its status's schema; or the app's own 405 (with `Allow`) or 404;
  5. back out through each `around` and `response` hook, and every answer carries the id and
     `X-Content-Type-Options: nosniff`.
- **What the app says once.** `translate`, `problem`, `limits` and `keepAliveMs` are every module's, unless its server
  gives its own. The prefix, `requestIdHeader` and `statusCodes` are the app's alone. `statusCodes` are the codes of the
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
- **One server, several modules.** Modules may share a server, each with the routes of its part of the API: its macros,
  options and what they keep (a rate limit's counters) are said once for them all. The app checks, as it starts, that
  every operation of each server has its route in one of its modules, and no module starts while one has none.

  ```ts
  const server = defineServer(api, { refusalOf })
    .macro('auth', auth)
    .macro('rateLimit', rateLimit({ store }));

  const flows = defineModule({ name: 'flows', server, routes: [flowRoutes] });
  const people = defineModule({ name: 'people', server, routes: [personRoutes, roleRoutes] });

  defineApp({ prefix: '/api' }).use(flows).use(people);
  ```

- **A module is any object with a name**: `start`, `drain`, `stop`, `stopMs` and `around` are each optional. `around(request,
  next, app)` answers by calling `next`, or by itself; `app.status` is where the app is in its life (`idle`, `starting`,
  `running`, `stopping`, `stopped`).

### Hooks

`.on(event, hook)` is a module at its place in the chain, written as one function. `error` and `report` are the app's
alone: they see every unexpected error, and every report, of a request, wherever they are hooked. Every event has the
request, its `id`, its connection, and its operation as `entry`: its address, method and path. A rule of one route is a
macro of its server; a hook's rule is the whole app's.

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
| `error`    | an error of a handler, a macro or an `around`           | nothing: the answer is the app's 500                 |
| `report`   | a refusal not declared, an answer not allowed, a bug    | nothing: the answer is made                          |
| `start`    | as a module's `start`, at its place                     | —                                                    |
| `drain`    | as a module's `drain`, beside the others                | —                                                    |
| `stop`     | as a module's `stop`, at its place in the reverse order | —                                                    |

What a module's macros add (who is asking) stays inside the module: its macros and its handlers. A hook sees the
operation, not a route's options.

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
- **A server of the app's own** (HTTPS, a port it shares) takes `requestListener(app, { trustProxy })`; starting and
  stopping are then the app's.

`serve` takes any `{ fetch(request, connection), start?, drain?, stop? }`. `/node` is the package's only part on Node: the
contract, the client, the server and the app stay on the web's `Request` and `Response`.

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

**An app tested through its client.** Every call goes through the app's whole path (its hooks, a module's macros,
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

**A page against a mock.** The server runs where `Request` does, a browser too: a mock is an app of the contracts the
page needs, its handlers giving invented data, their answers checked by the same schemas. An address the mock doesn't
have is its 404 (`http-404`).

```ts
const mocked = defineContracts([notes], { common });
const server = defineServer(mocked);
const mock = defineApp().use(
  defineModule({
    name: 'mock',
    server,
    routes: [
      server
        .routes(notes)
        .get('/notes/:note', ({ response }) => response(200, { id: 'n1', text: 'Buy milk' })),
    ],
  }),
);

const http = defineClient<typeof api>()({
  baseUrl: 'http://app.test/api',
  fetch: (input, init) => mock.fetch(new Request(input, init)),
});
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
