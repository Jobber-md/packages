---
'@jobber-space/form': patch
---

`onSubmit` gets `form.saved(values)`: the values are the form's new starting point, as with `reset(values)`, and what the
person typed while the request was on its way stays in its field, still to save.
