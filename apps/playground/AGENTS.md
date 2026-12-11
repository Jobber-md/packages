# The playground of `@jobber-space/components`

Every component of the kit on invented data, for local development and for agents' checks in the browser: a page per
component with its props as controls, and a page for the theme. It has no build, no image and no deploy yet.

- **Run:** `pnpm dev` at the root (the packages' watchers and this app), then http://localhost:3200. A second
  playground at once, for a capture of its own: `pnpm dev --port 3201` in this folder, not `next dev`, so it keeps the
  heap limit below.
- **The `dev` script caps V8's heap at 1.5 GB** (`--max-old-space-size=1536`). Without it `next dev` gives the server
  half the machine's memory, so V8 seldom collects, and the server and its Cache Components validation worker grow with
  every page they render: 4–5 GB after a full `pnpm visual capture`, against 1.5–2.3 GB with the cap. Your own `NODE_OPTIONS`
  are kept, and a `--max-old-space-size` of yours wins.
- **One language, English, and no i18n.** No `[locale]` segment, no locale menu, no company, no sign-in, no API. The
  kit speaks English and takes other texts as props (`packages/components/AGENTS.md`, "Texts"), so there is no text
  provider, no catalog and no text loader; a part that formats a date or a number takes its locale from the root
  layout's `LocaleProvider`, `src/lib/locale.ts` (`en`), as an app's would. The
  playground's own texts are plain English strings.
- **Only `@jobber-space/components`, `@jobber-space/form`, `@jobber-space/editor` and `@jobber-space/email-components`,** through their package names, as an app would. An
  app's own components stay out: what a page needs is either a kit component or written here on invented data
  (`components/theme-switch.tsx`).
- **The runtime of the apps that use the kit:** Next.js with Turbopack, Tailwind 4, the React Compiler and Cache Components, so a
  component that breaks a prerender in an app breaks here too (a calendar reads today's date under `<Suspense>`).

## Components

- A component's page is `/components/<slug>`: one dynamic route (`src/app/components/[slug]`) for every story in
  `src/catalog/catalog.ts`. A story (`src/catalog/stories/<slug>.tsx`, `defineStory`) says what the component is, its
  controls, how it renders with their values and the JSX for them (`attributes()` writes the props that differ from the
  first values). A page shows one state at a time, the one its controls set; there is no grid of every variant.
- **Variants come off the recipe:** `variantsOf(buttonStyles, ['variant', 'tone', 'size'])` reads `variants` and
  `defaultVariants` of the kit's `tv()` (`@jobber-space/components/<component>/styles`, which only the playground may import), so a variant added to the kit shows up here by itself. The keys are typed against the recipe; list only those
  the component takes as props (a part's prop, like `CardTitle`'s `size`, is renamed in `code`). `boolean()`,
  `text()` and `options()` are for props that aren't variants. A component moved to CSS has no recipe: its story
  takes the lists from its `<name>Variants` (`options(buttonVariants.tone, 'primary')`, the default as the second).
- **The code is coloured** by `@tanstack/highlight` (`src/workbench/highlighter.ts`): only TSX is registered, its
  `tokenize()` gives the tokens and each token class takes one of the theme's text roles (`text-primary`,
  `text-info`…), so light, dark and the company colour need no CSS of their own.
- **The address mirrors the values** (`?variant=outline&tone=danger`, only what differs from the first values), so a
  link, a reload or an agent opens the same state. The values live in state; a change replaces the history entry.
- **State and hooks go in a demo:** `src/catalog/demos/<slug>-demo.tsx`, `'use client'`. `catalog.ts` is read by the
  server page (`generateStaticParams`), so a story file that imports `useState` or another hook breaks the compile;
  a story renders its demo with the controls' values. Kit components and plain `onClick` closures are fine in a story.
- Every kit component has a page except the plumbing (`preferences`, `primitive`, `theme`,
  `shortcuts`, `async-options`, `locale`) and `chart`, whose parts are on `chart-line`'s, `chart-column`'s and `chart-bar`'s pages.
- The index (`/`) lists the stories by category with a live preview (`inert`; a `compact` story names a control whose
  every value its card shows side by side, `compact: 'tone'`). The bar over every page has the search
  (`src/shell/playground-search.tsx`, the kit's command menu: Mod+K or `/`); the list beside every page is `src/shell/`.
- **A new `@jobber-space/components` component gets a story** in the same change.

## Screenshots

`pnpm visual capture <name>` (in this folder, with `pnpm dev` running) shoots every story's preview into
`.visual/<name>/`: its first values, each other value of an options control, each boolean turned over, and every
variant against every tone, in light and in dark (`scripts/visual.mjs`, the catalog read from `/catalog.json`, in the
Chrome installed on the machine). `pnpm visual compare <a> <b>` lists what differs and writes the diffs into
`.visual/diff/`. A change to the kit's styles is shot before and after; `.visual/` stays out of git, and what differs
goes into the PR's description.

## Foundations

- What isn't one component: the type, the colour roles, the company colour and roundness (`/theme`).
  `src/foundations/foundations.ts` lists them (slug, title, one line), `src/app/<slug>/page.tsx` renders one inside
  `FoundationPage`; the index and the list show them after the components.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
