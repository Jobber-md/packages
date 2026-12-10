# @jobber-space/components

React components on [ui-sdk](https://github.com/vercel-labs/ui) and Tailwind CSS 4, with their theme. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/components
```

```css
@layer ui-sdk;

@import 'tailwindcss';
@import '@jobber-space/components/theme.css';
```

```tsx
import { Button } from '@jobber-space/components/button';
```

Each component is its own entry, `@jobber-space/components/<component>`; `@jobber-space/components/utils` has `cn` and
`tv`. React 19 and Tailwind CSS 4. MIT.

## Theme

The theme's seeds and roles live in Tailwind's `theme` layer, so an app's own CSS outside layers sets any of them,
whatever the order of the stylesheets:

```css
:root {
  --seed-brand: #0f766e;
  --roundness: 3;
}
```

A **tone** is `data-tone` on an element: its `--tone-*` colours, which the `bg-tone`, `bg-tone-subtle`,
`text-tone`, `text-on-tone` and `border-tone` utilities read (with `-hover` and `-pressed`). The kit's six
(`neutral`, `primary`, `success`, `warning`, `danger`, `info`) are its roles; an app adds one from a colour, and its
fill, label, text and tint are computed to the same contrast:

```css
[data-tone='brand'] {
  --tone-seed: #e11d48;
}
```

```tsx
<span data-tone="brand" className="rounded-md bg-tone-subtle px-2 text-tone">
  New
</span>
```

A label on a fill is white or black by the fill's own lightness, so a role set by hand (`--bg-primary: #fde047`)
keeps a readable label.

## Shared looks

For a piece of an app's own that no component is (a floating menu on a canvas, a picker of its own),
`@jobber-space/components/recipes` has the looks the components share, as class lists to join with `cn`, so the piece
follows the kit's look instead of a copy of its classes:

```tsx
import {
  anchoredMotion,
  inPlacePopup,
  listItem,
  popupSurface,
} from '@jobber-space/components/recipes';
import { cn } from '@jobber-space/components/utils';

<div className={cn(popupSurface, inPlacePopup, anchoredMotion, 'p-1 [--ui-popup-p:--spacing(1)]')}>
  <div className={cn(listItem)}>Rename</div>
</div>;
```

| Recipe                                        | What it is                                                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `popupSurface`                                | A panel over the page: frame, overlay colour and shadow, radius (`--popup-radius`); items inside round concentrically by its `--ui-popup-p` |
| `inPlacePopup`                                | Sets the page's text back on a popup rendered in place, which inherits its trigger's                                                        |
| `anchoredOutOfFlow`                           | Keeps an anchored popup out of the flow before it reaches the top layer                                                                     |
| `anchoredMotion`                              | Grows out of its trigger (`--transform-origin`) on open, fades on close                                                                     |
| `modalMotion`                                 | A modal's open and close, from its centre                                                                                                   |
| `backdrop`                                    | The dimmed layer behind a modal                                                                                                             |
| `popupArrow`, `popupArrowBorder`              | A popup's arrow, and its frame on a framed popup                                                                                            |
| `listItem`, `listGroupLabel`, `listSeparator` | An option in a menu or list, a group's label, a line between groups                                                                         |
| `pressable`                                   | The slight shrink while something is pressed                                                                                                |
| `controlText`                                 | A control's text: 14px, 16px on a phone so Safari on iOS doesn't zoom                                                                       |

These names are stable: a rename or a removal is a breaking change, said in the changelog. The classes behind them
follow the kit's look and may change in any release. A component the kit has is taken whole, never drawn with these
(`<Button render={<Link href="…" />}>`, not a link with a button's classes). Motion recipes go by ui-sdk's state
attributes (`data-starting-style`, `data-ending-style`, `data-instant`), so they move a ui-sdk popup or an element that
sets the same attributes.
