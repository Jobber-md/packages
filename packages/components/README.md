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

### A look of your own

The kit's look is a theme an app may take whole, in part, or not at all: no component writes a look in its markup. It
holds for the fields of `@jobber-space/form` and for `@jobber-space/editor` too, whose `form.css` and `editor.css` are
that theme, and each has a `required.css` of its own.

| Import           | What it holds                                                              |
| ---------------- | -------------------------------------------------------------------------- |
| `styles.css`     | The theme whole                                                            |
| `foundation.css` | The tokens, the tones and the shared looks, which a part's file stands on  |
| `theme/<x>.css`  | One component's look (`theme/drawer.css`), after `foundation.css`          |
| `bridge.css`     | The tokens' names for Tailwind, after `foundation.css`                     |
| `required.css`   | What the parts need to work, and no look; `foundation.css` brings it along |

An app that writes a part's look itself does it by `data-slot`, and names its variants, which replace the theme's:

```ts
import type { ThemeVariants } from '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants {
    button: { variant: 'ink' | 'quiet' };
    toggleGroup: ThemeVariants['toggleGroup']; // the theme's, as without this line
  }
}
```

```css
[data-slot='button'] {
  /* every button, and one with no variant */

  &[data-variant='quiet'] {
  }
}
```

`<Button variant="solid">` is then a type error. A part writes on its element what it is given and nothing else, so the
look without a variant is the slot's own rule. An axis that isn't declared keeps the theme's values. No type sees whether
a value has its rule in the CSS.

The icons a part draws itself are the CSS's as well: an empty element with a slot (`dialog-close-icon`), which the theme
draws as a mask, and children of the part replace.

### A copy of the kit's look

An app that starts from the kit's look and wants it for its own takes a copy: the CSS is in its repository, to change as it
likes, and a change of the kit's look no longer reaches it. A command copies it once, over the sources of every app that
is to share the copy:

```sh
node node_modules/@jobber-space/components/codemod/copy-look.mjs src --out src/look
```

- **It copies the components the sources import,** with those they draw inside, on the tokens, the tones, the shared
  classes and Tailwind's bridge, and `form.css` and `editor.css` where the app uses those packages. A component that comes
  into use later needs its file.
- **It lists the imports to change:** `look/tailwind.css` (or `look/styles.css` without Tailwind) in place of the kit's,
  and the form's and the editor's gone. `required.css` stays the kit's: the copy imports it. The app's `.theme/` still
  comes after.
- **`look/variants.ts` names the values** each component's props take, one for every rule there: a value added or taken
  out goes in both.
- It writes over nothing: a folder with files in it is refused.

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

An app with colours of its own names them in its `theme.config.ts` ("An app's own theme", below). Colours known only at
run time, a tenant's, are written with `themeToCss`, in the root layout, on the server: no provider, no flash.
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
| `--gap-control-*`                           | `xs` 4, `sm` 6, `md` 8px, the same at every density                 | `--button-gap`, `--badge-gap`, `--chip-gap`, `--tabs-tab-gap`, `--segmented-control-item-gap`, `--toggle-gap`; with no variable of their own, a Select's trigger, a Toolbar's buttons and the like                                     |
| `--padding-surface-*`                       | `2xs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 20, `xl` 24px, by --density | `--popup-padding`, `--popover-padding`, `--dialog-padding`, `--drawer-padding`, `--card-padding-*`, `--choice-card-padding`, `--calendar-padding`, `--sidebar-padding`, `--alert-padding`, `--table-padding` and the other `*-padding` |
| `--height-control-*`, `--padding-control-*` | `sm`, `md`, `lg`, `xl`, by --density                                | `--button-height`, `--button-padding`, `--input-height` and a control's own size                                                                                                                                                       |

A step or a component's variable may be set on any element, for what is inside it. An element with `data-color-scheme`
computes the steps that follow `--density` anew, so a step set on the page is set on it too. Tailwind has the scales as
utilities (`gap-control-md`, `p-surface-lg`).

A **tone** is what a part means, a component's `tone` prop: `neutral`, `primary`, `success`, `warning`, `danger` or
`info`. `data-tone` gives an element one set of `--tone-*` colours (`styles/tones.css`), which every component that takes
a tone reads. The kit's are the theme's roles, so a role set by hand recolours every part in that tone; neutral is each
component's own base and sets none. An app's own tone is a rule that sets those colours, and every component draws it
("Sizes and tones of an app's own", below). An element of its own takes a tone's colours with `data-tone="success"` and
`var(--tone-subtle)`, `var(--tone-text)`.

A label on a fill is white or black by the fill's own lightness, so a role set by hand (`light: { 'bg-primary':
'#fde047' }`) keeps a readable label, and what is computed from it (its hover, its label, its edge) follows.

### An app's own theme

Everything an app changes in the look is one file beside its `package.json`:

```ts
// theme.config.ts
import { defineTheme } from '@jobber-space/components/theme';

