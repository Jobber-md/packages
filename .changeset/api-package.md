---
'@jobber-space/api': patch
---

A new package, the successor of `@jobber-space/api-contract`: a contract is a list of a resource's operations by method and full path (`defineContract`, joined by `defineContracts`), an error is its code and the key of its text, the server answers the web's `Request` with the app's context (`defineContext`, `app.routes(contract)`, `app.api(api, routes)`), and the client (`defineClient`) and the stream clients (`defineStreamClient`, `defineStreamCalls`) call by method and path and never throw.
