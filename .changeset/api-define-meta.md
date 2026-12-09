---
'@jobber-space/api': patch
---

`defineMeta(schema)` gives the app's `defineContract` and `defineContracts`, which check every operation's `meta` where it is written, a misspelt key too; `defineContracts` no longer takes `meta`. `/client` exports `StreamPathOf` and `SubscribeInputOf`, and a problem without a `detail` is refused with its title or code as one.
