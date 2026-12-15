---
'@jobber-space/components': patch
---

Table, RowList, DataList, Pagination, Breadcrumb and Sidebar can be set from outside, as the controls and the popups are.
Nothing looks different until an app sets something, but for a plain `<td>` in a dense table (`size="sm"`): it takes the
dense type, as a `TableCell` does.

- **Tables and lists.** `--table-*` sets a frame, the head, the rows by size (`--table-row-height-sm`), hover and selection,
  and what a cell holds (`--table-name-*`, `--table-meta-*`, `--table-fact-*`); `--row-*` a RowList's rows and their title
  and facts; `--data-list-*` the gaps and the type by size.
- **Navigation.** `--sidebar-*` sets the panel, `--sidebar-item-*` its items (`--sidebar-item-height`,
  `--sidebar-item-selected-bg`), `--sidebar-inset-*` the page beside it; `--pagination-*` and `--breadcrumb-*` theirs. The
  folded sidebar's flyout is a popup: it takes `--popup-*` and `--popup-item-*`.
- **Sizes of an app's own** for Table and DataList: `tableSize` and `dataListSize` in `ThemeExtensions`.
- `-padding-block` joins the words a variable's name ends with: the room over and under, where the sides have their own.
