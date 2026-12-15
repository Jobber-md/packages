---
'@jobber-space/components': patch
---

An app's theme is one file, `theme.config.ts`: `defineTheme` takes its seeds, colours, roundness and density, and tokens
of its own (`'color-promo': { light, dark }`), and the new command `jobber-theme` writes them as the CSS the app imports,
with their Tailwind utilities and a config for `cn`. It takes the place of `--seed-brand` in an app's CSS, which does
nothing since the colours are computed in JavaScript (README, "An app's own theme").

`themeToCss` and `themeToStyle` take the app's theme as `base`. Without it, a tenant's colour equal to the kit's default
was left out, and an app with colours of its own showed those instead.
