# Proposal: the kit's CSS without Tailwind, and a bridge for apps on Tailwind

Status: a proposal, its design agreed. Nothing in the kit has changed yet.

Since then the theme's configuration and the bridge left the kit (0.0.15): `tokens.ts`, `bridge.css`, `tailwind.css`, the
colours' generator and `@jobber-space/components/theme`, where this text speaks of them, are gone. An app's theme is its own
CSS (README, "Theme", "On Tailwind").

The goal:

1. The kit's CSS is plain CSS: no `@apply`, `@utility`, `@theme`, `@variant`, `theme()` or `--spacing()`. It works in
   an app without Tailwind, and an app's Tailwind version can't break it.
2. An app on Tailwind loses nothing: every utility on the kit's theme (`bg-surface`, `h-control-md`, `text-heading-1`,
   `dark:`, `sidebar-collapsed:`), every `var(--…)` and every shared class keeps working, by a bridge the kit ships.
3. One source for the tokens: the bridge is generated, never written by hand.

This follows `css-proposal.md`, which moved the components into nested CSS in `@layer components`: the selectors, the
slots, the layers and the variants' contracts stay as that proposal made them. Only what is inside a rule changes.

Every figure below was measured on `main` at 8d9621e, and a search of the apps that use the kit (tracked files only).

---

## 1. Where the kit is now

### 1.1. What in the kit's CSS is Tailwind

| What                                                              |    How many |
| ----------------------------------------------------------------- | ----------: |
| CSS files / lines                                                 | 109 / 8,886 |
| `@apply` lines (about 5,000 utilities, a quarter with a variant)  |       1,552 |
| `--spacing(…)` / `theme(--…)`                                     |     97 / 36 |
| `@utility` (shared looks and the safe-area family)                |          96 |
| `@theme` blocks / `@custom-variant` (`dark`, `sidebar-collapsed`) |       2 / 2 |
| `@apply` in `@jobber-space/form` / `@jobber-space/editor`         |     12 / 66 |

### 1.2. What apps rely on

| What                                                                       | Roughly |
| -------------------------------------------------------------------------- | ------: |
| Utilities on the kit's colour roles (`bg-surface`, `text-neutral`…)        |   2,600 |
| The kit's type scale (`text-sm`, `text-heading-1`, `text-body`)            |   1,300 |
| Radii, control and icon sizes, elevation, motion                           |     800 |
| `dark:` / `sidebar-collapsed:`                                             | 35 / 14 |
| The kit's shared classes (`popup-surface`, `list-row`, `focus-ring`…)      |     115 |
| …of them under a variant (`focus-visible:focus-ring`)                      |       1 |
| `pt-safe-*` and the rest of the safe-area family                           |      22 |
| Direct `var(--…)` on the kit's variables                                   |      66 |
| `@apply` in an app's CSS (theme utilities only: `bg-surface text-neutral`) |       7 |

So the bridge has to keep the theme's utilities and variants exactly as they are. The shared classes can be plain
classes: an app writes them as classes, and only once under a variant.

### 1.3. What is already in place

- **No classes in the TSX** (`test/no-classes.test.mjs`): the move doesn't touch the components' TypeScript.
- **Visual comparison:** `apps/playground/scripts/visual.mjs` captures every story in light and dark, with every
  value of its controls, and compares two captures pixel by pixel. It is the check of every step below.
- **A Tailwind compiler for tests:** `test/tailwind.mjs`.

---

## 2. The proposal

### 2.1. Principles

1. **The kit's CSS is the source of every value.** Tokens are custom properties in `@layer theme`, components are
   nested rules in `@layer components`, as today.
2. **The bridge only names them for Tailwind.** It holds no value of its own: each theme key reads the kit's variable
   of the same name.
3. **No variable is renamed.** Tokens that are roles today keep their names (`--surface`, `--bg-primary`,
   `--elevation-raised`); tokens that live only in Tailwind's namespaces today keep those names as the kit's own
   (`--radius-md`, `--text-md`, `--text-md--line-height`, `--height-control-md`, `--size-icon-sm`, `--ease-spring`,
   `--transition-duration-fast`). The 66 `var(--…)` in apps and the `cn` config stay as they are.
