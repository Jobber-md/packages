# @jobber-space/components

React components on [ui-sdk](https://github.com/vercel-labs/ui) and Tailwind CSS 4, with their theme. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/components
```

```css
@layer ui-sdk;

@import 'tailwindcss';
@import '@jobber-space/components/styles.css';
```

```tsx
import { Button } from '@jobber-space/components/button';
```

Each component is its own entry, `@jobber-space/components/<component>`. `styles.css` is the theme and every
component's look: nested rules in `@layer components` by `data-slot`, which the app's Tailwind compiles, so the app's
own utilities win over them. The kit has no classes in its components and needs no `@source`. React 19 and Tailwind
CSS 4 (a peer dependency). MIT.

## Theme

The theme's seeds and roles live in Tailwind's `theme` layer, so an app's own CSS outside layers sets any of them,
whatever the order of the stylesheets:

```css
:root {
  --seed-brand: #0f766e;
  --roundness: 3;
}
```

`--roundness` sets every corner, a pill's too (`rounded-pill`: a switch, a chip, a slider, a round button): at 0 the
kit is square throughout. `rounded-full` stays round, for what is round by nature (an avatar, a radio, a status dot).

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

For a piece of an app's own that no component is (a floating menu on a canvas, a picker of its own), the looks the
components share are Tailwind utilities from `styles.css`, so the piece follows the kit's look instead of a copy of its
classes:

```tsx
<div className="anchored-motion in-place-popup popup-surface p-1 [--ui-popup-p:--spacing(1)]">
  <div className="list-row">Rename</div>
</div>
```

| Utility                                          | What it is                                                                                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `popup-surface`                                  | A panel over the page: frame, overlay colour and shadow, radius (`--popup-radius`); items inside round concentrically by its `--ui-popup-p` |
| `in-place-popup`                                 | Sets the page's text back on a popup rendered in place, which inherits its trigger's                                                        |
| `anchored-out-of-flow`                           | Keeps an anchored popup out of the flow before it reaches the top layer                                                                     |
| `anchored-motion`                                | Grows out of its trigger (`--transform-origin`) on open, fades on close                                                                     |
| `modal-motion`                                   | A modal's open and close, from its centre                                                                                                   |
| `backdrop`                                       | The dimmed layer behind a modal                                                                                                             |
| `popup-arrow`, `popup-arrow-border`              | A popup's arrow, and its frame on a framed popup                                                                                            |
| `list-row`, `list-group-label`, `list-separator` | An option in a menu or list, a group's label, a line between groups                                                                         |
| `pending-dim`                                    | A pending part (`data-pending`) dims 150ms after the wait begins and lifts 300ms after it ends                                              |
| `pressable`                                      | The slight shrink while something is pressed                                                                                                |
| `control-text`                                   | A control's text: 14px, 16px on a touch screen so Safari on iOS doesn't zoom                                                                |
| `button-look`, `focus-ring`, `tap-target`        | A button's colours and states by `data-variant` and `data-tone`, the focus outline, a 44px tap area on a touch screen                       |

These names are stable: a rename or a removal is a breaking change, said in the changelog. What they draw follows the
kit's look and may change in any release. A component the kit has is taken whole, never drawn with these
(`<Button render={<Link href="…" />}>`, not a link with a button's classes). The motions go by ui-sdk's state
attributes (`data-starting-style`, `data-ending-style`, `data-instant`), so they move a ui-sdk popup or an element that
sets the same attributes.

## Classes in an app

The kit exports no `cn` or `tv`. An app that joins classes takes the [`cn`](https://www.npmjs.com/package/cn) package
itself, built over its own CSS, so merging knows the kit's tokens and the app's (`h-control-md h-10` is `h-10`):

```sh
pnpm add cn
pnpm exec cn build --css src/app/globals.css --config node_modules/@jobber-space/components/codemod/cn.config.mjs --full --content src --out src/lib/cn-tables.ts
```

The config teaches `cn` the theme's size namespaces (`h-control-md`, `size-icon-sm` …), which it doesn't read by
itself.

```ts
// src/lib/cn.ts
import { createCn } from 'cn/engine';

import tables from './cn-tables';

export const cn = createCn(tables);
```

Its own components with variants take `tailwind-variants` directly.

## Moving to the CSS looks

The release that moved the looks to CSS removes `@jobber-space/components/utils`, `/recipes`, `theme.css` and the
`appearance` prop. A codemod does most of the move, then lists what it leaves to a person:

```sh
node node_modules/@jobber-space/components/codemod/css.mjs src --cn=#/lib/cn
```

- `cn` from the app's own module, `tv` from `tailwind-variants` (above);
- a recipe becomes its utility's class (`popupSurface` → `'popup-surface'`);
- `appearance` becomes `variant` on Badge, Card, Radio, Empty, AudioPlayer and RowList, and `data-appearance`
  `data-variant`;
- `theme.css` becomes `styles.css`, and an `@source` into the kit goes.

## Moving off IconButton

IconButton is gone: a `Button` with an `aria-label` and only an icon inside is the icon button, a square as tall as a
text button of its size, round with `rounded="full"`; a corner `StatusIndicator` and the pending spinner keep it
square. A codemod does most of the move, then lists what it leaves to a person:

```sh
node node_modules/@jobber-space/components/codemod/icon-button.mjs src
```

- the names from `/icon-button` come from `/button` (`IconButtonSkeleton` → `ButtonSkeleton`, `iconButtonVariants` →
  `buttonVariants`, the types alike);
- `<IconButton>` becomes `<Button variant="ghost" tone="neutral">` where those weren't set: they were IconButton's
  defaults, and Button's are solid and primary. `rounded`, `size` and the rest stay;
- `<IconButtonSkeleton>` becomes `<ButtonSkeleton square>`;
- it lists IconButton passed as a value, a re-export, and a selector on the `icon-button` slot, which is `button` now.

`jobber-space/button-name` (`@jobber-space/oxlint-plugin`) holds the rest: a `Button` with only an icon has an
`aria-label`, and one with text has none, or its CSS would make it square.
