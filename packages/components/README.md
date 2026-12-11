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

### The theme at run time

`@jobber-space/components/theme` gives an app's theme settings what they need, in plain functions and data that run on
the server too. A theme is only what differs from the kit's: one colour (`simple`), or seeds and any colour token by
hand, light and dark apart (`advanced`). A token set by hand is pinned, and what the CSS computes from it follows.

```tsx
import { parseTheme, themeToCss } from '@jobber-space/components/theme';

// app/layout.tsx: no provider, no flash.
<head>
  <style id="theme">{themeToCss(parseTheme(await getTenantTheme()))}</style>
</head>;
```

| Export         | What it does                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `colorTokens`  | Every colour token an app may set: group, `input` or `derived`, what it is computed from, label, contrast pairs, level            |
| `parseTheme`   | Checks a theme from anywhere: known tokens only, colour values only (no `var()`, `url()`, `;` or `}`); what fails is left out     |
| `themeToCss`   | A parsed theme as CSS: `:root` with the seeds, roundness and density, and a block per scheme; outside layers, so it beats the kit |
| `themeToStyle` | One scheme's variables, for the `style` of a `data-seed-scope` preview                                                            |
| `contrast`     | The APCA Lc of text on a background, for warnings (75 body text, 60 a label, 45 large text and borders, 30 placeholders)          |
| `readTokens`   | In the browser: the colours the CSS computed on an element, so the formulas stay in CSS alone                                     |

`themeToCss` takes only what `parseTheme` returned, so a user's strings never reach the CSS as they are. The kit
shows weak pairs and blocks nothing; which tokens an app opens to its users, and whether a weak pair stops a save, are
the app's calls. The playground's "Theme at run time" page is an example of both modes.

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
