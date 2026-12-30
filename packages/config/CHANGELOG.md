# @jobber-space/config

## 0.0.9

### Patch Changes

- Updated dependencies [26a858e]
  - @jobber-space/oxlint-plugin@0.0.10

## 0.0.8

### Patch Changes

- Updated dependencies [c9fe69b]
  - @jobber-space/oxlint-plugin@0.0.9

## 0.0.7

### Patch Changes

- bc38d14: `@jobber-space/components/dev-agent` is gone: the kit is the interface, not its tooling. An app that wants ui-sdk's
  agent bridge in `next dev` builds it in its own `src/lib/dev-agent.ts` from `createAgent` and `agentTools` of
  `@ui-sdk/react/agent` (with `@ui-sdk/react` in its own dependencies, at the kit's version), and still injects that
  file from next.config.ts. `devAgentImportPatterns` now guards `@ui-sdk/*/agent` alone.
- ed60915: The rest of the move to nested CSS:
  
  - `@jobber-space/editor` draws TextEditor, its toolbar, link popover and media, and TextView from `editor.css`, in `@layer components`. Its elements are found by `data-slot` (`text-editor-…`, `text-view`), and the kit's parts it styles by `data-editor-part`. It uses no `cn` or `tv` any more.
  - `@jobber-space/form` draws its fields' own pieces (a checkbox's row, a switch's column, a number's width) from `form.css` the same way, by `data-slot` (`form-…`) and `data-form-part`.
  - `@jobber-space/components` drops the `@jobber-space/components/<component>/styles` entry and the last two recipes, `button.styles.ts` and `icon-button.styles.ts`, which no part used any more. A story or a tool reads a component's axes from `<name>Variants`.
  - `@jobber-space/config` drops `recipeImportPatterns`, which forbade that entry in apps. An app that spread it into its own `no-restricted-imports` removes it.
- Updated dependencies [e5af161]
- Updated dependencies [f53d153]
  - @jobber-space/oxlint-plugin@0.0.8

## 0.0.6

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.
- Updated dependencies [fdc0f42]
  - @jobber-space/oxlint-plugin@0.0.7

## 0.0.5

### Patch Changes

- Updated dependencies [d711057]
  - @jobber-space/oxlint-plugin@0.0.6

## 0.0.4

### Patch Changes

- 1357f1a: What the packages bring is a range now, `^1.2.3`, not an exact version: `tailwind-variants`, `cn`, `country-flag-icons`, `libphonenumber-js` and `lucide-react` (components), every `@tiptap/*` (editor), `@standard-schema/spec` (form, api-contract), `@babel/parser` and `icu-minify` (i18n). An app dedupes them with its own copies and takes a fix without a release of the kit; its lockfile still decides what it installs. ui-sdk's betas stay exact. `@jobber-space/config` takes `@jobber-space/oxlint-plugin` as `workspace:^`, the same version while on `0.0.x`.

## 0.0.3

### Patch Changes

- 88d36b0: Types are imported and exported apart from values. `@jobber-space/oxlint-plugin` gets `jobber-space/separate-type-exports` (in `recommended`): `export type { ButtonProps }` beside `export { Button }`, never `export { Button, type ButtonProps }`. `@jobber-space/config`'s base now holds the imports the same way, for every project (`import/consistent-type-specifier-style`, `typescript/consistent-type-imports` with separate type imports), as the kit did on its own. A project on these versions runs `oxlint --fix` once: both rules fix themselves, except an export with a comment among its names, which is split by hand. The kit's packages split their own exports; what they export is unchanged.
- Updated dependencies [74632ac]
- Updated dependencies [88d36b0]
  - @jobber-space/oxlint-plugin@0.0.5

## 0.0.2

### Patch Changes

- Updated dependencies [a9a0c4b]
  - @jobber-space/oxlint-plugin@0.0.4

## 0.0.1

### Patch Changes

- c72ef40: A new package: the shared settings the kit itself runs. `@jobber-space/config/tsconfig.json` (a strict base), `@jobber-space/config/oxfmt` (`formatConfig({ workspace, first, ignorePatterns })`), `@jobber-space/config/oxlint` (the rules with `@jobber-space/oxlint-plugin` and its recommended ones) and `/oxlint-base` (without the plugin).
