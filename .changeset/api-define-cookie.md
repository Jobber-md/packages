---
'@jobber-space/api': patch
---

`defineCookie(name, options)` in `/server`: a cookie's name and attributes said once, safe unless said otherwise (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`), read of a request, set and cleared on an answer's headers, in a handler or a macro. A clear carries the attributes of the set. With `secrets`, its value is signed (HMAC-SHA-256): the first secret signs, every one checks, and a `null` lets unsigned values through while an app moves to signed cookies.
