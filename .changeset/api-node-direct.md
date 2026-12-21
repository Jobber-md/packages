---
'@jobber-space/api': patch
---

Over `/node`, a file's bytes and a stream of events are written straight to the socket: a file of 1 MB takes about a
third of the processor's time it did, an event about a quarter less, and a file's bytes and a `Blob` have their
`Content-Length`. A `bytes()` answer may be any `AsyncIterable` of bytes, `createReadStream(path)` as it is. A stream of
events opens before its first event, and one whose client left before it was ready is let go. The bytes of an answer
are no longer copied: don't change them after.
