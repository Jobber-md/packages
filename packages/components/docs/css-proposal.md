# Proposal: components in nested CSS on Tailwind 4, without `tailwind-variants` and `cn`

Status: a proposal, open for review. Nothing in the kit has changed yet.

Since then the theme's configuration and the bridge left the kit (0.0.15): `tokens.ts`, `bridge.css`, `tailwind.css`, the
colours' generator and `@jobber-space/components/theme`, where this text speaks of them, are gone. An app's theme is its own
CSS (README, "Theme", "On Tailwind").

The goal:

1. Every app that uses the kit is on Tailwind 4, and **Tailwind stays**: it is the language of the theme and of the
   styles' build.
2. `tailwind-variants` and `cn` leave the kit: no styling engine at run time.
3. Component styles become nested CSS, a file per component, in Tailwind's `@layer components`.
4. `dev-agent` goes.
5. An app takes the kit in with minimal setup. Its theme can be set at run time: from one colour in a simple mode, or
   any token in an advanced one.

Every figure below was measured on `main` at 5a9439a: `pnpm build`, `@tailwindcss/node` 4.3.5, lightningcss for
minifying, and a search of the apps that use the kit. Spikes lived outside the repository and the
kit's sources weren't changed; the draft codemod is now `scripts/css-draft.mjs` (step 2).

---

## 1. Where the kit is now

### 1.1. Styles in JS

| What                                                                          |                                                                                 How many |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------: |
| `*.styles.ts` files / lines of recipes (with `styles/recipes.ts`)             |                                                                                91 / 5107 |
| `tv()` calls                                                                  | 101 (86 with `slots`, 58 with `defaultVariants`, 10 with `compoundVariants`, 2 `extend`) |
| Variant × tone entries in `compoundVariants`                                  |                                                                                       64 |
| `mergeClass(…)` / `cn(…)` in components                                       |                                                                                306 / 198 |
| `variantCache`: contexts that hand a root's classes to its client parts       |                                                                                       12 |
| Styling runtime in any entry: `tv` 16.1 + `cn` 13.8 + `cn-tables` 13.6 KB min |                                                                          **~17 KB gzip** |
| Build step `cn build` → `cn-tables.ts`                                        |                                                                                        1 |

### 1.2. CSS

`theme.css` holds `@source '../**/*.js'`, so an app's Tailwind scans the kit's whole `dist` and generates the classes
of **all 102 components**: **215 KB min / 33.3 KB gzip**, however few the app uses. Scanning only the 24 most used
ones would give 44 KB / 8.4 KB. An app can't turn it off: `source(none)` on the import doesn't lift an `@source`
inside the file.

### 1.3. What an app can change

- **A new tone** takes five steps, two inside the kit: formulas, `@theme`, regenerating `cn-tables`, and 12 recipes.
  An app can't add one.
- **A new variant**: recipes are closed. All that's left is a `className` at every call.
- **Merging an app's classes**: `cn` knows only the kit's tokens. It doesn't merge an app's own (`--gap-section`,
  `--container-columns`).

### 1.4. What apps rely on

Across the apps that use the kit, these have to survive the change untouched or by a codemod:

| What                                                                            | Roughly |
| ------------------------------------------------------------------------------- | ------: |
| Utilities on the kit's tokens (`bg-surface`, `h-control-md`, `shadow-overlay`…) |   2,400 |
| The kit's type utilities (`text-heading-1`, `text-body`, `text-sm`…)            |   1,100 |
| Imports of `cn` / `tv` / `mergeClass` from `@jobber-space/components/utils`     |     150 |
| Direct `var(--…)` on the kit's variables                                        |      45 |

With this proposal the utilities and the `var(--…)` stay as they are: token names and the Tailwind theme don't change.
Only `cn` and `tv` move, into the apps.

### 1.5. Found on the way

- **Dead classes in recipes.** The draft codemod found classes that generate no CSS today:
  `data-selected:ring-primary`, `data-current:ring-primary`, `[&:is(button,a)]:hover:ring-neutral`,
  `data-drop:outline-primary`, `stroke-primary`, `pointer-events-stroke`, `has-focus-ring`. The theme defines no
  `ring-*`, `outline-*` or `stroke-*` by role, so these styles fail silently. Step 1 fixed them. Step 2 found one
  more, `min-w-icon-lg` in the sidebar's count: `--size-icon-*` isn't a `min-w-*` namespace.
- **A shared namespace with ui-sdk.** The kit's 61 private `--ui-*` variables live beside ui-sdk's own
  (`--ui-background`, `--ui-border`, `--ui-anchor-*`…).
- **Tokens one app alone needs.** `theme.css` holds one app's animations, a branded panel, page backgrounds,
  `--width-search` and `--height-nav`.

---

## 2. How others do it

Checked against official docs and the files published to npm (Mantine 9.9, Radix Themes 3.3, Spectrum CSS, MUI 9.6,
Reshaped 4.3, Primer React 38.48, Web Awesome 3.16, Chakra 3.38, Ark UI 5.40, Next 16.5).