4. **One manifest.** The tokens and the two variants are data in TypeScript; the bridge and `cn`'s config are
   generated from it, and a test holds the generated files to it.

### 2.2. Setup

An app on Tailwind, one line after Tailwind, as today:

```css
/* app/globals.css */
@import 'tailwindcss';
@import '@jobber-space/components/tailwind.css';
```

An app without Tailwind:

```css
@import '@jobber-space/components/styles.css';
```

`tailwindcss` becomes an optional peer dependency (`peerDependenciesMeta`).

### 2.3. The package

```
src/styles/
  styles.css          plain: the layer order, the tokens, base, the shared looks, every component
  tokens.css          plain: seeds, roles, sizes, type, radii, elevation, motion, keyframes (today's theme.css)
  themes/default.css  plain: the neutrals and seeds
  shared/*.css        plain: the shared looks as classes (today's utilities/)
  tokens.ts           the manifest: every token, its Tailwind namespace, the variants' selectors
  bridge.css          generated from tokens.ts: the theme, the variants and the safe-area utilities for Tailwind
  tailwind.css        two imports: styles.css, then bridge.css
scripts/bridge.mjs    writes bridge.css and codemod/cn.config.mjs
```

`styles.css` begins with the order of the layers, the same as Tailwind's, so the kit's layers fall in the right place
whichever stylesheet comes first:

```css
@layer theme, base, components, utilities;
```

`tailwind.css` imports `styles.css` and `bridge.css`, so a Tailwind app takes both with one line. `styles.css` is published as source,
with native nesting: the app's bundler handles it, as today.

### 2.4. Tokens that follow a part of the page

`--roundness`, `--density` and `--font-scale` change the radii, the control sizes and the type. Today the Tailwind
theme is `inline`, so `rounded-md` holds the formula itself, `calc(var(--roundness) * 0.1875rem)`, and is computed on
the element: any element with its own `--roundness` changes its radii.

A plain variable is computed where it is declared, and inherited from there. So the derived tokens are declared on
the page and on every scope, as the colours already are:

```css
@layer theme {
  :where(:root, [data-color-scheme]) {
    --radius-md: calc(var(--roundness) * 0.1875rem);
    --height-control-md: calc(2.25rem * var(--density));
    --padding-control-md: calc(0.875rem * var(--density));
    --text-md: calc(0.875rem * var(--font-scale));
  }
}
```

A scope is any element with `data-color-scheme`: the scheme changes there, so the tokens are declared there again
anyway (`light-dark()` rewritten by Lightning CSS resolves where a token is declared). A part of a page with a
roundness or density of its own takes `data-color-scheme` with its scheme beside the variable, as a preview does
(`themeToStyle(theme, scheme)` takes one). That is the one change in what an app writes: `--density` set on an element
without the attribute no longer moves its controls.

### 2.5. The bridge

Generated, never edited. `@theme inline reference` makes each utility read the kit's variable, and emits no variable
of its own, so `--radius-md: var(--radius-md)` is no loop (checked with Tailwind 4.3.5: `rounded-md` gives
`border-radius: var(--radius-md)`, and no `--radius-md` is written to `:root` by the bridge).

```css
/* bridge.css: written by scripts/bridge.mjs from src/styles/tokens.ts. */
@theme inline reference {
  /* Tailwind's palette, radii, type sizes and shadows go: what's left is the design's. */
  --color-*: initial;
  --text-*: initial;
  --radius-*: initial;
  --shadow-*: initial;
  --inset-shadow-*: initial;
  --drop-shadow-*: initial;
  --text-shadow-*: initial;

  --background-color-surface: var(--surface);
  --text-color-neutral: var(--text-neutral);
  --border-color-control: var(--border-control);
  --background-color-primary: var(--bg-primary);
  --radius-md: var(--radius-md);
  --height-control-md: var(--height-control-md);
  --text-md: var(--text-md);
  --text-md--line-height: var(--text-md--line-height);
  --shadow-raised: var(--elevation-raised);
  --animate-caret-blink: var(--animate-caret-blink);
  /* … every token of the manifest */
}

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

@custom-variant sidebar-collapsed {
  /* the selector of today's theme.css, from the manifest */
}

/* What only Tailwind can offer: a utility that takes a value. */
@utility pt-safe-* {
  padding-top: max(calc(var(--spacing) * --value(number)), env(safe-area-inset-top));
}
```

