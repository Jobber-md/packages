# `@jobber-space/email-components`

The parts of a letter as plain functions (`README.md`). It stands apart from the rest of the kit: nothing of it is
imported here, and no other package imports this one. Lint keeps React, the kit and Node's modules out.

- **Parts only.** No letters, no texts, no translations, no sending.
- **Every part is made with `element`** (`src/html.ts`), which escapes text and checks addresses. `ownMarkup` skips both:
  it is for the package's own constant markup (Outlook's comments), never for a value that a caller gives.
- **A change to `src/html.ts` comes with a test** (`test/html.test.mjs`, `pnpm test`): it is what keeps a person's text
  from becoming markup.
- **A part is an inline function its `create…` returns,** never a function exported by name: TypeScript couldn't write the
  type of a project's own `export const parts` (TS2883).
- **Inline styles and tables.** No classes, no CSS variables, no stylesheet: mail clients drop them.
- **Colours and fonts come from the theme a part is made with,** never from a literal in it. The defaults
  (`src/theme.ts`) are the components' neutral light theme in hex: when that changes, they do too.
- **The HTML is the product.** A change to it changes every letter of every project: say so in the changeset, and look
  at it in Outlook and Gmail, not only in a browser.
- **React Email's notice (MIT) stays** in `button.ts` and `preheader.ts`. It is below the imports, or TypeScript drops
  it from `dist`.
