# @jobber-space/oxlint-plugin

[oxlint](https://oxc.rs/docs/guide/usage/linter) rules for apps built on
[`@jobber-space/components`](https://www.npmjs.com/package/@jobber-space/components). Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add -D @jobber-space/oxlint-plugin
```

```ts
// oxlint.config.ts
import { defineConfig } from 'oxlint';

import recommended from '@jobber-space/oxlint-plugin/recommended';

export default defineConfig({
  jsPlugins: ['@jobber-space/oxlint-plugin'],
  rules: { ...recommended },
});
```

| Rule                                      | What it holds                                                                                   |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `jobber-space/no-arbitrary-color`         | Colours come from the theme's tokens, never `bg-[#…]` or a colour in `shadow-[…]`               |
| `jobber-space/no-arbitrary-scale-value`   | A length the scale has is written from it: `max-w-270`, not `max-w-[67.5rem]`                   |
| `jobber-space/blank-line-after-directive` | A blank line after `'use client'` and `'use server'` (fixable)                                  |
| `jobber-space/no-class-concatenation`     | Class names are joined with `cn()`, never with a template string or `+`                         |
| `jobber-space/gauge-name`                 | A `Progress` or a `Meter` has a name                                                            |
| `jobber-space/focusable-disabled-trigger` | A `TooltipTrigger` that can be disabled takes `focusableWhenDisabled`                           |
| `jobber-space/no-mixed-parts`             | Card's parts in a `Card`, Empty's in an `Empty`, and no Card only to frame an Empty             |
| `jobber-space/icon-size-token`            | An icon takes no `size-3`, `size-3.5` or `size-4`: its part sizes it                            |
| `jobber-space/card-size`                  | A `Card`'s padding and gap come from its `size`, never `p-*` or `gap-*`                         |
| `jobber-space/button-name`                | A `Button` with only an icon has an `aria-label`, and one with text has none                    |
| `jobber-space/separate-type-exports`      | Types are exported apart from values: `export type { X }` beside `export { y }` (fixable)       |
| `jobber-space/no-export-all`              | A module re-exports by name, never `export * from` (not in `recommended`)                       |
| `jobber-space/no-restricted-text`         | Text a project keeps out of its files, by pattern (off unless configured; not in `recommended`) |

## A Next.js app on `@jobber-space/i18n-next`

`@jobber-space/oxlint-plugin/next` turns on three more rules, for an app on
[`@jobber-space/i18n-next`](https://www.npmjs.com/package/@jobber-space/i18n-next):

```ts
import next from '@jobber-space/oxlint-plugin/next';

export default defineConfig({
  jsPlugins: ['@jobber-space/oxlint-plugin'],
  rules: { ...recommended, ...next },
});
```

| Rule                                | What it holds                                                                                                        |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `jobber-space/one-translator`       | One `useTranslations()` or `getTranslations()` per function, with the whole keys                                     |
| `jobber-space/metadata-shape`       | `generateMetadata` returns its object over several lines, after a blank line (fixable)                               |
| `jobber-space/client-language-name` | A client component names a language through `useLanguageName()`, never `format.displayName(…, { type: 'language' })` |

It has a version of its own. The rules know the parts and tokens of `@jobber-space/components`, so a change of those
comes with a changeset here too when a rule names them. oxlint's JS plugins are still experimental. MIT.
