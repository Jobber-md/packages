---
'@jobber-space/components': patch
---

`AlertDialogContent`, `HoverCardContent`, `MenuContent`, `MenuSubmenuContent` and `SelectItem` take an explicit `undefined` in their props (`className={className}`, `disabled={busy || undefined}`), as the other parts do.
