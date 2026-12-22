---
'@jobber-space/components': patch
---

A component's file in the theme (`theme/<component>.css`) now holds its share of the looks it has in common with others: the buttons', the popups' and their lists', the focus ring and the tap area. `theme/copy-button.css` no longer needs `theme/button.css` beside it, and `foundation.css` brings those looks as classes alone (`focus-ring`, `tap-target`, `popup-surface`, `list-row`…). An app on `styles.css` or `tailwind.css` looks the same.

- An app that takes the theme by part and draws a part itself no longer gets the kit's focus outline, tap area, or popup's and list's look on it from `foundation.css`: give the element the class, or a look of its own.
