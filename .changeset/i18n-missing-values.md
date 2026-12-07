---
'@jobber-space/i18n': patch
'@jobber-space/i18n-next': patch
---

A value a message names and doesn't get (`undefined` as the code runs) no longer writes "undefined" in production. Outside production it is an error naming the key and the value, in both builds of icu-minify; in production the text keeps the message as written where it lacks (`Welcome, Ana {surname}`), or is the whole message as written where a plural, a date or a tag lacks its value (the key in the browser, which has the texts compiled), and `console.error` says so once per key. `t.template(key)` on the server's translator (`translatorFor`, `getTranslations`) and the letters' is the message as written, or `undefined` when the catalog has no such key.
