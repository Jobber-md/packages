# web-kit

React components, forms and their theme, made by [Jobber Space SRL](https://github.com/Jobber-md) for its own
products and published for anyone to use under the MIT license.

Not to be confused with `@jobber/*`, the packages of Jobber (getjobber.com), another company.

| Package                                           | What it is                                                                                     |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`@jobber-space/components`](packages/components) | Components on [ui-sdk](https://github.com/vercel-labs/ui) and Tailwind CSS 4, with their theme |
| [`@jobber-space/form`](packages/form)             | `useForm` on Standard Schema, and fields built from the components                             |

The versions are `0.0.x` while ui-sdk is in beta: `^0.0.1` takes no other version, so every update is an explicit one.
The two packages are released together, under one version.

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

What a component says is English, and a prop overrides it: an app in another language passes its own texts where people
see them (`packages/components/AGENTS.md`, "Texts").

## Developing it

Node 26 and pnpm 12.

```sh
pnpm install
pnpm dev     # the packages' watchers and the playground, http://localhost:3200
pnpm check   # format, lint, build, typecheck: what CI runs
```

The playground (`apps/playground`) shows every component on invented data, a page each with its props as controls.

A change to a package comes with a changeset (`pnpm changeset`, [.changeset/README.md](.changeset/README.md)). An app
that uses the kit tries a change before it is released with `pnpm link`.

## Releasing

A merge to `main` opens the pull request "Version packages"; merging it publishes the packages to npm from GitHub
Actions, by trusted publishing with provenance. No one publishes from a laptop, and there is no npm token.
