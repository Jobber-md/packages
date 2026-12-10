---
'@jobber-space/components': patch
---

Badge, Alert, Status (with StatusIndicator) and IconTile draw their look from CSS in `@layer components` (`theme.css`
brings it), by `data-variant`, `data-tone` and `data-size` on the element, and add no classes of their own: a
`className` reaches the element as it is. Their colours come from the tone, so an app's own tone works in them too.
Badge takes `variant`, as every other component; `appearance` stays as its deprecated old name. `--badge-radius` and
`--icon-tile-radius` set their corners. `badgeVariants`, `alertVariants`, `statusVariants` and `iconTileVariants`
list the axes' values; `BadgeVariant` and `IconTileVariant` are exported. `buttonVariants` and `iconButtonVariants`
move out of the client modules, so a server component reads the lists, not a reference.
