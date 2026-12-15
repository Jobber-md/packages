---
'@jobber-space/components': patch
'@jobber-space/editor': patch
'@jobber-space/form': patch
---

**Breaking:** the move of the kit's looks to CSS is finished. Run the codemod after the upgrade, which does most of the steps below and lists what it leaves:

```sh
node node_modules/@jobber-space/components/codemod/css.mjs src --cn=#/lib/cn
```

- **One stylesheet.** An app imports `@jobber-space/components/tailwind.css`, the theme and every component, after `tailwindcss`. `theme.css` is no longer an entry, and the kit needs no `@source`: its components write no classes.
- **`tailwindcss` is an optional peer dependency** (`^4.3.5`), for an app that imports `tailwind.css`.
- **`@jobber-space/components/utils` is gone** (`cn`, `tv`, `mergeClass`, `ClassName`, `VariantProps`). An app takes `cn` itself, built over its own CSS with the kit's `codemod/cn.config.mjs`, and `tailwind-variants` directly (README, "Classes in an app"). The kit no longer depends on `cn` or `tailwind-variants`.
- **`@jobber-space/components/recipes` is gone.** Each look is a class: `popupSurface` → `popup-surface`, `listItem` → `list-row`, and so on (README, "Shared looks"). `pressable` is a new one.
- **`appearance` is `variant`** on Card, Radio, Empty, AudioPlayer and RowList, as on Button and Badge. The `data-appearance` attribute is `data-variant`, and the `…Appearance` types are `…Variant`. Badge's deprecated `appearance` is gone.
- **The font stack no longer reads `--font-geist-sans`.** An app sets its families as `--font-family-sans` and `--font-family-mono`.

`@jobber-space/editor` and `@jobber-space/form` document `tailwind.css` as the import before their own CSS, or `styles.css` without Tailwind.
