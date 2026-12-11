---
'@jobber-space/components': patch
---

Field (with FieldGroup, FieldContent, FieldLabel, FieldTitle, FieldControl, FieldDescription, FieldError, FieldErrors and
FieldSkeleton), FieldSet with FieldLegend, and FileDropzone draw their looks from nested CSS in `@layer components`
(`field.css`, `fieldset.css`, `file-dropzone.css`, imported by `theme.css`) instead of `tv` recipes, and look the same.
A className passed to them is the app's alone, and wins by layer. Field's look follows its `data-orientation`
(`vertical` by default, as before); several errors in FieldErrors are a `<ul>`, which the CSS draws as a list.
`fieldVariants` lists the orientations; `field/styles` is gone with the recipes.
