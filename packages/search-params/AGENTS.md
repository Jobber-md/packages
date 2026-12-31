# `@jobber-space/search-params`

A page's address through its zod schema (`README.md`). It stands apart from the rest of the kit: nothing of it is
imported here, and no other package imports this one.

- **Plain functions.** A server, a link and a browser use them alike: no React, no Next.js, no Node (lint keeps them
  out). The hooks that write the browser's address stay in the apps.
- **`zod/v4/core` alone,** never `zod` or `zod/mini`: an app's schema may come from either, and both are built on it.
  `zod` is a peer dependency, as the schemas are the app's.
- **The schema says what an absent parameter reads as** (`absentValue`): the field is asked with `undefined`, its kind is
  never looked at. A refused or empty parameter reads as an absent one, and a value an absent one reads as is never
  written, so an address reads back as the values it was made of.
- **Scalars only.** An address has no one shape for a list or an object: a field of that kind is a type error.
- **Every exported name is public API.** A change comes with a test, for `zod` and `zod/mini`, and a changeset.
