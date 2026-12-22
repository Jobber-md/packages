---
'@jobber-space/components': patch
---

A component's file in the theme (`theme/<component>.css`) now holds its share of the buttons' look, the focus ring and the tap area, so `theme/copy-button.css` no longer needs `theme/button.css` beside it, and `foundation.css` brings `focus-ring` and `tap-target` as classes alone. An app on `styles.css` or `tailwind.css` looks the same.

- An app that takes the theme by part and draws a part itself no longer gets the kit's focus outline and tap area on it from `foundation.css`: give the element `focus-ring` and `tap-target`, or an outline of its own.
