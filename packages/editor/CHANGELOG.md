# @jobber-space/editor

## 0.0.30

### Patch Changes

- 4f839e2: The axes of a look are the app's alone. An app adds one, or a value of one, to any component with a line in its list and a rule in its CSS, and it is a prop, typed by the list: `badge: { rounded: ['full'] }` gives `<Badge rounded="full">`. A list beside the parts (`tone: ['danger']`, or any other name) is an axis of every part. Every component takes its look on its root or its popup, a skeleton takes its part's whole look, and `checkVariants` holds every axis to the CSS and refuses a name that is a state's (`open`, `side`) or a prop's (`title`, `width`). The new type `Look<'button'>`, from `/variants`, is a slot's whole look.
  
  **Breaking** (README, "Moving to axes of the app's own"):
  
  - `variant`, `tone`, `size` and `layout` are no longer built in. An app says where its list is, in `next.config.ts`: `withVariants(config, './src/variants.ts')`, from the new `@jobber-space/components/next`. Without it no part has a variant, and the parts say so in the console in development.
  - `<MenuItem tone="danger">` is `<MenuItem destructive>`; the codemod `variants.mjs` moves it.
  - A DiagramSurface's `background` is an axis of `diagram-surface`, written as `data-background` on the surface, and no `data-variant` on `diagram-background`. A DiagramEdge's `tone` is an axis of `diagram-edge`.
  - A StatusIndicator takes its `size` from a list of its own, `status-indicator`.
  - A Sidebar keeps its `variant` in a phone's drawer.
  - `plain` is gone from the lists: each value in them has a rule in the CSS. Leave out the name of the look a part has without a value, or write its rule (`[data-variant='plain']`).
  - The types of a single axis (`ButtonSize`, `ButtonVariant`, `ControlSize`, `CalendarSize`, `DatePickerSize` and the like) and `LookAxis` are gone: write `ButtonProps['size']` or `Look<'button'>['size']` (README, "The types of a look"). The attribute of an axis written on a part by hand (`data-size`) now gives way to its prop.
- 75a2c6c: Type assertions the compiler doesn't need are gone from the source. Nothing changes for an app: the parts, their types and what they do are the same.
- Updated dependencies [4f839e2]
- Updated dependencies [e04d4d8]
- Updated dependencies [8fe9f47]
- Updated dependencies [886fbe6]
- Updated dependencies [f863369]
- Updated dependencies [17358da]
- Updated dependencies [b1ed218]
- Updated dependencies [1cdba41]
- Updated dependencies [75a2c6c]
  - @jobber-space/components@0.0.30

## 0.0.29

### Patch Changes

- 26a858e: **Breaking:** the kit's theme is gone. `required.css` of each package is the only stylesheet left, and how the parts look is the app's CSS (README, "The look").
  
  - **Gone from `@jobber-space/components`:** `styles.css`, `foundation.css`, `theme/<component>.css`, `themeVariants`, `ThemeVariants` and `kitPageColors`; with them the kit's tokens (`--bg-primary`, `--radius-md` …), the components' variables (`--button-radius` …, `--sidebar-indicator-bg` too) and the shared classes (`popup-surface`, `list-row` …).
  - **Gone from `@jobber-space/editor`:** `editor.css`. Import `@jobber-space/editor/required.css`.
  - **An app that wants to keep the look** copies the CSS from 0.0.28 before the update (README, "Moving off the theme"). An app that already imports `required.css` alone changes nothing.
  - **What an app declares itself** and can't tell from the slots is in the README, "What a part asks of the CSS": the charts' colours and height, a tour's motion, the rule from `data-color-scheme` to `color-scheme`.
  - **A horizontal chart** takes its height from the number of its rows with no rule of the app's.
  - **`codemod/css.mjs` is gone:** an app from a release that old goes to 0.0.28 first.
- Updated dependencies [44afac6]
- Updated dependencies [26a858e]
- Updated dependencies [9289153]
  - @jobber-space/components@0.0.29

## 0.0.28

### Patch Changes

- Updated dependencies [494cc83]
- Updated dependencies [815ce0e]
- Updated dependencies [5a94051]
- Updated dependencies [432389a]
- Updated dependencies [6f8c6fc]
- Updated dependencies [0d232bd]
  - @jobber-space/components@0.0.28

## 0.0.27

### Patch Changes

- Updated dependencies [a60e91c]
  - @jobber-space/components@0.0.27