| Library                                | CSS                                                    | Layers                                         | Classes                               | Theme                                       | Provider  | A new variant                                                   |
| -------------------------------------- | ------------------------------------------------------ | ---------------------------------------------- | ------------------------------------- | ------------------------------------------- | --------- | --------------------------------------------------------------- |
| Mantine                                | the app imports `styles.css`, or per component         | `styles.layer.css` → `@layer mantine`          | hashes + static `mantine-Button-root` | palettes; variant colours computed in JS    | required  | CSS by `[data-variant]` + augmenting `ButtonProps`              |
| Radix Themes                           | one `styles.css`, or `tokens / components / utilities` | none; the docs warn about Tailwind's preflight | `rt-Button`, all in `:where()`        | `[data-accent-color]`, a palette generator  | `<Theme>` | none                                                            |
| Spectrum CSS                           | a package per component + tokens                       | none                                           | `spectrum-Button--accent`             | variable files per theme                    | none      | `--mod-*` variables: the library reads them and never sets them |
| MUI                                    | CSS-in-JS                                              | —                                              | `MuiButton-root`                      | `palette`                                   | required  | `ButtonPropsVariantOverrides`                                   |
| Primer React                           | its JS imports built CSS                               | none                                           | `prc-Button-…-<hash>`                 | variable files per theme, `data-color-mode` | required  | —                                                               |
| Web Awesome                            | built files                                            | yes, everywhere                                | tags + `::part()`                     | classes on `<html>`, a `--wa-` prefix       | none      | component variables                                             |
| Chakra v3                              | Emotion at run time                                    | `reset, base, tokens, recipes`                 | —                                     | `createSystem`                              | required  | a recipe + `typegen`                                            |
| daisyUI 5 (from memory, not rechecked) | a Tailwind 4 plugin                                    | components in Tailwind's layers                | `btn`, `badge`                        | `--color-primary` and so on, `[data-theme]` | none      | CSS of your own                                                 |

What we take from them:

1. **An app importing CSS is normal** (Mantine, Radix, Spectrum, Web Awesome). CSS imported from JS (Primer) works in
   Next only on webpack; not confirmed for Turbopack.
2. **Layers, not import order.** Next with `cssChunking` (on by default) may reorder CSS files, and the order may
   differ between dev and prod. We have layers already: Tailwind's own.
3. **No provider.** Our colour engine is CSS, not JS as in Mantine, Chakra and MUI.
4. **Public component variables, after Spectrum's `--mod-*`.** The kit only reads them, with a fallback, and never
   sets them.
5. **Stable part names without hashes.** Others use classes (`rt-Button`, `mantine-Button-root`); ours is `data-slot`,
   set by ui-sdk, or by the kit where needed (3.5).
6. **New variants without changing the kit.** MUI and Mantine open their types by module augmentation
   (`declare module`); we use open strings that still suggest the built-in values (3.9), with nothing to declare in an
   app.

---

## 3. The proposal

### 3.1. Principles

1. **Tailwind 4 is the language of the theme and of the build.** Tokens are the Tailwind theme. Component styles are
   CSS that the app's Tailwind compiles: `@apply`, `@variant`, `--spacing()` and `theme()` all work.
2. **No styling runtime.** The React side sets `data-*` attributes only. No `tv`, no `cn`, no contexts for classes.
   `className` belongs to the app: the kit doesn't touch it.
3. **Components in `@layer components`.** Tailwind declares `theme, base, components, utilities` itself, so components
   sit above preflight and below utilities, and an app's `className` wins without merging.
4. **No prefixes and no classes.** Variables follow Tailwind's naming. A part is found by its `data-slot`, set by
   ui-sdk or the kit (3.5), the way ui-sdk's docs style parts.
5. **Customising is CSS:** tokens, public component variables, and variants and tones through `data-*`, with open
   types.

### 3.2. Setup

```css
/* app/globals.css */
@import 'tailwindcss';
@import '@jobber-space/components/styles.css'; /* the theme and every component */
```

No layer order line: Tailwind declares it. No `@source` into `node_modules` either: the kit's TSX holds no utilities
left to scan.

To take only some components, for size:

```css
@import 'tailwindcss';
@import '@jobber-space/components/theme.css';
@import '@jobber-space/components/css/button.css';
@import '@jobber-space/components/css/dialog.css';
```

`tailwindcss` becomes a `peerDependency` of the kit (`^4`): the app's Tailwind compiles the kit's CSS.

### 3.3. Why `@layer components` and not `@utility`

Checked with the Tailwind 4.3.5 compiler:

|                                                                                                                | `@layer components { [data-slot='badge'] {…} }` | `@utility badge {…}`                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nesting, `@apply` with variants (`data-open:`, `max-md:`, `hover:`), `@variant dark`, `--spacing()`, `theme()` | ✅ compiles                                     | ✅                                                                                                                                                 |
| In the CSS only when used                                                                                      | ❌ everything imported is in                    | ✅ but only when Tailwind _sees_ the class name. Scanning the kit's `dist`, it sees all 102 components: the problem we have today                  |
| An app's `className` beats the kit                                                                             | ✅ always: `utilities` is above `components`    | ❌ a variant rule like `&[data-variant='solid']` (0,2,0) beats `bg-red-500` (0,1,0) in the same layer; only `:where()` around every selector helps |

So: `@layer components`, imported explicitly, all of it or per component. Keeping "only what's used" works no way
while an app imports `Button` rather than writing a class name, so the import is the choice. Besides, `@utility` is
always a class, and the kit's selectors are attributes (3.5).

### 3.4. The package

```
packages/components/
  src/
    styles/
      theme.css            entry: tokens + @theme inline + base + variants + utilities
      tokens/
        seeds.css          @layer theme: --seed-brand …, --roundness, --density, --font-scale
        palette.css        @layer theme: light and dark neutrals, shadows
        engine.css         @layer theme: APCA formulas → roles (--bg-primary, --text-danger …)
        tones.css          @layer theme: [data-tone] + --tone-seed → --tone-*
      tailwind.css         @theme inline: roles → utilities (bg-primary, bg-tone, h-control-md, text-heading-1 …)
      base.css             @layer base: what the kit sets on the page (3.6)
      utilities/           @utility: focus-ring, tap-target, *-safe, scrollbar-*, control, popup-surface, list-row …
      styles.css           theme.css + every component
    components/
      badge/
        badge.tsx          data-slot + data-*
        badge.css          @layer components, nested CSS
        index.ts
    theme/                 entry @jobber-space/components/theme: the theme at run time (3.10)
  dist/
    css/<component>.css, styles.css, theme.css   source CSS as is (the app compiles it)
    components/…                                 JS + d.ts
```

