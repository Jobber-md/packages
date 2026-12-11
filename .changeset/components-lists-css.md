---
'@jobber-space/components': patch
---

DataList, Table, Breadcrumb, Pagination, TextLink, SkipNav, Contents and Flag draw their look from CSS in
`@layer components` (`theme.css` brings it), by `data-*` attributes they write with their defaults, and add no
classes of their own: a `className` reaches the element as it is. TextLink, BreadcrumbLink and BreadcrumbEllipsis
write their `data-slot` over one passed in, so as another part's `render` they keep their look. `dataListVariants`,
`tableVariants` and `textLinkVariants` list the axes' values.
