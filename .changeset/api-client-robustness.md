---
'@jobber-space/api': patch
---

The client holds up where the network and the app's hooks don't:

- A response body the network cuts after its headers is a `network` failure; before, the call threw a `TypeError`.
- What `onResponse` throws is the call's to throw; before, a `TypeError` of the hook came back as a `network` failure.
- A subscription that is closed hands on no more events, not even those already read; before, a client without `validate` still handed on the rest of the chunk.
- A subscription's request without an answer is given up after `idleMs` and tried again, as a silent stream is; before, a connection left half open held it for good.
- A subscription answered 204 is closed, as an `EventSource` is; before, it was reopened forever.
- A subscription's success that isn't `text/event-stream` (a proxy's page) opens nothing and is tried again; before, it called `onOpen` and was read as a stream.
- What the client's `headers`, `fetch` or `onResponse` throws in a subscription goes to `onError`; before, it was retried in silence.
- An empty `id:` sends no `Last-Event-ID` back, as an `EventSource` does.
