# `@jobber-space/api`

An HTTP API described a resource at a time, its server and its client (`README.md`). It replaced
`@jobber-space/api-contract`, which is no longer in the kit. It stands apart from the rest of the kit:
nothing of it is imported here, and no other package imports this one. The contract and the client run in a browser and
on Node; the server (`/server`) on Node alone. Lint keeps React and the kit out of `src/`, and
Node's modules out of the contract and the client.

- **A folder per side, an entry per folder.** `src/contract` (the entry `.`, through `src/index.ts`), `src/client`
  (`/client`) and `src/server` (`/server`: a module, its app, and the app on `node:http`), each with its `index.ts`, and
  `src/sse.ts`, the format of server-sent events, with no entry: the server writes it, the client reads it, and it knows
  no contract, no schema and no JSON. The contract knows no side; the server and the client don't import each other, so
  a page carries no server and a server no client. `subscribe`
  (a stream kept open) is a function of `/client` that nothing in the package imports, so a page that keeps none open
  carries none of it. Lint (`oxlint.config.ts`) keeps these lines. Each entry names what it exports (never `export *`).
- **A file a part, named by what it holds.** Inside a folder: the entry, a file per public piece, and the internals the
  others share by what they do, never one file of everything.

  | Folder     | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
  | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `contract` | `contract.ts` (what an app writes: operations, `defineContract`, `defineContracts`), `entries.ts` (each operation's entry, its answers read once), `schema.ts`, `problem.ts`, `types.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
  | `server`   | `middleware.ts` (`middleware`, `wrap`, `timeout`, `cacheControl`, a middleware's step), `options.ts` (`ApiOptions`, `Refusal`), `handler.ts` (what a handler gets and answers), `router.ts` (a module's routes bound, the router, whether two operations share an address), `request.ts` (a request's id and parts), `body.ts` (a body read whole, JSON), `server.ts` (an operation run: its middleware, its check, its handler), `response.ts` (a success, a file, a stream of events), `refusal.ts` (an error as its problem), `upload.ts` (an upload read as it comes), `multipart.ts` (its bytes, told apart), `cookie.ts` (`defineCookie`), the helpers, `limits.ts` (`rateLimiter`, its stores), `per-request.ts` (what the server knows of a request, kept on it), `light-request.ts` and `light-response.ts` (the web's `Request` and `Response` for `serve`, made as they are asked for; `delegate.ts`, what they share), `source.ts` (a body that comes in pieces: a request's, a file read as it is sent, events; an iterable's run in the request's context); a module and its app: `api.ts` (`Api`: a module of a contract, its routes), `app.ts` (`defineApp`), `hooks.ts` (what `.on` takes), `lifecycle.ts` (the modules started, drained, stopped), `module.ts` (what a module is), `modules.ts` (`cors`, `health`); on `node:http`: `node.ts` (`serve`, `requestListener`), `outgoing.ts` (an answer written), `proxy.ts` (the caller behind trusted proxies) |
  | `client`   | `client.ts`, `subscribe.ts`, `cookies.ts` (a page's cookies on a server, a `Set-Cookie` read), `types.ts`; what a call and a stream share: `url.ts` (an address), `send.ts` (a request sent), `answer.ts` (its answer as a result), `events.ts` (a stream's events to their handlers)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

- **A contract is a list of operations,** one per resource; `defineContracts` joins them into the client's API
  (`ApiContracts`), and a module (`new Api({ name, contract })`) answers one on the server. An operation is
  its method and full path: there are no names and no prefixes.
- **An error is its code, and the code is the key of its text.** The package knows no codes and no texts: the app's
  contracts name the codes, and its `translate` gives their texts. Every refusal is a `Problem` of RFC 9457
  (`application/problem+json`): the RFC's members, and `code`, `fields`, `details` as its extensions.
- **A kit for any API, not one app's.** What an app does its own way is an option or a hook (`problem`, `translate`,
  `refusalOf`, `statusCodes`, `.on('report')`, middleware), with a default that needs nothing of it; never a rule of
  one app. A contract says what both sides know (the address, what it takes, what it answers) and nothing of the
  server: there is no `meta`. A policy a route asks for (who may call, a time limit, a cache, a rate) is middleware, as
  Hono has it: a module's `.use(m)` for the routes written after it, a route's own before its handler, typed by what it
  needs and adds; never a field of the contract, never a rule outside the routes. What every module answers with
  (`common`, `refusalOf`, `translate`, `problem`, `limits`) is said once to `defineApp`; a module gives its own only
  where it differs. Nothing serves a module but an app.
- **Standard Schema only.** No library's own API (`safeParse`, `z.infer`) in `src/`: `check()` and `InputOf` /
  `OutputOf` in `contract/schema.ts`. zod is a dev dependency, for the tests.
- **A call gives a result by default:** what the API answers and a network that fails are plain data, whose failure
  the types know to its codes, and which crosses a Server Action. A client with `throw: true` gives a success's data
  and throws an `ApiError` for a failure, after `onFailure`; a call has no `throw` of its own. Either way it throws for
  a programming error (a missing param, an address outside the contracts) and rethrows an abort. The client's type is
  read from its options as written: one signature, no overloads. A client is named by the API's type
  (`defineClient<typeof api>()(options)`, curried because TypeScript infers no type argument beside one given), and
  only a checking one is given the API itself (`validate: api`): a page that doesn't check carries no contract and no
  schema.
- **The server and the app speak the web's `Request` and `Response`,** nothing of a framework. `serve` (`node.ts`)
  adapts them to `node:http`, and serves anything that answers a `Request`. Its requests are light (`LightRequest`),
  their body is read from Node's own (`bodyOf`, the one way the server reads a body); only to one of those is an answer light: a framework on Node that calls `app.fetch` itself gets the platform's own
  `Response`. Where Node has its own way, the server takes it when it is measured to cost less (a cookie's HMAC, the
  search of an upload's boundary), never in a public type. `src` is built with Node's types, and
  `typecheck` reads the contract and the client once more without them (`tsconfig.web.json`). What the server knows of a
  request is a property of it (`perRequest`), never a `WeakMap`: under load its entries outlive the
  requests, and memory doubles. The app (`defineApp`) owns a process's life and a request's path: its modules
  started in order and stopped in reverse, each request's id, its operation from one router of every module's routes
  (found before any hook runs), the answers no module gives. What a module knows of its app is its `around`'s
  `AppState`; a module needs no other. Access is the app's: a middleware, which may refuse a request before its
  handler and give it a `duty`.
- **No app inside.** No tenant, no session store, no codes, no texts.
- **Types are tested** in `checks/` (one file per side, `app.ts`, `node.ts` and `subscribe.ts`, against the contract of
  `checks/contract.ts`), behaviour in `test/`. Both import the package by its own name, so through its `exports`, as an
  app does, and `tsconfig.test.json` checks them against the build: `typecheck` comes after `build`, and `src` holds
  only what `dist` ships. The tests are TypeScript, run by Node as they are; the internal `sse` format is tested from
  its build, `dist/sse.js`. A change to a type that a call or a handler sees comes with a check of it; a mistake the
  compiler should catch, or a wrong input a test sends on purpose, is an `@ts-expect-error`.
- **Every exported name is public API.** A change comes with a test and a changeset. Each name is in one entry alone,
  the one of the side that makes it (a type is imported from there: `import type` carries no code). An entry exports
  what an app names, and every type an app's inferred types name (`ApiContracts`, `Api`, `Middleware`, `MergedAnswers` …), so the app can
  emit its declarations: `test/declarations.test.ts` builds a small app's `.d.ts` to keep it so (TS2883 otherwise).
  The types the others are computed with (`At`, `PathsOf`, `EventsOf` …) stay inside; a type an app needs of a call is
  given by its address (`DataOf<typeof api, 'GET', '/flows'>`), or a stream's by the API (`StreamPathOf<typeof api>`).
