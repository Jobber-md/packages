---
'@jobber-space/components': patch
---

The sidebar's folding and the phone's drawer are a primitive now (`sidebar`, beside `sidebarNav` in sidebar.core.ts), no longer a store and a toggle in `SidebarProvider`; the look and the behaviour are unchanged. `SidebarProvider` takes a `controller` (`createSidebarController`: `toggle`, `setCollapsed`, `setDrawerOpen`, `isCollapsed`, `isDrawerOpen`) and `onDrawerOpenChange(open, details)`, with why it changed (`trigger-press`, `keyboard`, `item-press`, `dismiss`, `imperative`); an agent through ui-sdk's bridge calls the same three actions. `SidebarProviderProps` is exported.
