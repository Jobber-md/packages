---
'@jobber-space/components': patch
---

Accordion and NavigationMenu take an explicit `undefined` in their props, as the other parts do (`disabled={busy || undefined}`, `container={undefined}`); `Value` is still inferred from `value`.
