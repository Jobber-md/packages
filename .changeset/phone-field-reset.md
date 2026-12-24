---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

A form's `reset` empties a calling code typed half (`+99`) in a `PhoneField`, also when the field's value stays as it was: the text used to stay in the box while its error went, so the form could be sent without the number the person saw. A `PhoneInput` left with a wrong number is no longer marked invalid once it gets another `value` from the app, a form's `reset` included, and `onInvalidChange` says so.
