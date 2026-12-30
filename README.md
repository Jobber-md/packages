# Jobber Space packages

React components, forms and their theme, made by [Jobber Space SRL](https://github.com/Jobber-md) for its own
products and published for anyone to use under the MIT license.

Not to be confused with `@jobber/*`, the packages of Jobber (getjobber.com), another company.

| Package                                                         | What it is                                                                                                                             |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [`@jobber-space/components`](packages/components)               | Components on [ui-sdk](https://github.com/vercel-labs/ui) with their theme, in plain CSS                                               |
| [`@jobber-space/form`](packages/form)                           | `useForm` on Standard Schema, and fields built from the components                                                                     |
| [`@jobber-space/editor`](packages/editor)                       | A rich text editor on Tiptap, its reader for the server and its schema                                                                 |
| [`@jobber-space/oxlint-plugin`](packages/oxlint-plugin)         | oxlint rules for the apps: the theme's tokens and the components' parts                                                                |
| [`@jobber-space/config`](packages/config)                       | Shared settings: a strict tsconfig base, oxfmt formatting, oxlint rules with the kit's plugin                                          |
| [`@jobber-space/i18n`](packages/i18n)                           | Texts in several languages: compiler, translators, formatter, Turbopack loader                                                         |
| [`@jobber-space/i18n-next`](packages/i18n-next)                 | `@jobber-space/i18n` in Next.js: routing by locale, hooks, server getters, typed links                                                 |
| [`@jobber-space/email-components`](packages/email-components)   | The parts of a letter: frame, card, button, code, logo, with inline styles                                                             |
| [`@jobber-space/password-strength`](packages/password-strength) | How hard a password is to guess: a short list and rules, no dependencies                                                               |
| [`@jobber-space/utils`](packages/utils)                         | Small plain helpers, one topic per entry: calendar days in any time zone (`/dates`), lengths of time (`/durations`), lists (`/arrays`) |
| [`@jobber-space/search-params`](packages/search-params)         | A page's address read and written through its zod schema: typed values, and links without the defaults                                 |
| [`@jobber-space/api`](packages/api)                             | An HTTP API a resource at a time: errors by code with their texts, a server with the app's context, a typed client                     |
| [`@jobber-space/jobs`](packages/jobs)                           | Background jobs and schedules on PostgreSQL; its table comes as a Prisma 8 extension                                                   |

The versions are `0.0.x` while ui-sdk is in beta: `^0.0.1` takes no other version, so every update is an explicit one.
`components`, `form` and `editor` are released together, under one version: the last two take exactly the first's. Every
other package has a version of its own.

A package depends on a range of what it brings, `^1.2.3`: an app dedupes it with its own copy and takes a fix without
a release of the kit, while its lockfile still decides what it installs. A beta (ui-sdk's) stays exact, as a range
would take the next one. A library that must be one copy in an app is a peer dependency: `@jobber-space/i18n` of
`@jobber-space/i18n-next`, so two engines (two registries of texts) fail the install instead of losing texts.

## Using it

```sh
pnpm add @jobber-space/components @jobber-space/form
```

The app's stylesheet imports the kit's styles: the theme and every component's look, nested rules in
`@layer components`, so the app's own utilities win over them:

```css
/* ui-sdk adds the CSS its behaviours need in this layer; declared first, so every style wins over it. */
@layer ui-sdk;

@import '@jobber-space/components/styles.css';
@import '@jobber-space/form/required.css';
```

An app on Tailwind CSS 4 imports them after `tailwindcss`, and names the theme's tokens as utilities (`bg-surface`,
`rounded-md`) in an `@theme` file of its own (`packages/components/README.md`, "On Tailwind").

Each component is its own entry, `@jobber-space/components/<component>`:

```tsx
import { Button } from '@jobber-space/components/button';

<Button variant="outline">Save</Button>;
```

The form's stylesheet is what its fields need to work; how their own parts look is the app's
(`packages/form/README.md`, "The look of the fields"). The editor (`@jobber-space/editor`) has a look, imported after
the theme: `@import '@jobber-space/editor/editor.css';` (`packages/editor/README.md`).

What a component says is English, and a prop overrides it: an app in another language passes its own texts where people
see them (`packages/components/AGENTS.md`, "Texts").

### What a project may set

CSS variables, after the theme's import: on `:root` for the whole app, or on any element for what is inside it. Each one
left unset keeps the theme's default.

- **The look:** `--roundness` (every radius); `--density` (1 as designed, 0.875 compact, 1.125 roomy: the controls'
  sizes and the containers' default padding). These two go on `:root`, or on an element with `data-color-scheme` (a
  preview in its own scheme): the radii and the controls' sizes are computed where the page and each scope declare
  them, so on another element they change only the containers' padding. The colours are variables too, each set on
  `:root, [data-color-scheme]` (`packages/components/README.md`, "Theme").
- **A container's padding and radius,** each `--<name>-padding` and `--<name>-radius`:

  | Container                                                               | Variables                                                                      |
  | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
  | Card                                                                    | `--card-padding-sm`, `--card-padding-md`, `--card-padding-lg`, `--card-radius` |
  | Dialog                                                                  | `--dialog-padding`, `--dialog-radius`                                          |
  | Drawer                                                                  | `--drawer-padding`                                                             |
  | Popups (menu, select, combobox, autocomplete, command, navigation menu) | `--popup-padding`, `--popup-radius`                                            |
  | Popover, hover card, tour                                               | `--popover-padding` (the radius is `--popup-radius`)                           |
  | Toast                                                                   | `--toast-padding`, `--toast-radius`                                            |
  | Alert                                                                   | `--alert-padding`, `--alert-radius`                                            |
  | Empty                                                                   | `--empty-padding`, `--empty-radius` (`appearance="muted"`)                     |
  | Table (in its frame)                                                    | `--table-padding`, `--table-radius`                                            |
  | ActionBar                                                               | `--action-bar-padding`, `--action-bar-radius`                                  |
  | FileDropzone                                                            | `--file-dropzone-padding`, `--file-dropzone-radius`                            |
  | ChoiceCard                                                              | `--choice-card-padding`, `--choice-card-radius`                                |
  | Sidebar                                                                 | `--sidebar-padding`, `--sidebar-radius`                                        |
  | Menubar                                                                 | `--menubar-padding`, `--menubar-radius`                                        |
  | Calendar                                                                | `--calendar-padding`                                                           |

  A padding is one value for every side; where a container's sides differ by default (an alert's 8px by 12px), setting
  it makes them equal.

```css
:root {
  --roundness: 3;
  --card-radius: 1rem;
  --popup-padding: 0.375rem;
}
```

## Developing it

Node 24.14 or later (on Node 25, 25.4), and pnpm 12. An older Node doesn't resolve the components' own imports, `#/…`.

```sh
pnpm install
pnpm dev     # the packages' watchers and the playground, http://localhost:3200
pnpm check   # format, build, lint, typecheck, tests: what CI runs
```

The playground (`apps/playground`) shows every component on invented data, a page each with its props as controls.

A change to a package comes with a changeset (`pnpm changeset`, [.changeset/README.md](.changeset/README.md)). An app
that uses the kit tries a change before it is released with `pnpm link`, or with a snapshot (below, "A snapshot").

## Releasing

A merge to `main` opens (or updates) the pull request "Version packages", with the new version and the CHANGELOGs;
merging it publishes the packages to npm from GitHub Actions (`.github/workflows/release.yml`), by trusted publishing
with provenance, and tags them. No one publishes from a laptop, and there is no npm token.

### Preparing a release

The CI of "Version packages" waits for a person to start it (GitHub holds the workflows of a pull request opened with
`GITHUB_TOKEN`), and `main` takes no pull request whose CI isn't green. CI doesn't see what a release brings, and a
version on npm can't be taken back: that is checked by hand before a person merges it.

1. **Every change that reaches the apps has its changeset.** List what changed in the packages since the last release
   and compare it with the CHANGELOGs of "Version packages":

   ```sh
   git fetch origin --tags
   git log --oneline "$(git describe --tags --abbrev=0 --match '@jobber-space/components@*' origin/main)"..origin/main -- packages
   ```

   A change the apps get (code, a dependency or a peer range, `files`, `exports`) that has no line there gets its
   changeset in a pull request of its own (`pnpm changeset`), never in "Version packages" itself. A devDependency, a
   script or the playground needs none.

2. **Read "Version packages".** `components`, `form` and `editor` move to the same next `0.0.x` (they are one `fixed` group),
   every other package each to its own, and only when it changed; a `minor` or `major` left in a changeset would take them to `0.1.0` or `1.0.0`, so it is changed to `patch` in its
   own pull request first. Each CHANGELOG line says, for an app, what changed and what it has to do: a renamed prop, a
   new ui-sdk beta, a new rule of the lint plugin that may fail its lint.

3. **Check the branch locally,** as CI does:

   ```sh
   git switch changeset-release/main && git pull
   pnpm install --frozen-lockfile
   pnpm check
   pnpm --filter './packages/*' exec pnpm pack --dry-run
   ```

   The pack lists what npm will get: `dist`, `src` without tests, `README.md`, `LICENSE`, and a `package.json` where
   `workspace:*` and `catalog:` became the released versions.

4. **Try it where it's used.** The changed components in the playground (`pnpm dev`, http://localhost:3200), and in an
   app that uses the kit, through `pnpm link`, the tarballs of `pnpm pack` or a snapshot, above all when ui-sdk's version moves
   or a component's props change.

5. **Start its CI** (a person): "Approve and run workflows" on the pull request, once nothing else is to be merged
   before the release. Every merge to `main` that remakes the branch leaves a new run waiting for its own approval.

6. **Merge it** (a person) when CI is green, then check the release: the run of `release.yml` is green (`gh run list --workflow
   release.yml`), `npm view @jobber-space/components version` shows the new version for each package, and the tags
   `@jobber-space/<package>@<version>` are on GitHub.

A publish that fails half-way is run again (`gh run rerun <id>`): it publishes only the versions npm doesn't have yet.
A version that came out broken is never unpublished: the fix comes in a new pull request with its changeset, as the
next `0.0.x`, and an owner of the npm organization may `npm deprecate` the broken one.

### A snapshot

A change is tried in an app before it is merged or released as a snapshot: the branch's pending changesets published as
`<next version>-dev-<date and time>` under npm's dist-tag `dev`, by the same workflow, with provenance. `latest`, what
an app gets without a version, stays the release's; a snapshot is no release, has no git tag and no CHANGELOG on `main`.

```sh
gh workflow run release.yml --ref <branch>
gh run watch "$(gh run list --workflow release.yml --event workflow_dispatch --limit 1 --json databaseId --jq '.[0].databaseId')"
```

Or Actions → Release → Run workflow, on the branch. The run's summary lists the versions, such as
`@jobber-space/i18n-next@0.0.3-dev-20261204150559`: the packages with a changeset on the branch, and those of the
`fixed` group with them. A package that depends on another of the kit depends on that one's snapshot, so the app takes
them together. The app writes the exact versions in its catalog, and back to the released ones once the release is out.

A branch without a changeset fails the run: there is nothing to publish. Like any version on npm, a snapshot can't be
taken back, so a run is for a change worth trying in an app, not for every push.

### The first release

Trusted publishing is set on a package's page on npmjs.com, so a package has to exist there first. Once:

1. Merge the pull request that brings `0.0.1` (the first version, bumped by hand; a package added later starts at
   `0.0.0` with a changeset, and "Version packages" brings it). Its release run fails to publish: npm doesn't know the
   packages yet.
2. An owner of the npm organization `jobber-space`, signed in with 2FA, publishes that version from `main`:

   ```sh
   git switch main && git pull
   pnpm install --frozen-lockfile
   pnpm release
   git push origin --tags
   ```

3. On npmjs.com, each package → Settings → Trusted publishing → GitHub Actions: organization `Jobber-md`, repository
   `packages`, workflow `release.yml`, and `npm publish` among the allowed actions: a new setting allows only
   `npm stage publish`, and a 403 in the release run points to that. A setting can't be edited, only deleted and made
   again, and it expires if nothing is published with it in two days. Then "Require two-factor authentication and
   disallow tokens" under Publishing access.

Every later version is CI's, with provenance.
