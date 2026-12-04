# @jobber-space/form

## 0.0.5

### Patch Changes

- 448c543: New fields under `@jobber-space/form/fields/`: `CheckboxField`, `SwitchField` and `TextareaField`; `ComboboxField`, one value or, with `multiple`, several as chips; `DateField` (`'2026-11-01'`) and `DateTimeField` (wall time, `'2026-11-01T09:30'`), whose half-typed day shows its reason and holds the submit; `PhoneField` (E.164), which holds the submit on a number its country has none like. `subField(field, key)` gives a group of fields the paths under one field's. A control's own refusal (`useControlIssue`) with a `message` and no `text` now shows: comparing `text` alone dropped it.
- 1a9af50: `useFormDialog` (`@jobber-space/form/use-form-dialog`): a form of `useForm` in a dialog. Closing the dialog with changes asks "Discard changes?" first, whichever way it closes (`useDiscardGuard` of `@jobber-space/components/discard-changes`), a successful submit that closes it doesn't, and once it has closed the form goes back to its starting point (or to `defaults`, the record being edited), so the next opening is clean.
- Updated dependencies [9bd3296]
- Updated dependencies [ea1b1d8]
  - @jobber-space/components@0.0.5

## 0.0.4

### Patch Changes

- Updated dependencies [6a6310c]
- Updated dependencies [8e5c4ef]
- Updated dependencies [862028c]
  - @jobber-space/components@0.0.4

## 0.0.3

### Patch Changes

- @jobber-space/components@0.0.3

## 0.0.2

### Patch Changes

- ca5fe60: `@jobber-space/form/form.css`, new: the Tailwind classes the fields use. Without it `NumberField` fills its column instead of stopping at 12rem (`max-w-48`). An app adds one line to its stylesheet, after the theme: `@import '@jobber-space/form/form.css';`.
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [e5275d3]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [e84ff4a]
- Updated dependencies [ae9f07f]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [f0a37d4]
- Updated dependencies [14c4911]
- Updated dependencies [ca8d008]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [1d6d8f4]
- Updated dependencies [2d0e067]
  - @jobber-space/components@0.0.2

## 0.0.1

### Patch Changes

- 804ec17: The first release: the components, the theme and the forms, from the monorepo where they were `@repo/ui` and `@repo/form`.
- Updated dependencies [804ec17]
  - @jobber-space/components@0.0.1
