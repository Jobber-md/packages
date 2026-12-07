---
'@jobber-space/components': patch
---

- `DialogShortcut`, `DrawerShortcut`, `AlertDialogShortcut`, `PopoverShortcut`, `TooltipShortcut`: the keys of a trigger's `shortcut` as the person's keyboard shows them (⌘J, Ctrl+J), in the Kbd look; a trigger with a `shortcut` had no part to show them.
- `PopoverArrow`, `HoverCardArrow` and `TooltipArrow` are drawn: a corner of the popup's surface pointing at its trigger, the frame along its outer sides on a framed popup (the shared `popupArrow` recipe). They were exported invisible.
