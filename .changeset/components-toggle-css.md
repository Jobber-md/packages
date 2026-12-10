---
'@jobber-space/components': patch
---

Slider, Toggle, ToggleGroup and SegmentedControl draw their looks from nested CSS in `@layer components`
(`slider.css`, `toggle.css`, `toggle-group.css`, `segmented-control.css`, imported by `theme.css`) instead of `tv`
recipes, and look the same. A className passed to them is the app's alone, and wins by layer. ToggleGroup writes
`data-variant` and SegmentedControl `data-size` (defaults too); their toggles and items read the look from there, so
their contexts go: a Toggle is a segment inside a segmented ToggleGroup by CSS alone. AudioPlayer's seek bar, which is
ui-sdk's slider, takes the slots `audio-player-seek`, `audio-player-seek-control`, `audio-player-seek-track` and
`audio-player-seek-thumb`, so the slider's look doesn't reach it. `toggleGroupVariants` and `segmentedControlVariants`
list the axes' values; `slider/styles`, `toggle/styles`, `toggle-group/styles` and `segmented-control/styles` are gone
with the recipes.
