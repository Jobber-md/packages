# @jobber-space/api

An HTTP API described a resource at a time: each operation's method and full path, the schemas of what it takes, and
every answer it gives by status. A success is its body; an error is its code, which is also the key of its text in the
app's languages. The server answers by the contracts, with the app's context; the client calls by method and path and
gives each result as plain data, never a throw. Schemas are [Standard Schema](https://standardschema.dev): zod, valibot,
arktype. Part of [web-kit](https://github.com/Jobber-md/web-kit), by Jobber Space SRL; the other packages of the kit
don't need it.

```sh
pnpm add @jobber-space/api
```

| Entry                      | What it is                                                                 |
| -------------------------- | -------------------------------------------------------------------------- |
| `@jobber-space/api`        | `defineContract`, `defineContracts` and the bodies: `json<T>()`, `bytes()` |
| `@jobber-space/api/client` | `defineClient`, `createHref`, `unwrap`, `ApiError`                         |
| `@jobber-space/api/stream` | `defineStreamClient`, kept open; `defineStreamCalls`, read once            |
| `@jobber-space/api/server` | `defineContext`: the app's context, the routes and the server              |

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
  common: { 400: 'errors.validation', 401: 'errors.session-required' },
});
```

An operation:

| Field      | What it is                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `method`   | `GET`, `POST`, `PUT`, `PATCH` or `DELETE`.                                                                                   |
| `path`     | Absolute and whole; a `:name` is a segment: `/flows/:flow`. The same text in the route and in the call.                      |
| `session`  | `false` for an operation open to anyone; every other one needs a session (the app's `guard` says 401).                       |
| `params`   | A schema of all the path's params; without it each is a string, as the path gives it.                                        |
| `query`    | A schema of the query. Its values come as strings: coerce what isn't one, `z.coerce.number<number>()`.                       |
| `headers`  | A schema of the operation's own headers, lowercase.                                                                          |
| `body`     | A schema of the JSON body, or `formData()` for an upload.                                                                    |
| `response` | By status. A success: a schema, `json<T>()`, `null` (no body), `bytes()` or `stream({ … })`. An error: its code, or several. |

An error's code names why it was refused, and its text says it in the caller's language: "You can't publish flows",
not "Forbidden". Two operations may share a code (`flows.not-found`); a status refused for several reasons lists them.
A path that isn't absolute, or two operations at one address, throw as the contract is made.

## The server

The app says once what every request gets, its context, and what runs around each handler. The routes are written a
resource at a time, against its contract alone, so a route file knows the dozen paths of its resource, not the API's
hundreds.

```ts
import { defineContext, Refusal } from '@jobber-space/api/server';

export const app = defineContext({
  // Built once per request: who is asking, and what they may do.
  context: (request) => ({ access: new Access(sessionOf(request)) }),
  // Before the handler: an operation that isn't open needs a session.
  guard: ({ access }, entry) => {
    if (entry.session && !access.user) throw new Refusal({ status: 401 });
  },
  // After it: a handler that never asked `access` is a bug, answered 500.
  after: ({ access }, entry) => {
    if (entry.session && !access.checked) throw new Error(`${entry.address} checked no access`);
  },
  refusalOf: (error) =>
    error instanceof DomainError ? { status: error.status, code: error.code } : null,
  translate: (key, request, values) => t(languageOf(request), key, values),
  statusCode: (status) => `http.${status}`,
  report: (report) => log.warn(report),
  prefix: '/api',
});

export const flowRoutes = app
  .routes(flows)
  .get('/flows', async ({ query, access, fail, response }) => {
    if (!access.can('flows.read')) return fail(403, 'flows.list.forbidden');

    return response(200, await listFlows(query.page));
  })
  .post('/flows/:flow/publish', async ({ params, body, access, fail, response }) => {
    if (!access.can('flows.publish')) return fail(403, 'flows.publish.forbidden');

    return response(200, await publish(params.flow, body.note));
  });

const server = app.api(api, [flowRoutes, peopleRoutes, healthRoutes]);

