# @jobber-space/components

React components on [ui-sdk](https://github.com/vercel-labs/ui) with their theme, in plain CSS. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/components
```

In an app on Tailwind CSS 4:

```css
@layer ui-sdk;

@import 'tailwindcss';
@import '@jobber-space/components/tailwind.css';
```

In an app without it:

```css
@layer ui-sdk;

@import '@jobber-space/components/styles.css';
```

```tsx
import { Button } from '@jobber-space/components/button';
```

Each component is its own entry, `@jobber-space/components/<component>`. `styles.css` is the theme and every
component's look, nested rules in `@layer components` by `data-slot`, in plain CSS, so the app's own utilities win over
them. `tailwind.css` is the same with the bridge, which names the theme's tokens for Tailwind (`bg-surface`,
`rounded-md`, `dark:`): with `styles.css` alone those utilities build nothing, and no error says so. The kit has no
classes in its components and needs no `@source`. React 19; Tailwind CSS 4 is an optional peer dependency. MIT.

Without Tailwind there is no reset of the page: the kit gives its own parts what they start from (`styles/base.css`),
and the page's elements, a paragraph or a list inside a Card too, keep the browser's look until the app's CSS says
otherwise. The page's font and line height are the app's as well. An app's base rules go in `@layer base`, its utilities
in `@layer utilities`: `styles.css` declares the order.

## Theme

Every colour of the theme is computed in JavaScript, from a few seeds: `generateColors` takes the company's colour, or a
whole theme, and gives every token, light and dark, grouped as `colorTokens` groups them. A coloured role moves from its
seed only as far as APCA's thresholds need (body text Lc 75, a label on a fill 60, an edge 45), in the seed's own hue;
`styles.css` holds the kit's own result (`themes/default.css`), so an app with the kit's colours needs no JavaScript for
them.

```ts
import { generateColors } from '@jobber-space/components/theme';

const colors = generateColors('#3d63dd');

colors.fill['bg-primary']; // { light: '#3d63dd', dark: '#…' }
colors.text['text-primary']; // the brand's text, Lc 75 on every surface
```

An app with colours of its own writes them with `themeToCss`, in its root layout, on the server: no provider, no flash.
The values sit outside layers, so they beat the kit's `@layer theme` whatever the order of the stylesheets.

```tsx
import { parseTheme, themeToCss } from '@jobber-space/components/theme';

// app/layout.tsx
<head>
  <style id="theme">{themeToCss(parseTheme(await getTenantTheme()))}</style>
</head>;
```

`--roundness` and `--density` stay plain variables an app's CSS may set, on `:root` or on an element with
`data-color-scheme` (a preview): the radii and the controls' sizes are computed where the page and each scope declare
them (`tokens.css`), so an element without the attribute keeps its page's. `--roundness` sets every corner, a pill's too
(`rounded-pill`: a switch, a chip, a slider, a round button): at 0 the kit is square throughout. `rounded-full` stays
round, for what is round by nature (an avatar, a radio, a status dot).

Lengths come from shared scales, and a component's own variable wins over them. One line changes every part of a step,
or one component:

```css
:root {
  --gap-control-md: 0.625rem; /* every control whose icon and text are 8px apart */
  --chip-gap: 0.25rem; /* chips alone, at both sizes */
  --padding-surface-lg: 1.5rem; /* every surface with 20px inside */
  --card-padding-sm: 0.75rem; /* small cards alone */
}
```

| Scale                                       | Steps                                                               | What falls back to it                                                                                                                                                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--gap-control-*`                           | `xs` 4, `sm` 6, `md` 8px, the same at every density                 | `--button-gap`, `--chip-gap`, `--tabs-tab-gap`, `--segmented-control-item-gap`, `--toggle-gap`; with no variable of their own, a Select's trigger, a Badge, a Toolbar's buttons and the like                                           |
| `--padding-surface-*`                       | `2xs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 20, `xl` 24px, by --density | `--popup-padding`, `--popover-padding`, `--dialog-padding`, `--drawer-padding`, `--card-padding-*`, `--choice-card-padding`, `--calendar-padding`, `--sidebar-padding`, `--alert-padding`, `--table-padding` and the other `*-padding` |
| `--height-control-*`, `--padding-control-*` | `sm`, `md`, `lg`, `xl`, by --density                                | a control's own size                                                                                                                                                                                                                   |

A step or a component's variable may be set on any element, for what is inside it. An element with `data-color-scheme`
computes the steps that follow `--density` anew, so a step set on the page is set on it too. Tailwind has the scales as
utilities (`gap-control-md`, `p-surface-lg`).

A **tone** is what a part means: `neutral`, `primary`, `success`, `warning`, `danger` or `info`, a component's `tone`
prop. Each is one of the theme's roles, and each component writes its colours per tone straight from them
(`--bg-danger-subtle`, `--text-danger`), so a role set by hand recolours every part in that tone. An element of an
app's own takes the roles' utilities (`bg-danger-subtle text-danger`).

A label on a fill is white or black by the fill's own lightness, so a role set by hand (`light: { 'bg-primary':
'#fde047' }`) keeps a readable label, and what is computed from it (its hover, its label, its edge) follows.

### The theme at run time

`@jobber-space/components/theme` gives an app's theme settings what they need, in plain functions and data that run on
the server too. A theme is only what differs from the kit's: one colour (`simple`), or seeds (`brand`, `ok`, `bad`,
`warn`, `info`, and `neutral`, the hue of the greys) and any colour token by hand, light and dark apart (`advanced`).

| Export           | What it does                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `generateColors` | Every colour of a theme, light and dark, by group: `colors.fill['bg-primary'].dark`                                      |
| `colorTokens`    | Every colour token an app may set: group, `input` or `derived`, what it is computed from, label, contrast pairs, level   |
| `parseTheme`     | Checks a theme from anywhere: known tokens only, colour values only (no `var()`, `url()`, `;` or `}`); what fails is out |
| `themeToCss`     | A parsed theme as CSS: every colour that differs from the kit's, roundness and density; outside layers                   |
| `themeToStyle`   | One scheme's colours and shape, for the `style` of a `data-color-scheme` preview                                         |
| `contrast`       | The APCA Lc of text on a background, for warnings (75 body text, 60 a label, 45 large text and borders, 30 placeholders) |
| `readTokens`     | In the browser: the colours the CSS resolved on an element                                                               |

`themeToCss` takes only what `parseTheme` returned, so a user's strings never reach the CSS as they are. The kit
shows weak pairs and blocks nothing; which tokens an app opens to its users, and whether a weak pair stops a save, are
the app's calls. The playground's "Theme at run time" page is an example of both modes.

## Shared looks

For a piece of an app's own that no component is (a floating menu on a canvas, a picker of its own), the looks the
components share are classes in `styles.css`, so the piece follows the kit's look instead of a copy of it:

```tsx
<div className="anchored-motion in-place-popup popup-surface p-1 [--ui-popup-p:0.25rem]">
  <div className="list-row">Rename</div>
