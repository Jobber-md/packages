---
'@jobber-space/components': patch
---

DateInput and TimeInput draw their look from CSS in `@layer components` (`theme.css` brings it), by `data-size` on the
box and ui-sdk's states, and add no classes of their own: a `className` on the box or a segment reaches the element as
it is. The box is a control group's frame (`@utility control-group`). `dateInputVariants` and `timeInputVariants` list
the sizes.