// Any runtime that has the web's Request and Response: Bun, Deno, an edge, or node:http through an adapter.
export default { fetch: server.fetch };
```

A handler gets the context, the request's parts once they passed their schemas (`params`, `query`, `headers`, `body`),
the `request` itself, the answer's `responseHeaders`, and two answers:

- `response(status, body)`: a success its operation declares, the body as the status's schema takes it. It is checked
  as it leaves, and the schema's output is what is sent: what the schema doesn't name (a password's hash) never leaves.
  A stream of events is an `AsyncIterable` of `{ event, data }`; a file a `Blob`, a stream of bytes or a string.
- `fail(status, code)`: an error its operation declares, with one of its codes. It throws, so write `return fail(…)`.

What the server answers by itself:

| When                                                                   | Answer                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------ |
| A query, header or body its schema refuses                             | 400: the common code, each field's text by path, the first as text |
| A param its schema refuses                                             | 404: the operation's code for 404, as a record that isn't there    |
| An error thrown deep in the work (`refusalOf` makes it one)            | its status, its code's text                                        |
| A refusal its operation doesn't declare                                | its status and code, the status's text, and a `report`             |
| An answer the contract doesn't allow, or an error that isn't a refusal | 500, and a `report`                                                |
| An address no operation has                                            | 404                                                                |

Every error has one body, `ErrorBody`: `{ code, text, fields?, details? }`. `app.api(…)` throws as the API starts when
an operation has no route, has two, or a route's operation isn't in the API.

## The client

```ts
import { defineClient } from '@jobber-space/api/client';

const http = defineClient(api, {
  baseUrl: '/api',
  headers: () => ({ 'accept-language': document.documentElement.lang }),
  fallback: (failure) => ({ code: failure.kind, text: unavailable }),
});

const result = await http.post('/flows/:flow/publish', { params: { flow }, body: { note } });

if (!result.ok) {
  return show(result.error.text);
}

result.data.name;
```

A call names its method and full path. `params`, `query`, `headers` and `body` are typed by the operation, and a part
with nothing required may be left out. The result is plain data, which a Server Action returns as it is:

| `ok` / `kind`        | When                                                                                          |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `ok: true`           | A 2xx: `status` and `data`, typed by the status. Nothing is `undefined`, a file a `Blob`.     |
| `kind: 'refused'`    | An error with its body: `status`, `error` with one of the status's codes, `requestId`.        |
| `kind: 'unexpected'` | A status the operation doesn't declare, or an error that isn't JSON (a proxy's page).         |
| `kind: 'network'`    | No response: `message`.                                                                       |
| `kind: 'invalid'`    | On a checking client: a part (`params` … `body`, or `response`) its schema refused, `issues`. |

With `fallback`, every failure carries an `error`, the server's or the one it made, so a page reads one shape:
`result.error.text`. `unwrap(result)` gives the data or throws an `ApiError`, for a query function:
`queryFn: () => http.get('/flows').then(unwrap)`.

| Option            | What it does                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `baseUrl`         | The API's root: `/api`, or `http://localhost:4000/api` on a server.                         |
| `headers`         | Headers for every request, asked per call; a call's own win.                                |
| `init`            | Merged into every `fetch`: `{ cache: 'no-store' }`. A call has its own `init` too.          |
| `fetch`           | Defaults to the global one.                                                                 |
| `validate`        | `true`: requests are checked before they go, responses by their status.                     |
| `requestIdHeader` | Defaults to `x-request-id`.                                                                 |
| `fallback`        | The error body of a failure the server sent none for.                                       |
| `onResponse`      | Every response, before its result: a `Set-Cookie` passed on.                                |
| `onFailure`       | Every failure, before it is given, with its error body; what it throws replaces the result. |

`http.href(path, input)` is the address of a GET, for a link to a file; `createHref<typeof api>('/api')` gives the same
function without a client.

## Server-sent events

```ts
import { defineStreamCalls, defineStreamClient } from '@jobber-space/api/stream';

// Kept open, reopened after a drop:
const open = defineStreamClient(api, { baseUrl: '/api' });
const close = open('/companies/:company/events', {
  params: { company },
  events: { campaign: (data) => update(data) },
});

// Read once, to its end: an AI's reply to a message.
const calls = defineStreamCalls(api, { baseUrl: '/api', fallback });
const result = await calls.post('/chats/:chat/messages', {
  params: { chat },
  body: { text },
  events: { delta: (data) => append(data.text) },
});
```

A stream kept open is reopened after 3 s, doubling up to a minute, with the server's `retry:` and `Retry-After`
honoured and `Last-Event-ID` sent back; a 4xx other than 408 and 429 closes it. The server sends a comment every 25 s
(`keepAliveMs`), so a stream without a byte for a minute is reopened. With `validate`, each event's data passes its
schema or is dropped; the server drops one its schema refuses, and reports it.

## License

MIT
