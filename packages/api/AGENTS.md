# `@jobber-space/api`

An HTTP API described a resource at a time, its server and its client (`README.md`). It replaces
`@jobber-space/api-contract`, which stays until the apps on it have moved. It stands apart from the rest of the kit:
nothing of it is imported here, and no other package imports this one. Lint keeps React, the kit and Node's modules out
of `src/`: it runs in a browser, on a server and at the edge.

- **A contract is a list of operations,** one per resource; `defineContracts` joins them into the API. An operation is
  its method and full path: there are no names and no prefixes.
- **An error is its code, and the code is the key of its text.** The package knows no codes and no texts: the app's
  contracts name the codes, and its `translate` gives their texts. `ErrorBody` is the one shape of every refusal.
- **Standard Schema only.** No library's own API (`safeParse`, `z.infer`) in `src/`: `check()` and `InputOf` /
  `OutputOf` in `schema.ts`. zod is a dev dependency, for the tests.
- **A call never throws** for what the API answers or a network that fails: a result, plain data that crosses a Server
  Action. It throws only for a programming error (a missing param, an address outside the contracts) and rethrows an
  abort.
- **The server speaks the web's `Request` and `Response`,** nothing of a framework: an adapter to `node:http` or a
  framework lives in the app. Access is the app's: its context, its `guard` and `after`, never a field of an operation.
- **No app inside.** No tenant, no session store, no codes, no texts.
- **Types are tested** in `src/contract.check.ts` (run by `typecheck`, left out of `dist`), behaviour in `test/`
  against `dist`. A change to a type that a call or a handler sees comes with a check of it; a mistake the compiler
  should catch is an `@ts-expect-error` there.
- **Every exported name is public API.** A change comes with a test and a changeset.
