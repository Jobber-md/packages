---
'@jobber-space/i18n-next': patch
---

`TimeZoneProvider` of `./client` gives a part of a page its own zone (a segment's, `/company/[company]`), as a string or a promise: `useFormatter()` below it writes dates in that zone, and the nearest provider wins. Server components keep the request's zone. A nested `LocaleProvider` no longer clears the page's message resolver when it unmounts: the deepest one mounted writes the messages made by `m()`, and the one above it does again once it is gone.
