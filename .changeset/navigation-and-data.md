---
'@jobber-space/components': patch
---

Accordion, Breadcrumb, Calendar, Carousel, the charts, Checkbox, Contents, Diagram, LinkOverlay, NavigationMenu, Pagination, Radio, ScrollFade, Sidebar, Sortable, Table, Tabs, TextLink and Tree carry no look of their own: an app can write it on `required.css` alone and name its variants in `Variants`, as for Button. An app on `styles.css` or `tailwind.css` looks the same.

- Each writes a variant, a size, a tone, a layout or a highlight only when it is given one: CSS of your own that selected a default, such as `[data-slot='tabs-tab'][data-variant='segmented']`, `[data-slot='table'][data-size='md']`, `[data-slot='carousel'][data-controls='below']`, `[data-slot='sidebar'][data-variant='floating']` or `[data-slot='text-link'][data-underline='always']`, must allow for a part without the attribute.
- The icons these parts draw themselves are empty `*-icon` slots the CSS draws, no longer an `<svg>`: `accordion-icon`, `breadcrumb-separator-icon`, `calendar-next-icon`, `carousel-next-icon`, `pagination-next-icon`, `sidebar-nav-indicator-icon`, `sortable-handle-icon`, `tree-indicator-icon`, `diagram-zoom-icon` and the like, and `checkbox-check`, `checkbox-dash` and `navigation-menu-chevron`. CSS of your own that reached them by `svg` goes by the slot. Children still take an icon's place.
- **Breaking:** `SidebarTrigger` is a button of its own, `data-slot="sidebar-trigger"`, not a `Button`: it takes no `variant`, `tone`, `size` or other prop of Button's, and CSS that reached it by `[data-slot='button']` goes by `sidebar-trigger`. In the theme it still reads the `--button-*` variables.
- An empty `Radio` with `variant="tile"` holds a `radio-indicator`, which the theme hides.
- A chart's plot says what it draws, `data-frame="lines"` or `"columns"`, where `data-frame` was empty.
- Where a chart's marks stand, how a diagram's canvas works and what scrolls moved to `required.css`, which `foundation.css`, `styles.css` and `tailwind.css` bring along.
