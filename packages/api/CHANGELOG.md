# @jobber-space/api

## 0.0.1

### Patch Changes

- f575e7a: A new package, the successor of `@jobber-space/api-contract`. A contract is a list of a resource's operations by method and full path (`defineContract`), joined into the API by `defineContracts`, with the errors every operation may answer (`common`) and the schema of the app's `meta`. A success (2xx) answers its body (a schema, `json<T>()`, `null`, `bytes()`, `stream({ … })`); an error answers its code, the key of its text, and is a problem of RFC 9457 (`application/problem+json`). The server answers the web's `Request` with the app's context over its API (`defineContext(api, { context, after, translate, problem, … })`, `app.routes(contract)`, `app.server(routes)`), with 405 and `HEAD`; each route's path is split once, as the server starts, and a request is matched only against the routes of as many segments. The client (`defineClient<typeof api>()(options)`) is named by the API's type, so a page carries no contract unless it checks (`validate: api`); it calls by method and path and gives a result, or the data and an `ApiError` with `throw: true`; a stream is read to its end by a call with `events`, or kept open with `subscribe`. Every type an app's declarations name is exported.
