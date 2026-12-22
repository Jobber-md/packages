---
'@jobber-space/components': patch
---

**Breaking:** an app names its own tones and sizes in one place, `Variants`, and writes their look in its CSS. `ThemeExtensions` is gone, and so are `tones` and `sizes` of `defineTheme` and `tones` of a stored theme.

- `defineTheme` fails on `tones` and `sizes`; `parseTheme` reports `tones` and leaves it out. An own size is a rule on its `data-size` that sets the family's `--ui-*` variables, an own tone a rule on its `data-tone` that sets the nine `--tone-*` colours, which `generateColors(color)` computes as the primary role's (README, "Sizes and tones of an app's own"). To carry over what a config had, copy the `[data-tone]` and `[data-size]` rules of the last `.theme/theme.css`.
- In place of `ThemeExtensions { tone: 'premium'; buttonSize: '2xl' }`: `Variants { tone: ThemeVariants['tone'] | 'premium'; button: { size: ThemeVariants['button']['size'] | '2xl' } }`. The fields' one `inputSize` is a key for each field.
- `jobber-theme` writes no `theme.d.ts`: take it out of the `include` of `tsconfig.json` and delete the old file.
- `generateColors` gives no `tones`, and the types `ThemeExtensions`, `ThemeSizes`, `SizeFamilyName`, `SizeProperty` and `ToneColorName` are gone.
