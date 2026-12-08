---
'@jobber-space/api': patch
---

A stream of events no longer stalls after events it drops: when two or more in a row weren't in the contract or failed their schema, the next one waited for the keep-alive (25 seconds by default). The server now reads on until it has an event to send.
