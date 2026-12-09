---
'@jobber-space/api': patch
---

README: an app tested through its client with no network, and a page against a mock app of the contracts it needs. Both
are the client's own `fetch` over `app.fetch`, with no function of their own; a test runs them as they are written.
