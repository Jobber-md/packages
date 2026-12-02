---
'@jobber-space/components': patch
---

`ChipGroup`: `surface` gives way to `variant` (`outline`, the default, or `subtle`) and `tone` (`primary`, the default, or `neutral`). On the brand's strip, where `surface="brand"` was, write `variant="subtle" tone="primary"`. A pressed outlined chip with `primary` is filled with the primary, as a solid button, the focus ring stands outside on every chip (white inside an element with `data-surface="brand"`), and `ChipCount` has `data-slot="chip-count"`.