export default defineTheme({
  // The dials: every colour, corner and control size is computed from these.
  seeds: { brand: '#3d63dd' },
  roundness: 3,
  density: 0.875,

  // A step of the kit's shared scales, for everything that reads it.
  scales: { 'height-control-md': '2.5rem', 'radius-lg': '0.625rem' },

  // One component's variables ("Component tokens", below).
  components: {
    'button-radius': '999px',
    'card-shadow': 'none',
    'tooltip-bg': { light: '#171717', dark: '#f5f5f5' },
  },

  // Tokens of its own: bg-promo, gap-section, var(--color-hero).
  tokens: {
    'color-promo': { light: '#8a5a00', dark: '#ffd27a' },
    'gap-section': '2.5rem',
    'color-hero': ({ seeds }) => `oklch(from ${seeds.brand} 0.3 c h)`,
  },
});
```

`jobber-theme` writes it into `.theme/` (a line for `.gitignore`): the CSS, its keys for Tailwind and the config
for `cn`. The app runs it before its bundler and its type check:

```json
{
  "scripts": {
    "predev": "jobber-theme",
    "dev": "next dev",
    "prebuild": "jobber-theme",
    "build": "next build",
    "typecheck": "jobber-theme && tsc --noEmit"
  }
}
```

It imports the CSS after the kit's:

```css
@import 'tailwindcss';
@import '@jobber-space/components/tailwind.css';
@import '../../.theme/tailwind.css';
```

An app without Tailwind imports `.theme/theme.css` after `styles.css`. `pre…` scripts run by the script's name: a script
called `dev:web` needs `predev:web`, or `jobber-theme && next dev` in itself. The command runs once; to follow changes
while the app runs, start `jobber-theme --watch` beside it, rather than the command again by hand: Turbopack may miss
that one write and show the old theme until the next change of CSS. `--config` and `--out` take another file and folder, and
`--check` fails when the files aren't what the config says, for an app that commits them.

- **A mistake fails the command** with its path, and so the build: a colour that isn't one, a name the kit doesn't have.
  An editor underlines a wrong name before that.
- **`seeds`, `light`, `dark`, `roundness`, `density`** are the parts of a stored theme ("The theme at run
  time", below). A `--seed-brand` in an app's CSS does nothing: the colours are computed before the CSS.
- **`scales`** are the radii, the controls' heights, paddings and gaps, the surfaces' paddings, the type, the icons, the
  shadows, the motion and the fixed sizes, by their names in `tokens.css` without `--`. A step set here no longer follows
  its dial, and a duration stays 0 for a reader who asks for less motion. `font-scale` scales the whole type.
- **`components`** takes a string or a colour per scheme. `var(--…)` reads the theme, a tenant's too.
- **`tokens`** are the app's own, by their key in Tailwind's theme without `--`: `color-promo` gives `bg-promo`,
  `text-promo` and `border-promo`, `gap-section` gives `gap-section`, `text-display` with `text-display--line-height` a
  size of text. Each is a custom property of the same name too, `var(--color-promo)`; a name in none of Tailwind's
  namespaces is that alone. A value is one string, a colour per scheme, or a function of the theme's `colors` and
  `seeds`. The kit's own names are refused, and the message says where they are set. A `breakpoint-*` or `container-*` is
  a plain length, since a query can't read a variable; an animation's `@keyframes` stay in the app's CSS. A `var(--…)`
  in a value is read where the token is declared, on the page, not on the element that uses it: a token made of a
  variable its element sets stays in the app's CSS, in `@theme inline`.
- **Node runs the file,** so its imports are ones Node resolves: a package, or a relative path with its extension. A theme
  read from somewhere first, a file or an API, is awaited in the config, or exported as a promise. It is then fixed when
  the app is built; one that changes while the app runs is a tenant's.

An app whose tenants have themes gives its own as the `base`, so a tenant's is laid over it and the app's computed
tokens follow:

```tsx
import theme from '../../theme.config';

