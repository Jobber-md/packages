# @jobber-space/api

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
