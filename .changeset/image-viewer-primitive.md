---
'@jobber-space/components': patch
---

`ImageViewer` is a primitive of its own now (`imageViewer`, `definePrimitive`), the zoom folded into it, its look and behaviour unchanged: the steps, the keys, the swipe, the press beside the image and the zoom no longer live in React. While it is open, `viewer` (`createImageViewerController`: `show`, `next`, `previous`, `first`, `last`, `zoomIn`, `zoomOut`, `resetZoom`, `getIndex`) steps and zooms it from code, and an agent through ui-sdk's bridge calls the same. `onIndexChange` gets, after the index, its details: why it changed (`trigger-press`, `keyboard`, `swipe`, `imperative`) and the event. The stage is a group named by `label`.
