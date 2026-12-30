---
'@jobber-space/components': patch
---

A sidebar parent's list of sub-items animates out as it closes when `SidebarNav`'s `expanded` is controlled, as it already did with `defaultExpanded`. It used to vanish at once, by the chevron and by the keyboard alike, while opening animated. It stays instant under reduced motion.
