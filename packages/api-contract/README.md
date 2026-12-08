# @jobber-space/api-contract

An HTTP API described once: each operation's method and path, the schemas of what it takes and its responses by status.
The server checks requests and its own responses by it; the client takes it as a type alone and gives each call's result
as plain data, never a throw. Schemas are [Standard Schema](https://standardschema.dev): zod, valibot, arktype. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL; the other packages of the kit don't
need it.

```sh
pnpm add @jobber-space/api-contract
```

| Entry                               | What it is                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| `@jobber-space/api-contract`        | `contract`, `group` and the bodies: `json<T>()`, `noBody()`, `bytes()`, …         |
| `@jobber-space/api-contract/client` | `createClient`, `createHref`, `unwrap`, `ApiError`                                |
| `@jobber-space/api-contract/stream` | `createStreamClient`, kept open; `createStreamCalls`, read once                   |
| `@jobber-space/api-contract/server` | `checkRequest`, `checkResponse`, `compareRoutes`: a server core for any framework |

## A contract

```ts
import * as z from 'zod';

import { contract, group, json, noBody } from '@jobber-space/api-contract';

const Problem = z.object({ code: z.string() });
const Flow = z.object({ id: z.string(), name: z.string() });
// The params of every path with a `:flow`: a schema shared by their operations.
const FlowParams = z.object({ flow: z.uuid() });

export const flows = group({
  list: {
    method: 'GET',
    path: '/flows',
    query: z.object({ page: z.coerce.number<number>().optional() }),
    responses: { 200: z.array(Flow) },
  },
  publish: {
    method: 'POST',
    path: '/flows/:flow/publish',
    params: FlowParams,
    headers: z.object({ 'x-tenant-id': z.string() }),
    body: z.object({ note: z.string().optional() }),
    responses: { 200: Flow, 409: z.object({ code: z.literal('conflict') }) },
  },
});

export const api = contract({
  routes: { flows },
  // Every operation may give these; an operation's own status wins.
  commonResponses: { 400: Problem, 401: Problem, 404: Problem, 500: Problem },
  // Headers every operation takes, lowercase.
  headers: z.object({ 'x-language': z.enum(['en', 'ro']) }),
});
```

An operation:

| Field       | What it is                                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------------- |
| `method`    | `GET`, `POST`, `PUT`, `PATCH` or `DELETE`.                                                                |
| `path`      | Absolute; a `:name` is a whole segment: `/flows/:flow`.                                                   |
| `params`    | A schema of all the path's params; without it each is a string, as the path gives it.                     |
| `query`     | A schema of the query. Its values come as strings: coerce what isn't one, `z.coerce.number<number>()`.    |
| `headers`   | A schema of the operation's own headers, lowercase. The contract's `headers` are checked too.             |
| `body`      | A schema of the JSON body, or `formData()` for an upload. One that takes `undefined` may be left out.     |
| `responses` | By status: a schema, `json<T>()` (known by its type alone), `noBody()`, `bytes()` (a file) or `stream()`. |

`group()` keeps the literal types of operations written in a file of their own. Groups nest: `api.routes.flows.publish`.
Two operations at one address throw as the contract is made.

A response schema describes JSON: an output that isn't (a `Date`) reaches the client as its JSON. In `z.coerce`, the
input is `unknown` unless it is named, `z.coerce.number<number>()`, and the client then takes anything there.

## The client

```ts
import { createClient, unwrap } from '@jobber-space/api-contract/client';

import type { api } from './contract';

const http = createClient<typeof api, 'x-language'>({
  baseUrl: '/api',
  headers: () => ({ 'x-language': document.documentElement.lang }),
});

const result = await http.post('/flows/:flow/publish', {
  params: { flow },
  headers: { 'x-tenant-id': tenant },
  body: { note },
});

if (!result.ok) {
  if (result.kind === 'refused' && result.status === 409) {
    return showConflict(result.error);
  }

  return showFailure(result);
}

result.data.name;
```

A call names its method and address; the contract is a type, so a page carries none of its schemas. `params`, `query`,
`headers` and `body` are typed by the operation, and a part with nothing required may be left out. The second type
argument names the headers the client's `headers()` gives: calls may leave them out.

The result is plain data, which a Server Action returns as it is:

| `ok` / `kind`        | When                                                                                                 |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| `ok: true`           | A 2xx: `status` and `data`, typed by the status. Nothing is `undefined`, a file a `Blob`.            |
| `kind: 'refused'`    | An error the contract declares: `status`, `error` typed by it, `requestId` when the server sent one. |
| `kind: 'unexpected'` | A status the contract doesn't declare, or an error that isn't JSON (a proxy's page).                 |
| `kind: 'network'`    | No response: `message`.                                                                              |
| `kind: 'invalid'`    | On a checking client: a part (`params` … `body`, or `response`) its schema refused, `issues`.        |

An issue is plain data: its `message` and `path`, and what the schema's library says of it beside them (zod's `code`,
`minimum`, `maximum`, a refinement's `params`), to build a text from; never the `input`, which may be a password.

### One error body for every failure

A page that shows a failure reads one shape when the contract declares its error body in `commonResponses`, and the
client makes one where the server sent none: no response, a status the contract doesn't declare, a proxy's page, a part
a checking client refused. That is `fallback`, typed by the contract:

```ts
const http = createClient<typeof api>({
  baseUrl: '/api',
  // `failure` is unexpected, network or invalid; what it gives is the contract's error body.
  fallback: (failure) => ({ code: failure.kind === 'network' ? 'unreachable' : 'unexpected' }),
});

const result = await http.get('/flows');

if (!result.ok) {
  show(result.error.code); // the server's, or the fallback's
}
```

A refusal keeps the body the server sent; every other failure keeps its own fields (`status`, `message`, `issues`) and
gets `error` beside them. Without `fallback`, only a refusal and an unexpected answer carry an `error`.

A call stopped by its own `signal` rejects with what `fetch` threw. `unwrap(result)` gives the data or throws an
`ApiError` with the failure, for a query function: `queryFn: () => http.get('/flows').then(unwrap)`.

| Option            | What it does                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| `baseUrl`         | The API's root: `/api`, or `http://localhost:4000/api` on a server.                                          |
| `headers`         | Headers for every request, asked per call; a call's own win.                                                 |
| `init`            | Merged into every `fetch`: `{ cache: 'no-store' }`. A call has its own `init` too.                           |
| `fetch`           | Defaults to the global one.                                                                                  |
| `validate`        | The contract itself: requests are checked before they go, responses by their status. It bundles the schemas. |
| `requestIdHeader` | Defaults to `x-request-id`.                                                                                  |
| `onResponse`      | Every response, before its result: a `Set-Cookie` passed on.                                                 |
| `fallback`        | The error body of a failure the server sent none for (above).                                                |
| `onFailure`       | Every failure, before it is given, with its error body; what it throws replaces the result.                  |

`http.href(path, input)` is the address of a GET, for a link to a file. A page that only links needs no client:
`createHref<typeof api>('/api')` gives the same function, and takes nothing else of the package.

Without `validate`, the client doesn't know which statuses the contract declares: a JSON error is `refused`, anything
else `unexpected`. A server that checks its responses (below) answers only declared statuses, so declare the ones its
error handler gives (`500`) in `commonResponses`.

## Server-sent events

```ts
import { stream } from '@jobber-space/api-contract';
import { createStreamClient } from '@jobber-space/api-contract/stream';

// In the contract:
//   events: { method: 'GET', path: '/companies/:company/events', responses: { 200: stream({ campaign: Campaign }) } }

const open = createStreamClient<typeof api>({ baseUrl: '/api' });
const close = open('/companies/:company/events', {
  params: { company },
  events: { campaign: (data) => update(data) },
  onOpen: () => {},
  onLost: () => {},
});
```

A drop, or a refusal that may pass (5xx, 408, 429), is reopened after 3 s, doubling up to a minute, with the server's
`retry:` and `Retry-After` honoured and `Last-Event-ID` sent back; any other 4xx closes it. In a browser it reopens at
once when the network comes back, closes in a tab hidden for a minute and reopens when shown, and reopens after a minute
without a byte: the server sends at least a comment more often. With `validate`, each event's data passes its schema or
is dropped.

### A stream read once

A stream that answers a request (an AI's reply to a message, a job's progress) is read to its end and never reopened,
since sending a POST again would do its work again. Any method:

```ts
import { createStreamCalls } from '@jobber-space/api-contract/stream';

// In the contract:
//   reply: { method: 'POST', path: '/chats/:chat/messages', body: Message, responses: { 200: stream({ delta: Delta }) } }

const calls = createStreamCalls<typeof api>({ baseUrl: '/api', fallback });
const result = await calls.post('/chats/:chat/messages', {
  params: { chat },
  body: { text },
  events: { delta: (data) => append(data.text) },
  signal,
});
```

The result comes when the stream ends: a success with no data, the events having gone to their handlers, or a failure
as a call's, a refusal before the stream begins among them. A stream the network cuts is a `network` failure after the
events that came; one stopped by its `signal` rejects. Its options are the client's.

## The server

An adapter of a framework uses these around each handler:

```ts
import { checkRequest, checkResponse, compareRoutes } from '@jobber-space/api-contract/server';

const entry = api.operations['POST /flows/:flow/publish'];

const request = await checkRequest(entry, { params, query: url.searchParams, headers, body });

if (!request.ok) {
  return reply(400, { code: 'request_invalid', part: request.part, issues: request.issues });
}

const answer = await handler(request.value);
const response = await checkResponse(entry, answer.status, answer.body);

if (!response.ok) {
  throw new Error(`${entry.name} answered what the contract doesn't say`);
}

return reply(answer.status, response.body);
```

- `checkRequest` passes each part through its schema and gives the outputs. A query from `URLSearchParams` gives a key
  once as a string and repeated as a list: a list field takes a single string too.
- `checkResponse` checks the status is declared and the body passes its schema, and gives the schema's output: what the
  schema doesn't name (a password's hash) never leaves.
- `compareRoutes(api, served)` lists what differs between the contract and the routes a server serves; an API throws
  with it as it starts.

- `checkRequest` names the part that failed; what it answers is the adapter's: a param that doesn't fit may be a 404,
  as a record that isn't there.

`RequestOf<OperationAt<typeof api, 'POST /flows/:flow/publish'>>` and `ResponseOf<…>` type a handler, `EventOf<…>` each
event a stream's handler sends: `{ event, data }`.

## License

MIT
