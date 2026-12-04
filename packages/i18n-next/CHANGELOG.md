# @jobber-space/i18n-next

## 0.0.2

### Patch Changes

- 88d36b0: Types are imported and exported apart from values. `@jobber-space/oxlint-plugin` gets `jobber-space/separate-type-exports` (in `recommended`): `export type { ButtonProps }` beside `export { Button }`, never `export { Button, type ButtonProps }`. `@jobber-space/config`'s base now holds the imports the same way, for every project (`import/consistent-type-specifier-style`, `typescript/consistent-type-imports` with separate type imports), as the kit did on its own. A project on these versions runs `oxlint --fix` once: both rules fix themselves, except an export with a comment among its names, which is split by hand. The kit's packages split their own exports; what they export is unchanged.
- Updated dependencies [88d36b0]
  - @jobber-space/i18n@0.0.6

## 0.0.1

### Patch Changes

- ebfbca1: A new package: `@jobber-space/i18n` in a Next.js app. The locale in every address and the proxy that answers for it, `LocaleProvider` and the hooks of client components (with a `react-server` build for shared components), the translator, formatter and time zones of server code, typed links and redirects, a language's name. The app gives its languages (`defineLocales`) and its request config (`defineRequestConfig`) by two aliases of its `next.config.ts`.
- Updated dependencies [862028c]
  - @jobber-space/i18n@0.0.5
