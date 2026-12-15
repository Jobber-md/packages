---
'@jobber-space/components': patch
---

Select, Combobox, Autocomplete, Menu, Command, Popover, HoverCard, Tour, Dialog, AlertDialog, Drawer and Tooltip can be
set from outside, as the controls are. Nothing looks different until an app sets something.

- **One panel, one kind of row.** `--popup-*` sets the surface of every popup opened at a trigger, `--popup-item-*` the rows
  of every list: size, type, corners, icons, the highlighted row (`--popup-item-bg-hover`) and the chosen one
  (`--popup-item-selected-bg`, `-text`, `-icon`).
- **Dialogs:** `--dialog-*` sets a Dialog and an AlertDialog: width by size (`--dialog-width-lg`), padding, the gap between
  its parts, corners, border, shadow, colours and the type of its title. `--drawer-*`, `--popover-*`, `--sheet-*`,
  `--tooltip-*` and `--command-*` set theirs.
- **A width of an app's own** for Dialog: `dialogSize` in `ThemeExtensions`, and a rule that sets `--ui-dialog-width`.
- The line between two groups of a list reaches the popup's edges whatever `--popup-padding` and `--density` are.
