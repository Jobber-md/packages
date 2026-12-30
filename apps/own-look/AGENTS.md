# An app with a look of its own

The kit's parts with none of the kit's theme: no `styles.css`, no `foundation.css`, no Tailwind. It holds the promise that
an app can look nothing like the kit, which the playground can't: there the theme is on every page.

- **Run:** `pnpm dev` in this folder, then http://localhost:3202. It isn't part of the root's `pnpm dev`.
- **`src/app/look.css`, with `fields.css`, `popups.css` and `catalogue.css`, is the whole look,** by the parts' `data-slot`,
  state attributes and this app's own variants. From the kit look.css imports `required.css` alone, what a part needs to work.
- **`src/variants.ts` names the app's variants** by the parts' slots, and there are no others: `src/variants.test.mjs` holds
  each to its rule in the CSS, `src/variants.check.tsx` holds that a value of the theme is then an error.
- **A look that needs a change in the kit's TSX is a fault of the kit:** fix it there, for every app, never around it here.
- Only parts whose TSX carries no look belong here: Button, ToggleGroup with its Toggle, Drawer,
  the marks and surfaces (`src/app/reader-card.tsx`), the fields (`src/app/fields.tsx`), the popups with the parts' own
  buttons (`src/app/popups.tsx`), and what leads around and shows data (`src/app/catalogue.tsx`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
