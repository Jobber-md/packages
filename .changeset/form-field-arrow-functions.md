---
'@jobber-space/form': patch
---

`form.Field` and `form.Subscribe` are arrow functions, not methods: an app's type-aware lint (`unbound-method`) no longer flags `<form.Field>` and `<form.Subscribe>`.
