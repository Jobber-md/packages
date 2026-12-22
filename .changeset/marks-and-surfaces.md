---
'@jobber-space/components': patch
---

Alert, Avatar, Badge, Card, Chip, CodeBlock, CommandTrigger, DataList, Empty, IconTile, Message, Meter, Progress, ProgressRing, RowList, Skeleton and Status carry no look of their own: an app can write it on `required.css` alone and name its variants in `Variants`, as for Button. An app on `styles.css` or `tailwind.css` looks the same.

- Each writes a variant, a tone, a size, a side or a layout only when it is given one: CSS of your own that selected a default, such as `[data-slot='card'][data-variant='outline']`, `[data-slot='badge'][data-size='sm']` or `[data-slot='progress'][data-tone='primary']`, must allow for a part without the attribute.
- ProgressRing's line is the CSS's: a size of an app's own can set its thickness, `--ui-progress-ring-line`, beside `--ui-progress-ring-size`. Its arcs need `required.css`, which `foundation.css`, `styles.css` and `tailwind.css` bring along.