The keyframes live in `tokens.css`; the bridge only names the animations. The variants' selectors are strings in the
manifest, so the kit's own dark rules (2.7) and `dark:` in an app match the same elements. `--spacing` in the
safe-area utilities is Tailwind's own, which an app on Tailwind always has.

### 2.6. The shared looks: plain classes

`popup-surface`, `list-row`, `control-text`, `focus-ring`, `tap-target` and the rest of README's table
become classes in `@layer components`, with the same names. The kit's parts still take them by the one
`:is([data-slot='…'], …)` rule at the end of each file, so the compiled CSS holds each look once. An app's utilities
sit a layer above and win, as today.

What goes: a variant on a shared class (`md:popup-surface`, `focus-visible:focus-ring`); the apps have one. The
safe-area family takes a value, so it stays an `@utility` in the bridge (2.5).

### 2.7. A component before and after (Button, an excerpt)

**Before:**

```css
@layer components {
  [data-slot='button'] {
    @apply h-control-md gap-2 px-control-md text-md;
    border-radius: var(--button-radius, theme(--radius-md));

    &[data-size='sm'] {
      @apply h-control-sm gap-1.5 px-control-sm text-sm;
    }
  }
}
```

**After:**

```css
@layer components {
  [data-slot='button'] {
    height: var(--height-control-md);
    gap: 0.5rem;
    padding-inline: var(--padding-control-md);
    font-size: var(--text-md);
    line-height: var(--text-md--line-height);
    border-radius: var(--button-radius, var(--radius-md));

    &[data-size='sm'] {
      height: var(--height-control-sm);
      gap: 0.375rem;
      padding-inline: var(--padding-control-sm);
      font-size: var(--text-sm);
      line-height: var(--text-sm--line-height);
    }
  }
}
```

The rules for writing it:

- **Spacing is rem,** not Tailwind's scale: `gap-2` is `0.5rem`, and `--spacing(5)` is `1.25rem`. Where the design
  scales with density it says so: `calc(1.25rem * var(--density))`.
- **Nothing relies on preflight.** A part looks the same with Tailwind and without it: what preflight gave it comes
  from `styles/base.css`, one rule for the kit's parts alone (section 4, item 8).
- **A variant is a selector.** `hover:` is `&:hover` under `@media (hover: hover)`, `data-disabled:` is
  `&[data-disabled]`, `[&_svg]:` is `& svg`, `pointer-coarse:` is `@media (pointer: coarse)`, `motion-reduce:` is
  `@media (prefers-reduced-motion: reduce)`, `max-md:` is `@media (width < 48rem)`.
- **Dark is the scheme's selector.** The colours are one `light-dark()` each already, and no component writes
  `dark:`. The one `@variant dark`, the theme's helpers, becomes the manifest's selector written out:
  `:where([data-color-scheme='dark'], …)`, and its `prefers-color-scheme` half.
- **What Tailwind composed is written whole:** a ring beside a shadow is one `box-shadow`, a translate beside a scale
  is `translate` and `scale`, the properties of their own, so they don't override each other.
- **`--ui-*` stays** the private prefix. Tailwind's reason for it goes (an `_` in an arbitrary value), but the name
  doesn't change.

### 2.8. What the kit's CSS may not hold

`test/plain-css.test.mjs` reads every file `styles.css` imports and fails on `@apply`, `@utility`, `@theme`,
`@variant`, `@custom-variant`, `@source`, `theme(` and `--spacing(`. `bridge.css` alone may hold them.

`test/bridge.test.mjs`:

- `scripts/bridge.mjs` gives the committed `bridge.css` and `cn.config.mjs` byte for byte;
- every token of the manifest is declared in `tokens.css`, and every custom property `tokens.css` declares in
  `@layer theme` is in the manifest, or marked private (`--_*` helpers, seeds);
- compiled with Tailwind, every token gives its utility, and `dark:` and `sidebar-collapsed:` give the manifest's
  selectors.

The CSS tests that compile a component through Tailwind today (`test/css-*.test.mjs`) read the plain CSS instead.

### 2.9. What changes for an app

