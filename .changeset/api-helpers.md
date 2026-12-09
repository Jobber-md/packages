---
'@jobber-space/api': patch
---

The server's helpers, in `@jobber-space/api/server`:

- **`events(source)`:** a stream of events from a callback. It starts at the first read and stops once the client
  leaves. It ends with `end()`, `end(error)` or the source's promise.
- **`contentDisposition(filename, inline?)`:** a file's `Content-Disposition`. A name that isn't plain ASCII is given
  as RFC 6266's `filename*`. A `bytes()` answer takes its `Blob`'s own type when the handler set no `Content-Type`.
- **`duty(request, name)`:** what a handler must do before it succeeds. The app's own object calls `done()` where the
  work is done. A success with a duty not done is a 500 and an `error` report.
- **`rateLimiter({ store })`:** counts by the caller's address and by a value, with the store swappable (`memoryStore()`
  by default). An IPv6 caller counts by its /64, and IPv4 inside IPv6 counts as IPv4. A request over a limit is refused
  with a 429 and its `Retry-After`.
