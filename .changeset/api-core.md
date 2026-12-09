---
'@jobber-space/api': patch
---

The core for an app of modules: codes, statuses, the request's id and connection, limits.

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
