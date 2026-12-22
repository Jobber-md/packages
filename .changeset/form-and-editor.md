---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/form': patch
---

The form's fields and the editor carry no look of their own, nor does any component now: `form.css` and `editor.css` are an optional theme, and an app can write the look on `@jobber-space/form/required.css` and `@jobber-space/editor/required.css`, new, beside the components'. An app on the kit's theme looks the same.

- **Breaking:** the typography of a text in the editor and in `TextView` is in `editor.css`, no longer in `styles.css`, `tailwind.css` or `foundation.css`: a page that shows a `TextView` imports `@jobber-space/editor/editor.css`. The `prose-article` class is where it was.
- The editor's buttons are no longer a Button, and have slots of their own in place of `button`: `text-editor-link-apply`, `text-editor-link-cancel`, `text-editor-link-remove`, `text-editor-link-edit`, `text-editor-link-unlink`, `text-editor-embed-insert`, `text-editor-embed-cancel`, and `text-editor-media-tool`, told by `data-action`, in place of `[data-editor-part='media-tool']`.
- The editor's icons are empty `text-editor-icon` slots told by `data-icon`, which the CSS draws, no longer an `svg`. So is `scroll-area-scroll-to-end-icon`, and the packages no longer depend on `lucide-react`: an app that imports it has it in its own dependencies.
- The editor writes `data-size` only when it is given a `size`. A SwitchField writes no `data-orientation`: it is `[data-form-part='switch']`.
- The answer of `DiscardChangesDialog` that throws the changes away is told by `data-discard`, not by `data-tone='danger'`.
- `codemod/defaults.mjs` moves an app's selectors that picked a part of the kit by a default it no longer writes, and lists what a person should look at (README, "Moving to parts with no look").
