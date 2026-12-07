# `@jobber-space/api-contract`

An HTTP API described once, its typed client and a server core (`README.md`). It stands apart from the rest of the
kit: nothing of it is imported here, and no other package imports this one. Lint keeps React, the kit and Node's
modules out of `src/`: it runs in a browser, on a server and at the edge.

- **The contract is a type on the client.** `createClient<typeof api>()` runs nothing of it; only `validate` and the
  stream's checks take its value. Nothing in `/client` or `/stream` may import a schema library or need the contract
  at run time without `validate`.
- **Standard Schema only.** No library's own API (`safeParse`, `z.infer`) in `src/`: `check()` and `InputOf` /
  `OutputOf` in `schema.ts`. zod is a dev dependency, for the tests.
- **A call never throws** for what the API answers or a network that fails: a result, plain data that crosses a Server
  Action. It throws only for a programming error (a missing param, an address outside the contract) and rethrows an
  abort.
- **The server's side knows no framework.** An adapter (NestJS, a router of its own) lives in the app that uses one.
- **No app inside.** No tenant, no error codes, no texts: an app's headers and error bodies are its contract's.
- **Types are tested** in `src/contract.check.ts` (run by `typecheck`, left out of `dist`), behaviour in `test/`
  against `dist`. A change to a type that a call or a handler sees comes with a check of it.
- **Every exported name is public API.** A change comes with a test and a changeset.
