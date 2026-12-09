---
'@jobber-space/components': patch
---

`Diagram` takes `insets` as an option: `fit` and `center` use it by default, a focused node is revealed clear of it, and a link to a node's id or a find in page lands clear of it too. A focus doesn't move the view while it moves smoothly. `--diagram-x`, `--diagram-y` and `--diagram-zoom` are on the surface, so nodes and overlays read them. A key the app's handler on a node prevents is left to it.
