---
'@jobber-space/components': patch
---

The build copies `theme.css`, `themes/` and `utilities/` to `dist/styles` even when the package sits under a folder with a dot in its path.
