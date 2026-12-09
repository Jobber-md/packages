---
'@jobber-space/components': patch
---

`Diagram`'s view from the app: `controller.show(viewport, { animate })` sets the pan and the zoom as they are; `fit` and `center` take `animate` and `insets` (the parts of the frame an overlay covers), `center` a `zoom`, and a `fit` asked before the nodes are measured waits for them; `controller.frame()` gives the frame's size. New options: `onViewChange` on every change of the pan or the zoom, `onResize` with the frame's size, and `glide`, so positions handed in glide to their new places as a layout's do.
