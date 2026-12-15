---
'@jobber-space/components': patch
---

Lengths the components share are tokens, and a component's own variable falls back to them: `--gap-control-xs`, `-sm`
and `-md` (4, 6 and 8px) between an icon and the text of a control, and `--padding-surface-2xs` to `-xl` (4 to 24px, by
`--density`) inside a card, a popup, a dialog and the other surfaces. New variables of a component's own: `--button-gap`,
`--chip-gap`, `--tabs-tab-gap`, `--segmented-control-item-gap` and `--toggle-gap`. Tailwind has the tokens as utilities
(`gap-control-md`, `p-surface-lg`, `-mx-control-icon`). Nothing looks different with the default theme. A surface's
padding now follows `--density` where the controls' sizes already did: on the page or on an element with
`data-color-scheme`, no longer on any other element.
