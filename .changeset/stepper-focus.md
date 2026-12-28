---
'@jobber-space/components': patch
---

Stepper: the focus isn't lost as a step changes. When the step takes away what had it (the field Enter was pressed in, a Next that isn't on the last step), the new step's panel takes it, so a screen reader says the step's title and Tab goes on from there, not from the top of the page. A field with `autoFocus` takes it instead, and focus put elsewhere stays there. A `StepperPanel` has `tabIndex={-1}` for it, and no outline.
