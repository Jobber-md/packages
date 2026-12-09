---
'@jobber-space/api': patch
---

What an app had to do around the package, it now says to it.

- **A JSON body is read only of a JSON type** (`application/json`, `…+json`): another type is a 415, so a form another site posts as `text/plain` is never read as JSON. A key that reaches a prototype (`__proto__`, a `constructor` with a `prototype`), at any depth, is a 400. A body of optional fields a caller may leave out says so in its schema (`.default({})`).
- **`app.refuse` goes through every module's `around` and hook,** as any request: CORS marks its answer, a module's storage is there for its texts.
- **A module's `drain`** (and `.on('drain')`, `app.drain()`) runs as the server takes no more requests, beside those under way: a worker that takes no more jobs and finishes its own. `stop()` drains first, unless the app was; `serve` drains while it waits for the requests under way.
- **`serve` ends the process by the signal it got** (143 for `SIGTERM`), as a supervisor expects, not with 0.
- **`RateStore.hit(key, limit)` gets the whole limit,** no longer `ttlMs` alone: a store of the app's own changes its signature. A limit's `blockMs` refuses the caller that went over it for that long at least, counting nothing meanwhile.
- **`rateLimiter({ refusal })`** says the 429's values and details from `{ limit, retryAfter, availableAt }`: when the caller may ask again. Its code stays the rule's.
- **`rateLimit` counts by a value of the request** (`by.value`), its body too: a macro's `body()` reads the JSON body once, and the handler gets the same.
- **`duty`'s `owe()`** owes a duty again once done: a check asked for after another passed.
- A field named as an object's own key (`constructor`) is a field like another in a problem's `fields`.
