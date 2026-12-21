---
'@jobber-space/api': patch
---

A hook or a middleware that reads an answer's body and gives none back gets a 500 and a report, over `/node` and from
`app.fetch` alike; read `response.clone()` instead. Over `/node`, a request's address always has the host its `Host` or
a trusted proxy says: `GET //example.com/a` was read as another host's.