<style id="theme">{themeToCss(parseTheme(await getTenantTheme()), { base: theme })}</style>;
```

A colour the app set by hand in `light` or `dark` gives way where the tenant changes what it is computed from: the app's
own `bg-primary` doesn't hide a tenant's brand. The `base` is the theme itself, not a promise of it.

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
| `--sidebar-*`                           |                               | The panel: `padding`, `gap` between sections, `radius`, `bg`, `text`, `border`, `border-width`, `shadow`. An item of the menu: `--sidebar-item-*` (`height`, `gap`, `radius`, `icon-size`, the type, `text`, `icon`, `bg-hover`, `selected-bg`, `selected-text`, `selected-icon` …); the second level's own: `--sidebar-sub-item-*`. Its parts: `label`, `badge`, `footer`, `separator`, `inset`. Its width is the theme's `--width-sidebar`                                                                                                                                     |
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
from the others is a selector: `[data-slot='menu-content'] { --popup-radius: 1rem }`. `componentTokens`
(`@jobber-space/components/theme`) lists every name with its default.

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

A tone sets the nine `--tone-*` colours on its `data-tone`. `generateColors` computes them for any colour, to the theme's
contrast, as the primary role's:

```ts
const { fill, text, tint, border } = generateColors('#7c3aed');

fill['bg-primary']; // --tone-bg: { light: '#7c3aed', dark: '#b6a0ff' }
```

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

Then the types. What an app declares for an axis replaces the theme's values, so it names those it keeps:

```ts
// variants.ts
import type { ThemeVariants } from '@jobber-space/components/variants';

declare module '@jobber-space/components/variants' {
  interface Variants {
    tone: ThemeVariants['tone'] | 'premium';
    button: { size: ThemeVariants['button']['size'] | '2xl' };
    input: { size: ThemeVariants['input']['size'] | '2xl' };
  }
}
```

Each field has a key of its own (`input`, `select`, `datePicker` …), though they share `--ui-input-*`.

### The theme at run time

`@jobber-space/components/theme` gives an app's theme settings what they need, in plain functions and data that run on
the server too. A theme is only what differs from the kit's: one colour (`simple`), or seeds (`brand`, `ok`, `bad`,
`warn`, `info`, and `neutral`, the hue of the greys), and any colour token by hand, light and dark apart (`advanced`).

| Export            | What it does                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `generateColors`  | Every colour of a theme, light and dark, by group: `colors.fill['bg-primary'].dark`                                      |
| `colorTokens`     | Every colour token an app may set: group, `input` or `derived`, what it is computed from, label, contrast pairs, level   |
| `defineTheme`     | An app's own theme, checked: `theme.config.ts`                                                                           |
| `parseTheme`      | Checks a theme from anywhere: known tokens only, colour values only (no `var()`, `url()`, `;` or `}`); what fails is out |
| `themeToCss`      | A parsed theme as CSS: every colour that differs from the kit's, roundness and density; outside layers                   |
| `themeToStyle`    | One scheme's colours and shape, for the `style` of a `data-color-scheme` preview                                         |
| `componentTokens` | Every custom property an app may set on one component, with what it is otherwise                                         |
| `contrast`        | The APCA Lc of text on a background, for warnings (75 body text, 60 a label, 45 large text and borders, 30 placeholders) |
| `readTokens`      | In the browser: the colours the CSS resolved on an element                                                               |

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
pnpm exec cn build --css src/app/globals.css --config node_modules/@jobber-space/components/codemod/cn.config.mjs --full --content src --out src/lib/cn-tables.ts
```

The config teaches `cn` the theme's size namespaces (`h-control-md`, `size-icon-sm` …), which it doesn't read by
itself. An app with tokens of its own takes `.theme/cn.config.mjs` instead, which has both.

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

## Moving to parts with no look

Since 0.0.14 a part writes `data-variant`, `data-tone`, `data-size` and the like only when it is given one, and the
theme's rules say what it looks like without. An app on `styles.css` or `tailwind.css` looks the same; a selector of its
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
