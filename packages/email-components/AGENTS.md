# `@jobber-space/email-components`

The parts of a letter (`README.md`). It stands apart from the rest of the kit: nothing of it is imported here, and no
other package imports this one. Lint keeps the kit, Next and Node's modules out.

- **Parts only.** No letters, no texts, no translations, no sending.
- **Inline styles and tables.** No classes, no CSS variables, no stylesheet: mail clients drop them.
- **Colours and fonts come from the theme a part is made with,** never from a literal in it. No React context and no
  hooks: the parts load in React's server components. The defaults (`src/theme.ts`) are the components' neutral light theme in hex: when that changes, they
  do too.
- **The HTML is the product.** A change to it changes every letter of every project: say so in the changeset, and look
  at it in Outlook and Gmail, not only in a browser.
- **React Email's notice (MIT) stays** in `button.tsx` and `preheader.tsx`. It is below the imports, or TypeScript drops
  it from `dist`.
