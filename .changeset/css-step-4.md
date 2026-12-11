---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/form': patch
'@jobber-space/config': patch
---

The rest of the move to nested CSS:

- `@jobber-space/editor` draws TextEditor, its toolbar, link popover and media, and TextView from `editor.css`, in `@layer components`. Its elements are found by `data-slot` (`text-editor-…`, `text-view`), and the kit's parts it styles by `data-editor-part`. It uses no `cn` or `tv` any more.
- `@jobber-space/form` draws its fields' own pieces (a checkbox's row, a switch's column, a number's width) from `form.css` the same way, by `data-slot` (`form-…`) and `data-form-part`.
- `@jobber-space/components` drops the `@jobber-space/components/<component>/styles` entry and the last two recipes, `button.styles.ts` and `icon-button.styles.ts`, which no part used any more. A story or a tool reads a component's axes from `<name>Variants`.
- `@jobber-space/config` drops `recipeImportPatterns`, which forbade that entry in apps. An app that spread it into its own `no-restricted-imports` removes it.