</div>
```

| Class                                            | What it is                                                                                                                                  |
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
| `scroll-fade-x`, `scroll-fade-y`                 | Fades the edges of an element that scrolls where there is more to scroll to (`--scroll-fade-size`); `ScrollFade` is a box with it           |
| `focus-ring`, `tap-target`                       | The focus outline, a 44px tap area on a touch screen                                                                                        |

They are plain classes in `@layer components`, not Tailwind's utilities. A utility on the same element wins over them in
every state (`outline-none` takes a `focus-ring` away, focused too), and they take no variant (`md:popup-surface`) and no
`@apply`: write the class on the element.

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

Its own components with variants take `tv` and `VariantProps` from `tailwind-variants/lite`, as the kit's `tv` was. The
lite build merges no classes, so `cn` alone does; the full one (`tailwind-variants`) merges them by `tailwind-merge`,
which doesn't know the theme's tokens.

A class on a kit component wins over the kit's rule by its layer, in every state: `bg-surface` on a Button is its
colour under the pointer and pressed too. A colour the component has by its `variant` and `tone` needs no class; one of
the app's own comes with its states (`bg-lesson hover:bg-lesson-hover active:bg-lesson-pressed`).

## Moving to the CSS looks

The release that moved the looks to CSS removes `@jobber-space/components/utils`, `/recipes`, `theme.css` and the
`appearance` prop. A codemod does most of the move, then lists what it leaves to a person:

```sh
node node_modules/@jobber-space/components/codemod/css.mjs src --cn=#/lib/cn
```

- `cn` from the app's own module, `tv` and `VariantProps` from `tailwind-variants/lite` (above);
- a recipe becomes its look's class (`popupSurface` → `'popup-surface'`);
- `appearance` becomes `variant` on Badge, Card, Radio, Empty, AudioPlayer and RowList;
- `data-appearance` becomes `data-variant` where it is the kit's: in a selector on the slot of Radio or RowList, which
  wrote it, and in their own `className`. Any other is listed and stays, since an app's component may have an
  `appearance` of its own;
- `theme.css` becomes `tailwind.css`, and an `@source` into the kit goes.

Some of what changes breaks with no type error and no failed build. The codemod lists what it can see of it, as "check"
lines; a class that reaches a component from a constant or from `tv` it can't see, so look at the pages too, under the
pointer and with the sidebar folded.

| In the app                                                                          | What happens now                                                   | Write                                                                                                                                                        |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A shared look under a variant: `focus-visible:focus-ring`, `max-md:scroll-fade-x`   | Nothing is drawn: the looks are plain classes, not utilities       | `focus-ring` bare, it shows on keyboard focus alone; another look bare and taken back by a utility under the opposite variant (`scroll-fade-x md:mask-none`) |
| A theme variable under Tailwind's name: `bg-[var(--background-color-surface)]`      | It is empty: those names are only the keys of Tailwind's utilities | The kit's own name: `--background-color-surface` is `--surface`, `--background-color-primary` `--bg-primary`, `--border-color-neutral` `--border-neutral`    |
| A colour on a component with states: `bg-surface` on an outline `Button`            | It holds in every state: the hover and the pressed colour are gone | Nothing, where it repeats the variant's own colour; else the states beside it                                                                                |
| A frame on `SidebarBrand`: `border-neutral`                                         | It stays in the icon strip, where it was transparent               | `border-neutral sidebar-collapsed:border-transparent`                                                                                                        |
| A child with a size of its own in a part that stretched it: `SidebarBrand`'s `mark` | It keeps its size, smaller or larger than the mark's square        | `size-full` on the child                                                                                                                                     |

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
