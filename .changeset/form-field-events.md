---
'@jobber-space/form': patch
---

useForm: `onFieldChange` runs a listener by path when the person changes a field, never on `setValue` or `reset`. A
field's binding (`useField`, `<form.Field>`) has `touched`, `dirty` and `onBlur`; the kit's fields mark their `Field`
with `data-touched` and `data-dirty`, and `useFieldRoot` (`@jobber-space/form/field-root`) does it for an app's own
field, counting a blur once focus has left the whole field.
