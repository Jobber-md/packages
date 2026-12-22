---
'@jobber-space/components': patch
---

A component's file in the theme (`theme/<component>.css`) now holds its share of the looks it has in common with others: the buttons', the fields', the popups' and their lists', the focus ring and the tap area. `theme/copy-button.css` no longer needs `theme/button.css` beside it, and `foundation.css` brings those looks as classes alone (`focus-ring`, `tap-target`, `control`, `popup-surface`, `list-row`…). Input has a file now, `theme/input.css`. An app on `styles.css` or `tailwind.css` looks the same.

- An app that takes the theme by part and draws a part itself no longer gets the kit's focus outline, tap area, or a field's, a popup's and a list's look on it from `foundation.css`: give the element the class, or a look of its own.
