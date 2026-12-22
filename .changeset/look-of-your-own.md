---
'@jobber-space/components': patch
---

Button, ToggleGroup and Drawer carry no look of their own: an app can take the kit's theme by part (`foundation.css`, `theme/<component>.css`) or write its own on `required.css` alone, and name its variants in `Variants` (`@jobber-space/components/variants`), which replace the theme's. An app on `styles.css` or `tailwind.css` looks the same.

- A Button given no `variant`, `tone`, `size` or `rounded` writes no `data-*` for it: CSS of your own that selected `[data-variant='solid']`, `[data-tone='primary']` or `[data-size='md']` must allow for a button without them.
- `ToggleGroup`'s `variant` no longer decides whether a choice can be taken back: a `separate` group of one choice needs `deselectable` for that. `multiple` groups are as before.
- `DrawerCloseButton` is no longer a Button: its slot is `drawer-close-button`, it takes no `variant`, `tone` or `size`, and children replace its ×.
