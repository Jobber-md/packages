---
'@jobber-space/components': patch
---

The theme's neutrals are one value each, `light-dark(light, dark)`, and the scheme is `color-scheme`: light on `:root`,
dark on `[data-color-scheme='dark']`, the system's on `[data-color-scheme='system']`, on <html> and on a
`data-seed-scope` (`data-seed-scope="light"` stays light on a dark page). The `dark` block of `themes/default.css` is
gone; a theme of an app's own writes its neutrals the same way. A shadow (`--elevation-*`) wraps each colour inside it.
The formulas' helpers (numbers, not colours) stay per scheme, by the `dark` variant, which components' `dark:` keeps
using. `themeToCss` writes a token set in both schemes as one `light-dark()`; one set in a scheme alone keeps a block
of that scheme. A build that rewrites `light-dark()` (Lightning CSS under Next or Vite) gives the same colours.
