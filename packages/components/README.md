# @jobber-space/components

React components on [ui-sdk](https://github.com/vercel-labs/ui) with no look of their own: an app's CSS dresses them. Part
of [Jobber Space packages](https://github.com/Jobber-md/packages), by Jobber Space SRL.

```sh
pnpm add @jobber-space/components
```

```css
@layer ui-sdk;

@import '@jobber-space/components/required.css';
@import './look.css'; /* the app's own */
```

```tsx
import { Button } from '@jobber-space/components/button';
```

Each component is its own entry, `@jobber-space/components/<component>`. `required.css` is what the parts need to work: what
scrolls, what stays in view, how large a tap's target is, and no colour, size or font. The kit has no classes in its
components and needs no `@source`. React 19. MIT.

TypeScript 6 or later: the package's own imports start with `#/`, which an older one doesn't resolve. With `skipLibCheck`
it says nothing of it, and the parts' props quietly lose their types. For the same reason Node loads the package itself,
with no bundler (a test, a server's render that leaves it out of the bundle), from 24.14, or 25.4.

`required.css` stands in `@layer base` and weighs nothing, so any rule of the app's wins, in a layer or out of one. It
also declares the order of the layers, `theme, base, components, utilities`, which is Tailwind's: an app on Tailwind CSS 4
imports it after `tailwindcss`, writes the parts' look in `@layer components`, and its utilities win over that.

## The look

An app writes a part's look by its `data-slot`, and names its variants under the same slot, once, in a list the types
come from. The kit has no look and no name for one: `variant`, `size` or `rounded` is a prop because the app's list has it.

```ts
// variants.ts
import type { VariantLists, VariantValues } from '@jobber-space/components/variants';

export const variants = {
  tone: ['neutral', 'danger'], // beside the parts: for every part
  badge: { rounded: ['full'] },
  button: { variant: ['quiet'], size: ['sm', 'lg'] },
  'table-cell': { variant: ['name', 'meta'] },
} as const satisfies VariantLists;

declare module '@jobber-space/components/variants' {
  interface Variants extends VariantValues<typeof variants> {}
}

declare global {} // `tsc --incremental` (Next.js sets it) checks the uses again when the list changes
```

The app says once where its list is, in `next.config.ts`. **Without this no part has a variant:**

```ts
import { withVariants } from '@jobber-space/components/next';

export default withVariants(config, './src/variants.ts'); // its path from the app's folder
```

```tsx
<Badge tone="danger" rounded="full">
```

```css
[data-slot='button'] {
  /* every button, and one with no variant */

  &[data-variant='quiet'] {
  }
}
```

`<Button variant="solid">` is then a type error, and so is any value of a part the list doesn't name. A part writes on its
element what it is given and nothing else, so the look without a variant is the slot's own rule and has no name: each value
in the list has a rule of its own.

An axis is a line in the list and a rule in the CSS, and so is a value of one, for any component and with no release of the
kit. It is a prop of the part, `rounded="full"`, and an attribute on its element, `data-rounded="full"`. `rounded="ful"`, a
misspelled `roundd` and a `rounded` on a part the list doesn't name it for are type errors. Its name is lower case, none of
those a part writes a state by (`open`, `side`) and none of a prop's (`title`, `width`): `checkVariants` says so. A Diagram
and a TourContent take no `layout`, which is how each places what is in it.

A list beside the parts (`tone`) is an axis of every part, and its rule names none (`[data-tone='danger']`). A part with a
list of its own by that name, `badge: { tone: ['danger'] }`, has that one in place of the list for every part; `tone: []`
leaves the rest with none.

Every component takes its look on its root, or on its popup (`MenuContent`). The parts inside a component (a
`DrawerCloseButton`) take none but where an app couldn't tell them apart (a table's cell): the CSS reaches them from the
root, `[data-slot='alert'][data-size='lg'] [data-slot='alert-title']`. A component's props have the type
(`ButtonProps['size']`), and so has the slot: `Look<'button'>['size']`, from `@jobber-space/components/variants`.

`withVariants` is for Turbopack, and takes a config that is a function as well (`withVariants(withI18n(…), …)`). The parts read
the names of the axes from the list as they run, on the server and in the browser, since a type is gone by then. With no
`withVariants` a look reaches the page as a stray attribute, `rounded="full"`, which the part says in the console in
development. Another bundler does the same with an alias from `@jobber-space/components/app-variants` to the file, which
exports the lists as `variants`; so does a test that renders the parts in Node, by a hook loaded before it:

```js
// app-variants.mjs, for `node --import ./app-variants.mjs --test`
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    specifier === '@jobber-space/components/app-variants'
      ? { url: new URL('./src/variants.ts', import.meta.url).href, shortCircuit: true }
      : next(specifier, context),
});
```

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

The slot is the one the attribute is on: `dialog-content` for a dialog's size, `chip-group` for its chips' look,
`select-trigger`, `date-picker-group`. Tabs are `tabs`, whose list, tab and indicator each have the attributes. A part that shows
another's look counts as it: a `button-skeleton` takes the look of `button`, a `chip` that of its `chip-group`. A
StatusIndicator on its own has a list of its own, `status-indicator`.

What isn't a look is a prop of its own, the same in every app: an AudioPlayer's `compact`, a CodeBlockContent's
`maxHeight`, the `side` a sidebar stands at.

The icons a part draws itself are the CSS's as well: an empty element with a slot (`dialog-close-icon`), which the app
draws, as a mask or a background, and children of the part replace. One with no rule is a gap nobody sees.

The playground of this repository is an example whole: every part in plain CSS
([`src/look`](https://github.com/Jobber-md/packages/tree/main/apps/playground/src/look)), and two themes over it
([`src/themes`](https://github.com/Jobber-md/packages/tree/main/apps/playground/src/themes)). Its pages have Tailwind,
reset included; `/bare/<component>` there shows a part on `required.css` alone.

### What a part asks of the CSS

Most of a look can be left out and the part still works. These can't be seen from the slots alone:

| Part                             | What the app's CSS writes                                                                                                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any part with a `tone`           | A rule for each `data-tone`. One set of variables for them all (`--tone-bg`, `--tone-text`) keeps every part's colours in one place                                                             |
| Charts                           | `--chart-1` to `--chart-6`, the series' colours, and `--chart-seq-1` to `--chart-seq-5`, a scale from the least to the most; a plot's height (`[data-slot='chart-plot'][data-frame]`)           |
| `Tour`                           | `--transition-duration-slow` and `--ease-out`, how its spotlight glides from step to step; without them it jumps                                                                                |
| `SidebarIndicator`               | Where it stands, from the variables it is given: `--active-item-top`, `--active-item-left`, `--active-item-width`, `--active-item-height`                                                       |
| `Sidebar`                        | Its width, and the folded strip's, by `data-sidebar` on `<html>`                                                                                                                                |
| `Sidebar`, `collapsible="pages"` | The rail's width and a column's; which section is open, by the mark in it (below)                                                                                                               |
| `Carousel`                       | A slide's width, where it isn't the whole view                                                                                                                                                  |
| A popup                          | Its motion, by `data-starting-style` and `data-ending-style`, from `--transform-origin`. It renders inside what opened it, so it inherits that element's font and colour until a rule sets them |
| A control with text              | A font of 16px on a touch screen (`@media (pointer: coarse)`), or Safari on iOS zooms into the field                                                                                            |

A sidebar in two parts (`collapsible="pages"`) works as it is, and hides its column at once. Its look
has a few things to know:

- **The open section** in the rail is `[data-slot='sidebar-section']:has(> [data-slot='sidebar-section-current'])`,
  which is in the server's HTML; `aria-current` on its icon comes with the script. A section that is a
  page itself has `data-active` on its `sidebar-section-item`, as a page has on its `sidebar-page-item`.
- **What stands outside an item's fill,** a bar at its side, goes in the padding of the list that scrolls
  (`sidebar-sections` in the rail, `sidebar-pages-list` in a column), which clips at its edge.
- **Whether a column shows** is `required.css`'s to say, by `display`. A column that closes softly keeps
  `display` for as long (`transition: display 300ms allow-discrete`) while the look narrows what is
  around it, by `data-sidebar` on `<html>`: `closed`, or `auto` below 64rem.
- **The two buttons'** icons are the app's: `sidebar-pages-hide-icon`, `sidebar-pages-show-icon`.
- **On a phone** a section's list opens to `--sidebar-nav-panel-height`, and its button says whether it is
  open by `aria-expanded`.
- **`SidebarTrigger`** only opens the phone's drawer: from 48rem up
  `[data-slot='sidebar-trigger'][data-collapsible='pages']` has nothing to do there.

A length or a colour a part hands to the CSS is a variable on its element, `--ui-*` (`--ui-chart-v`,
`--ui-image-viewer-ratio`): the DOM inspector shows them, and a rule reads them.

## Light and dark

`data-color-scheme` on `<html>` is `light`, `dark` or `system`, and the app's colours go by it. The app sets it with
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

The attribute changes nothing by itself. The app's CSS turns it into the browser's `color-scheme`, on any element that has
it (a dark preview on a light page is one too), and each colour is a pair:

```css
[data-color-scheme='light'] {
  color-scheme: light;
}

[data-color-scheme='dark'] {
  color-scheme: dark;
}

[data-color-scheme='system'] {
  color-scheme: light dark;
}

/* On every scope, or a colour computed on the page would stay the page's inside a scope of the other scheme. */
:root,
[data-color-scheme] {
  --surface-page: light-dark(#fdf8f1, #1a1712);
}
```

## Classes in an app

The kit exports no `cn` or `tv`. An app that joins classes takes the [`cn`](https://www.npmjs.com/package/cn) package
itself, built over its own CSS, so merging knows the app's tokens (`h-control-md h-10` is `h-10`):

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

Its own components with variants take `tv` and `VariantProps` from `tailwind-variants/lite`. The
lite build merges no classes, so `cn` alone does; the full one (`tailwind-variants`) merges them by `tailwind-merge`,
which doesn't know the app's tokens.

A utility on a kit component wins over the app's rule in `@layer components`, in every state: `bg-surface` on a Button
is its colour under the pointer and pressed too. A colour the component has by its `variant` and `tone` needs no class;
another comes with its states (`bg-lesson hover:bg-lesson-hover active:bg-lesson-pressed`).

## Moving off the theme

The kit had a theme of its own up to 0.0.28. `styles.css`, `foundation.css`, `theme/<component>.css`, `themeVariants`,
`ThemeVariants`, `kitPageColors` and the editor's `editor.css` are gone, and with them the shared classes
(`popup-surface`, `list-row` …) and the components' variables (`--button-radius` …). An app writes its look itself, over
`required.css`.

One that wants to keep the theme's look takes a copy, before the update, while 0.0.28 is still installed:

```sh
cp -R node_modules/@jobber-space/components/src src/kit-theme
find src/kit-theme -type f ! -name '*.css' -delete
```

Then `@import './kit-theme/styles/styles.css'` is what the package's `styles.css` was, and its values go into the app's own
`variants`. From then on it is the app's code, to cut down to the parts it uses. The editor's look is copied the same way,
`editor.css` and `editor.look.css` of `@jobber-space/editor/src`.

From a release before 0.0.28 go to 0.0.28 first: its README has the steps for each older one, and its codemods.

## Moving to variants by slot

An app names the variants of every part itself, by the part's `data-slot` ("The look"), and a value it doesn't
name is a type error. The codemod writes the axes as `variant`, `tone`, `size` and `layout`, and the look a part has without a
value has no name. First the app's list, which
`checkVariants` holds to the CSS. Then a codemod does most of the move and lists what it leaves
to a person:

```sh
node node_modules/@jobber-space/components/codemod/variants.mjs src --theme
```

`--theme` is for an app whose look is a copy of the theme the kit had: it takes out the names that are gone
(`size="md"`). Without it they stay, since an app with a look of its own may have a rule for one.

| Before                                                                     | Now                                   |
| -------------------------------------------------------------------------- | ------------------------------------- |
| `<TableCell kind>`, `<TableHead kind>`                                     | `variant`                             |
| `<Card align="center">`                                                    | `layout="centered"`                   |
| `<Field orientation>`, `<FormField orientation>`, `<DataList orientation>` | `layout`                              |
| `<Message align>`, `<Status overflow>`, `<StatusIndicator placement>`      | `layout`                              |
| `<Carousel controls>`, `<Carousel effect>`                                 | `layout`, `variant`                   |
| `<InputGroup surface>`, `<Skeleton surface>`                               | `variant`                             |
| `<TextLink underline>`, `<LinkOverlayLink focus>`                          | `variant`                             |
| `<ChartPointTrigger highlight>`                                            | `variant`                             |
| `<MenuItem tone="danger">`                                                 | `destructive`                         |
| `<DiagramEdge weight>`                                                     | `size`                                |
| `<AudioPlayer size="compact">`                                             | `compact`                             |
| `<CodeBlockContent maxHeight="md">`                                        | `maxHeight="16rem"`, any length       |
| `<Button rounded="full">`, `<IconTile radius="full">`                      | `className="rounded-full"`            |
| `buttonVariants`, `cardVariants` …                                         | the app's own list, `variants.button` |

The attributes in CSS have the same names as the props (`data-kind` is `data-variant`). A selector that names no slot is left to
a person, and so is a value an app hands on from a variable: the type error says where.

## The types of a look

Up to 0.0.29 a component exported a type for each axis: `ButtonVariant`, `ButtonSize`, `ButtonTone`, `ControlSize`,
`CalendarSize`, `StatusLayout` and the like. They are gone, since each was the app's own list under another name:

| Before                      | Now                                                |
| --------------------------- | -------------------------------------------------- |
| `ButtonSize`                | `ButtonProps['size']`, or `Look<'button'>['size']` |
| `ControlSize`               | `Look<'input'>['size']`                            |
| `DatePickerSize`            | `Look<'date-picker-group'>['size']`                |
| `DiagramBackground`         | `DiagramSurfaceProps['background']`                |
| any of them, no `undefined` | `SlotVariant<'button', 'size'>`                    |

`Look` and `SlotVariant` come from `@jobber-space/components/variants`. The lists of what isn't a look stay
(`sidebarVariants`, `diagramVariants`, `separatorVariants`, `scrollFadeVariants`).

An attribute of an axis (`data-size`) written on a part by hand gives way to its prop: write the prop.

## Moving to axes of the app's own

Up to 0.0.29 every part had `variant`, `tone`, `size` and `layout`, whatever the app. They are names of the app's list now, as
any other, and the parts read them from it:

- `next.config.ts` takes `withVariants(config, './src/variants.ts')` ("The look"), or no part has a variant;
- a value with no rule in the CSS leaves the list;
- `<MenuItem tone="danger">` is `<MenuItem destructive>` (the codemod above does it), and its CSS goes by `data-destructive`,
  as before;
- a DiagramSurface's `background` is an axis of the surface's: `'diagram-surface': { background: ['lines'] }`, and the rule
  `[data-slot='diagram-surface'][data-background='lines'] > [data-slot='diagram-background']`;
- a DiagramEdge's look is `diagram-edge`'s, its `tone` too, and is written on the drawing around the line as well;
- a StatusIndicator with a `size` has it in a list of its own, `'status-indicator': { size: ['lg'] }`;
- a Sidebar keeps its `variant` in a phone's drawer: a rule for how it stands beside the page leaves it out there,
  `&[data-variant='flush']:not([data-slot='drawer-content'] > *)`;
- a skeleton takes its part's whole look, and so do Tabs' list and indicator.

## Moving to parts with no look

Since 0.0.14 a part writes `data-variant`, `data-tone`, `data-size` and the like only when it is given one, and the
app's rules say what it looks like without. A selector that picked a part by its default finds nothing, with no error. A codemod moves those, then lists what it leaves to a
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

A prop a part no longer takes (`variant` on a `DialogCloseButton`) is a type error.

## Moving to native checkboxes, switches and radios

`Checkbox`, `Switch` and `Radio` are the browser's own `<input>`, not a `<button>` with a hidden one beside it. An input
holds no children, so `CheckboxIndicator`, `RadioIndicator` and `SwitchThumb` are gone, and the app's CSS draws the tick, the
dot and the thumb as the input's `::before`. A checkbox still has its three states. A codemod takes the parts away, then
lists what it leaves to a person:

```sh
node node_modules/@jobber-space/components/codemod/native-checks.mjs src
```

- `<Checkbox><CheckboxIndicator /></Checkbox>` becomes `<Checkbox />`, a `Radio` and a `Switch` alike, and the names nothing
  uses leave the import;
- it lists other children, and the selectors that find nothing now: the slots that are gone (`checkbox-indicator`,
  `checkbox-check`, `checkbox-dash`, `radio-indicator`, `switch-thumb`), `[role='checkbox']`, `[role='radio']`,
  `[role='switch']` and `[aria-checked]`.

The attributes stay as they were (`data-checked`, `data-unchecked`, `data-indeterminate`, `data-disabled`…), so a rule for the
box itself needs `appearance: none` and `margin: 0` added, or the browser draws its own over it:

```css
[data-slot='checkbox'] {
  appearance: none;
  display: grid;
  place-items: center;
  margin: 0;
  width: 1rem;
  height: 1rem;
  border: 1px solid;
}

[data-slot='checkbox']:is([data-checked], [data-indeterminate])::before {
  content: '';
  width: 0.75rem;
  height: 0.75rem;
  background: currentcolor;
  mask: var(--tick) center / contain no-repeat;
}

[data-slot='checkbox'][data-indeterminate]::before {
  mask-image: var(--dash);
}
```

A rule that already used the input's `::before`, for a larger target on a touch screen, moves to `::after`. An icon or a
swatch that stood inside a `Radio` goes beside it, in a `<label>` around the two. A `ref` is an `HTMLInputElement`.

## Moving to native scrolling

`DialogBody`, `DrawerBody` and `CodeBlockContent` are scrolled by the browser, with no ui-sdk scroll area inside. What an app
has to change:

- **The slots.** A body is one `<div>`: `[data-dialog-body]` is `[data-slot='dialog-body']` and `[data-drawer-body]` is
  `[data-slot='drawer-body']`, and what was on the `scroll-area-viewport` inside them (the padding, the focus ring) goes on the
  body itself. A code block's scroller is `code-block-scroller`, around the same `code-block-content`.
- **The scrollbar** is the browser's, no longer a `scroll-area-scrollbar`: `scrollbar-width` and `scrollbar-color` say how it
  looks.
- **The line where there is more.** A body writes no `data-overflow-y`, `data-at-y-start` or `data-at-y-end`. A scroll-driven
  animation draws it with no script; a browser without one shows no line:

```css
@supports (animation-timeline: scroll()) {
  [data-slot='dialog-body'] {
    border-block: 1px solid transparent;
    animation:
      line-start linear both,
      line-end linear both;
    animation-duration: auto;
    animation-timeline: scroll(self y);
    animation-range:
      0 1px,
      calc(100% - 1px) 100%;
  }
}

@keyframes line-start {
  to {
    border-top-color: lightgray;
  }
}

@keyframes line-end {
  from {
    border-bottom-color: lightgray;
  }
}
```

A body takes a `<div>`'s props: a `controller`, `stickToEnd` or `orientation` needs a `ScrollArea` of the app's own, in a
`DialogPopup`. `ScrollArea` itself stays as it was.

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
