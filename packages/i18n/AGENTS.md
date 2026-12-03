# `@jobber-space/i18n`

The engine of texts in several languages (`README.md`). It stands apart from the rest of the kit: nothing of it is
imported here, and the components, the form and the editor don't import it (their texts are English, props override
them).

- **No React, no Next, no texts and no languages of its own** (lint keeps the first two out). The languages are the
  project's, `locales` of `"i18n"` in package.json; the examples use any.
- **`scripts/compile-messages.mjs`** runs with no build, in the folder of the package whose texts it compiles: the
  workspace's root and the installed packages are found from there, never from the engine's own place.
- **`loader.cjs`** runs in the bundler on every module of an app. A key's registration stays a pure call, or a page
  carries the texts of code it doesn't run.
- **A change to what `i18n-messages` writes** changes the files of every project that uses it: say so in the changeset.
- **Try it in a project outside the workspace:** `pnpm pack`, an app with two languages and an installed package that
  owns texts, `i18n-messages`, `tsc`, and a `next build` through the loader.
