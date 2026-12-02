---
'@jobber-space/components': patch
---

`@jobber-space/components/row-menu` is gone: a row's ⋯ is a `Menu`. `MenuSheetTitle` (new) is the sheet's heading, shown only when the menu opens as a bottom sheet. To move over:

- `RowMenu` → `<Menu presentation="auto">`
- `RowMenuTrigger` → `<MenuTrigger render={<IconButton variant="ghost" tone="neutral" size="sm" aria-label="…" />}><EllipsisIcon aria-hidden /></MenuTrigger>` (`variant="outline" size="md"` beside a list's main button)
- `RowMenuContent` → `<MenuContent side="bottom" align="end">`
- `RowMenuTitle` → `MenuSheetTitle`; `RowMenuItem`, `RowMenuLinkItem`, `RowMenuSeparator` → `MenuItem`, `MenuLinkItem`, `MenuSeparator`
