---
'@jobber-space/components': patch
---

IconButton, Chip and ChipGroup carry slots of their own: `data-slot="icon-button"` instead of ui-sdk's `button`, and
`chip` and `chip-group` instead of a toggle's, so a style by slot tells them from Button, Toggle and ToggleGroup. An app
that selected them by `[data-slot=button]`, `[data-slot=toggle]` or `[data-slot=toggle-group]` selects the new names.
