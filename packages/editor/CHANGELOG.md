# @jobber-space/editor

## 0.0.12

### Patch Changes

- e5af161: IconButton is gone: a `Button` with an `aria-label` and only an icon inside is the icon button, a square as tall as a text button of its size, by its CSS (`button.css`). A corner `StatusIndicator` beside the icon keeps it square, and so does the spinner while it is pending.
  
  - `@jobber-space/components` removes the `@jobber-space/components/icon-button` entry: `IconButton`, `IconButtonSkeleton`, `iconButtonVariants` and their types, `icon-button.css`, and the `icon-button` and `icon-button-skeleton` slots. `Button` takes `rounded` (`md`, the default, or `full`), as `data-rounded`; `ButtonSkeleton` takes `square` (`data-square`) and `rounded`; `buttonVariants` lists `rounded`, and `ButtonRounded` is exported. The kit's own icon buttons (the popups' ×, `AlertClose`, `ActionBarClear`, `SidebarTrigger`, the audio player's volume, the image viewer's close) are Buttons, ghost and neutral as before, and their props types are `ButtonProps`'s. A codemod moves an app: `node node_modules/@jobber-space/components/codemod/icon-button.mjs src` rewrites the imports to `/button`, `<IconButton>` to `<Button variant="ghost" tone="neutral">` where those weren't set (Button's own defaults are solid and primary) and `<IconButtonSkeleton>` to `<ButtonSkeleton square>`, keeping `rounded`, `size` and the rest, and lists IconButton passed as a value, a re-export and a selector on the `icon-button` slot (README, "Moving off IconButton").
  - `@jobber-space/editor`'s link popover and media tools are Buttons too.
  - `@jobber-space/oxlint-plugin` has `jobber-space/button-name`, in `recommended`: a `Button` with only an icon has an `aria-label`, which replaces IconButton's required one, and a `Button` with text has none, since its CSS would read the label as an icon button's.
- ed60915: The rest of the move to nested CSS:
  
  - `@jobber-space/editor` draws TextEditor, its toolbar, link popover and media, and TextView from `editor.css`, in `@layer components`. Its elements are found by `data-slot` (`text-editor-…`, `text-view`), and the kit's parts it styles by `data-editor-part`. It uses no `cn` or `tv` any more.
  - `@jobber-space/form` draws its fields' own pieces (a checkbox's row, a switch's column, a number's width) from `form.css` the same way, by `data-slot` (`form-…`) and `data-form-part`.
  - `@jobber-space/components` drops the `@jobber-space/components/<component>/styles` entry and the last two recipes, `button.styles.ts` and `icon-button.styles.ts`, which no part used any more. A story or a tool reads a component's axes from `<name>Variants`.
  - `@jobber-space/config` drops `recipeImportPatterns`, which forbade that entry in apps. An app that spread it into its own `no-restricted-imports` removes it.
- d320ded: **Breaking:** the move of the kit's looks to CSS is finished. Run the codemod after the upgrade, which does most of the steps below and lists what it leaves:
  
  ```sh
  node node_modules/@jobber-space/components/codemod/css.mjs src --cn=#/lib/cn
  ```
  
  - **One stylesheet.** An app imports `@jobber-space/components/styles.css`, the theme and every component, after `tailwindcss`. `theme.css` is no longer an entry, and the kit needs no `@source`: its components write no classes.
  - **`tailwindcss` is a peer dependency** (`^4.3.5`). The app's Tailwind compiles the kit's CSS.
  - **`@jobber-space/components/utils` is gone** (`cn`, `tv`, `mergeClass`, `ClassName`, `VariantProps`). An app takes `cn` itself, built over its own CSS with the kit's `codemod/cn.config.mjs`, and `tailwind-variants` directly (README, "Classes in an app"). The kit no longer depends on `cn` or `tailwind-variants`.
  - **`@jobber-space/components/recipes` is gone.** Each look is a utility class: `popupSurface` → `popup-surface`, `listItem` → `list-row`, and so on (README, "Shared looks"). `pressable` is a new utility.
  - **`appearance` is `variant`** on Card, Radio, Empty, AudioPlayer and RowList, as on Button and Badge. The `data-appearance` attribute is `data-variant`, and the `…Appearance` types are `…Variant`. Badge's deprecated `appearance` is gone.
  - **The font stack no longer reads `--font-geist-sans`.** An app sets its families as `--font-family-sans` and `--font-family-mono`.
  
  `@jobber-space/editor` and `@jobber-space/form` document `styles.css` as the import before their own CSS.
- Updated dependencies [c557bfa]
- Updated dependencies [5ed44e3]
- Updated dependencies [d2b539e]
- Updated dependencies [304f9c5]
- Updated dependencies [1b1ca3e]
- Updated dependencies [085be9c]
- Updated dependencies [09295fc]
- Updated dependencies [8a8adee]
- Updated dependencies [639234c]
- Updated dependencies [c4d560e]
- Updated dependencies [66629c8]
- Updated dependencies [f4d18c0]
- Updated dependencies [76e313a]
- Updated dependencies [a8a9da5]
- Updated dependencies [e5af161]
- Updated dependencies [bdb25e2]
- Updated dependencies [c12395a]
- Updated dependencies [9e31388]
- Updated dependencies [5bedefd]
- Updated dependencies [4100485]
- Updated dependencies [3ec54c5]
- Updated dependencies [3cdb87e]
- Updated dependencies [f161279]
- Updated dependencies [3b73e90]
- Updated dependencies [11602e6]
- Updated dependencies [284e288]
- Updated dependencies [c12a6aa]
- Updated dependencies [d0dabbd]
- Updated dependencies [99e3177]
- Updated dependencies [aab90ec]
- Updated dependencies [bc38d14]
- Updated dependencies [38a9c75]
- Updated dependencies [2e122d8]
- Updated dependencies [d92f708]
- Updated dependencies [66d0946]
- Updated dependencies [9a9351f]
- Updated dependencies [fc3287c]
- Updated dependencies [1b3c748]
- Updated dependencies [6a6194a]
- Updated dependencies [0cc74fe]
- Updated dependencies [6bc929d]
- Updated dependencies [f53d153]
- Updated dependencies [58a88fb]
- Updated dependencies [86672ae]
- Updated dependencies [cdc9d03]
- Updated dependencies [bf031e0]
- Updated dependencies [6592b37]
- Updated dependencies [1965a68]
- Updated dependencies [ed60915]
- Updated dependencies [d320ded]
- Updated dependencies [b4c465a]
- Updated dependencies [3c1e394]
  - @jobber-space/components@0.0.12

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
