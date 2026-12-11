---
'@jobber-space/components': patch
---

Sidebar, ActionBar, Sortable and Form draw their looks from nested CSS in `@layer components` (`sidebar.css`,
`action-bar.css`, `sortable.css`, `form.css`, imported by `theme.css`) instead of `tv` recipes, and look the same. A
className passed to them is the app's alone, and wins by layer. The sidebar's `<nav>` carries its `variant` as
`data-variant` (`floating` written too), its brand's mark and name take `sidebar-brand-mark`, `sidebar-brand-name` and
`sidebar-brand-text`, and `sidebarVariants` lists the values. The `peer/sidebar`, `group/menu-button` and
`group/menu-sub` classes are gone.