- A part of a page with its own `--roundness` or `--density` takes `data-color-scheme` (2.4).
- A shared class under a variant (`focus-visible:focus-ring`) is written without it, or as the app's own rule.
- `@import '@jobber-space/components/styles.css'` after Tailwind becomes `@import '@jobber-space/components/tailwind.css'`.
- Nothing else: utilities, `dark:`, `sidebar-collapsed:`, `var(--…)` and the apps' seven `@apply` work as they are.

The changeset says all three, with the search an app runs for each.

### 2.10. Beside the colour generator

The decision that colours come from one JS generator (`themeToCss` of a generated theme) is independent of this one.
The manifest's colour part is `colorTokens` (`src/theme/color-tokens.ts`), which the generator describes too: whichever
lands first, the other reads the same list.

---

## 3. Migration

### Step 0. A baseline (half a day)

`pnpm --filter playground visual capture before` on `main`, kept outside git. Every step after compares against it.

### Step 1. The manifest, the tokens and the bridge (3–4 days)

- `tokens.ts`: every token of today's two `@theme` blocks and its namespace; the two variants' selectors.
- `tokens.css` from today's `theme.css`: every value as a plain variable, the derived ones on
  `:where(:root, [data-color-scheme])` (2.4).
- `scripts/bridge.mjs`, the generated `bridge.css` and `cn.config.mjs`, `test/bridge.test.mjs`, and `tailwind.css`.
- A one-off check: every utility of the theme, compiled with today's theme and with the bridge, gives the same value
  (a formula inline today, its variable after).

The components still `@apply`, so until step 5 `styles.css` imports `bridge.css` itself: an app's import doesn't
change mid-way. The capture shows no difference.

### Step 2. A draft of each file, by script (1–2 days)

`scripts/css-plain-draft.mjs` compiles a component's file through Tailwind with the bridge, which turns every
`@apply` into declarations, and tidies the result: `calc(var(--spacing) * 2)` to `0.5rem`, `var(--tw-leading, X)` to
`X`, the `--tw-font-weight` and `--tw-border-style` pairs to their property, the variants' selectors to the
manifest's. What it can't tidy (`--tw-ring-*`, `--tw-shadow`, `--tw-translate-*`) it leaves marked, and its report
lists it per file. Nothing loads the draft.

### Step 3. Components (1.5–2.5 weeks)

One group at a time, the toned ones first (`button`, `badge`, `alert`, `status`, `icon-tile`), then fields, popups,
the rest. For each: finish the draft by hand, write what Tailwind composed whole (2.7), compare with the baseline.
While it's under way plain and `@apply` files live side by side: `styles.css` imports the bridge, so both build.

### Step 4. Shared looks, `form`, `editor`, the playground (2–3 days)

- `utilities/*.css` → `shared/*.css` as classes; the safe-area family into the bridge.
- `form.css` (12 `@apply`) and `editor.css` (66) the same way, each importing nothing from Tailwind.
- The playground keeps Tailwind for its own pages, through `tailwind.css`.

### Step 5. Clean-up and release (1–2 days)

- `styles.css` stops importing `bridge.css`; `test/plain-css.test.mjs` on; `tailwindcss` an optional peer.
- README: the two setups (2.2), the shared classes as classes; AGENTS.md: the rules of 2.7 in place of `@apply`,
  `theme(--radius-lg)` and `--spacing()`.
- The changeset with what changes for an app (2.9).

**In all:** about 3.5–5 weeks for one developer. Step 3 splits well between people, by group.

---

## 4. Decided since

1. **The scope's marker.** `data-seed-scope` is gone: a scope is `data-color-scheme` itself, on any element, as on
   <html> (`data-seed-scope="light"` is `data-color-scheme="light"`). Done before this migration, in its own change.
2. **Tones.** `--tone-*`, `tokens/tones.css` and the `*-tone` utilities are gone: each component writes its colours
   per `data-tone` and variant straight from the roles, and an app's theme has no `tones`. There is nothing of them
   to bridge (2.5). Done before this migration, in its own change.
3. **The button's look.** `@utility button-look` and its `--button-*` contract are gone: the look is the first rule
   of `components/button/button.css`, on the `:is()` list of the kit's buttons, with its states as rules of their
   own. `pressable` stays a shared look (2.6). Done with the tones.
