# @jobber-space/editor

## 0.0.11

### Patch Changes

- fe90218: Dependencies updated: `lucide-react` ^1.89.0 (components and editor), Tiptap ^3.35.2 (editor), `@babel/parser` ^8.1.6 and `icu-minify` ^4.16.0 (i18n), `@formatjs/intl-localematcher` ^0.10.4 (i18n-next).
- Updated dependencies [bb87640]
- Updated dependencies [72e338d]
- Updated dependencies [5eb87cb]
- Updated dependencies [c3fb759]
- Updated dependencies [2fd555f]
- Updated dependencies [fe90218]
  - @jobber-space/components@0.0.11

## 0.0.10

### Patch Changes

- Updated dependencies [8f19f6a]
  - @jobber-space/components@0.0.10

## 0.0.9

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.
- Updated dependencies [fdc0f42]
  - @jobber-space/components@0.0.9

## 0.0.8

### Patch Changes

- Updated dependencies [a500938]
  - @jobber-space/components@0.0.8

## 0.0.7

### Patch Changes

- 1357f1a: What the packages bring is a range now, `^1.2.3`, not an exact version: `tailwind-variants`, `cn`, `country-flag-icons`, `libphonenumber-js` and `lucide-react` (components), every `@tiptap/*` (editor), `@standard-schema/spec` (form, api-contract), `@babel/parser` and `icu-minify` (i18n). An app dedupes them with its own copies and takes a fix without a release of the kit; its lockfile still decides what it installs. ui-sdk's betas stay exact. `@jobber-space/config` takes `@jobber-space/oxlint-plugin` as `workspace:^`, the same version while on `0.0.x`.
- Updated dependencies [6c147fd]
- Updated dependencies [0a335a4]
- Updated dependencies [667e88b]
- Updated dependencies [37d1128]
- Updated dependencies [524dd4b]
- Updated dependencies [bf82e38]
- Updated dependencies [20c18d2]
- Updated dependencies [9f0bde1]
- Updated dependencies [ee0ec4e]
- Updated dependencies [d1cf235]
- Updated dependencies [729d3f3]
- Updated dependencies [111bd45]
- Updated dependencies [09c2b47]
- Updated dependencies [1357f1a]
- Updated dependencies [d24e2e1]
- Updated dependencies [035d253]
- Updated dependencies [358ee11]
- Updated dependencies [f2aa5c0]
- Updated dependencies [9123b33]
- Updated dependencies [85d7ccf]
- Updated dependencies [8de7d66]
- Updated dependencies [7fb918a]
- Updated dependencies [3b9ac4f]
- Updated dependencies [7a1d558]
- Updated dependencies [b1d07dc]
- Updated dependencies [82fda74]
- Updated dependencies [da1fee1]
- Updated dependencies [dd785f8]
- Updated dependencies [875d9aa]
- Updated dependencies [ed1f9f3]
- Updated dependencies [0622726]
- Updated dependencies [504e2f6]
- Updated dependencies [7d4672b]
  - @jobber-space/components@0.0.7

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
