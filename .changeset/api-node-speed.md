---
'@jobber-space/api': patch
---

`/node` answers with about 40% less of the processor's time and less than half the memory under load. The request it
gives is made as it is asked for, a JSON body is read with no stream between, and a JSON answer is written at once with
its `Content-Length`. A body cut at its limit (413) no longer breaks the connection for the next request. What changes
for an app: over `/node`, `new Request(request)` and `fetch(request)` throw; hand on `request.clone()`, or
`new Request(url, request)`.
