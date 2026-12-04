---
'@jobber-space/components': patch
---

Sidebar options, and nothing of one app's:

- **`useSidebarZonesHint` and its preference (`data-zones` on `<html>`) are gone**: they served one app's skeleton. An app that needs that hint keeps its own preference (`createPreference` from `@jobber-space/components/preferences`).
- `Sidebar` takes `variant`: `floating` (the default, as before) or `flush`, against the page's edge with a line beside it.
- `SidebarProvider` takes `side`: `start` (the default) or `end` of the writing; the phone's drawer comes from it, the icon strip's tooltips and flyouts open toward the page, and the trigger's icon follows.
- `SidebarProvider` takes `collapsible`: `icon` (the default, as before) or `none`, a sidebar that always shows its labels, at every width; its trigger is then the phone's alone.
- Right-to-left: logical sides throughout (the flyouts, the tooltips, the drawer, the brand's mark, the badges).
