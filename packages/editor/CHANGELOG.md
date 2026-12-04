# @jobber-space/editor

## 0.0.6

### Patch Changes

- 88d36b0: Types are imported and exported apart from values. `@jobber-space/oxlint-plugin` gets `jobber-space/separate-type-exports` (in `recommended`): `export type { ButtonProps }` beside `export { Button }`, never `export { Button, type ButtonProps }`. `@jobber-space/config`'s base now holds the imports the same way, for every project (`import/consistent-type-specifier-style`, `typescript/consistent-type-imports` with separate type imports), as the kit did on its own. A project on these versions runs `oxlint --fix` once: both rules fix themselves, except an export with a comment among its names, which is split by hand. The kit's packages split their own exports; what they export is unchanged.
- Updated dependencies [f90dfc2]
- Updated dependencies [32cf18c]
- Updated dependencies [9f07239]
- Updated dependencies [9b257f0]
- Updated dependencies [bd1eba1]
- Updated dependencies [e99afb4]
- Updated dependencies [5fcb4d7]
- Updated dependencies [6fa6b23]
- Updated dependencies [f883ae5]
- Updated dependencies [af6581e]
- Updated dependencies [74632ac]
- Updated dependencies [88d36b0]
- Updated dependencies [f32662c]
- Updated dependencies [7e1d0af]
  - @jobber-space/components@0.0.6

## 0.0.5

### Patch Changes

- Updated dependencies [9bd3296]
- Updated dependencies [ea1b1d8]
  - @jobber-space/components@0.0.5

## 0.0.4

### Patch Changes

- 862028c: Dependencies updated: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.24 and `lucide-react` 1.87.0 (components and editor), `@babel/parser` 8.1.5 (i18n). lucide-react stays an exact version: an app on another one gets a second copy of the icons it uses.
- Updated dependencies [6a6310c]
- Updated dependencies [8e5c4ef]
- Updated dependencies [862028c]
  - @jobber-space/components@0.0.4

## 0.0.3

### Patch Changes

- daf7e7a: `createTextEditor({ features })`: an editor of the app's own choice of features, with features of its own. `headings()`, `quotes()`, `tables()` and `media()` are the kit's; `defineFeature` (from `/schema`), `defineEditorFeature` and `defineViewFeature` (from `/static`) make one of the app's. `createTextSchema` is the kind of text its editor, its reader (`createTextView`) and its check share, and a feature that isn't used isn't in the page. `TextEditor`, `TextView` and `checkStoredText` take the same props and write the same documents as before. `TextEditor`'s `features` are read once, as it starts, as its document is.
- @jobber-space/components@0.0.3

## 0.0.2

### Patch Changes

- c717753: `@jobber-space/editor`, a new package: `TextEditor` on Tiptap 3.35.1, with its toolbar, links, tables and media; `TextView` and `renderRichText` for the server; the Tiptap extensions and `checkStoredText` (`/schema`); the document's names and link and video helpers without Tiptap (`/document`). Texts by a typed `texts` prop, what a text holds by `features`, its files by `media`.
- f0a37d4: `lucide-react` 1.86.0 (from 1.85.0).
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
