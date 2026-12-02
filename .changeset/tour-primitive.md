---
'@jobber-space/components': patch
---

`Tour` is now a primitive of the kit's own (`tour.core.ts`, on `definePrimitive`), rendered with ui-sdk's `createParts` and Popover: its props, parts and behaviour stay as they were. `useTourStep` is gone, as it read the step from a context that changed on every step: an app shows the progress and labels Next from its own step and count (`last = step + 1 === count`), which the tour keeps together with the step on screen while the next one is pending.