## 0.0.26

### Patch Changes

- Updated dependencies [a84e833]
  - @jobber-space/components@0.0.26

## 0.0.25

### Patch Changes

- Updated dependencies [20b3fc0]
  - @jobber-space/components@0.0.25

## 0.0.24

### Patch Changes

- c905ef1: An editor hidden and shown again by React's `<Activity>` (a page of Next.js kept by Cache Components, come back to) works on: it threw `The editor view is not available`, and would have started over from its first `defaultValue`. It comes back with the text as last typed.
- 973888b: Lists pasted from Word come in as lists, nested as they were, instead of paragraphs with a bullet or a number in the text. Only what can't be a list, a numbered heading, is still said to the author.
- @jobber-space/components@0.0.24

## 0.0.23

### Patch Changes

- @jobber-space/components@0.0.23

## 0.0.22

### Patch Changes

- Updated dependencies [7327f0c]
- Updated dependencies [18d3fd9]
- Updated dependencies [a8ffdde]
- Updated dependencies [bf08d1c]
  - @jobber-space/components@0.0.22

## 0.0.21

### Patch Changes

- @jobber-space/components@0.0.21

## 0.0.20

### Patch Changes

- 0a5e944: In a `Field`, only the editor's text is the field's control: a toolbar's button and a picture's caption no longer take its `id`, description and name, and pressing the label focuses the text rather than a caption.
- Updated dependencies [ed8286e]
  - @jobber-space/components@0.0.20

## 0.0.19

### Patch Changes

- 6617a33: Dependencies updated: `libphonenumber-js` ^1.13.19 (components), Tiptap ^3.35.3 (editor), `@babel/parser` ^8.1.9 (i18n).
- Updated dependencies [6617a33]
  - @jobber-space/components@0.0.19

## 0.0.18

### Patch Changes

- Updated dependencies [ba92fd1]
  - @jobber-space/components@0.0.18

## 0.0.17

### Patch Changes

- Updated dependencies [689f878]
  - @jobber-space/components@0.0.17

## 0.0.16

### Patch Changes

- Updated dependencies [3e8d590]
  - @jobber-space/components@0.0.16

## 0.0.15

### Patch Changes

- Updated dependencies [e98b48f]
  - @jobber-space/components@0.0.15

## 0.0.14

### Patch Changes

- 57b66c9: The form's fields and the editor carry no look of their own, nor does any component now: `form.css` and `editor.css` are an optional theme, and an app can write the look on `@jobber-space/form/required.css` and `@jobber-space/editor/required.css`, new, beside the components'. An app on the kit's theme looks the same.
  
  - **Breaking:** the typography of a text in the editor and in `TextView` is in `editor.css`, no longer in `styles.css`, `tailwind.css` or `foundation.css`: a page that shows a `TextView` imports `@jobber-space/editor/editor.css`. The `prose-article` class is where it was.
  - The editor's buttons are no longer a Button, and have slots of their own in place of `button`: `text-editor-link-apply`, `text-editor-link-cancel`, `text-editor-link-remove`, `text-editor-link-edit`, `text-editor-link-unlink`, `text-editor-embed-insert`, `text-editor-embed-cancel`, and `text-editor-media-tool`, told by `data-action`, in place of `[data-editor-part='media-tool']`.
  - The editor's icons are empty `text-editor-icon` slots told by `data-icon`, which the CSS draws, no longer an `svg`. So is `scroll-area-scroll-to-end-icon`, and the packages no longer depend on `lucide-react`: an app that imports it has it in its own dependencies.
  - The editor writes `data-size` only when it is given a `size`. A SwitchField writes no `data-orientation`: it is `[data-form-part='switch']`.
  - The answer of `DiscardChangesDialog` that throws the changes away is told by `data-discard`, not by `data-tone='danger'`.
  - `codemod/defaults.mjs` moves an app's selectors that picked a part of the kit by a default it no longer writes, and lists what a person should look at (README, "Moving to parts with no look").
- Updated dependencies [2dc2192]
- Updated dependencies [57b66c9]
- Updated dependencies [b913a76]
- Updated dependencies [5915807]
- Updated dependencies [95a924c]
- Updated dependencies [2f07d37]
- Updated dependencies [9e035c4]
- Updated dependencies [2eb9cf5]
- Updated dependencies [804d901]
  - @jobber-space/components@0.0.14

## 0.0.13

### Patch Changes

