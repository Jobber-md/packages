---
'@jobber-space/components': patch
---

Input, Textarea and InputGroup draw their look from CSS in `@layer components` (`theme.css` brings it), by
`data-size` and InputGroup's `data-surface`, and add no classes of their own: a `className` reaches the element as it
is, and InputGroup's parts take the look from the group without a context. InputGroupInput's `data-slot` is
`input-group-input` now, not Input's `input`, so a style for Input doesn't reach it: a selector of an app's on
`[data-slot=input]` inside a group changes to it. The frames are utilities an app's own element can take too:
`control`, `control-group`, `control-group-input`, `control-group-button` and `control-text`. `inputVariants` and
`inputGroupVariants` list the axes' values.
