# web-kit

React components, forms and their theme, made by [Jobber Space SRL](https://github.com/Jobber-md) for its own
products and published for anyone to use under the MIT license.

Not to be confused with `@jobber/*`, the packages of Jobber (getjobber.com), another company.

| Package                                           | What it is                                                                                     |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`@jobber-space/components`](packages/components) | Components on [ui-sdk](https://github.com/vercel-labs/ui) and Tailwind CSS 4, with their theme |
| [`@jobber-space/form`](packages/form)             | `useForm` on Standard Schema, and fields built from the components                             |
| [`@jobber-space/editor`](packages/editor)         | A rich text editor on Tiptap, its reader for the server and its schema                         |

The versions are `0.0.x` while ui-sdk is in beta: `^0.0.1` takes no other version, so every update is an explicit one.
The packages are released together, under one version.

## Using it

```sh
pnpm add @jobber-space/components @jobber-space/form
```

The app's stylesheet imports Tailwind, then the kit's theme. The theme points Tailwind at the kit's compiled files, so
the classes they use are generated:

```css
/* ui-sdk adds the CSS its behaviours need in this layer; declared first, so every style wins over it. */
@layer ui-sdk;

@import 'tailwindcss';
@import '@jobber-space/components/theme.css';
```

Each component is its own entry, `@jobber-space/components/<component>`:

```tsx
import { Button } from '@jobber-space/components/button';

<Button variant="outline">Save</Button>;
```

The editor (`@jobber-space/editor`) has its own stylesheet, imported after the theme:
`@import '@jobber-space/editor/editor.css';` (`packages/editor/README.md`).

What a component says is English, and a prop overrides it: an app in another language passes its own texts where people
see them (`packages/components/AGENTS.md`, "Texts").

### What a project may set

CSS variables, after the theme's import: on `:root` for the whole app, or on any element for what is inside it. Each one
left unset keeps the theme's default.

- **The look:** `--seed-brand` (the company's colour; every coloured role is computed from it), `--seed-ok`,
  `--seed-bad`, `--seed-warn`, `--seed-info`; `--roundness` (every radius); `--density` (1 as designed, 0.875 compact,
  1.125 roomy: the controls' sizes and the containers' default padding).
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
  --seed-brand: #0f766e;
  --card-radius: 1rem;
  --popup-padding: 0.375rem;
}
```

## Developing it

Node 24 or later, and pnpm 12.

```sh
pnpm install
pnpm dev     # the packages' watchers and the playground, http://localhost:3200
pnpm check   # format, lint, build, typecheck: what CI runs
```

The playground (`apps/playground`) shows every component on invented data, a page each with its props as controls.

A change to a package comes with a changeset (`pnpm changeset`, [.changeset/README.md](.changeset/README.md)). An app
that uses the kit tries a change before it is released with `pnpm link`.

## Releasing

A merge to `main` opens (or updates) the pull request "Version packages", with the new version and the CHANGELOGs;
merging it publishes the packages to npm from GitHub Actions (`.github/workflows/release.yml`), by trusted publishing
with provenance, and tags them. No one publishes from a laptop, and there is no npm token.

### The first release

Trusted publishing is set on a package's page on npmjs.com, so a package has to exist there first. Once:

1. Merge the pull request that brings `0.0.1` (the first version, bumped by hand). Its release run fails to publish:
   npm doesn't know the packages yet.
2. An owner of the npm organization `jobber-space`, signed in with 2FA, publishes that version from `main`:

   ```sh
   git switch main && git pull
   pnpm install --frozen-lockfile
   pnpm release
   git push origin --tags
   ```

3. On npmjs.com, each package → Settings → Trusted publishing → GitHub Actions: organization `Jobber-md`, repository
   `web-kit`, workflow `release.yml`. Then "Require two-factor authentication and disallow tokens" under Publishing
   access.

Every later version is CI's, with provenance.
