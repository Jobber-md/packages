---
'@jobber-space/components': patch
---

`SidebarNav`: the current page's item hydrates with the server's `tabindex="0"` when it streams in a later Suspense boundary; the tab stop follows the roving focus once that item is there, the page holds no item still to hydrate, or the focus comes into the menu.
