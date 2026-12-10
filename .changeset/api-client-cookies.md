---
'@jobber-space/api': patch
---

The client's `cookies`, for a server that renders a page and calls the API for it: `get()` gives the `Cookie` header of every call and of a subscription, and `set(cookie)` gets each cookie a response sets, in order, before `onResponse`, read as a browser reads its `Set-Cookie` (`SetCookie`: its value decoded, its attributes in the shape a framework sets, so in Next.js `(await cookies()).set(cookie)`). A call's own `cookie` header wins over it.
