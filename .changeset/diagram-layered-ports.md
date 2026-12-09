---
'@jobber-space/components': patch
---

`layoutLayered` lines up chains of steps and the rows of a card.

- **`LayeredLayoutEdge` takes `fromOffset` and `toOffset`:** where the edge leaves and enters its nodes, from the top (from the left, `down`), as `anchor` is given, like a card's row for each answer. The node an edge leads to lines up with its port, not the anchor, and a card's targets keep the order of its rows.
- **`layoutLayered`'s `straighten`** lines up the nodes linked one after another, and a long edge's run, so a chain of steps runs straight where the layers leave room, as dagre's do; the rest of the nodes are drawn to their neighbours around them. Off by default: without it, and without ports, the places are the same as before. `layoutTree` doesn't change.
