---
'@jobber-space/api': patch
---

The server's side (`/server`, `/app`, `/node`) runs on Node alone: no longer in a browser or on an edge runtime. The
contract and the client run in a browser as before, and handlers still get the web's `Request`. A signed cookie is
checked by Node's own HMAC, so a request with one takes about a third less of the processor's time, and a streamed
upload about 40% less. A mock that ran in the page (`fetch: … => mock.fetch(…)`) is served beside it: `serve(mock, { port: 3001 })`.
