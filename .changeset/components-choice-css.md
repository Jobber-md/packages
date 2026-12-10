---
'@jobber-space/components': patch
---

Checkbox, CheckboxGroup, Radio, RadioGroup and Switch draw their looks from nested CSS in
`@layer components` (`checkbox.css`, `radio.css` …, imported by `theme.css`) instead of `tv`
recipes, and look the same. A className passed to them is the app's alone, and wins by layer. The
checkbox's tick and dash take the slots `checkbox-check` and `checkbox-dash`. Radio's axis is
`radioVariants` (`@jobber-space/components/radio`); `radio/styles` is gone with the other recipes.
