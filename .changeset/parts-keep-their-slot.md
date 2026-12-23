---
'@jobber-space/components': patch
---

A part drawn by another keeps its own `data-slot`, and with it its look: `<PopoverTrigger render={<Badge />}>`,
`<LinkOverlay render={<Row />}>`. Until now the trigger's slot took its place. So do Avatar and its parts, Badge, Card's
parts (Card did already), IconTile, Message's parts, ProgressRing, RowList's parts, Status, StatusIndicator and TableRow.

- A `data-slot` passed to one of these gives way to its own, as Button's does: name an element of your own by another
  attribute or a class.
- A SortableItem carries `data-sortable-item`, and its outline while it is moved, its faintness and its shadow while it is
  dragged go by it, no longer by the slot: drawn as a Card or a Row, it shows them too.