`exports`:

```jsonc
{
  "./styles.css": "./dist/styles.css",
  "./theme.css": "./dist/theme.css",
  "./css/*": "./dist/css/*",
  "./slots.json": "./dist/slots.json", // every data-slot in the kit's CSS, for a lint rule (3.5)
  "./theme": { "types": "./dist/theme/index.d.ts", "default": "./dist/theme/index.js" },
  "./*": { "types": "./dist/components/*/index.d.ts", "default": "./dist/components/*/index.js" },
}
```

The `./utils` and `./recipes` entries go, and the 91 `./*/styles` ones.

A component's file that depends on another (Button draws a Spinner) can't import that CSS itself: Tailwind 4.3.5
inlines a file each time it's imported, so `button.css` and `icon-button.css` both importing `spinner.css` give three
copies of its rules (checked in step 0). So no component file imports another; `styles.css` holds them all, and a
component's file names in its first comment the files it needs, which an app imports too.

### 3.5. Names and selectors

| What                       | How                                                                                 | Example                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Tokens                     | no prefix, as today; utilities through `@theme inline`                              | `--surface`, `--bg-primary`, `--radius-md` → `bg-surface`, `rounded-md`       |
| The element's tone         | `--tone-*`                                                                          | `--tone-bg`, `--tone-text` → `bg-tone`, `text-tone`                           |
| Public component variables | `--<component>-<property>[-<size>]`; the kit only reads them                        | `--button-radius`, `--card-padding-md`, `--badge-height-sm`                   |
| A variant's contract       | `--<component>-<role>`; variant rules set them                                      | `--button-bg`, `--button-bg-hover`, `--button-fg`                             |
| Private variables          | `--_<name>`                                                                         | `--_h`, `--_px` (instead of today's `--ui-*`, which share ui-sdk's namespace) |
| **What it is**             | `data-slot`: set by ui-sdk or the kit; where ui-sdk's slot is shared, the kit's own | `[data-slot='badge']`, `[data-slot='select-trigger']`, `[data-slot='chip']`   |
| **How it looks**           | `data-variant`, `data-tone`, `data-size` on the root                                | `[data-slot='badge'][data-variant='solid']`                                   |
| States                     | ui-sdk's attributes as they are                                                     | `[data-open]`, `[data-disabled]`, `[aria-pressed='true']`                     |

The kit has no classes. So there's no prefix to choose and no clash with Tailwind's utilities (`.table`, `.contents`,
`.container`), and `className` stays the app's. `[data-slot='x']` has a class's specificity (0,1,0), so layers work as
they would with classes.

**Why `data-slot`.** ui-sdk sets it on every part of its own (`select-trigger`, `tabs-list`), and the kit on its own
(209 values today). ui-sdk's docs and skill style parts by it, and apps already select by it:
`[&_[data-slot=select-icon]]:hidden`. One value per element is also the right meaning for composition (below).

#### Composition: the inner part wins

`<SelectTrigger render={<Button/>}>` means "draw the trigger as a button": the outer part gives the behaviour and the
ARIA, the element gives the look. The element keeps the inner part's `data-slot` (`button`) and looks like a button,
not a mix of two. A mix would be fragile anyway: both components' rules sit in one layer with one specificity, and the
order of CSS files would settle what they disagree on.

What follows:

- **The outer part's states don't reach the look.** A `SelectTrigger` with `aria-invalid` inside a `Field` draws a red
  border; drawn as a button, it doesn't. The app chose the button.
- **Context holds the outer part's layout.** When it needs a place (a close button in a dialog's corner), the rule
  is written by context: `[data-slot='dialog-content'] > [data-close-button]`.

#### A shared slot: the kit gives its own

