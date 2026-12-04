---
'@jobber-space/form': patch
---

`useFormDialog` (`@jobber-space/form/use-form-dialog`): a form of `useForm` in a dialog. Closing the dialog with changes asks "Discard changes?" first, whichever way it closes (`useDiscardGuard` of `@jobber-space/components/discard-changes`), a successful submit that closes it doesn't, and once it has closed the form goes back to its starting point (or to `defaults`, the record being edited), so the next opening is clean.