- Updated dependencies [b83be45]
- Updated dependencies [c8f156d]
- Updated dependencies [1e24899]
- Updated dependencies [6d95d0b]
- Updated dependencies [20e6755]
- Updated dependencies [bf96423]
- Updated dependencies [9b4995d]
- Updated dependencies [e7b6efa]
- Updated dependencies [ca595ae]
- Updated dependencies [98f32f1]
- Updated dependencies [009c283]
- Updated dependencies [0f2ca8e]
  - @jobber-space/components@0.0.13

## 0.0.12

### Patch Changes

- e5af161: IconButton is gone: a `Button` with an `aria-label` and only an icon inside is the icon button, a square as tall as a text button of its size, by its CSS (`button.css`). A corner `StatusIndicator` beside the icon keeps it square, and so does the spinner while it is pending.
  
  - `@jobber-space/components` removes the `@jobber-space/components/icon-button` entry: `IconButton`, `IconButtonSkeleton`, `iconButtonVariants` and their types, `icon-button.css`, and the `icon-button` and `icon-button-skeleton` slots. `Button` takes `rounded` (`md`, the default, or `full`), as `data-rounded`; `ButtonSkeleton` takes `square` (`data-square`) and `rounded`; `buttonVariants` lists `rounded`, and `ButtonRounded` is exported. The kit's own icon buttons (the popups' ×, `AlertClose`, `ActionBarClear`, `SidebarTrigger`, the audio player's volume, the image viewer's close) are Buttons, ghost and neutral as before, and their props types are `ButtonProps`'s. A codemod moves an app: `node node_modules/@jobber-space/components/codemod/icon-button.mjs src` rewrites the imports to `/button`, `<IconButton>` to `<Button variant="ghost" tone="neutral">` where those weren't set (Button's own defaults are solid and primary) and `<IconButtonSkeleton>` to `<ButtonSkeleton square>`, keeping `rounded`, `size` and the rest, and lists IconButton passed as a value, a re-export and a selector on the `icon-button` slot (README, "Moving off IconButton").
  - `@jobber-space/editor`'s link popover and media tools are Buttons too.
  - `@jobber-space/oxlint-plugin` has `jobber-space/button-name`, in `recommended`: a `Button` with only an icon has an `aria-label`, which replaces IconButton's required one, and a `Button` with text has none, since its CSS would read the label as an icon button's.
- b33f7d3: The looks the components share (`popup-surface`, `list-row`, `control-text`, `focus-ring`, `tap-target` and the rest of
  the README's table) are plain classes in `@layer components` now, no longer Tailwind utilities, and `form.css` and
  `editor.css` are plain CSS too (`docs/plain-css-proposal.md`, step 4). The components, the fields and the editor look and
  behave as before, and the classes keep their names.
  
  What changes for an app that uses these classes on elements of its own:
  
  - **No variant.** `md:popup-surface` or `focus-visible:focus-ring` builds nothing: write the class without it
    (`focus-ring` shows only on keyboard focus by itself), or a rule of the app's own. Search for `:` before a look's name.
  - **No `@apply`.** `@apply focus-ring` is a build error, "Cannot apply unknown utility class": put the class on the
    element.
  - **A utility on the same element wins in every state.** `outline-none focus-ring` shows no ring any more, and `list-row
    bg-surface` no highlight: take that utility away. Search for `outline-none` beside `focus-ring`.
  - A class sorter (oxfmt, Prettier) takes them for classes it doesn't know and puts them first.
  
  `container`, `sidebar-glide` and the safe-area family (`pt-safe`, `pb-safe-4` …) stay Tailwind utilities, with variants
  and `@apply`, and the first two are classes as well, for an app without Tailwind.
  
  Take the three packages together: an older `editor.css` applies `prose-article` and doesn't build with these components.
- 2d9382c: The kit works without Tailwind, the last step of `docs/plain-css-proposal.md`:
  
  - **An app on Tailwind** imports `@jobber-space/components/tailwind.css` after `tailwindcss`, in place of `theme.css`.
    Its utilities, `dark:` and `sidebar-collapsed:` are what they were.
  - **An app without it** imports `@jobber-space/components/styles.css`, plain CSS the browser reads as it is.
    `tailwindcss` is an optional peer dependency.
  
  `styles.css` no longer brings the theme's utilities. An app on Tailwind that imports it (from a snapshot) builds with no
  error and loses `bg-surface`, `rounded-md`, `dark:` and the rest: search the app's CSS for
  `@jobber-space/components/styles.css` and make it `tailwind.css`.
  
  Without Tailwind's reset, a shared look on an app's own element (`popup-surface`, `list-row`) keeps its size, and a tap
  on a part of the kit no longer flashes grey on a phone.
- ed60915: The rest of the move to nested CSS:
  
  - `@jobber-space/editor` draws TextEditor, its toolbar, link popover and media, and TextView from `editor.css`, in `@layer components`. Its elements are found by `data-slot` (`text-editor-…`, `text-view`), and the kit's parts it styles by `data-editor-part`. It uses no `cn` or `tv` any more.
  - `@jobber-space/form` draws its fields' own pieces (a checkbox's row, a switch's column, a number's width) from `form.css` the same way, by `data-slot` (`form-…`) and `data-form-part`.
  - `@jobber-space/components` drops the `@jobber-space/components/<component>/styles` entry and the last two recipes, `button.styles.ts` and `icon-button.styles.ts`, which no part used any more. A story or a tool reads a component's axes from `<name>Variants`.
  - `@jobber-space/config` drops `recipeImportPatterns`, which forbade that entry in apps. An app that spread it into its own `no-restricted-imports` removes it.
- d320ded: **Breaking:** the move of the kit's looks to CSS is finished. Run the codemod after the upgrade, which does most of the steps below and lists what it leaves:
  
  ```sh
  node node_modules/@jobber-space/components/codemod/css.mjs src --cn=#/lib/cn
  ```
  
  - **One stylesheet.** An app imports `@jobber-space/components/tailwind.css`, the theme and every component, after `tailwindcss`. `theme.css` is no longer an entry, and the kit needs no `@source`: its components write no classes.
  - **`tailwindcss` is an optional peer dependency** (`^4.3.5`), for an app that imports `tailwind.css`.
  - **`@jobber-space/components/utils` is gone** (`cn`, `tv`, `mergeClass`, `ClassName`, `VariantProps`). An app takes `cn` itself, built over its own CSS with the kit's `codemod/cn.config.mjs`, and `tailwind-variants` directly (README, "Classes in an app"). The kit no longer depends on `cn` or `tailwind-variants`.
  - **`@jobber-space/components/recipes` is gone.** Each look is a class: `popupSurface` → `popup-surface`, `listItem` → `list-row`, and so on (README, "Shared looks"). `pressable` is a new one.
  - **`appearance` is `variant`** on Card, Radio, Empty, AudioPlayer and RowList, as on Button and Badge. The `data-appearance` attribute is `data-variant`, and the `…Appearance` types are `…Variant`. Badge's deprecated `appearance` is gone.
  - **The font stack no longer reads `--font-geist-sans`.** An app sets its families as `--font-family-sans` and `--font-family-mono`.
  
  `@jobber-space/editor` and `@jobber-space/form` document `tailwind.css` as the import before their own CSS, or `styles.css` without Tailwind.
- 1b37686: A text editor in a `Field` is the field's control: its `FieldLabel` names it and focuses it when pressed, and it is invalid with the field, with no `labelledBy` or `invalid` of its own. Both still win where they're given.
- Updated dependencies [c557bfa]
- Updated dependencies [5ed44e3]
- Updated dependencies [26d99fa]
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
- Updated dependencies [1b37686]
- Updated dependencies [9e31388]
- Updated dependencies [5bedefd]
- Updated dependencies [4100485]
- Updated dependencies [3ec54c5]
- Updated dependencies [3cdb87e]
- Updated dependencies [f161279]
- Updated dependencies [3b73e90]
- Updated dependencies [11602e6]
- Updated dependencies [7041642]
- Updated dependencies [284e288]
- Updated dependencies [c12a6aa]
- Updated dependencies [81de8f7]
- Updated dependencies [65ae733]
- Updated dependencies [fd48589]
- Updated dependencies [7067258]
- Updated dependencies [d0dabbd]
- Updated dependencies [e3a1804]
- Updated dependencies [99e3177]
- Updated dependencies [aab90ec]
- Updated dependencies [bc38d14]
- Updated dependencies [38a9c75]
- Updated dependencies [b33f7d3]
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
- Updated dependencies [d5c1e91]
- Updated dependencies [1965a68]
- Updated dependencies [2d9382c]
- Updated dependencies [ed60915]
- Updated dependencies [d320ded]
- Updated dependencies [bd972de]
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
