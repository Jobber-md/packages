# `@jobber-space/utils`

Small plain helpers (`README.md`). It stands apart from the rest of the kit: nothing of it is imported here, and no
other package imports this one. Lint keeps React, the kit and Node's modules out.

- **One topic per entry, no root entry.** `./dates` is the first. A new topic is a new folder under `src/` and a new
  entry in `exports`, never a name added to another topic or a root `index.ts` that gathers everything.
- **Only what any project could use.** No product's names, rules or data; a helper one app alone needs stays in that
  app.
- **Every exported name is public API.** Adding one is a decision, renaming or removing one breaks projects on their
  next version. A change comes with a test and a changeset.
- **The same everywhere.** No environment, no globals beyond the language's (`Intl`, `Date`): the same result in a
  browser and on a server.
