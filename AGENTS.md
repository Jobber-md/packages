# Jobber Space packages

React components (`packages/components`, `@jobber-space/components`), forms (`packages/form`, `@jobber-space/form`), a
rich text editor on Tiptap (`packages/editor`, `@jobber-space/editor`), lint rules for the apps that use them (`packages/oxlint-plugin`, `@jobber-space/oxlint-plugin`, which the kit lints itself
with, from source), the shared TypeScript, oxfmt and oxlint settings (`packages/config`, `@jobber-space/config`, the kit's own too, from source), texts in several languages (`packages/i18n`, `@jobber-space/i18n`, apart from the rest, and its Next.js side, `packages/i18n-next`, `@jobber-space/i18n-next`), the parts of a letter (`packages/email-components`,
`@jobber-space/email-components`, apart from the rest too), how hard a password is to guess (`packages/password-strength`,
`@jobber-space/password-strength`, apart too), small plain helpers (`packages/utils`, `@jobber-space/utils`, apart too), a page's address through its zod schema (`packages/search-params`,
`@jobber-space/search-params`, apart too), an HTTP API a resource at a time, its
server and its client (`packages/api`, `@jobber-space/api`, apart too), background jobs on PostgreSQL (`packages/jobs`,
`@jobber-space/jobs`, apart too), the playground (`apps/playground`) and an app with a look of its own (`apps/own-look`), published to npm under MIT by Jobber Space SRL. Each part has its own `AGENTS.md`:
read the one of the part you change.

- **Public.** Everything here is open to anyone: no product's data, no client's name, no internal links or decision
  numbers of the apps that use the kit. Examples and demos use invented data (`ana@example.com`).
- **No app inside.** The kit knows nothing of the apps that use it: what one app alone needs stays in that app.
- **Texts are English,** written where they're said, and a prop overrides each (`packages/components/AGENTS.md`,
  "Texts"). No i18n, no provider: `@jobber-space/i18n` and `@jobber-space/i18n-next` are for apps, and the other packages don't import them.

## Dependencies

- **What a package publishes depends on a range** (`^1.2.3`, in `dependencies` or the catalog); a prerelease stays
  exact. `pnpm add` writes an exact version (`saveExact`), so a published dependency gets its `^` by hand.
  devDependencies and the playground stay exact.
- **A library that must be one copy in an app is a peer dependency,** never a dependency: module state (a registry, a
  resolver) or a React context in two copies breaks quietly. `@jobber-space/i18n` is `@jobber-space/i18n-next`'s.

## Branches and releases

- **Every branch starts from `main` and its PR goes into `main`. Only a person merges a PR.** An AI agent opens the PR,
  keeps it green and answers its review; it never merges, never turns on auto-merge and never pushes to `main`.
- **A change to a package comes with a changeset** (`pnpm changeset`, `patch` while on `0.0.x`;
  `.changeset/README.md`), never with a version of its own: "Version packages" bumps it. A change to the playground or
  the tooling alone needs none.
- **"Version packages" is a release:** a person merges it, as any PR, when the kit should come out, once it is checked
  as README's "Preparing a release" says. Its CI waits for a person's "Approve and run workflows", and it can't be merged
  without it. An agent asked to prepare a release runs those checks and reports them; the approval and the merge stay the
  person's.
- **Publishing is CI's alone** (`.github/workflows/release.yml`): trusted publishing with provenance, no npm token. No
  one runs `npm publish` from a laptop. A snapshot of a branch (README, "A snapshot") is the same workflow, run by a
  person: an agent may suggest one, never run it.

## Before a commit

- `pnpm format`, then `pnpm check` (format, build, lint, typecheck, tests), as CI does.
- A component that changes is checked in the playground too (`pnpm dev`, http://localhost:3200).
- Screenshots and recordings never go into git: they go in the PR's description.

## Code style

- Blank lines between constants, conditions and blocks.
- A new look for a component is a `data-variant` value in its `<name>.css`, not a className at the call.
- Comments say why, in full sentences.
- A module re-exports by name, `export { a } from …` and `export type { B } from …`, never `export * from …`: what it
  offers is written where it is offered (`jobber-space/no-export-all`).
