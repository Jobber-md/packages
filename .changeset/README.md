# Changesets

A pull request that changes a published package (`@jobber-space/components`, `@jobber-space/form`,
`@jobber-space/editor`, `@jobber-space/oxlint-plugin`, `@jobber-space/i18n`, `@jobber-space/email-components`, `@jobber-space/password-strength`, `@jobber-space/config`, `@jobber-space/i18n-next`, `@jobber-space/utils`, `@jobber-space/search-params`, `@jobber-space/api`, `@jobber-space/jobs`) comes with a
changeset: `pnpm changeset`, pick the packages, `patch` while the package is on `0.0.x` (from `0.1.0`, `minor` for a breaking change), and one line of what changed for
the apps that use it. It doesn't touch the version: a changeset is a file of its own, so pull requests open side by side
never conflict over it. A change to the playground or the tooling alone needs none.

On a merge to `main`, the release workflow opens (or updates) the pull request "Version packages": every changeset since
the last release turned into the new version and the CHANGELOGs. A person merges it when the kit should be released,
and the workflow then publishes the packages to npm and tags them. `components`, `form` and `editor`
are released together, under one version, and so are `i18n` and `i18n-next`; every other package has its own. What is checked before that merge: the root README, "Preparing a release".
