---
'@jobber-space/components': patch
---

An app's look is one file, `theme.config.ts`, and a command, `jobber-theme`, that an app runs in `predev` and `prebuild`
(README, "An app's own theme"). `defineTheme` takes:

- the seeds, the colours by hand, roundness, density, and `tones` of the app's own;
- `scales`, the kit's shared steps (`'height-control-md'`, `'radius-lg'`, the type, the shadows, the motion);
- `components`, the components' variables (`'button-radius'`, `'card-bg': { light, dark }`);
- `sizes` the kit doesn't have (`button: { '2xl': { height: '3.5rem' } }`);
- `tokens` of the app's own, with their Tailwind utilities (`'color-promo': { light, dark }`).

The command writes the CSS the app imports, the types of its `tone` and `size`, so `declare module` by hand isn't needed,
and a config for `cn`. A wrong name or value fails it, with the path. It takes the place of `--seed-brand` in an app's
CSS, which does nothing since the colours are computed in JavaScript. Nothing changes for an app without the file.

`themeToCss` and `themeToStyle` take the app's theme as `base`. Without it, a tenant's colour equal to the kit's default
was left out, and an app with colours of its own showed those instead.
