---
'@jobber-space/components': patch
---

- `Tree` with `items` and no children draws its rows (`TreeItems`, also for a group of one's own): a label after a chevron for a branch, the chevron's room for a leaf. ui-sdk drew bare, unstyled parts.
- `Table` takes `size="sm"`, dense rows for a long list (32px, a step smaller type; 40px in a frame), and `maxHeight`, past which the body scrolls under the head, which stays in view.
