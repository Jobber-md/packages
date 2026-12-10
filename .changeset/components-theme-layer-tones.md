---
'@jobber-space/components': patch
---

The theme's seeds and roles move into Tailwind's `theme` layer, so an app's own values outside layers win whatever the
order of the stylesheets. `data-tone` gives an element `--tone-*` colours and the `bg-tone`, `text-tone`,
`text-on-tone`, `border-tone` utilities; an app adds a tone with one `--tone-seed`. A label on a fill is white or black
by the fill's own lightness, and a tint's hover and press follow the tint. `ring-primary`, `ring-neutral`
and `outline-primary` take their colour instead of the text's (a colour picker's chosen swatch, a message being read, a
diagram's drop target); `stroke-primary` draws a diagram's wire, and the calendar's dropdown shows its focus.
