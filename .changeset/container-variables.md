---
'@jobber-space/components': patch
---

More containers take their padding and radius from a CSS variable a project may set, with the theme's value (and `--density` for the padding) as the default: `--popup-padding` (menu, select, combobox, autocomplete, command, navigation menu), `--popover-padding` now also for HoverCard and Tour, and `--toast-*`, `--alert-*`, `--empty-*`, `--table-*`, `--action-bar-*`, `--file-dropzone-*`, `--choice-card-*`, `--sidebar-radius` (and `--sidebar-padding`, now a setting), `--menubar-*`, `--drawer-padding`, `--calendar-padding`. With none set and `--density: 1`, nothing changes. The root README lists them.
