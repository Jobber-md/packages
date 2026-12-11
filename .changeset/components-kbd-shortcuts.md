---
'@jobber-space/components': patch
---

The shortcuts of Dialog, AlertDialog, Drawer, Popover and Tooltip (`DialogShortcut` …) draw their key from `kbd.css`
by ui-sdk's slots (`dialog-shortcut` …), as Kbd does, and add no classes of their own: a `className` reaches the
element as it is. `kbd.styles.ts` goes.
