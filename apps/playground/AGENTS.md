# The playground of `@jobber-space/components`

Every component of the kit on invented data, for local development and for agents' checks in the browser: a page per
component with its props as controls. It has no build, no image and no deploy yet.

- **Run:** `pnpm dev` at the root (the packages' watchers and this app), then http://localhost:3200. A second
  playground at once, for a capture of its own: `pnpm dev --port 3201` in this folder, not `next dev`, so it keeps the
  heap limit below.
- **The `dev` script caps V8's heap at 1.5 GB** (`--max-old-space-size=1536`). Without it `next dev` gives the server
  half the machine's memory, so V8 seldom collects, and the server and its Cache Components validation worker grow with
  every page they render: 4–5 GB after a full `pnpm visual capture`, against 1.5–2.3 GB with the cap. Your own `NODE_OPTIONS`
  are kept, and a `--max-old-space-size` of yours wins.
- **Its look is its own,** as any app's: the kit has none, only `required.css`. `src/app/tokens.css` has the values
  (colours by scheme, sizes, type, motion), `src/look/` the parts by `data-slot`, a file per kind, and
  `src/app/form-fields.css` the fields of `@jobber-space/form`. What several parts share is one rule with a list of slots
  (a popup's panel, a field's box), never copied per part; a colour is a token, and a tone the `--tone-*` that
  `data-tone` sets. `src/app/tailwind-theme.css` names the tokens for the pages' own utilities.
- **Its themes** (`src/themes/`, the menu in the bar, `data-theme` on `<html>`) show how far one kit goes: `retro` and
  `minimal` are each a file over the default look, its tokens and then the few rules no token can say, never a copy of
  `src/look/`. So an edge in `src/look/` is `var(--border-width)` and a corner a `--radius-*`, not a number. A theme has
  light and dark, sets its colours on `[data-color-scheme]` within it too, and names no variant of its own.
  `src/shell/playground-theme.ts` lists them. A new slot, or a look that changes, is looked at in each.
- **`src/variants.ts` names every variant** by slot, and `pnpm test` holds each to its rule in the CSS, both ways.
- **One language, English, and no i18n.** No `[locale]` segment, no locale menu, no company, no sign-in, no API. The
  kit speaks English and takes other texts as props (`packages/components/AGENTS.md`, "Texts"), so there is no text
  provider, no catalog and no text loader; a part that formats a date or a number takes its locale from the root
  layout's `LocaleProvider`, `src/lib/locale.ts` (`en`), as an app's would. The
  playground's own texts are plain English strings.
- **Only `@jobber-space/components`, `@jobber-space/form`, `@jobber-space/editor` and `@jobber-space/email-components`,** through their package names, as an app would. An
  app's own components stay out: what a page needs is either a kit component or written here on invented data
  (`components/scheme-switch.tsx`).
- **The runtime of the apps that use the kit:** Next.js with Turbopack, Tailwind 4, the React Compiler and Cache Components, so a
  component that breaks a prerender in an app breaks here too (a calendar reads today's date under `<Suspense>`).

## Components

- A component's page is `/components/<slug>`: one dynamic route (`src/app/(playground)/components/[slug]`) for every story in
  `src/catalog/catalog.ts`. A story (`src/catalog/stories/<slug>.tsx`, `defineStory`) says what the component is, its
  controls, how it renders with their values and the JSX for them (`attributes()` writes the props that differ from the
  first values). The workbench shows one state at a time, the one its controls set; there is no grid of every variant (a document's examples, "Docs" below, are cases of use, not variants).
- **An axis of its own** is in that list too (a Badge's `rounded`): `withVariants` in `next.config.ts` makes it a prop.
- **Variants come off the playground's list** (`src/variants.ts`): a story takes a part's by its slot
  (`look(variants.button.size)`, handed on by `given(size)`, as the look without a value has no name), so a value added
  there shows up by itself. List only the axes the component takes as props (a part's prop, like `CardTitle`'s `size`, is renamed in
  `code`). `boolean()` and `text()` are for props that aren't variants.
- **The code is coloured** by `@tanstack/highlight` (`src/workbench/highlighter.ts`): only TSX is registered, its
  `tokenize()` gives the tokens and each token class takes one of the playground's text roles (`text-primary`,
  `text-info`…), so light and dark need no CSS of their own.
- **The address mirrors the values** (`?variant=outline&tone=danger`, only what differs from the first values), so a
  link, a reload or an agent opens the same state. The values live in state; a change replaces the history entry.
- **State and hooks go in a demo:** `src/catalog/demos/<slug>-demo.tsx`, `'use client'`. `catalog.ts` is read by the
  server page (`generateStaticParams`), so a story file that imports `useState` or another hook breaks the compile;
  a story renders its demo with the controls' values. Kit components and plain `onClick` closures are fine in a story.
- Every kit component has a page, and `chart`'s parts are on `chart-line`'s, `chart-column`'s and `chart-bar`'s pages.
  The kit's plumbing has none: the entries beside `src/components/` (`preferences`, `primitive`, `color-scheme`, `shortcuts`,
  `async-options`, `copy`, whose examples are on Button's page, `locale`, `date`, `diagram-layout`, whose layouts the diagram demos use).
- **`/bare/<slug>` is the same story on `required.css` alone,** linked from its page with the values it has: no look, no
  Tailwind, under a root layout of its own (`src/app/(bare)`). Tailwind's reset is on every other page and hides there
  what `required.css` lacks, so a change to `required.css`, or to a part that scrolls, sticks or opens, is looked at here too.
  Ugly is right, and a part whose size is the app's (a slider, a diagram) may not show at all; one that opens and can't be
  scrolled or closed is a fault of the kit.
- The index (`/`) lists the stories by category with a live preview (`inert`; a `compact` story names a control whose
  every value its card shows side by side, `compact: 'tone'`). The bar over every page has the search
  (`src/shell/playground-search.tsx`, the kit's command menu: Mod+K or `/`); the list beside every page is `src/shell/`.
- **A new `@jobber-space/components` component gets a story** in the same change, and its look in `src/look/`.

## Docs

- **A page may have a document** under its workbench: `src/catalog/docs/<slug>.mdx` (`@next/mdx`), text and examples
  in the order they're read. A page without one is the workbench alone. Turbopack's `import.meta.glob` finds the files
  (`src/docs/docs.ts`): a document or an example is on its page by being there, with no list to keep.
- **An example** is `<Example id="in-a-form" />` in the document and the file
  `src/catalog/examples/<slug>/<id>.tsx`, `'use client'` and a default export. Its page draws it and shows that file
  under it, read as text (`?raw`, a rule in `next.config.ts`), so the code is what runs. So an example is written as an
  app's code: the kit and `lucide-react` through their package names, React, Next where the kit asks an app for it
  (the editor loads through `next/dynamic` with `ssr: false`), invented data in the file, no `#/…` import, so no
  helper is shared between examples. An example takes no controls: what the controls set is the workbench's.
- **The contents** beside the document (on an `xl` screen, the kit's `Contents`) are its `##` and `###` headings, read
  from its source; a heading's id is its text (`headingId`, `src/docs/headings.ts`), so a heading is plain text, and two
  of one text fail the page. A link to one (`/components/button#pending`) keeps the controls' query beside it.
- The markdown draws in the playground's type and roles (`src/docs/doc-elements.tsx`, through `src/mdx-components.tsx`); a
  fence is the workbench's code block, so it is TSX. No remark or rehype plugins: under Turbopack they take only
  serializable options.

## Screenshots

`pnpm visual capture <name>` (in this folder, with `pnpm dev` running) shoots every story's preview into
`.visual/<name>/`: its first values, each other value of an options control, each boolean turned over, and every
variant against every tone, in light and in dark, and each example of a page's document once (`scripts/visual.mjs`, the catalog read from `/catalog.json`, in the
Chrome installed on the machine). `--theme retro` shoots it in a theme. `pnpm visual compare <a> <b>` lists what differs and writes the diffs into
`.visual/diff/`. A change to a look or to `required.css` is shot before and after; `.visual/` stays out of git, and what differs
goes into the PR's description.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
