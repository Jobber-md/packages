---
'@jobber-space/components': patch
---

- `DialogContent` (and `DialogPopup`) take `size`: sm 24rem, md 32rem (the default, as before), lg 42rem, xl 56rem; `AlertDialogContent` sm or md. No more width by `className`.
- `Tabs` take `size` (md, the default, or sm), and the `line` look works in a column: the line runs down the list's side toward the panel, the indicator on it (the other side right to left).
- `BreadcrumbEllipsis`: the pages left out of a long trail, a dot-dot-dot, or a menu's trigger that lists them. The separator's chevron is mirrored right to left.
