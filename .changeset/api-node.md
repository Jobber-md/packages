---
'@jobber-space/api': patch
---

`@jobber-space/api/node`: an app on `node:http`. `serve(app, { port, trustProxy })` starts the app, listens, and on
`SIGINT` or `SIGTERM` takes no more requests, ends the open streams of events, waits for the requests under way
(`drainMs`) and stops the app; a second signal ends the process at once. `trustProxy` (`['private']`, addresses,
subnets, or a function) says whose `X-Forwarded-For`, `-Host` and `-Proto` count; the app gets the caller's `{ ip, host }`.
A client that leaves aborts its request and cancels its answer. `requestListener(app, { trustProxy })` is for a server of
the app's own.
