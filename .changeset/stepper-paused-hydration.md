---
'@jobber-space/components': patch
---

`Stepper`: the steps hydrate with the status the server gave them when React pauses between them, where `next dev` warned of a hydration mismatch and a stepper with no `defaultValue` could be rendered again. A status drawn in children, not in CSS, is safe too.
