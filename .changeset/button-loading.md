---
'@jobber-space/components': patch
---

Button: a `loading` prop that holds it pending from outside (a form's submit button, a mutation started elsewhere), in the same state an `onClick` promise gives; the two make one wait, announced once.