ui-sdk sets one `data-slot` per part: `Toggle` and `Chip` both render `toggle`, `ToggleGroup` and `ChipGroup` `toggle-group`. A part ignores a
`data-slot` passed to it (ui-sdk's docs say so). **The element in `render` overrides it**, though, and the kit uses
that:

```tsx
// Chip: ui-sdk's Toggle, with a slot of its own.
<Headless.Toggle {...props} render={withSlot('chip', 'button', render)} />
```

```ts
/** The element ui-sdk renders, with our data-slot over the part's; the caller's `render` is kept. */
export function withSlot(slot: string, render?: RenderProp): RenderProp {
  if (render === undefined) return <button data-slot={slot} />;
  if (typeof render === 'function') return (props, state) => render({ ...props, 'data-slot': slot }, state);
  return cloneElement(render, { 'data-slot': slot });
}
```

**Checked in the playground** (ui-sdk 0.1.0-beta.25, 2026-12-10, a spike not kept):

| Way                                                                  | `data-slot`       | Click | Also                                        |
| -------------------------------------------------------------------- | ----------------- | ----- | ------------------------------------------- |
| `data-slot` as a prop                                                | `button`: ignored | ✅    | —                                           |
| `PartAttributesProvider` (beta.25) around `button`                   | `button`: ignored | ✅    | —                                           |
| a primitive of our own named `icon-button`, through `createParts`    | `icon-button`     | ✅    | a reduced button (below)                    |
| an element in `render`: `render={<button data-slot="icon-button"/>}` | `icon-button`     | ✅    | —                                           |
| a `render` function writing `data-slot` after the part's props       | `icon-button`     | ✅    | the same in server HTML and after hydration |
| the same inside `TooltipTrigger render`                              | `icon-button`     | ✅    | the tooltip is linked (`aria-describedby`)  |
| the same inside `ToolbarButton render`                               | `icon-button`     | ✅    | arrow keys move focus along the toolbar     |

Where a slot is shared and what the kit sets. Step 1 gave the first two their slots (`sdk/with-slot.ts`,
`test/with-slot.test.mjs`). It gave `IconButton` one too (`icon-button`), until IconButton went: a `Button` with an
`aria-label` and only an icon inside is square by its CSS (`button.css`), as ui-sdk's own is, so it needs no slot of its
own.

| Component            | ui-sdk's slot  | The kit's slot                                                                                 |
| -------------------- | -------------- | ---------------------------------------------------------------------------------------------- |
| `Chip`               | `toggle`       | `chip`                                                                                         |
| `ChipGroup`          | `toggle-group` | `chip-group`                                                                                   |
| a `ToggleGroup` item | `toggle`       | stays `toggle`; its look comes from context: `[data-slot='toggle-group'] [data-slot='toggle']` |

The rest of the list, from an inventory of every story's DOM in step 1 (370 slots) and of the kit's imports: a
component that renders another component's ui-sdk parts and styles them with its own recipe. Each takes slots of
its own, `<component>-<part>`, when it moves to CSS in step 3, so it doesn't start from the other component's look
and undo it:

| Component                                  | ui-sdk parts it styles                            |
| ------------------------------------------ | ------------------------------------------------- |
| `AudioPlayer`                              | the slider's (`slider-control`, `slider-track` …) |
| a chart's points                           | the toolbar's and the tooltip's                   |
| `PhoneInput`                               | the select's (the country)                        |
| `Command`, `CommandTrigger`, `ImageViewer` | the dialog's                                      |
| `InputGroup`                               | the input's                                       |
| `Tour`                                     | the popover's                                     |
| `DateTimePicker`, `ChoiceCard`             | the field's and the time input's                  |

The same inventory found 142 kinds of styled element without a slot in 50 stories; most are the stories' own
markup. A component's own styled wrappers get `<component>-<part>` in step 3, as the draft codemod (step 2) maps
each recipe slot to an element.

**Why not `createParts`.** `createParts` takes no name: a slot's name comes from the primitive and is fixed in
`definePrimitive`. `@ui-sdk/core/button` exports the defined `button`, not its definition, and the helpers it's built
from (`announcePending`, `runAction`, `watchFormDisabled`, `buttonRole`, `buttonElementAttrs`) aren't public. The
spike built an `icon-button` primitive from public API: the slot is right, and clicks, the tooltip and the toolbar's
arrow keys work. But it has no pending state (`pending`, `aria-busy`, the announcement), no `<fieldset disabled>`, and
no link behaviour. Bringing it up to ui-sdk's button would mean keeping a copy of `button.ts` in the kit.

**The risk.** ui-sdk's docs ask to leave managed attributes alone in `render`: `data-slot` "stays the part's, since its
behavior reads them". ui-sdk's history shows it can: in vercel-labs/ui#1515 a dialog content's own `data-slot` through
`render` broke Tab and Escape, fixed in vercel-labs/ui#1521. A button's behaviour doesn't read its slot: clicks, the
tooltip and the toolbar all held. Neither the kit nor the apps look for `data-slot="button"` (checked by search). But
nothing promises it, so:

- a test in the kit pins it: `Chip` and `ChipGroup` render their own `data-slot`, and clicks and `ToolbarButton`
  work;
- vercel-labs/ui#2159 asks for one of two things: to say renaming through `render` is supported, or a way to name a
  part. If the second comes, it replaces `withSlot`.

#### What else comes with `data-slot`

1. **Selectors are global.** The kit's CSS styles any element with the same `data-slot`.
   - Today one value overlaps: the apps that use the kit set about 135 values of their own, and one of them,
     `calendar-week`, matches a kit or ui-sdk slot (469 names).
   - The kit publishes `slots.json`, every slot in its CSS. A rule in `@jobber-space/oxlint-plugin` stops an app
     from putting one of them on an element of its own. An element of an app takes the kit's look through `@utility`
     (3.8).
   - The other side: a component built on ui-sdk directly, or shadcn (`data-slot="button"`, `"card"` there too), would
     get the kit's look. No app does that today.

2. **ui-sdk's names.** If ui-sdk (in beta, pinned to an exact version) renames a slot, a style drops silently. A test
   in the playground: every `[data-slot='…']` in the kit's CSS is in the DOM of at least one story. Step 0's
   screenshots catch the rest.

3. **Elements without a slot.** In 23 components (`accordion`, `toolbar`, `tooltip`, `pagination`…) the kit sets no
   `data-slot` of its own and relies on ui-sdk's. When a recipe styles a wrapper of the kit's without a slot, the kit
   gives it one: `<component>-<part>`.

The variant axes line up across the kit: `Button` has `variant`, `Badge` has `appearance` today. There'll be one
`variant`, one `tone` (`neutral | primary | success | warning | danger | info`) and one `size`.

### 3.6. The theme

**Tokens go into `@layer theme`.** Roles and seeds are declared outside layers today, so the last one declared wins.
In `@layer theme`, any CSS of an app outside layers (`:root { --seed-brand: … }`, a tenant's `<style>` in `<head>`)
beats the kit whatever the file order. The theme at run time relies on that (3.10).

**One mechanism for tones**, from `--tone-seed`, instead of a copy of the formulas per seed:

```css
/* tokens/tones.css */
@layer theme {
  [data-tone] {
    --tone-bg: color(from color(from var(--tone-seed) srgb var(--_lift-fill)) srgb var(--_fill));
    --tone-bg-hover: color(from var(--tone-bg) srgb var(--_hover));
    --tone-bg-pressed: color(from var(--tone-bg) srgb var(--_active));
    --tone-on: /* white or black, by the lightness of --tone-bg (3.10) */;
    --tone-text: color(from color(from var(--tone-seed) srgb var(--_lift)) srgb var(--_text));
    --tone-subtle: color-mix(in oklab, var(--tone-seed) var(--_tint), var(--surface));
    --tone-subtle-hover: /* today's formula, but from --tone-subtle, not from the seed (3.10) */;
    --tone-subtle-pressed: /* the same */;
    --tone-border: var(--tone-bg);
  }

  [data-tone='primary'] {
    --tone-seed: var(--seed-brand);
  }
  [data-tone='success'] {
    --tone-seed: var(--seed-ok);
  }
  [data-tone='warning'] {
    --tone-seed: var(--seed-warn);
  }
  [data-tone='danger'] {
    --tone-seed: var(--seed-bad);
  }
  [data-tone='info'] {
    --tone-seed: var(--seed-info);
  }
  [data-tone='neutral'] {
    /* values from the neutrals, not from a seed */
  }
}
```

```css
/* tailwind.css */
@theme inline {
  --background-color-tone: var(--tone-bg);
  --background-color-tone-hover: var(--tone-bg-hover);
  --background-color-tone-subtle: var(--tone-subtle);
  --text-color-tone: var(--tone-text);
  --text-color-on-tone: var(--tone-on);
  --border-color-tone: var(--tone-border);
  /* … and every role of today: bg-primary, text-neutral-muted, h-control-md, text-heading-1 … */
}
```

Today's roles (`--bg-primary`, `--text-danger` and their utilities) stay: about 3,500 places in apps use them.

**What moves out of the theme into the app that needs it:** one app's animations, the branded panel,
`surface-page-brand`, coral and rose, `--width-search`, `--height-nav`. The six "accents" become a neutral categorical
palette, `--category-1…6`.

**What stays in `@layer base`** (every app that uses the kit is ours, so this is the design system's policy, not an
accident): the default border colour, `::selection`, `caret-color`, thin scrollbars. Resetting Tailwind's palette
(`--color-*: initial`) stays too: it keeps colours inside the system. **Open decision:** keep the reset mandatory, or
move it to a separate `strict.css`.

### 3.7. A component before and after (Badge)

**Before:** `badge.styles.ts`, 73 lines, 18 `compoundVariants` entries, `tv` + `mergeClass`.

**After** (the example compiles with Tailwind 4.3.5 and gives the right CSS):

```css
/* components/badge/badge.css */
@layer components {
  [data-slot='badge'] {
    @apply focus-ring inline-flex w-fit shrink-0 items-center justify-center gap-1 text-xs font-medium whitespace-nowrap tabular-nums;
    @apply bg-tone-subtle text-tone;
    block-size: var(--badge-height-sm, --spacing(5));
    min-inline-size: var(--badge-height-sm, --spacing(5));
    padding-inline: var(--badge-padding-sm, --spacing(1.5));
    border-radius: var(--badge-radius, theme(--radius-md));

    & svg {
      @apply size-icon-xs shrink-0;
    }

    &:is(a, button) {
      @apply tap-target relative cursor-pointer;
    }

    &[data-size='md'] {
      block-size: var(--badge-height-md, --spacing(6));
      min-inline-size: var(--badge-height-md, --spacing(6));
      padding-inline: var(--badge-padding-md, --spacing(2));
    }

    &[data-variant='solid'] {
      @apply bg-tone text-on-tone;
    }

    &[data-variant='outline'] {
      @apply border-tone border bg-transparent;
    }
  }
}
```

```tsx
// components/badge/badge.tsx
/** The kit's own variants; an app adds its own in CSS (3.9). */
export type BadgeVariant = 'subtle' | 'solid' | 'outline' | (string & {});

export interface BadgeProps extends PartProps<'span'> {
  tone?: Tone;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

/** No hooks: renders on the server too. `render={<Link … />}` makes it a link. */
export function Badge({
  tone = 'neutral',
  variant = 'subtle',
  size = 'sm',
  render,
  ...props
}: BadgeProps) {
  return renderElement(
    'span',
    mergeProps(props, {
      'data-slot': 'badge',
      'data-tone': tone,
      'data-variant': variant,
      'data-size': size,
    }),
    render,
  );
}

/** The axes' values, for the playground, instead of `badgeStyles.variants`. */
export const badgeVariants = {
  variant: ['subtle', 'solid', 'outline'],
  size: ['sm', 'md'],
} as const;
```

- **Tones instead of pairs.** 18 variant × tone entries become three rules: the variant says _which_ tone variables
  to take, the tone says _which seed_ they're computed from.
- **Classes almost word for word.** Recipes' class strings move into `@apply`, so most of the work is mechanical.
- **`className` passes through.** The kit adds no classes, so there's nothing to join or merge: `className` from
  `props` reaches the element as it is, and the app's utilities sit in the layer above. About 500 calls to
  `mergeClass` and `cn` that build `className` today go.

### 3.8. Shared pieces: `@utility` instead of `styles/recipes.ts`

The class arrays (`control`, `controlGroup`, `popupSurface`, `inPlacePopup`, `listItem`, `anchoredMotion`…) become
`@utility` in `utilities/`, beside today's `focus-ring` and `tap-target`:

- **In components**, through `@apply`: `[data-slot='select-trigger'] { @apply control …; }`. No scanning needed.
- **In apps**, as plain classes on their own parts (instead of today's `recipes` entry):
  ```tsx
  <div className="anchored-motion in-place-popup popup-surface p-1">
    <div className="list-row">Rename</div>
  </div>
  ```
  Tailwind sees them in the app's code and generates only those used.

### 3.9. How an app customises the kit

**A new tone** is one line of CSS:

```css
[data-tone='brand'] {
  --tone-seed: #e11d48;
}
```

Then `tone="brand"` works in Button, Badge, Alert and every component with a tone, in every variant. The `bg-tone` and
`text-tone` utilities in the app's code take that tone too.

**A new variant** is a Tailwind rule in the app's CSS. A variant doesn't write states: it sets the contract
(`--button-bg`, `--button-bg-hover`, `--button-bg-pressed`, `--button-fg`, `--button-border`), and the button takes
its hover and press from there:

```css
@layer components {
  [data-slot='button'][data-variant='gradient'] {
    @apply from-tone to-tone-pressed bg-linear-to-br; /* --background-color-tone-pressed in tailwind.css */
    --button-bg: transparent;
    --button-bg-hover: transparent;
    --button-bg-pressed: transparent;
    --button-fg: var(--tone-on);
  }
}
```

**Types without `declare module`.** Tone and variant are open strings; the editor still suggests the built-in values:

```ts
export type Tone =
  | 'neutral'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | (string & {});
export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost' | 'link' | (string & {});
```

`tone="brand"` compiles at once. Only the CSS knows the tone exists, and TypeScript can't check that anyway: a
`declare module` would only repeat the CSS by hand.

The price: a typo (`tone="primray"`) compiles too. So:

- **An unknown tone looks neutral, not broken.** `[data-tone]` sets neutral `--tone-*` values, and the rules of tones
  with a seed override them. The typo shows on screen and breaks nothing.
- **An unknown variant gets the default look.** The component's base rule draws `solid`; `[data-variant='…']` rules
  override it.
- **Strictness is the app's choice.** A rule in `@jobber-space/oxlint-plugin` checks `tone="…"` and `variant="…"`
  literals against the built-in values and a list in the app's lint settings (`tones: ['brand']`). The types stay as
  they are.

Other ways to do without `declare module`, and why they're worse:

| Way                                                                    | The cost                                                                                                       |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| A `createKit<{ tones: 'brand' }>()` factory returning typed components | the app keeps its own copy of every component, or a registry; breaks `@jobber-space/components/button` imports |
| A generic on the component: `<Button<'brand'> tone="brand">`           | noise at every call                                                                                            |
| Wrappers in the app: `ui/button.tsx` with narrowed props               | a file per component, only for the types                                                                       |
| Types generated from the app's CSS (like Chakra's `typegen`)           | the same `declare module` underneath, plus a build step                                                        |

**Size, radius, padding** are public component variables, set anywhere:

```css
:root {
  --button-radius: 9999px;
}
.marketing {
  --card-padding-md: 2rem;
}
```

**Once** is a `className`; the app's utilities sit above components:

```tsx
<Button className="w-full rounded-full">Start</Button>
```

The limit is the same as in any library with layers: a utility beats the states too. `bg-white` on a button takes its
hover away. To recolour a button, use a variant, a tone or the contract's variables; `className` is for layout and for
replacing the look entirely.

**Markup** as today: `render`, compound parts, `children` instead of the default layout. An element of the app's own
takes the kit's look through `@utility` from 3.8 (`list-row`, `control`), not through a borrowed `data-slot` (3.5).

### 3.10. The theme at run time: a simple and an advanced mode

An app offers its user or tenant two modes:

- **simple:** one colour, everything else computed;
- **advanced:** any colour token set by hand, the rest computed.

The kit doesn't draw that screen, but gives it what it needs.

**A graph of tokens; only changes are stored.** A token is either an input (`--seed-brand`, `--surface`) or derived.
A derived one can be pinned to a value, and what depends on it is computed from the pinned value. A theme is just its
inputs and pinned tokens, apart for light and dark:

```ts
type Theme =
  | { mode: 'simple'; brand: string; roundness?: number; density?: number }
  | {
      mode: 'advanced';
      seeds?: { brand?: string; ok?: string; bad?: string; warn?: string; info?: string };
      light?: Partial<Record<ColorToken, string>>; // 'surface' | 'text-neutral-muted' | 'bg-primary' | …
      dark?: Partial<Record<ColorToken, string>>;
      roundness?: number;
      density?: number;
    };
```

**What the engine needs** so a pinned token doesn't break its neighbours:

- **Text on a fill** (`--text-on-*`, `--tone-on`) is white or black **by the theme** today. It should follow **the
  fill's own lightness**, in plain CSS from the same APCA lightness (`--_y`). A user picks a light yellow button, and
  its text turns black by itself.
- **Tints.** `*-subtle-hover` and `-pressed` should be computed from their own `*-subtle`, not from the seed.
- **Scopes.** Derived tokens are declared on `:root` and on `[data-seed-scope]` areas, as today, for a preview inside
  the page.

**The `@jobber-space/components/theme` entry**, plain functions and data that run on the server too:

| Export        | What it does                                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `colorTokens` | about 100 colour tokens described: group, input or derived, dependencies, label, contrast pairs, level (`semantic` for errors and focus) |
| `parseTheme`  | checks: known tokens only, colours only (no `var()`, `url()`, `;`, `}`)                                                                  |
| `themeToCss`  | a theme → CSS text: `:root` and a dark block; outside layers, so it beats the kit's `@layer theme`                                       |
| `contrast`    | the APCA Lc of two colours, for warnings                                                                                                 |
| `readTokens`  | in the browser: the computed values from an element (`getComputedStyle`), so the formulas stay in CSS alone                              |

Applying a theme, without a flash or a provider:

```tsx
// app/layout.tsx
<head>
  <style id="theme">{themeToCss(parseTheme(await getTenantTheme()))}</style>
</head>
```

A preview in the editor, as variables on a container:

```tsx
<div
  data-seed-scope
  style={{ '--seed-brand': draft.brand, '--bg-primary': draft.light['bg-primary'] }}
>
  <Button tone="primary">Preview</Button>
</div>
```

- **Safety.** A theme comes from a user and ends up in CSS, so `themeToCss` takes only what `parseTheme` returns, and
  a user's strings never reach the CSS directly.
- **Contrast.** The kit shows poor pairs but doesn't forbid them. The thresholds are those already in `theme.css`: 75 /
  60 / 45 / 30. Whether to block saving is the app's call.
- **What to open to a tenant** (error colours, focus) and whether to offer "tint the neutrals with the brand" are the
  app's calls too.

### 3.11. `cn` and `tv` in apps

The kit no longer exports them. Apps take them in themselves:

- **`cn`**: the same `cn` library and the same `cn build`, but **over the app's `globals.css`**. Then merging knows
  both the kit's tokens and the app's, which closes the gap in 1.3. `cn.config.mjs` can move over from the kit as it
  is.
- **`tv`**: `tailwind-variants/lite` directly, for the app's own components: the build the kit's own `tv` was, which
  merges no classes itself.

Codemod: `import { cn } from '@jobber-space/components/utils'` → `import { cn } from '#/lib/cn'`.

### 3.12. CSS size

The draft codemod (section 4, step 2) turned all 101 recipes into `@layer components` rules with `@apply`. Measured:

|                                                             |    min |    gzip |
| ----------------------------------------------------------- | -----: | ------: |
| **Today:** all 102 components (what `@source` scans)        | 215 KB | 33.3 KB |
| Today, if only the 24 most used were scanned                |  44 KB |  8.4 KB |
| **Draft, every component** (theme + `styles.css`)           | 402 KB | 40.8 KB |
| **Draft, the 24 most used** (theme + `css/<component>.css`) | 160 KB | 16.8 KB |

- **Component CSS is heavier than atomic CSS.** For the same set it's about twice the size: `@apply` copies
  declarations into every rule, where atomic utilities are shared. That's the price of layers, and it would be the
  same in plain CSS.
- **The draft is an upper bound.** Its 64 variant × tone pairs aren't folded, the shared pieces from `recipes.ts` are
  pasted into every component, and `@apply focus-ring` repeats `:focus-visible` four times. After the work by hand I
  expect about 25–30 KB gzip for all and 9–11 KB for the most used. An estimate, to measure after step 3.
- **What an app pays in all.** Today: 33 KB of CSS and 17 KB of JS runtime. After: the CSS of the components it
  imports, and no runtime.

### 3.13. What goes

| What                                                                                                                                             | Why                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tailwind-variants`, `cn` (dependencies), `src/utils/cn.ts`, `cn-tables.ts`, `tv.ts`, `variant-cache.ts`, `cn.config.mjs`, the `generate` script | the goal                                                                                                                                           |
| 91 `*.styles.ts`, `styles/recipes.ts`, the `./*/styles`, `./recipes` and `./utils` entries                                                       | the look moves into `*.css` and `@utility`                                                                                                         |
| `@source '../**/*.js'`                                                                                                                           | no utilities in the TSX; the CSS comes by import                                                                                                   |
| 12 contexts for a root's look (`variantCache`)                                                                                                   | a part reads its root's look by selector (`[data-slot='tabs'][data-variant='line'] &`), with no context; many parts stop being client ones         |
| `components/dev-agent`, `apps/playground/src/lib/dev-agent.ts`, the `__uiAgent` mention in `alert-dialog.tsx`                                    | the goal; `createAgent` is in ui-sdk directly                                                                                                      |
| tokens and animations one app alone needs                                                                                                        | into that app                                                                                                                                      |
| `--font-geist-sans` in the font stack                                                                                                            | the app sets the font, through `--font-family-sans`                                                                                                |
| private `--ui-*`                                                                                                                                 | renamed to `--_*`, possible once they live in CSS files rather than arbitrary values (where Tailwind turns `_` into a space): ui-sdk uses `--ui-*` |

---

## 4. Migration

### Step 0. A baseline (1 day)

Playwright screenshots of every playground story: light and dark, every variant, size and state. The test of "the
look didn't change" for each step after.

### Step 1. The theme (2–3 days)

- Tokens into `@layer theme`; tokens one app alone needs into that app.
- Tones through `--tone-seed`, and the `bg-tone`, `text-tone`… utilities.
- The graph for the theme at run time: text by lightness, tints from their own `*-subtle`.
- Roles for `ring-*`, `outline-*`, `stroke-*`, or fixing the dead classes from 1.5.
- `--ui-*` → `--_*`; `dev-agent` goes.
- Slots: every element a recipe styles has a `data-slot`; the list of shared slots and `withSlot` for them (3.5); a
  search in apps for styled parts nested in styled ones through `render`, whose look becomes the inner part's.

### Step 2. A draft of the CSS, by script (1 day)

Done: `scripts/css-draft.mjs` (`pnpm --filter @jobber-space/components css-draft [component …]`, after a build) writes
`.css-draft/<component>.css` and `.css-draft/report.md`, which git ignores. The draft is where step 3 starts for a
component, regenerated from its recipes as they are then; nothing loads it.

- **Rules.** It imports the built `*.styles.js` and walks each recipe's `base`, `slots`, `variants`, `compoundVariants`
  and `compoundSlots` (tv hands `extend` already merged). Each slot is a rule under its element's
  `[data-slot='…']`, a variant a nested `&[data-<axis>='<value>']`, and a default value matches with no attribute too:
  `:is([data-size='md'], :not([data-size]))`. Classes stay as `@apply`, checked against Tailwind's design system.
- **Which element.** The script reads the TSX: the element whose `className` calls `styles.trigger()` gives the slot its
  `data-slot`, which is the attribute on a `<div>`, ui-sdk's for a `Headless.PopoverTrigger`, a kit part's root
  (`<DialogPopup>` is ui-sdk's `dialog-content`), or `withSlot`'s. A slot whose element has none gets the name it should
  take (`chip-count`), marked **new** in the report.
- **Variants on the root.** They sit on the element the TSX hands them to; where a context hands them on (Chip's look
  from ChipGroup), on the recipe's root: `[data-slot='chip-group'][data-variant='subtle'] & { … }` under the chip.
- **Groups.** `group-*/name` turns into a selector by the group's element, from Tailwind's own selector for it:
  `group-data-pressed/chip:text-inverse` → `[data-slot='chip'][data-pressed] & { @apply text-inverse; }`. The markers
  (`group/chip`) go. Only `group/ring`, which an app sets around a ProgressRing, stays as it is.
- **A check.** For each recipe, the defaults and each other value of one variant, the classes tv gives a slot are all
  in the draft's rules that match.

On every recipe:

- 101 recipes in 91 files, 6,568 classes, 564 rules, 3,808 lines (nested), against 5,107 lines of TS today;
- no class tv gives is missing; one generates no CSS today (`min-w-icon-lg` in the sidebar's count, 1.5);
- 30 recipes have a slot whose element needs a `data-slot` of its own, and a few kit parts are matched by their name
  alone (`ImageViewerButton`, `SidebarNavItem`): the report lists both, for step 3;
- with the theme, compiled and minified: 402 KB, 40.8 KB gzip.

### Step 3. Components (2–3 weeks)

One at a time, the toned ones first (`Button`, `IconButton`, `Badge`, `Alert`, `Status`, `IconTile`), then fields,
popups, the rest. For each:

- finish its draft (step 2): tones through `--tone-*`, public variables and the variants' contract, shared pieces
  through `@utility`, a `data-slot` on each element the report marks **new**;
- TSX: `mergeClass(styles.root(…), className)` → `className` as it is + `data-*`; the `variantCache` context goes;
- compare with step 0's screenshots.

While it's under way, both live side by side: moved parts in `@layer components`, the rest on utilities and
`@source`, as today. `theme.css` imports the moved ones, so an app's import stays the same until step 6. A component has moved once it has a `<name>.css`
(`ls src/components/*/*.css`). The shared pieces are utilities: `button-look` (`utilities/button.css`), the fields'
`control`, `control-group`, `control-group-input`, `control-group-button` and `control-text` (`utilities/control.css`),
the popups' `popup-surface`, `in-place-popup`, `anchored-motion` and the rest (`utilities/popup.css`), and the lists'
`list-row`, `list-group-label` and `list-separator` (`utilities/list.css`). `styles/recipes.ts` keeps a class array
while a component that hasn't moved still uses it.

### Step 4. `form`, `editor`, the playground (2 days)

- `form` (8 `className`s) and `editor` (37) move to their own `form.css` and `editor.css` in `@layer components`.
- The playground reads `buttonVariants` instead of `buttonStyles.variants`.

### Step 5. The `theme` entry (3–4 days, beside step 3)

`colorTokens`, `parseTheme`, `themeToCss`, `contrast`, `readTokens`, and a playground page with the simple and the
advanced mode, as an example for apps.

Done: in `@jobber-space/components/theme` (`src/theme/`, beside the colour scheme's preference, which the
entry already was), with `themeToStyle` for a preview, and the playground's `/theme-editor`. The engine's changes
(text by the fill's lightness, tints from their own `*-subtle`, scopes) came in step 1; a pressed tint still takes a
little of its seed (4%), and the neutral fill's label is the surface, so an app that pins `bg-neutral` pins its label
too.

### Step 6. Clean-up and release (1–2 days)

- Remove everything in 3.13, and `@source`.
- `slots.json` in the build; a `@jobber-space/oxlint-plugin` rule "an element of the app doesn't take a kit slot"; a
  playground test "every slot in the kit's CSS is in the DOM"; a kit test for `withSlot` (3.5).
- `tailwindcss` → `peerDependency`.
- README: "two import lines".
- A changeset describing the breaking changes, and a codemod for apps: `cn` and `tv` of their own (3.11);
  `theme.css` → `styles.css`; `appearance` → `variant` on Badge and others.

**In all:** about 4–5 weeks for one developer. Faster than moving to plain CSS: class strings move into `@apply`
almost word for word, and apps don't rewrite about 3,500 utilities. Step 3 splits well between people, by component.

---

## 5. Open decisions

1. **Resetting Tailwind's palette** (`--color-*: initial`): mandatory, as today, or a separate `strict.css`.
   _Decided: mandatory, as today._
2. **The default setup:** all of `styles.css` (simpler) or per component (less CSS). _Decided: all of `styles.css`;
   per-component files aren't offered for now._
3. **The theme at run time:** which groups of tokens apps open in the advanced mode, and whether to offer "tint the
   neutrals".
