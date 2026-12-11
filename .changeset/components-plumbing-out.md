---
'@jobber-space/components': patch
---

The entries that are no component (`theme`, `locale`, `preferences`, `shortcuts`, `async-options`, `primitive`,
`diagram-layout`) move out of `src/components/` into folders of their own under `src/`, each with an exact entry in
`exports`. The entries are unchanged: `@jobber-space/components/theme` and the others import as before, with the same
names.
