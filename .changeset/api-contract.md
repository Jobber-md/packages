---
'@jobber-space/api-contract': patch
---

The first version: an HTTP API described once (`contract`, `group`, responses by status, `commonResponses`, Standard Schema checks of params, query, headers and body), a typed client whose calls give a result instead of throwing (`createClient`, `unwrap`), server-sent events kept open (`createStreamClient`) and a server core for any framework (`checkRequest`, `checkResponse`, `compareRoutes`).