4. **Step 1 as built.** The manifest names the keys and the tokens they read; every value is in `tokens.css` (a
   colour in `themes/default.css`), so the manifest holds none. The derived tokens are declared on
   `:root, [data-color-scheme]`, the colours' selector. `tailwind.css` imports `styles.css` alone until step 5, as
   `styles.css` imports the bridge till then. `bridge.css` and `cn.config.mjs` are left out of formatting, as
   generated files. The safe-area utilities stay in `utilities/` until step 4.
5. **Step 2 as built.** `pnpm --filter @jobber-space/components css-plain-draft [file …]` writes the drafts and
   `report.md` into `.css-draft/`, which git leaves out. A shared look the file applies stays a marker, not a copy
   of it: the part joins the look's `:is()` list (2.6). Every `--tw-*` variable becomes its value, from its rule and
   the rules on the same element it sits in. What Tailwind composes from several of them (a shadow beside a ring, a
   translate, a scale, a backdrop filter) is marked to check: the script can't see a rule beside the part's own
   that sets one too. Rules of one selector join where no rule between them sets a property they set, and a
   Tailwind default the next line of its rule overrides is dropped and listed. The safe-area utilities expand. On
   the files of step 1: 103 drafts with none of Tailwind's syntax left, 118 composed values to check, and 26
   declarations dropped, each a default that its rule sets again.
6. **Step 3, the toned group.** `button`, `badge`, `alert`, `status` and `icon-tile` are plain, finished from their
   drafts. While the shared looks are still `@utility` (step 4), a plain part takes one by its slot in the look's
   `:is()` list, at the end of the look's file (`focus-ring.css`, `tap-target.css`), as `control.css` and
   `popup.css` already do; a part that takes it in one state alone (a badge that is a link) has a rule of its own
   there, which weighs what the state does. `test/plain-css.test.mjs` lists the plain files, a group at a time, and
   becomes every file in step 5. Besides the screenshots, every computed style of the group (392 elements, at rest,
   hovered, pressed and focused, with a mouse and a touch screen, `::before` too) is the same in Chrome as on `main`.
