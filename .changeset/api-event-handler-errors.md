---
'@jobber-space/api': patch
---

An event's handler that throws no longer silences the events after it. A call with `events` hands every event to its handler and rejects with the first error once the stream ends. A subscription gives the error to its new `onError`, or without it reports it as an event listener's error (`reportError` in a browser, an uncaught error where there is none). Before, every later event was lost, and a subscription raised an unhandled rejection on each reopening.
