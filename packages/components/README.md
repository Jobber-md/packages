# @jobber-space/components

React components on [ui-sdk](https://github.com/vercel-labs/ui) with an optional theme, in plain CSS. Part of
[Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/components
```

```css
@layer ui-sdk;

@import '@jobber-space/components/styles.css';
```

```tsx
import { Button } from '@jobber-space/components/button';
```

Each component is its own entry, `@jobber-space/components/<component>`. `styles.css` is the theme and every
component's look, nested rules in `@layer components` by `data-slot`, in plain CSS, so the app's own utilities win over
them. The kit has no classes in its components and needs no `@source`. React 19. MIT.

TypeScript 6 or later: the package's own imports start with `#/`, which an older one doesn't resolve. With `skipLibCheck`
it says nothing of it, and the parts' props quietly lose their types. For the same reason Node loads the package itself,
with no bundler (a test, a server's render that leaves it out of the bundle), from 24.14, or 25.4.

An app on Tailwind CSS 4 imports it after `tailwindcss`, and names the theme's tokens for its utilities itself
("On Tailwind", below).

Without Tailwind there is no reset of the page: the kit gives its own parts what they start from (`styles/base.css`),
and the page's elements, a paragraph or a list inside a Card too, keep the browser's look until the app's CSS says
otherwise. The page's font and line height are the app's as well. An app's base rules go in `@layer base`, its utilities
in `@layer utilities`: `styles.css` declares the order.

### A look of your own

The kit's look is a theme an app may take whole, in part, or not at all: no component writes a look in its markup. It
holds for `@jobber-space/editor` too, whose `editor.css` is that theme. The fields of `@jobber-space/form` have no theme:
their own parts are drawn by the app (its README, "The look of the fields"). Each has a `required.css` of its own.

| Import           | What it holds                                                              |
| ---------------- | -------------------------------------------------------------------------- |
| `styles.css`     | The theme whole                                                            |
| `foundation.css` | The tokens, the tones and the shared looks, which a part's file stands on  |
| `theme/<x>.css`  | One component's look (`theme/drawer.css`), after `foundation.css`          |
| `required.css`   | What the parts need to work, and no look; `foundation.css` brings it along |

An app that writes a part's look itself does it by `data-slot`, and names its variants under the same slot, once, in a
list the types come from:

```ts
// variants.ts
import type { VariantLists, VariantValues } from '@jobber-space/components/variants';

export const variants = {
  tone: ['neutral', 'danger'],
  button: { variant: ['quiet'], size: ['sm', 'lg'] },
  'table-cell': { variant: ['name', 'meta'] },
} as const satisfies VariantLists;

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<typeof variants> {}
}

declare global {} // `tsc --incremental` (Next.js sets it) checks the uses again when the list changes
```

```css
[data-slot='button'] {
  /* every button, and one with no variant */

  &[data-variant='quiet'] {
  }
}
```

`<Button variant="solid">` is then a type error, and so is any value of a part the list doesn't name. A part writes on its
element what it is given and nothing else, so the look without a variant is the slot's own rule and needs no name. Where
it has one all the same, and so no rule, the list says which: `{ size: ['sm', 'md'], plain: { size: 'md' } }`.

A look goes by four axes: `variant`, `tone`, `size` and `layout` (a table's rows as cards). The `tone` beside the parts is
for every part, and its rule names none (`[data-tone='danger']`). A tone only some parts have a rule for stands in their
own lists, `badge: { tone: ['danger'] }`, in place of the list for every part; `tone: []` leaves the rest with none.

No type sees whether a value has its rule in the CSS, so a test does. `checkVariants` names each value with no rule, and
each rule for a value nobody can write:

```js
// variants.test.mjs
import { checkVariants } from '@jobber-space/components/check-variants';

test('every variant has its rule', () => {
  assert.deepEqual(checkVariants(variants, css), []); // css: the app's stylesheets, read as text
});
```

Run it with the types, so a rule forgotten shows up where a value forgotten does:

```json
"typecheck": "tsc --noEmit && node --test src/variants.test.mjs"
```

It goes by the selectors, and a value passes while any rule still names it: a rule on the part's `data-slot` is that part's (`td` and `th` are a cell and a heading), and one
that names no slot (`[data-size='xs']`) counts for any part, so it can hide a part that has none.

The slot is the one the attribute is on, and the theme's lists have every one (`themeVariants`, from
`@jobber-space/components/variants`): `dialog-content` for a dialog's size, `chip-group` for its chips' look,
`select-trigger`, `date-picker-group`. Tabs are `tabs`, whose list, tab and indicator each have the attributes. A part that shows
another's variant counts as it: a `button-skeleton` takes the sizes of `button`, a `chip` the look of its `chip-group`.

What isn't a look is a prop of its own, the same in every app: an AudioPlayer's `compact`, a CodeBlockContent's
`maxHeight`, the `side` a sidebar stands at.

An app on the theme takes the theme's values whole: `interface Variants extends ThemeVariants {}`.

The icons a part draws itself are the CSS's as well: an empty element with a slot (`dialog-close-icon`), which the theme
draws as a mask, and children of the part replace.

## Theme

The theme is custom properties: the colours in `themes/default.css`, the shape, the sizes, the type and the motion in
`tokens.css`. An app changes them in its own CSS, outside layers, so it wins over the kit's `@layer theme` whatever the
order of the stylesheets:

```css
/* theme.css */
:root {
  --roundness: 3; /* every corner: 0 none, 2 as designed, 4 the roundest */
  --density: 0.875; /* the controls' sizes and the surfaces' paddings */
}

/* What the kit declares on every scope, the colours and the steps computed from the dials. */
:root,
[data-color-scheme] {
  --bg-primary: light-dark(#0f766e, #2dd4bf);
  --bg-primary-hover: light-dark(#0d655e, #5eead4);
  --text-on-primary: light-dark(#ffffff, #000000);
  --radius-lg: 0.625rem;
}
```

- **A colour** is one value for both schemes, `light-dark(light, dark)`, on `:root` and on `[data-color-scheme]`: the kit
  declares its colours, radii, controls' sizes, type and shadows on both, so one set on `:root` alone is the kit's again
  inside a dark preview on a light page.
- **No colour follows another.** A brand is every token of its role: `--bg-primary` with its `-hover` and `-pressed`,
  `--text-on-primary`, `--text-primary` with the same two, `--border-primary`, `--bg-primary-subtle` with the same two,
  `--focus`, `--chart-1`, `--bg-selection`. The names are in `themes/default.css`, by group.
- **The contrast is the app's to hold.** The kit's own keeps APCA's Lc 75 for text on a surface, 60 for a label on a
  fill, 45 for an edge.
- **Colours known only at run time,** a company's, are the same rule in a `<style>` in the root layout's `<head>`,
  written on the server: no provider, no flash. Check each value is a colour before it goes there.

`--roundness` and `--density` may be set on an element with `data-color-scheme` too (a preview): the radii and the
controls' sizes are computed where the page and each scope declare them (`tokens.css`), so an element without the
attribute keeps its page's. `--roundness` sets every corner, a pill's too
(`--radius-pill`: a switch, a chip, a slider, a round button): at 0 the kit is square throughout. What is round by nature
(an avatar, a radio, a status dot) stays round.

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
| `--gap-control-*`                           | `xs` 4, `sm` 6, `md` 8px, the same at every density                 | `--button-gap`, `--badge-gap`, `--chip-gap`, `--tabs-tab-gap`, `--segmented-control-item-gap`, `--toggle-gap`; with no variable of their own, a Select's trigger, a Toolbar's buttons and the like                                     |
| `--padding-surface-*`                       | `2xs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 20, `xl` 24px, by --density | `--popup-padding`, `--popover-padding`, `--dialog-padding`, `--drawer-padding`, `--card-padding-*`, `--choice-card-padding`, `--calendar-padding`, `--sidebar-padding`, `--alert-padding`, `--table-padding` and the other `*-padding` |
| `--height-control-*`, `--padding-control-*` | `sm`, `md`, `lg`, `xl`, by --density                                | `--button-height`, `--button-padding`, `--input-height` and a control's own size                                                                                                                                                       |

A step or a component's variable may be set on any element, for what is inside it. An element with `data-color-scheme`
computes the steps that follow `--density` anew, so a step set on the page is set on it too.

A **tone** is what a part means, a component's `tone` prop: `neutral`, `primary`, `success`, `warning`, `danger` or
`info`. `data-tone` gives an element one set of `--tone-*` colours (`styles/tones.css`), which every component that takes
a tone reads. The kit's are the theme's roles, so a role set by hand recolours every part in that tone; neutral is each
component's own base and sets none. An app's own tone is a rule that sets those colours, and every component draws it
("Sizes and tones of an app's own", below). An element of its own takes a tone's colours with `data-tone="success"` and
`var(--tone-subtle)`, `var(--tone-text)`.

### On Tailwind

With `styles.css` alone `bg-surface` or `rounded-md` builds nothing, or Tailwind's own value, and no error says so: an app
names the tokens it uses in an `@theme` file of its own.

```css
/* globals.css */
@layer ui-sdk;

@import 'tailwindcss';
@import '@jobber-space/components/styles.css';
@import './theme.css';
@import './tailwind-theme.css';
```

```css
/* tailwind-theme.css */
@theme inline reference {
  /* Tailwind's own palette and radii go, so what is left is the theme's. */
  --color-*: initial;
  --radius-*: initial;

  --background-color-surface: var(--surface); /* bg-surface */
  --background-color-primary: var(--bg-primary); /* bg-primary */
  --text-color-neutral: var(--text-neutral); /* text-neutral */
  --border-color-neutral: var(--border-neutral); /* border-neutral */
  --radius-md: var(--radius-md); /* rounded-md */
  --height-control-md: var(--height-control-md); /* h-control-md */
  --color-promo: var(--promo); /* the app's own: bg-promo, text-promo */
}

/* dark: by the scheme of the page or of the nearest scope, not by the system alone. */
@custom-variant dark {
  &:where([data-color-scheme='dark'], [data-color-scheme='dark'] *) {
    @slot;
  }

  @media (prefers-color-scheme: dark) {
    &:where([data-color-scheme='system'], [data-color-scheme='system'] *) {
      @slot;
    }
  }
}
```

- **Write `@theme inline reference`.** `inline` puts the variable in the utility, `background-color: var(--surface)`, so
  the browser reads it on the element, under the nearest `[data-color-scheme]`. A plain `@theme` declares
  `--background-color-surface: var(--surface)` on `:root`, where it is computed once: a dark preview on a light page
  would stay light. `reference` declares no variable, so a key named as its token (`--radius-md`) is no loop.
- **A width that a query reads** (`breakpoint-*`, `container-*`) is a plain length: a query can't read a variable.
- **`container` and `sidebar-glide`** are classes of the kit that Tailwind's own utilities win over, so an app that uses
  them has them as `@utility` too.

The playground's
[`tailwind-theme.css`](https://github.com/Jobber-md/packages/blob/main/apps/playground/src/app/tailwind-theme.css) is
such a file whole: every token of the kit, `dark:` with a light scope inside a dark one, `sidebar-collapsed:`, the two
utilities and the safe-area family (`pt-safe-4`). An app may start from a copy.

### Light and dark

`data-color-scheme` on `<html>` is `light`, `dark` or `system`, and every colour goes by it. The app sets it with
`colorScheme`, a preference kept in localStorage, before the first paint; nothing in React renders again when it changes.

```tsx
// preferences.tsx
'use client';

import { BrowserBarColor, colorScheme } from '@jobber-space/components/color-scheme';
import { Preferences } from '@jobber-space/components/preferences';

const preferences = [colorScheme];

// At the top of the root layout's <body>.
export function AppPreferences({ children }: { children: React.ReactNode }) {
  return (
    <Preferences preferences={preferences}>
      <BrowserBarColor property="--surface-page" />
      {children}
    </Preferences>
  );
}
```

| Export               | What it does                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| `colorScheme`        | The choice: `get()` gives `{ value, system, resolved }`, `set('light' \| 'dark' \| 'system')` saves it    |
| `BrowserBarColor`    | Keeps the browser's bar in the colour of `property`, a custom property of the app's, as the page shows it |
| `viewportThemeColor` | Next's `viewport.themeColor` for the first paint, from a pair: `{ light: '#fdf8f1', dark: '#1a1712' }`    |
| `kitPageColors`      | The kit's own pair, for an app that keeps the kit's page colour                                           |

### Component tokens

A component's own variable changes that component alone, wherever the variable is set: on `:root` for the whole app, on a
section for what is inside it, in a `style` for one element.

```css
:root {
  --button-radius: 999px; /* every button */
  --button-height-lg: 3rem; /* large buttons alone */
  --input-radius: 0.75rem; /* every field: Input, Select, Combobox, DatePicker … */
  --card-shadow: none;
  --card-border-width: 1px;
}

.checkout {
  --card-padding: 2rem; /* cards of every size in this part of the page */
}

/* One variant in one tone: a colour on :root would be every tone's. */
[data-slot='button'][data-tone='primary'] {
  --button-solid-bg: #171717;
  --button-solid-bg-hover: #2b2b2b;
}
```

A name is the component, a variant or a part of it if it has one, what it sets, then a state or a size:
`--button-outline-bg-hover`, `--card-title-font-size-lg`. The size's own variable wins over the one for every size, and
where neither is set the component takes the theme's scale (`--height-control-md`, `--gap-control-sm`,
`--padding-surface-lg`, `--radius-lg`).

| Family                                  | Sizes                         | What it sets                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--button-*`                            | `sm`, `md`, `lg`, `xl`        | By size: `height`, `padding`, `gap`, `font-size`, `line-height`, `icon-size`. For all: `radius`, `border-width`, `font-weight`. By variant (`solid`, `soft`, `outline`, `ghost`, `link`): `bg`, `text`, `border`, the fill's `-hover` and `-pressed`                                                                                                                                                                                                                                                                                                                             |
| `--badge-*`                             | `sm`, `md`                    | By size, the same as a button's. For all: `radius`, `border-width`, `font-weight`. By variant (`subtle`, `solid`, `outline`): `bg`, `text`, `border`                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `--input-*`                             | `sm`, `md`, `lg`, `xl`        | By size: `height`. For all: `padding`, `radius`, `border-width`, `font-size`, `line-height`, `bg`, `text`, `placeholder`, `border`, `border-hover`                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `--card-*`                              | `sm`, `md`, `lg`              | By size: `padding`, `gap`. For all: `radius`, `bg`, `text`, `border`, `border-width`, `shadow`. Its parts: `title`, `description`, `header`, `footer`                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--checkbox-*`, `--radio-*`             |                               | `size`, `border-width`, `bg`, `border`, `border-hover`, and chosen (`selected`): `bg`, `border`, `text`, the mark's colour. A checkbox's `radius` and `icon-size`, a radio's `--radio-indicator-size`, its dot; a tile radio's own: `--radio-tile-*`                                                                                                                                                                                                                                                                                                                             |
| `--switch-*`                            |                               | `width`, `height`, `padding`, `radius`, `bg`, `--switch-selected-bg`, and the knob's `--switch-thumb-*`: `size`, `radius`, `bg`, `shadow`. The knob slides as far as the track leaves it                                                                                                                                                                                                                                                                                                                                                                                         |
| `--slider-*`                            |                               | `--slider-track-*` (`size`, its thickness, `radius`, `bg`), `--slider-indicator-bg`, the filled part, `--slider-thumb-*` (`size`, `radius`, `border-width`, `border`, `bg`, `shadow`), `--slider-value-*`                                                                                                                                                                                                                                                                                                                                                                        |
| `--chip-*`                              | `sm`, `md`                    | By size, the same as a button's. For all: `radius`, `border-width`, `font-weight`. By variant (`outline`, `subtle`): `bg`, `bg-hover`, `text`, `border`; pressed, in every variant: `--chip-selected-*`. Between chips: `--chip-group-gap`                                                                                                                                                                                                                                                                                                                                       |
| `--toggle-*`                            |                               | `height`, `padding`, `gap`, `radius`, `font-size`, `line-height`, `font-weight`, `icon-size`, `bg`, `text` and their states; pressed: `--toggle-selected-*`. A segment's size and type: `--toggle-segmented-*`                                                                                                                                                                                                                                                                                                                                                                   |
| `--tabs-*`                              | `sm`, `md`                    | By size, for `--tabs-tab-*`: the same as a button's. For all: a tab's `text`, `text-hover`, `selected-text`, `font-weight`; `--tabs-indicator-bg` and `-size`, the underline; `--tabs-border`, the line it stands on; `--tabs-list-gap`, between tabs on a line                                                                                                                                                                                                                                                                                                                  |
| `--segmented-control-*`                 | `sm`, `md`, `lg`              | By size, for `--segmented-control-item-*`: the same as a button's. The track: `bg`, `radius`, `padding`, `gap`. An item: `radius`, `text`, `text-hover`, `font-weight`, and the chosen one's `selected-bg`, `selected-text`, `selected-shadow`                                                                                                                                                                                                                                                                                                                                   |
| `--popup-*`                             |                               | The panel of everything opened at a trigger (Popover, Menu, Select, Combobox, Autocomplete, HoverCard, DatePicker, Tour): `bg`, `text`, `border`, `border-width`, `radius`, `shadow`; `padding` around a list's rows, `height`, how tall a list grows. A group's label: `--popup-label-*`; the line between groups: `--popup-separator-border`                                                                                                                                                                                                                                   |
| `--popup-item-*`                        |                               | The rows of every list, the command palette's too: `height`, `padding`, `gap`, `radius`, `font-size`, `line-height`, `icon-size`, `text`, `icon`, an icon's colour; highlighted: `bg-hover`, `text-hover`, `icon-hover`; chosen: `selected-bg`, `selected-text`, `selected-icon`, `selected-font-weight`                                                                                                                                                                                                                                                                         |
| `--dialog-*`                            | `sm`, `md`, `lg`, `xl`, `2xl` | Dialog and AlertDialog. By size: `width`, the widest it grows. For all: `padding`, `gap` between header, body and actions, `radius`, `bg`, `text`, `border`, `border-width`, `shadow`. Its parts: `title`, `description`                                                                                                                                                                                                                                                                                                                                                         |
| `--drawer-*`, `--popover-*`             |                               | `padding`, `gap`, `title`, `description`; a drawer's `width` from a side, `radius`, `bg`, `text`, `shadow`. A HoverCard's and a Tour's are a popover's, with `--hover-card-width` and `--tour-width`                                                                                                                                                                                                                                                                                                                                                                             |
| `--sheet-*`                             |                               | Any popup or dialog shown as a bottom sheet: `padding`, `radius`, `shadow`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `--tooltip-*`                           |                               | `width`, the widest it grows, `padding` (both ways: `0.375rem 0.75rem`), `radius`, `font-size`, `line-height`, `font-weight`, `bg`, `text`, `shadow`                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `--command-*`, `--menu-width`           |                               | The command palette's `width`, `height`, how tall its list grows, and `--command-input-height`; the least a menu is wide. `--combobox-chip-*`: a chosen option in the field                                                                                                                                                                                                                                                                                                                                                                                                      |
| `--table-*`                             | `sm`, `md`                    | By size: `font-size`, `line-height`, `--table-row-height`, `--table-head-height`, `--table-cell-padding-block`, the room over and under. A frame's `radius`, `bg`, `border`, `border-width`, `shadow`, and `padding`, the outer columns' room; the cells' sides: `--table-cell-padding`. The head: `--table-head-*`; a row: `--table-row-bg-hover`, `-selected-bg`, `-border`, `-border-width`; what a cell holds: `--table-name-*`, `--table-meta-*`, `--table-fact-*`; a row on a phone: `--table-card-padding`; under the table: `--table-footer-*`, `--table-frame-footer-*` |
| `--row-*`                               |                               | A RowList's row: `padding`, `padding-block`, `gap`, `radius`, `font-size`, `line-height`, `text`, `bg-hover`. Its parts: `title`, `meta`. The rules between rows: `--row-list-border`, `--row-list-border-width`                                                                                                                                                                                                                                                                                                                                                                 |
| `--data-list-*`                         | `sm`, `md`, `lg`              | By size: `gap`, between pairs, `--data-list-item-gap`, between a label and its value, `font-size`, `line-height`. For all: `--data-list-item-label-*` and `--data-list-item-value-*` (`text`, `font-weight`)                                                                                                                                                                                                                                                                                                                                                                     |
| `--pagination-*`                        |                               | `height`, `radius`, `icon-size`, `gap`. A page: `--pagination-link-*` (`width`, `padding`, the type, `text`, `bg-hover`), the current one's `selected-bg`, `selected-text`, `selected-font-weight`. Back and Next: `--pagination-step-*`                                                                                                                                                                                                                                                                                                                                         |
| `--stepper-*`                           |                               | `gap`, between the steps, the panel and the buttons. A step's mark: `--stepper-indicator-*` (`size`, `radius`, the type, `icon-size`, `bg`, `bg-hover`, `text`, `border`, `border-width`), the current one's `selected-bg`, `selected-text`, `selected-border`, a done one's `complete-*`, the same. Its parts: `title`, `description`; the line between two: `--stepper-separator-*` (`size`, its thickness, `bg`, `complete-bg`). Back and Next are `--button-*`                                                                                                               |
| `--breadcrumb-*`                        |                               | `gap`, the type, `icon-size`, `text`, `text-hover`; the current page: `--breadcrumb-page-text`, `--breadcrumb-page-font-weight`; `--breadcrumb-separator-text`                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `--sidebar-*`                           |                               | The panel: `padding`, `gap` between sections, `radius`, `bg`, `text`, `border`, `border-width`, `shadow`. An item of the menu: `--sidebar-item-*` (`height`, `gap`, `radius`, `icon-size`, the type, `text`, `icon`, `bg-hover`, `selected-bg`, `selected-text`, `selected-icon` …); the second level's own: `--sidebar-sub-item-*`. Its parts: `label`, `badge`, `footer`, `separator`, `inset`, `indicator` (`align` too). Its width is the theme's `--width-sidebar`                                                                                                          |
| `--calendar-*`                          | `sm`, `md`, `lg`              | By size: `--calendar-day-size`, a day's side, which the whole month follows. For all: `padding`, `gap` between months; a day (`--calendar-day-*`): `radius`, the type, `text`, `bg-hover`, `bg-pressed`, `today-text`, `outside-text`, `selected-bg`, `selected-bg-hover`, `selected-text`; the days between a range's ends: `--calendar-range-*`. Its parts: `weekday`, `caption`, `nav`, the buttons                                                                                                                                                                           |
| `--date-input-*`, `--date-picker-*`     |                               | A typed date's parts: `--date-input-segment-*` (`height`, `radius`, and while typed in, `selected-bg`, `selected-text`), `--date-input-separator-text`; the row under a picker's months: `--date-picker-footer-*`, `--date-picker-draft-*`. The fields are `--input-*`, the presets a popup's rows                                                                                                                                                                                                                                                                               |
| `--field-*`, `--fieldset-*`             |                               | `gap`, `--field-group-gap`, `--field-content-gap`; `--field-label-*`, `--field-description-*`, `--field-error-*`, `--fieldset-legend-*`: the type and `text`. Also `--form-gap`, `--checkbox-group-gap`, `--radio-group-gap`, `--textarea-height`, the least it is tall, `--textarea-padding-block`                                                                                                                                                                                                                                                                              |
| `--otp-input-*`, `--choice-card-*`      |                               | A code's boxes: `gap`, `--otp-input-slot-*` (`size`, `radius`, the type). A choice card: `padding`, `gap`, `radius`, `bg`, `bg-hover`, `border`, `border-width`, `selected-bg`, `selected-border`; its `title` and `description`                                                                                                                                                                                                                                                                                                                                                 |
| `--file-dropzone-*`                     |                               | `padding`, `gap`, `radius`, `bg`, `border`, their `-hover`, `border-width`, `icon`, `icon-size`; a file over it: `--file-dropzone-dragging-bg`, `-border`. Its parts: `title`, `action`, `hint`                                                                                                                                                                                                                                                                                                                                                                                  |
| `--color-picker-*`                      |                               | `gap`; `--color-picker-area-*` (`height`, `radius`), `--color-picker-slider-*` (`size`, `radius`), `--color-picker-thumb-*`, `--color-picker-swatch-*`, the colour chosen, and `--color-picker-preset-*` (`size`, `gap`, `radius`, `border`, `selected-border`)                                                                                                                                                                                                                                                                                                                  |
| `--avatar-*`                            | `sm`, `md`, `lg`              | By size: `size`, `font-size`, `line-height`. For all: `radius`, `font-weight`, `bg`, `text`. A group: `--avatar-group-*` (`gap`, less than nothing, as they overlap, `border`, `border-width`), `--avatar-group-count-*`                                                                                                                                                                                                                                                                                                                                                         |
| `--icon-tile-*`                         | `xs`, `sm`, `md`, `lg`, `xl`  | By size: `size`, `icon-size`. For all: `radius`, `border-width`. By variant (`outline`, `soft`, `solid`): `bg`, `text`, `border`                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `--status-*`                            | `sm`, `md`, `lg`              | By size: `font-size`, `line-height`, `gap`, `--status-indicator-size`, the dot. For all: `text`, `--status-indicator-bg`, `--status-indicator-radius`                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `--progress-*`, `--meter-*`             |                               | `gap`, `--progress-track-*` (`size`, its thickness, `radius`, `bg`), `--progress-indicator-bg`, the filled part; `--progress-label-*`, `--progress-value-*`; a meter's the same                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--progress-ring-*`                     | `sm`, `md`, `lg`              | By size: `size`. For all: `--progress-ring-track-bg`, `--progress-ring-indicator-bg`, `--progress-ring-mark-bg`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `--alert-*`, `--toast-*`, `--empty-*`   |                               | `padding`, `gap`, `radius`, `bg`, `border`, `border-width`, and the type and `text` of each one's `title`; an alert has a border once `--alert-border-width` gives it one. A toast's `width`, `shadow`, `text`, `icon-size`, `--toast-description-*`, `--toast-action-*`, `--toast-close-*`, `--toast-region-gap`, between toasts; `--empty-description-*`, `--empty-code-*`                                                                                                                                                                                                     |
| `--message-*`                           | `sm`, `md`                    | By size: `--message-bubble-font-size`, `--message-bubble-line-height`. For all: `width`, the widest a line grows, `gap`, `--message-bubble-radius`, `--message-bubble-padding`; by tone: `--message-bubble-neutral-*`, `--message-bubble-primary-*` (`bg`, `text`), `--message-bubble-muted-*`; `--message-header-*`, `--message-footer-*`                                                                                                                                                                                                                                       |
| `--toolbar-*`                           |                               | `padding`, `gap`, `radius`, `bg`, `border`, `border-width`, `shadow`; a button: `--toolbar-item-*`, the same as a toggle's, pressed: `--toolbar-item-selected-*`; `--toolbar-link-text`, `--toolbar-separator-border`. A Diagram's controls and a node's toolbar are one                                                                                                                                                                                                                                                                                                         |
| `--navigation-menu-*`                   |                               | `gap`; a link or a trigger: `--navigation-menu-item-*` (`height`, `padding`, `padding-block`, `gap`, `radius`, the type, `text`, `icon`, `bg-hover`, `bg-pressed`), the current one's `selected-bg`, `selected-text`, `selected-font-weight`; in an app's top bar: `--navigation-menu-bar-*`, the line under the current one: `selected-border`                                                                                                                                                                                                                                  |
| `--menubar-*`, `--action-bar-*`         |                               | `padding`, `gap`, `radius`, `bg`, `border`, `border-width`; an action bar's `text`, `shadow` and `--action-bar-label-*`                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `--tree-*`, `--accordion-*`             |                               | A tree's type and `text`; a row: `--tree-item-*` (`height`, `gap`, `padding`, `radius`, `icon`, `bg-hover`, `selected-bg` …); how far a level steps in: `--tree-group-padding`. An accordion's `border`, `border-width`, `--accordion-trigger-*`, `--accordion-content-*`; `--collapsible-trigger-*`                                                                                                                                                                                                                                                                             |
| `--contents-*`, `--text-link-*`         |                               | `--contents-title-*`, `--contents-link-*` (`padding`, the type, `text`, `border`, `selected-text`, `selected-border` …); a link in text: `text`, `text-hover`, `font-weight`                                                                                                                                                                                                                                                                                                                                                                                                     |
| `--command-trigger-*`                   |                               | The search box that opens the command palette: `height`, `width`, `padding`, `gap`, `radius`, the type, `icon-size`, `bg`, `text`, `text-hover`, `border`, `border-hover`, `border-width`, `shadow`                                                                                                                                                                                                                                                                                                                                                                              |
| `--chart-*`                             |                               | `gap`, `height`; the type and `text` of `title`, `description`, `legend`, `axis`, `tooltip`; `--chart-axis-y-width`; `--chart-grid-border`, `--chart-swatch-*`, `--chart-crosshair-*`, `--chart-band-*`, `--chart-point-*`. The marks: `--chart-line-width`, `--chart-dot-size`, `--chart-column-*` (`width`, the widest, `radius`, `gap`), `--chart-bar-*` (`track`, `fill`, `mark`, `value` …), `--chart-bars-gap`                                                                                                                                                             |
| `--diagram-*`                           |                               | `--diagram-grid-*` (`gap`, `border`), `--diagram-node-radius`, `--diagram-port-*`, where a wire can land: `--diagram-port-selected-*`; `--diagram-edge-width`, `--diagram-edge-strong-width`, `--diagram-edge-border`, `--diagram-wire-border`, `--diagram-lasso-*`, `--diagram-minimap-*`                                                                                                                                                                                                                                                                                       |
| `--audio-player-*`, `--carousel-*`      |                               | A player's `padding`, `gap`, `radius`, `bg`, `border`; `--audio-player-wave-*`, `--audio-player-played-bg`, `--audio-player-thumb-*`, `--audio-player-play-*`, `--audio-player-time-*`. A carousel's `gap`, `radius`, `--carousel-button-*`, the arrows, `--carousel-indicator-*`, the dots, `--carousel-overlay-bg`                                                                                                                                                                                                                                                             |
| `--image-viewer-*`, `--image-cropper-*` |                               | A viewer's `bg`, `text`, `--image-viewer-thumbnail-*`, `--image-viewer-caption-*`, `--image-viewer-counter-*`, `--image-viewer-arrow-radius`. A cropper's `padding`, `gap`, `radius`, `bg`, `--image-cropper-selection-*`, `--image-cropper-handle-*`, `--image-cropper-overlay-bg`, the dimming                                                                                                                                                                                                                                                                                 |
| `--code-block-*`, `--kbd-*`             |                               | `padding`, `radius`, the type, `bg`, `text`, `border`, `border-width`; a block's `--code-block-header-height`, `--code-block-title-*`, `--code-block-footer-*`; a key's `height`, `--kbd-group-gap`                                                                                                                                                                                                                                                                                                                                                                              |
| Small ones                              |                               | `--separator-border`, `--separator-border-width`, `--skeleton-bg`, `--skeleton-radius`, `--spinner-size`, `--flag-*`, `--skip-nav-*`, `--sortable-item-*`, `--sortable-handle-*`, `--scroll-area-scrollbar-size`, `--scroll-area-thumb-*`, `--scroll-area-button-*`                                                                                                                                                                                                                                                                                                              |

A family is every part with that look: `--button-*` reaches a dialog's answers and a picker's clear button, `--input-*`
every field and its skeleton, and `--segmented-control-*` the look of everything segmented: Tabs and a ToggleGroup in
their segmented look too, whose sizes stay their own (`--tabs-tab-height`, `--toggle-segmented-height`). One popup apart
from the others is a selector: `[data-slot='menu-content'] { --popup-radius: 1rem }`.

- `selected` is what is chosen: a checked checkbox, a pressed chip, the open tab. It stands before what it sets, so it has
  states of its own: `--chip-selected-bg-hover`. `-pressed` at the end is a part held down.
- A chosen checkbox's or radio's border is its fill's where only the fill is set, and a slider's thumb's is its filled
  part's, so one variable recolours it whole.
- A row's `-hover` is the highlighted row, which the pointer and the arrow keys move alike; it shows over a chosen row's
  fill. On a touch screen a row is at least 44px tall, whatever `--popup-item-height` says.
- `padding` is a part's room at its sides, or all round a surface; `-padding-block`, where there is one, the room over and
  under. A table's row is as tall as `--table-row-height` or its content with that room, whichever is more, so a denser
  table sets both.
- A filled part's colour (`--progress-indicator-bg`), an alert's, a status's dot's and the like is one variable for every
  tone, as a button's: on `:root` it repaints them all, so one tone's is set on its `data-tone`.
- The folded sidebar's flyout is a popup: its panel and its entries take `--popup-*` and `--popup-item-*`, not the
  sidebar's, so a dark sidebar keeps a light flyout.
- A variable set on a section reaches the popups opened from it too: they render in place, inside it.
- `--input-font-size` is the size under a mouse; on a touch screen a field's text stays 16px, or Safari on iOS zooms into it.

### Sizes and tones of an app's own

Each is a rule in the app's CSS and a name in its `Variants` ("A look of your own"). A size is a rule on its `data-size`,
which sets the variables the family reads:

```css
[data-size='2xl'] {
  --ui-button-height: 3.5rem;
  --ui-button-padding: 1.75rem;
  --ui-button-font-size: var(--text-lg);
  --ui-button-line-height: var(--text-lg--line-height);
  --ui-input-height: 3.5rem;
}
```

They are `--ui-<family>-<property>`, for what the table gives by size; one the rule leaves out is the middle size's (a
badge's, the small one's). A ChipGroup and a SegmentedControl carry the size for the parts inside them, so their rule
names the part: `[data-size='2xl'] [data-slot='chip']` sets `--ui-chip-*`, `[data-size='2xl']
[data-slot='segmented-control-item']` sets `--ui-segmented-control-item-*`. A tab has its own `data-size`
(`--ui-tabs-tab-*`), a dialog's is `--ui-dialog-width` alone, a calendar's `--ui-calendar-day-size`, and a table's are on the table (`--ui-table-row-height`).
What a table gives for every size at once, its head's type say, the same rule may set by its own name
(`--table-head-font-size`). Write it outside layers, or it loses to the kit's own.

A tone sets the nine `--tone-*` colours on its `data-tone`, the same nine the primary role has:

```css
[data-tone='premium'] {
  --tone-bg: light-dark(#7c3aed, #b6a0ff); /* bg-primary */
  --tone-bg-hover: light-dark(#7235da, #c1afff); /* bg-primary-hover */
  --tone-bg-pressed: light-dark(#6a31ca, #c9bbff); /* bg-primary-pressed */
  --tone-on: light-dark(#ffffff, #000000); /* text-on-primary */
  --tone-text: light-dark(#652ec3, #d3c8ff); /* text-primary */
  --tone-subtle: light-dark(#f3f1ff, #1f1b2f); /* bg-primary-subtle */
  --tone-subtle-hover: light-dark(#f8f7ff, #191723); /* bg-primary-subtle-hover */
  --tone-subtle-pressed: light-dark(#edeaff, #271f3f); /* bg-primary-subtle-pressed */
  --tone-border: light-dark(#7c3aed, #b6a0ff); /* border-primary */
}
```

Then the names, beside the theme's, which are lists too:

```ts
// variants.ts
import { themeVariants } from '@jobber-space/components/variants';
import type { VariantLists, VariantValues } from '@jobber-space/components/variants';

export const variants = {
  ...themeVariants,
  tone: [...themeVariants.tone, 'premium'],
  button: { ...themeVariants.button, size: [...themeVariants.button.size, '2xl'] },
  input: { size: [...themeVariants.input.size, '2xl'] },
} as const satisfies VariantLists;

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<typeof variants> {}
}
```

Each field has a key of its own (`input`, `select-trigger`, `date-picker-group` …), though they share `--ui-input-*`.

## Shared looks

For a piece of an app's own that no component is (a floating menu on a canvas, a picker of its own), the looks the
components share are classes in `styles.css`, so the piece follows the kit's look instead of a copy of it:

```tsx
<div className="anchored-motion in-place-popup popup-surface p-1 [--ui-popup-p:0.25rem]">
  <div className="list-row">Rename</div>
</div>
```

| Class                                            | What it is                                                                                                                             |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `popup-surface`                                  | A panel over the page: frame, overlay colour, shadow and radius (`--popup-*`); items inside round concentrically by its `--ui-popup-p` |
| `in-place-popup`                                 | Sets the page's text back on a popup rendered in place, which inherits its trigger's                                                   |
| `anchored-out-of-flow`                           | Keeps an anchored popup out of the flow before it reaches the top layer                                                                |
| `anchored-motion`                                | Grows out of its trigger (`--transform-origin`) on open, fades on close                                                                |
| `modal-motion`                                   | A modal's open and close, from its centre                                                                                              |
| `backdrop`                                       | The dimmed layer behind a modal                                                                                                        |
| `popup-arrow`, `popup-arrow-border`              | A popup's arrow, and its frame on a framed popup                                                                                       |
| `list-row`, `list-group-label`, `list-separator` | An option in a menu or list, a group's label, a line between groups                                                                    |
| `pending-dim`                                    | A pending part (`data-pending`) dims 150ms after the wait begins and lifts 300ms after it ends                                         |
| `pressable`                                      | The slight shrink while something is pressed                                                                                           |
| `control-text`                                   | A control's text: 14px, 16px on a touch screen so Safari on iOS doesn't zoom                                                           |
| `scroll-fade-x`, `scroll-fade-y`                 | Fades the edges of an element that scrolls where there is more to scroll to (`--scroll-fade-size`); `ScrollFade` is a box with it      |
| `focus-ring`, `tap-target`                       | The focus outline, a 44px tap area on a touch screen                                                                                   |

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
pnpm exec cn build --css src/app/globals.css --config cn.config.mjs --full --content src --out src/lib/cn-tables.ts
```

`cn` reads the colours, the radii and the type by itself, but not the sizes' namespaces (`--height-*`, `--size-*`,
`--padding-*`, `--gap-*` …): without their names `h-control-md h-10` keeps both. The config, the app's own, lists them
under each utility that reads them, for the keys its `@theme` has:

```js
// cn.config.mjs
const heights = ['control-sm', 'control-md', 'control-lg'];
const paddings = ['control-md', 'surface-md', 'surface-lg'];

export default {
  extend: {
    classGroups: {
      h: [{ h: heights }],
      'min-h': [{ 'min-h': heights }],
      p: [{ p: paddings }],
      px: [{ px: paddings }],
      py: [{ py: paddings }],
      size: [{ size: ['icon-sm', 'icon-md'] }],
      // A background image is no colour: `bg-surface-brand bg-brand-glow` keeps both.
      'bg-image': [{ bg: ['brand-glow'] }],
    },
  },
};
```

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

## Moving the theme's configuration to CSS

Since 0.0.15 an app's theme is its own CSS. `@jobber-space/components/theme`, the command `jobber-theme`, `tailwind.css`,
`bridge.css` and `codemod/cn.config.mjs` are gone; `styles.css`, `foundation.css` and `theme/<component>.css` are as they
were, and draw the same. From 0.0.13 take the steps of the next section too, "Moving to parts with no look".

**Before the update,** while the old version is still installed, keep what it wrote: these files are the app's from now on.

```sh
pnpm exec jobber-theme
cp .theme/theme.css src/app/theme.css
cp node_modules/@jobber-space/components/src/styles/bridge.css src/app/tailwind-theme.css
cp .theme/cn.config.mjs cn.config.mjs
```

An app with no `theme.config.ts` copies `bridge.css` alone, and `cn`'s config from
`node_modules/@jobber-space/components/codemod/cn.config.mjs`.

**Then:**

1. `theme.css` is the whole of `theme.config.ts` as CSS variables: the computed colours, the scales, the components'
   variables, the app's own tokens; from 0.0.13 its `tones` and `sizes` too, as rules on `data-tone` and `data-size`, whose
   names go in `Variants` ("Sizes and tones of an app's own"). It keeps its `@layer theme`, so it is imported after
   `styles.css`. A config becomes:

   ```ts
   // theme.config.ts, before
   export default defineTheme({
     roundness: 3,
     scales: { 'height-control-md': '2.5rem' },
     components: { 'button-radius': '999px' },
     tokens: { 'color-promo': { light: '#8a5a00', dark: '#ffd27a' } },
   });
   ```

   ```css
   /* theme.css, after */
   :root,
   [data-color-scheme] {
     --roundness: 3;
     --height-control-md: 2.5rem;
     --button-radius: 999px;
     --color-promo: light-dark(#8a5a00, #ffd27a);
   }
   ```

2. `tailwind-theme.css` is the bridge, now the app's `@theme` ("On Tailwind"). Move the `@theme inline reference` block of
   `.theme/tailwind.css`, the app's own keys, into it, and take out the keys the app never uses, if it likes.
3. The imports, in the app's stylesheet:

   ```css
   @import 'tailwindcss';
   @import '@jobber-space/components/styles.css'; /* was tailwind.css */
   @import './theme.css'; /* was .theme/tailwind.css */
   @import './tailwind-theme.css';
   ```

   A `bridge.css` after `foundation.css` becomes `tailwind-theme.css` the same way.

4. `cn build --config cn.config.mjs`: the merge tables are built from the app's own config ("Classes in an app").
5. Delete `theme.config.ts` and `.theme/`, with `jobber-theme` in the scripts, the line in `.gitignore` and
   `.theme/theme.d.ts` in `tsconfig.json`.
6. The imports in the code:

| From `@jobber-space/components/theme`                                                                                 | Now                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `colorScheme`, `viewportThemeColor`                                                                                   | `@jobber-space/components/color-scheme`, the same                                                           |
| `ThemeColorSync`                                                                                                      | `BrowserBarColor` from `@jobber-space/components/color-scheme`, the same props                              |
| `themeColors.page`                                                                                                    | `kitPageColors` from `@jobber-space/components/color-scheme`, the pair itself                               |
| `defineTheme`, `componentTokens`                                                                                      | Gone: the variables are in "Component tokens"                                                               |
| `generateColors`, `defaultSeeds`, `parseTheme`, `themeToCss`, `themeToStyle`, `colorTokens`, `contrast`, `readTokens` | Gone. An app that computes colours at run time copies `src/theme` of 0.0.14, the last release with it (MIT) |

A `tailwind.css` or `/theme` import left behind fails the build. A utility whose key is in no `@theme` doesn't: it builds
nothing, so look at the pages.

## Moving to variants by slot

An app names the variants of every part itself, by the part's `data-slot` ("A look of your own"), and a value it doesn't
name is a type error. A look goes by `variant`, `tone`, `size` and `layout` alone, and the look a part has without a value has
no name. First the app's list: an app on the theme adds `interface Variants extends ThemeVariants {}`, one with a look of
its own writes its list, and `checkVariants` holds it to the CSS. Then a codemod does most of the move and lists what it leaves
to a person:

```sh
node node_modules/@jobber-space/components/codemod/variants.mjs src --theme
```

`--theme` is for an app on the kit's theme: it takes out the names that are gone (`size="md"`). Without it they stay, since an
app with a look of its own may have a rule for one.

| Before                                                                     | Now                                                            |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `<TableCell kind>`, `<TableHead kind>`                                     | `variant`                                                      |
| `<Card align="center">`                                                    | `layout="centered"`                                            |
| `<Field orientation>`, `<FormField orientation>`, `<DataList orientation>` | `layout`                                                       |
| `<Message align>`, `<Status overflow>`, `<StatusIndicator placement>`      | `layout`                                                       |
| `<Carousel controls>`, `<Carousel effect>`                                 | `layout`, `variant`                                            |
| `<InputGroup surface>`, `<Skeleton surface>`                               | `variant`                                                      |
| `<TextLink underline>`, `<LinkOverlayLink focus>`                          | `variant`                                                      |
| `<ChartPointTrigger highlight>`                                            | `variant`                                                      |
| `<DiagramEdge weight>`                                                     | `size`                                                         |
| `<AudioPlayer size="compact">`                                             | `compact`                                                      |
| `<CodeBlockContent maxHeight="md">`                                        | `maxHeight="16rem"`, any length                                |
| `<Button rounded="full">`, `<IconTile radius="full">`                      | `className="rounded-full"`                                     |
| `buttonVariants`, `cardVariants` …                                         | `themeVariants.button`, `themeVariants.card`, from `/variants` |

The attributes in CSS have the same names as the props (`data-kind` is `data-variant`). A selector that names no slot is left to
a person, and so is a value an app hands on from a variable: the type error says where.

## Moving to parts with no look

Since 0.0.14 a part writes `data-variant`, `data-tone`, `data-size` and the like only when it is given one, and the
theme's rules say what it looks like without. An app on the kit's theme looks the same; a selector of its
own that picked a part by its default finds nothing, with no error. A codemod moves those, then lists what it leaves to a
person:

```sh
node node_modules/@jobber-space/components/codemod/defaults.mjs src
```

- `[data-slot='card'][data-variant='outline']` allows for a card without the attribute, at the same weight, in CSS and in
  a script's strings (a test's locator, a class such as `[&_[data-slot=card][data-size=md]]:p-2`);
- a slot that has another name now is written under it;
- a `<ToggleGroup variant="separate">` of one choice becomes `deselectable`, which `separate` was;
- it lists a class under a default (`data-[size=md]:`) on a part, an `svg` looked for in a part whose icon the CSS draws,
  and `[data-slot='button']` in a part whose own buttons have slots of their own.

A prop a part no longer takes (`variant` on a `DialogCloseButton`) is a type error. A page that shows a stored text with
`TextView`, or the editor, imports `@jobber-space/editor/editor.css`: the article's typography was in `styles.css`, which
keeps the `prose-article` class alone.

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
- `theme.css` becomes `styles.css`, beside which an app on Tailwind has its `@theme` ("On Tailwind"), and an `@source` into
  the kit goes.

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
text button of its size, round with `className="rounded-full"`; a corner `StatusIndicator` and the pending spinner keep it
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