7. **Step 3, the fields.** `input`, `textarea`, `input-group`, `number-input`, `password-input`, `phone-input`,
   `otp-input`, `field`, `fieldset`, `form`, `checkbox`, `checkbox-group`, `radio`, `radio-group`, `choice-card`,
   `switch`, `slider` and `date-input` (TimeInput's too) are plain; `select`, `combobox`, `autocomplete` and the
   pickers go with the popups. `control.css` has a list each for `control-group-input`, `control-group-button` and
   `control-text`. A `time-input` outside a picker is now told by a `:where()`, so it weighs one attribute and is in
   the lists too. Every computed style of 1804 cases (sizes, invalid, disabled, read-only, checked, right to left;
   at rest, hovered, pressed, focused; a mouse and a touch screen) is the same in Chrome as on `main`, but for the
   empty layers Tailwind put before a thumb's shadow.
8. **The kit has a base rule after all.** 2.7 asked each part to write what preflight gave it. Measured on the
   playground without preflight, nearly every part needed it (`box-sizing`, margins, a button's font and background,
   a list's markers, a link's underline), so it is one file instead, `styles/base.css` in `@layer base`: for the
   kit's parts alone (`[data-slot]`), with no weight (`:where()`). It isn't a reset of the page: an element of the
   app's own keeps what the page gives it, inside a part too, and so does the page's font and line height. An element
   the kit draws without a slot (an icon, a calendar's empty cell) gets its display and padding in its component. In
   Chrome, the 9293 parts on the playground's 103 pages are the same with preflight and without it, and with Tailwind
   the rule changes nothing.
9. **Step 3, the popups.** `select`, `combobox`, `autocomplete`, `menu`, `menubar`, `popover`, `tooltip`,
   `hover-card`, `dialog`, `alert-dialog`, `drawer`, `command`, `command-trigger`, `date-picker`, `date-time-picker`,
   `calendar`, `color-picker`, `navigation-menu`, `toast` and `tour` are plain. Every look of `popup.css` has its
   list now, and so do `control.css`'s `overlay-*` and `pending-dim`; a × and a body's viewport, told by their place,
   keep the two attributes they weighed. Two faults of the draft are fixed in its script: a `0px` inside a `var()` or
   a sum keeps its unit, and a value that two utilities of one state make together (`data-selected:ring-2
   data-selected:ring-primary`) is read from both. One it can't see: an easing from a shared look reached a part's own
   `transition-*` through Tailwind's variables (NavigationMenu's viewport), so a drafted
   `cubic-bezier(0.4, 0, 0.2, 1)` is checked against the looks the part takes. The parts as the playground draws
   them, opened, were compared with `main` in Chrome in 500 rounds of random states (the attributes their rules read,
   hover, press and focus; a mouse, a touch screen and reduced motion; light and dark; right to left): the same, but
   for an empty shadow layer.
10. **Step 3, the rest.** The last 47 files are plain, so every component's is: `test/plain-css.test.mjs` takes them
    from the folder, a new component's too. `scroll-fade.css`, `scrollbar.css` and `sidebar.css` (`sidebar-fade`)
    have their lists. What the group taught: Tailwind writes the keyframes `spin` and `pulse` only while something
    uses `animate-*`, so the kit has its own in `tokens.css`; and a weight or an easing that a heavier rule leaves out
    came from the part's first rule (an Empty's title, the sidebar's flyout), not from a default. The sidebar's icon
    strip is one block of rules at the end of `sidebar.css`, not a condition in every part, and stands there twice
    (folded by hand, and by itself below 64rem), which a test holds the same. `sidebar-glide` has no list: the sidebar
    and its brand write its clock beside what each moves, so reduced motion stills them, as the look meant and the
    order of its `@apply` undid.
11. **Step 4 as built.** `utilities/` is `shared/`: each look is a class in `@layer components`, and its rule's list
    holds the class and the slots of the kit's parts that take it, where the parts had a rule of their own that applied
    it. `form.css` and `editor.css` are plain too; `prose-article` lists the editor's two slots, and starts an article's
    elements, which have no `data-slot`, from what preflight gave them, as `base.css` does for the parts. Three looks
    can't be classes alone in an app on Tailwind, so the bridge has them as utilities: the safe-area family, which takes
    a number; `container`, since Tailwind's own, a layer above, would win (its declarations are read from the class); and
    `sidebar-glide`, since `transition-[…]` beside it sets a clock of its own. Two limits for an app that 2.9 didn't
    name: no `@apply` of a look, and a utility on the same element wins over it in every state, where a look's
    `focus-visible:` used to win over a plain `outline-none`. The draft script (step 2) is gone, its work done.
    Every computed style of the components, the fields, the editor and each class (3229 elements, 200 rounds of random
    states as in item 9) is the same in Chrome as on `main`, but for `nested-dialog-motion`, which no longer brings a
    clock of its own: it is written beside `modal-motion` and takes that one's.
12. **Step 5 as built.** `styles.css` declares the order of the layers and no longer imports the bridge; `tailwind.css`
    is the two. `tailwindcss` is an optional peer. No released version had `styles.css`, so an app goes from `theme.css`
    straight to `tailwind.css`, and the codemod does that. For an app on Tailwind the CSS built from `tailwind.css` is
    the one `main` gave, but for the line with the layers' order and two additions to `base.css`, which its preflight
    says already. Both were found by an app without Tailwind, built from the packed packages: a shared look on an
    element with no `data-slot` was measured without its padding and border, so `base.css` names the looks that set a
    size (a test holds the list), and a tapped part flashed grey. That app and its twin on Tailwind are drawn the same
    in Chrome and WebKit: buttons, fields, a dialog, a menu, a select, a tooltip, a table and the editor, light and dark.
13. **Tones and component variables are back (changes 2 and 3).** An app couldn't add a tone, nor change a button's
    height or a field's corners, but with classes at every call. So `styles/tones.css` gives `data-tone` its `--tone-*`
    again, with `tones` in a theme, and a component writes every tone but neutral once. `--button-*`, `--badge-*`,
    `--input-*` and `--card-*` are component tokens, read with the theme's value as their fallback: not the old contract,
    whose variables the kit itself set per variant and state. The other components follow a group at a time.
