---
'@jobber-space/components': patch
---

`Tooltip` and `Popover` run `onOpenChangeComplete` in an app whose React Compiler compiles the kit too (a workspace, `transpilePackages`), where it never ran, and once for each opening and closing: a new function on every render ran it again while the popup stayed open.
