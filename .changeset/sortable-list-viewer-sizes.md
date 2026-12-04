---
'@jobber-space/components': patch
---

- `SortableList`: one list put in order, without Sortable's groups and draft. Its children get the order as it shows (`(keys) => …`), `onValueChange` the new one once an item is down; it keeps the order itself without `value`. Its props (`render={<ol />}`, `className`) are the list's; a controller moves an item with `move(key, SORTABLE_LIST, index)`.
- `ImageViewer`'s images may leave out `width` and `height` (a person's uploads): the viewer takes the proportions of the thumbnail's picture, else the image's own once loaded, and shows it then.
