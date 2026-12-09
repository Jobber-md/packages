---
'@jobber-space/api': patch
---

The server's helpers, in `@jobber-space/api/server`:

- **`events(source)`:** a stream of events from a callback. It starts at the first read and stops once the client
  leaves. It ends with `end()`, `end(error)` or the source's promise.
- **`file(body, { type, filename, inline })`:** a file answer, with its type and its name in its headers. A name that
  isn't plain ASCII is given as RFC 6266's `filename*`. `contentDisposition()` builds that header.
- **`duty(name, value)`:** what a handler must use before it succeeds. A success with a duty unused is a 500 and an
  `error` report.
- **`rateLimiter({ store })`:** counts by the caller's address and by a value, with the store swappable (`memoryStore()`
  by default). A request over a limit is refused with a 429 and its `Retry-After`. `ipKey()` keys an address: IPv4
  inside IPv6 as IPv4, IPv6 by its /64.
