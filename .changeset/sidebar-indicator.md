---
'@jobber-space/components': patch
---

New part `SidebarIndicator`: a mark that glides to the current page's item. Put it first in `SidebarContent` (and a second one first in `SidebarFooter`, if its items are pages). With no variables set it is the item's own background; `--sidebar-indicator-bg`, `-width`, `-height`, `-radius`, `-shadow` and `-align` (`start`, `center`, `end`) make it anything else, such as a bar at the item's edge. A sidebar without one looks as before.
