# Changesets

A change to a published package (`@jobber-space/components`, `@jobber-space/form`) comes with a changeset:
`pnpm changeset`, pick the packages, `patch` while the kit is on `0.0.x`, and one line of what changed for the apps that
use it. The two packages are released together, under one version.

On a merge to `main`, the release workflow opens (or updates) the pull request "Version packages", which bumps the
versions and writes the CHANGELOGs; merging that pull request publishes them to npm.
