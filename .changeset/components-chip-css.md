---
'@jobber-space/components': patch
---

Chip, ChipGroup and ChoiceCard draw their looks from nested CSS in `@layer components` (`chip.css`,
`choice-card.css`, imported by `theme.css`) instead of `tv` recipes, and look the same. A className passed to them is
the app's alone, and wins by layer. ChipGroup writes `data-variant`, `data-tone` and `data-size` (defaults too) and its
chips read the look from there, so its context goes; a Chip outside a group looks as the defaults. ChoiceCard's parts
are ui-sdk's field's under slots of their own, `choice-card`, `choice-card-title` and `choice-card-description`
(`field`, `field-label` and `field-description` before), so a Field's look doesn't reach them: an app's selector on
those slots inside a card changes to them. `chipVariants` lists the axes' values; `chip/styles` is gone with the
recipes.
