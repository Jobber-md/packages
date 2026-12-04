---
'@jobber-space/components': patch
---

Sortable with what every list wrote by hand:

- `SortableHandle` is a grip unless given children, "Move" unless named, and described by the root's `hint`, the keys in English ("Press Space to pick it up…"), the app's own in another language. It has a look of its own: a quiet grip, its focus ring, a tap within 44px.
- `SortableItem` shows its state: an outline while it's picked up with the keys, a faint place-holder while it's dragged, its copy raised.
- A `controller` (`createSortableController`) and an agent move an item: `move(key, group, index)`.
