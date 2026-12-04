---
'@jobber-space/i18n': patch
---

The compiler of texts is a module too, `@jobber-space/i18n/compiler`: `compileMessages({ root, workspace })`, `watchMessages(…)` and `describeOwner(root)`, what `i18n-messages` runs, for a script or a bundler's config. `i18n-messages` writes the same files as before; with `--watch` it also watches the texts of the workspace's packages an app joins into its catalog, not only the app's own.

A project of one package whose `pnpm-workspace.yaml` lists no packages (only pnpm's settings, such as `overrides`) is that package, as without the file: it had no owner of texts, and `i18n-messages` failed with "owns no texts and joins none".
