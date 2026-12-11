---
'@jobber-space/components': patch
---

Theme: every colour is computed in JavaScript, by `generateColors`, not by formulas in CSS.

- `generateColors(theme)` (`@jobber-space/components/theme`) gives every colour of a theme, light and dark, by group
  (`colors.fill['bg-primary'].dark`), from one colour or a whole theme. A coloured role moves from its seed only as far
  as APCA's thresholds need, in the seed's own hue; a test holds every threshold `colorTokens` names for hundreds of
  random seeds. `themes/default.css` is its output for the kit's own seeds.
- **Breaking:** the theme's colours can no longer be set in CSS alone. `--seed-brand`, `--seed-ok`, `--seed-bad`,
  `--seed-warn`, `--seed-info` and a tone's `--tone-seed` are gone, with the formulas that read them. An app with colours
  of its own writes them with `themeToCss(parseTheme(theme))`, which now writes every colour that differs from the
  kit's; a stored theme reads as before.
- A theme takes a `neutral` seed, the hue of the greys, and `tones` of the app's own
  (`tones: { brand: '#e11d48' }`), for which `themeToCss` writes a `[data-tone='brand']` rule. A tone no rule defines
  looks neutral.
- `themeToStyle` gives every colour of a scheme, so a `data-seed-scope` preview shows the theme whatever the page's.
- `--bg-selection`, a new token: the text selection's tint and a table's selected cells in the editor.
- Dark coloured text (`text-primary`, `text-danger` …) stops at Lc 75 where the formulas went on towards white: a little
  more of its colour, same contrast.
