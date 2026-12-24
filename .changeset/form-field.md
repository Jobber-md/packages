---
'@jobber-space/form': patch
---

`FormField` (`@jobber-space/form/form-field`): a `Field` bound to a path of the form, for a field of an app's own. It
sets the name, `invalid`, `data-touched` and `data-dirty`, reports the blur once focus has left the whole field, and
gives its child the value, the errors and `onValueChange`: `<FormField field={form.field('contact')}>{({ value, errors,
onValueChange }) => …}</FormField>`. A `Field` wired by hand with `useField` works as before; one that passes on neither
`useFieldRoot` nor `onBlur` never marks its field touched, which `FormField` does. The package's fields are made of it
and look and behave as they did.
