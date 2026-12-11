---
'@jobber-space/components': patch
---

Combobox, Autocomplete, Command and CommandTrigger draw their look from CSS in `@layer components` (`theme.css`
brings it), and add no classes of their own: a `className` on any of their parts reaches the element as it is. A field
with buttons over its end is `@utility overlay-group`, `overlay-input`, `overlay-trigger`, `overlay-clear` and
`overlay-addon` (`utilities/control.css`), for an element of an app's own too. ComboboxInput, ComboboxChips and
AutocompleteInput write `data-size`. CommandTrigger takes a slot of its own, `command-trigger`, no longer
`dialog-trigger`, and writes `data-variant`. `comboboxVariants`, `autocompleteVariants` and `commandTriggerVariants`
list the axes.
