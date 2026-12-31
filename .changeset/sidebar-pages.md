---
'@jobber-space/components': patch
---

`Sidebar` can be a menu in two parts: a rail of icons, which always shows, and beside it a column with the open section's pages, which hides whole. `<SidebarProvider collapsible="pages">`, and in the `Sidebar` the new `SidebarSections`, `SidebarSection` and `SidebarPage`, with `SidebarHeader` and `SidebarFooter` for the app's own buttons in the rail. A button in the column hides it and one in the rail brings it back, as Cmd/Ctrl+B does; the choice is kept in the same `data-sidebar`, and below 64rem the column is hidden until it is asked for. A section with no pages, or one, has no column. On a phone it is one drawer, whose sections open and close. Sections may be server components that come later, with `SidebarSectionsSkeleton` in their place.

A sidebar with `collapsible="icon"` or `"none"` is as it was. What the new parts ask of the app's CSS is in the README, "What a part asks of the CSS".
