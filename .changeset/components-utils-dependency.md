---
'@jobber-space/components': patch
---

The components depend on `@jobber-space/utils`, for its small list helpers, in place of a copy of their own: nothing
changes for an app. The codemods run by their path in `node_modules` under pnpm too, which links the package there.
