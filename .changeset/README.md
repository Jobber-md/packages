# Changesets

A pull request that changes a published package (`@jobber-space/components`, `@jobber-space/form`) bumps its version
itself:

1. `pnpm changeset`: pick the packages, `patch` while the kit is on `0.0.x`, and one line of what changed for the apps
   that use it.
2. `pnpm changeset version`: the changeset becomes the new version and an entry in each CHANGELOG.md. Commit both.

The two packages are released together, under one version. CI fails on a changeset left unversioned. Once the pull
request is merged, the release workflow publishes the new version to npm and tags it: every merge to `main` that bumps
the version is a release. A change to the playground or the tooling alone needs no changeset.

There is no "Version packages" pull request: the enterprise's policy doesn't let GitHub Actions create pull requests.
