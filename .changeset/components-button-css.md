---
'@jobber-space/components': patch
---

Button and IconButton draw their look from CSS in `@layer components` (`button.css`, `icon-button.css`, which
`theme.css` brings), by `data-variant`, `data-tone` and `data-size` on the element, and add no classes of their own:
a `className` reaches the element as it is, and an app's utilities sit above the kit's rules, no merging. Their
colours come from the tone, so all six tones work in every variant (`success`, `warning`, `info` are new), and an
app's own tone or variant is a rule in its CSS (`utilities/button.css`). `--button-radius` sets their corners.
`buttonVariants` and `iconButtonVariants` list the axes' values; `ButtonVariant`, `IconButtonVariant` and
`ButtonSize` are exported.
