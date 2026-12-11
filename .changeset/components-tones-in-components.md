---
'@jobber-space/components': patch
---

Tones are written in each component: `data-tone` is only an attribute, and every component that takes a tone writes
its colours per tone and variant straight from the roles (`--bg-danger-subtle`, `--text-danger`), neutral as its
base. Gone with it:

- the `--tone-*` variables and `styles/tokens/tones.css`, and the `bg-tone`, `bg-tone-subtle`, `text-tone`,
  `text-on-tone`, `border-tone`, `outline-tone`, `ring-tone`, `fill-tone` and `stroke-tone` utilities (with their
  `-hover` and `-pressed`);
- an app's own tones: `tones` is no part of a theme, so `parseTheme` reports it, `generateColors` gives no `tones`
  and `themeToCss` writes no `[data-tone='…']` rule; the `ToneColorName` type is gone;
- `@utility button-look` and its contract (`--button-bg`, `--button-bg-hover`, `--button-bg-pressed`, `--button-fg`,
  `--button-fg-hover`, `--button-border`): the button's look is the first rule of `button/button.css`, on the list of
  the kit's buttons, with hover and press as rules of their own. `--button-radius` stays, and so does `pressable`
  (now `utilities/pressable.css`).

In an app, search for `--tone-`, `-tone` in classes (`bg-tone`, `text-tone` …), `button-look`, `--button-` and
`tones:` in a stored theme. An element in a tone takes the role's utilities (`bg-danger-subtle text-danger`); an
element with a button's look is a `Button` with `render`; a button recoloured through `--button-*` sets its colours
in a rule of its own, with its `:hover` and `:active`.
