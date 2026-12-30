---
'@jobber-space/form': patch
---

**Breaking:** `@jobber-space/form/form.css` is gone: the package has no look, and how its fields' own parts are drawn is the app's.

- **An app that imports `form.css`** imports `@jobber-space/form/required.css` in its place, and writes the look in a stylesheet of its own. To keep it as it was, copy the `@layer components` block out of `node_modules/@jobber-space/form/dist/form.css` before the update.
- **What to style** is in the README, "The look of the fields": the row of a `CheckboxField` and of a `SwitchField`, the width of a `NumberField`. The marks (`data-form-part`, `form-…` slots) are the same.
- **An app on `required.css`** changes nothing.
