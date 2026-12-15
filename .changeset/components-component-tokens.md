---
'@jobber-space/components': patch
---

Button, Badge, Card and every field can be set from outside, and an app can add tones and sizes of its own. Nothing looks
different until an app sets something.

- **Component tokens.** `--button-*`, `--badge-*`, `--card-*` and `--input-*` (Input, Select, Combobox, DatePicker and the
  other fields alike) set the height, padding, gap, corners, border, type, shadow and colours, for one size
  (`--button-height-sm`), for every size (`--button-height`) or for a variant (`--button-outline-bg-hover`), on the page
  or on any part of it. `componentTokens` in `@jobber-space/components/theme` lists every one with its default; the README
  has the table.
- **Tones of an app's own.** `data-tone` gives an element its `--tone-*` colours again and every component that takes a tone
  reads them, so `tones: { premium: '#7c3aed' }` in a theme (`parseTheme`, `themeToCss`, `generateColors`) works in all of
  them.
- **Sizes of an app's own.** A rule on `[data-size='2xl']` sets the variables a family reads (`--ui-button-height` …).
- `ThemeExtensions`, an interface an app extends, adds both to the `tone` and `size` props' types.
- Buttons that aren't a Button (a dialog's answers, a picker's clear button, CopyButton, a carousel's arrows) and the
  skeletons follow the same variables. A square button is as wide as it is high: it reads `--height-control-*`, no longer
  `--size-control-*`.
- The private `--ui-control-h` is `--ui-input-height`, `--ui-card-p` is `--ui-card-padding` and `--ui-card-r` is
  `--ui-card-radius`.
