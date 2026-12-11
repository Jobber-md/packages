---
'@jobber-space/components': patch
---

Card, Empty, Progress, Meter, ProgressRing and CodeBlock draw their look from CSS in `@layer components`
(`theme.css` brings it), by `data-*` attributes they write with their defaults, and add no classes of their own: a
`className` reaches the element as it is. Progress, Meter, ProgressRing and CodeBlock colour by `data-tone` with the
`--tone-*` colours. Card writes its `data-slot` over one passed in, so a Card that is another part's `render` keeps
its look. `cardVariants`, `emptyVariants`, `progressVariants`, `meterVariants`, `progressRingVariants` and
`codeBlockVariants` list the axes' values.
