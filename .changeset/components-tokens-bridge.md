---
'@jobber-space/components': patch
'@jobber-space/oxlint-plugin': patch
---

The theme's values are plain CSS, and Tailwind reads them through a generated bridge, the first step of the kit's CSS
without Tailwind (`docs/plain-css-proposal.md`). `theme.css` is gone:

- `styles/tokens.css` declares every token that isn't a colour (the radii, the controls' sizes, the type, the motion,
  the elevation, the scheme), and the keyframes; the colours stay in `themes/default.css`;
- `styles/tokens.ts`, the manifest, names which Tailwind offers as utilities, under which key, and the selectors of
  `dark:` and `sidebar-collapsed:`;
- `styles/bridge.css` and `codemod/cn.config.mjs` are written from it (`pnpm bridge`): `@theme inline reference`,
  each key reading the kit's variable (`rounded-md` is `border-radius: var(--radius-md)`), and the two variants.

Every utility, `dark:` and `sidebar-collapsed:` give what they gave, and the playground's screenshots are the same. A
new entry, `@jobber-space/components/tailwind.css`, is the one to import after Tailwind; it is `styles.css` for now, so
either works until the looks are plain CSS too.

What changes for an app: the radii, the controls' sizes and the type are computed where the page (`:root`) and each
scope (`data-color-scheme`) declare them, not on every element. `--roundness`, `--density` or `--font-scale` set on an
element without `data-color-scheme` no longer change the radii and sizes inside it (a container's padding still
follows `--density`). Search the app's CSS and `style` props for `--roundness` and `--density`: on `:root` nothing
changes; on another element, add `data-color-scheme` with the scheme it should have (`themeToStyle(theme, scheme)`
takes one). `--font-family-sans` and `--font-family-mono` are read on `:root` and the scopes too.

The lint rule against arbitrary colours names `tokens.css` where it named `theme.css`.
