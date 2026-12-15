---
'@jobber-space/components': patch
---

Every component is written in plain CSS now (`docs/plain-css-proposal.md`, step 3): the last 47 files, from Accordion to
Tree, hold no `@apply`, and look and behave as before. The kit has its own `@keyframes spin` and `pulse`, so a Spinner, a
Skeleton and a pending toast move whether or not the app uses Tailwind's. The sidebar folds at once for a reader who asks
for less motion, as it was meant to. Nothing changes for an app.
