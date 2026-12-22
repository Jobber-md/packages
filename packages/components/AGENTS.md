# `@jobber-space/components`

Our components on ui-sdk (`@ui-sdk/core`, `@ui-sdk/react`) in plain CSS, with their theme (`src/styles/tokens.css`, `themes/default.css`). The apps import
`@jobber-space/components/<component>`, never ui-sdk itself; what an app needs from ui-sdk directly is re-exported here (as
`@jobber-space/components/shortcuts` is).

## Read first

- The docs of the installed version: `node_modules/@ui-sdk/react/docs/llms.txt`, then only the pages a task needs
  (`docs/components/<name>.md`, `docs/popups.md`, `docs/forms.md`). For a component ui-sdk doesn't ship, the core docs
  `node_modules/@ui-sdk/core/docs/core.md`, searched by heading (it's over 300 KB).
- The `ui-sdk` skill (`.claude/skills/ui-sdk`, linked by pnpm from `@ui-sdk/core`). Where its style rules differ from this repo's
  (comments, blank lines), the repo's win.

## The look leaves the parts

A part carries no look: it writes `data-slot`, its state and the variants it is given, and the kit's look is a theme an
app may leave out (README, "A look of your own"). The form's fields and the editor are the same. For each part:

- **No default for `variant`, `tone`, `size`** in TSX: the theme's rule for the slot, with no `data-variant`, is the default.
- **A variant changes nothing but the look.** Behaviour and markup have props of their own (`deselectable`).
- **A part inside another has its own slot and no variants** (`drawer-close-button`), so an app dresses it by the slot. One
  that must wait for a promise, as a Button does, is a `ButtonPart` (`button/button-part.tsx`) under its own slot
  (`alert-close`, `tour-next`); its look is the list of `looks/button.css` that names it.
- **An icon the part draws itself is the CSS's:** an empty `*-icon` slot, a mask in the theme, children in its place.
  The drawings are in `styles/looks/icon.css`, a rule each whose list names the slots; the size is the component's. A
  drawing one popup or a player alone has is `--ui-icon` in its own file.
- **An axis that isn't a look is written always** (a port's side, the way a ScrollFade scrolls), and `notLooks` in
  `test/variants.test.mjs` says why it is one.
- **The CSS says which value is the default:** the value with no rule of its own, or the one whose rule is
  `&:is(:not([data-variant]), [data-variant='outline'])`. A part primary by default is also in the list of `styles/tones.css`.
- **What a size changes is a number in the CSS,** a drawing's too: ProgressRing's TSX writes the shares of its arcs, and
  the line's thickness is `--ui-progress-ring-line`.
- **Its types come from `VariantOf`** (`src/variants`), and its theme values are in `ThemeVariants`.
- **What it needs to work is in `styles/required.css`,** without a token or a colour; the rest is in its `<name>.css`, which
  stands on `foundation.css` alone, not on another component's file.
- **`test/variants.test.mjs` holds each value to a rule in the CSS.**
- **`codemod/copy-look.mjs` copies the look into an app** (README, "A copy of the kit's look"), choosing the components by
  the build's own imports: a part's CSS that isn't in the folder of its component, or of one it imports, is named in its `drawnBy`.
- **A default that goes, or a slot renamed, is in `codemod/defaults.mjs`,** since a selector of an app's that named it
  breaks with no error.
- `apps/own-look` draws it with no theme at all.

## A wrapper

- **Import:** `import * as Headless from '@ui-sdk/react/<component>'` when the wrapper declares parts under the same names
  (`PopoverContent` around `Headless.PopoverContent`): the name says what ui-sdk's part is next to ours, its behaviour
  without a look. A second one in the same file takes its component's name, `import * as HeadlessDialog from …`, and a
  type of its props is `Headless<Part>Props`. Parts without styles of ours are re-exported with
  `export { … } from '@ui-sdk/react/<component>'`, never `export const X = Headless.X` (TS2883 in the declaration build).
  Core helpers (`@ui-sdk/core`, `@ui-sdk/core/date`) by named imports.
- **Exports:** there is no root entry, only `@jobber-space/components/<component>` (`src/components/<component>/`),
  `styles.css` (the theme and every component's CSS), `tailwind.css` (the same and the bridge, for an app on Tailwind) and the plumbing that is no component, each a folder of `src/`
  with an exact entry of its own before `./*`: `theme` (the colour scheme's preference and the theme at run time),
  `locale` (`LocaleProvider`, `useLocale`), `diagram-layout` (`layoutLayered`, `layoutTree`), `date` (`todayDate`, `addDays`, `formatDate`), and ui-sdk's
  `preferences`, `shortcuts`, `async-options` and `primitive`, re-exported. Every component's `index.ts` names what it exports:
  `export { Radio, RadioIndicator } from './radio.js'`, never `export * from …`, so what the package offers is written
  out and a helper doesn't slip out with a part. Its types go apart, `export type { RadioProps } from './radio.js'`,
  as they are imported (`import type { … }`): lint holds both (`jobber-space/separate-type-exports`). An index offers all its
  component's files export, parts, `*Props`, types and ui-sdk's `create*Controller` with its `*Controller` type, but for
  the files that share pieces between parts (`date-range-picker/date-range-picker-value.ts`) and the names a part exports for a sibling
  alone (DatePicker's root, which DateRangePicker and DateTimePicker build on): `test/exports.test.mjs` holds both. The shared looks for a piece of an app's own that no part is (a popup on a canvas) are classes (`popup-surface`, `list-row` …): the ones in the README's table are public API, so one added or gone is a decision. An exact entry hides a component of the same name behind `./*`: no component is named as one (the same test, which also reads the plumbing's indexes). An app doesn't dress an element of its own as a part (a link with a
  button's look); it takes the part with `render` (`<Button render={<Link href="…" />}>`, `<DialogClose render={<Button variant="outline" />}>`). Nothing
  looks like a part without being one: a picture of the interface uses the real part under `inert` (the brand
  preview), and a card that opens a page makes its action the link (`user-test-card`). A component's own primitive
  stays inside too (`sidebarNav`): the apps take its parts.
- **`render` from a server component** can arrive during the server render as a lazy wrapper, or two of them in
  `next dev` (facebook/react#32392). ui-sdk reads through all of them since 0.1.0-beta.7 (vercel-labs/ui#680), so a
  wrapper spreads its props as they are. Our own part that clones `render` itself (`cloneElement`, not
  `renderElement`/`usePart`) must read through the wrappers first.
- **`src/sdk/`:** what fills a gap of ui-sdk's, inside the package and not exported: `loose.ts` (types),
  `reporting-failures.ts` (a press's error reported, which ui-sdk keeps silent in production). Each says on which
  ui-sdk version it was last checked and what would let it go. `src/utils/` holds helpers the package keeps to
  itself (`repeat`); `sdk/class-name.ts` the `ClassName` type and `withClass`, for CollapsibleTrigger's `group` marker. `@jobber-space/form` depends on
  `@jobber-space/components` alone, and neither on an app.
- **Props:** `Loose<…>` (`sdk/loose.ts`) lets a part take an explicit `undefined`, which ui-sdk's types refuse under
  our `exactOptionalPropertyTypes`; hand it on through `defined()` (same file), which drops the keys set to `undefined`:
  no cast. The flag stays on. A root whose `multiple` tells a single value from a list keeps that one strict, so its
  types still narrow by it: `Loose<SelectProps, 'multiple'>`. No wrapper declares a `Loose` of its own.
- **`data-slot`:** a ui-sdk part keeps its own (`popover-content`, `tooltip-trigger`) and overrides one passed in.
  Select by theirs; our own parts (`card-header`, `sidebar-nav-item`) set ours. A part of ours on another component's
  ui-sdk part, whose slot would then be that component's, renders through `withSlot` (`sdk/with-slot.ts`): Chip and
  ChipGroup are `chip` and `chip-group`, not a toggle's. One value per element: in `render` composition the inner
  part's slot wins. A look the DOM can tell needs no slot: an icon button is a `Button` with an `aria-label` and only
  an icon inside, square by `button.css`.
- **A default layout:** a part whose children are nearly always the same draws them when given none (a Switch its
  thumb, a SelectTrigger its value and chevron, a NumberInput its box, an OTPInput its slots), and children replace
  them all, for a layout of one's own. What only the default uses is a prop of the part (`placeholder`, `groups`,
  `thumbLabels`); a part that also stands inside another draws nothing more there (an AccordionTrigger inside an
  AccordionHeader, an AutocompleteInput inside its group).
- **Names:** a part with no text of its own takes its name in its type: `Breadcrumb` an `aria-label`, `TabsList` an
  `aria-label` or `aria-labelledby` (the page's heading). A `Button` with only an icon takes an `aria-label`, and one
  with text none (`jobber-space/button-name`): its CSS tells the two by it. An icon button is mostly
  `variant="ghost" tone="neutral"`, written out: Button's defaults are solid and primary. A `Progress` or `Meter` is named by its
  `ProgressLabel`/`MeterLabel` or an `aria-label`, never hidden (`jobber-space/gauge-name`). A tooltip's trigger that can be
  disabled takes `focusableWhenDisabled` (`jobber-space/focusable-disabled-trigger`). In `next dev` ui-sdk prints `[ui-sdk] …` warnings for an unnamed trigger, select or
  gauge, and `globalThis.__UI_SDK__.warnings()` lists them for the page.
- **Texts: no i18n here, and no texts of the kit's in other languages.** What a component says is English, written where it's said, and a prop overrides it: a screen reader's name or
  announcement (`aria-label`, `closeLabel`, `pendingAnnouncement`; ui-sdk's own English where it has one), a text
  people see (`PasswordInputCapsLock`'s children, a date picker's `errorText` and `exampleText`), a text with a
  number a function of it (`zoomMessage`, a list's `announcement`, so a language's plural forms are the app's). An app
  in another language passes its own where people see the text; a screen reader's stays English unless it passes one.
  A number, date or time formats in a locale: the part's `locale`, else the nearest `LocaleProvider`'s
  (`@jobber-space/components/locale`, `useLocale()` in the part), else the page's `lang` once the page is interactive,
  English on the server, as ui-sdk's own. That provider is the kit's one context for the app's language: its value is
  the request's, set in the root layout and never changed after hydration, and it holds the locale alone. Texts never
  come from context: a part's texts are its props.
- **What a project may set** is a component token: `var(--<component>-<variant or part>-<property>-<state or size>, …)`,
  always with the theme's value as its fallback, never a fixed value alone. The properties are a closed list
  (`scripts/component-tokens.mjs`: `height`, `size`, `padding`, `padding-block`, `gap`, `radius`, `bg`, `text`,
  `border` …; `text` is a colour, `font-size` a size). What depends on a size goes by size, then for every size, then the theme:
  `--ui-button-height: var(--button-height-sm, var(--button-height, var(--height-control-sm)))`, then
  `height: var(--ui-button-height)`. Those `--ui-*` are set on every element of the family, so a nested one takes none
  from around it, and an app's own size is a rule that sets them (README, "Sizes and tones of an app's own"): renaming
  one is a breaking change. A family shares one set: `--button-*` is every part in `styles/looks/button.css`'s lists, `--input-*` every
  field's (`looks/control.css`), never a variable per field, `--segmented-control-*` the look of every segmented part
  (Tabs, ToggleGroup), whose sizes are each component's, `--popup-*` every anchored panel's (`looks/popup.css`) and
  `--popup-item-*` every list's rows (`looks/list.css`), never a `--menu-item-*`, `--dialog-*` an alert dialog's too. What is chosen is `selected` in every name, whatever the
  attribute, before the property: `--chip-selected-bg-hover` (`pressed` is held down); a row's `hover` is its highlight,
  by pointer or by arrow keys. Every component has a set, so a new one comes with its own: the sizes, corners,
  type and colours an app would brand read a variable first (`color: var(--toast-text, var(--text-neutral))`); what holds
  the layout together and small secondary text take the theme's. A token added or gone:
  `pnpm --filter @jobber-space/components component-tokens` writes the list apps read (`componentTokens`), held by
  `test/component-tokens.test.mjs`, and the README's table names it.
  The theme's value is a step of a shared scale: `--gap-control-*` between an icon and the text of a control,
  `--padding-surface-*` inside a surface; a control with no variable of its own reads the step. Never a shared variable
  over a component's, which would give every size one value. A length no step has (Empty's 32 to 64px, Toast's 14)
  stays `calc(… * var(--density))` in that place; a gap of a layout stays in rem.
  The private copy is `--ui-*`, never `--_x`; a radius is `var(--radius-lg)`: the radii, the controls' sizes and
  the type are declared on the page and again on every `data-color-scheme` scope, so a scope with its own --roundness
  changes them, and an element without the attribute keeps its page's. Sizes of controls come from --density (tokens.css); what sits inside a padded
  container against its padding is rounded concentrically (`popup-surface`, `--card-inner-radius`). A pill (a switch,
  a chip, a track and its bar, a round button) is `rounded-pill`, which follows --roundness and is square at 0;
  `rounded-full` stays for what is round by nature (an avatar, a radio, a status dot, a point on a chart) and for a
  part's `rounded="full"`.
- **Popups render in place,** in the browser's top layer: the content starts with `in-place-popup` (reset of
  inherited typography); no popup inside `<h*>`, `<a>`, `<label>` or `<p>`; Enter in a field inside a popup must not
  submit a form around it. What popups and their lists share is classes in `styles/looks/popup.css`
  (`popup-surface`, `in-place-popup`, `anchored-out-of-flow`, `anchored-motion`, `modal-motion`, `dialog-frame`,
  `sheet-presentation`, `backdrop`, `popup-arrow`, `popup-arrow-border`, `popup-header`, `popup-footer`, `popup-close`,
  `popup-title`, `popup-description`, `popup-body`, `popup-body-viewport`, `modal-width-*`, `nested-dialog-motion`) and `list.css`
  (`list-row`, `list-group-label`, `list-separator`; not `list-item`, which is Tailwind's `display: list-item`): the kit's popups and lists take them by their slots in each
  look's list, and an app's own element takes them as classes. A popup
  renders inside whatever opened it, so a popup's rule reaches its own parts by child (`> [data-close-button]`), never
  by descendant, and a component that draws another's ui-sdk content with a look of its own takes its own slot
  through `withSlot`, ending in `-content` as ui-sdk's agent reads it (`tour-content`, `chart-tooltip-content`).
- **No classes in the TSX.** No `@source` points an app's Tailwind at the kit, so a class written in a part would
  build no CSS and its look would drop silently: `test/no-classes.test.mjs` holds it. A part's own element, a hidden
  text (`sr-only`) or a default icon takes a `data-slot` and its rule in the component's CSS. The one class is
  CollapsibleTrigger's `group`, a marker for the app's `group-data-open:`, not a look.
- **Icons** take their size from the part they sit in, by the part's size: its CSS gives
  `& svg:not([class*='size-'])` a `var(--size-icon-*)` (`icon-xs` in a badge or chip, `icon-sm` for a mark inside a control,
  `icon-md` in controls of every size), so a caller writes the icon without a size. A default icon of another size than the part's
  gets it from a rule after the part's, of the same weight (`select.css`: `[data-slot='select-item-indicator'] >
  svg:not([class*='size-'])`). Only `--size-icon-*`
  under 20 px, never a length; tiles and empty states, which are larger, take a length in rem.
- **A control's text** is `control-text` (`looks/control.css`): 16px on a touch screen (`pointer-coarse:`), an
  iPad's too, or Safari on iOS zooms into the field. What a finger needs goes by the pointer too, not by the width
  (`pointer-coarse:min-h-tap` on a list's rows); `max-md:` is for layout. A part whose action can be pending takes
  `pending-dim` (`looks/pending.css`), so a quick action doesn't flicker.
- **A pressable part smaller than 44px** is `position: relative` in its CSS, with its slot in the `:is()` list of
  `styles/looks/tap-target.css`, then `pnpm looks` (an app's own element takes `relative tap-target`):
  on a touch screen a `::before` takes taps 44×44 around it, and it looks and hits the same with a mouse. The part's
  own `::before` is then taken. Not on a checkbox or radio that sits in a stack of them.
- **Tones** are one scale: `neutral`, `primary`, `success`, `warning`, `danger`, `info`, as Badge's, and an app's own
  (a rule for its `data-tone` and a name in `Variants`). A component that colours by meaning (Alert, Status, IconTile, CodeBlock, Meter, Progress)
  takes them all. `styles/tones.css` gives an element with `data-tone` its `--tone-*` colours; a component writes neutral
  as its base, straight from the roles, and every other tone once, from those variables, under
  `[data-tone]:not(:where([data-tone='neutral']))`. Never a tone by its name in a component: an app's would be left out
  (`test/component-tokens.test.mjs`). A meaning of a component's own (a Message's `muted`, a chip group's pressed colour)
  is its rule, from the roles.
- **The theme's tokens** are in `@layer theme`, so an app's CSS outside layers (`themeToCss`) sets them. Every value is
  the kit's CSS: `styles/tokens.css` (the shape, sizes, type, motion, the scheme) and `themes/default.css` (the
  colours). `styles/tokens.ts` names which Tailwind offers as utilities and the selectors of `dark:` and
  `sidebar-collapsed:`; `styles/bridge.css` and `codemod/cn.config.mjs` are written from it by
  `pnpm --filter @jobber-space/components bridge` after a build, never by hand (`test/bridge.test.mjs` holds the four
  the same). A token added or gone is in tokens.css and tokens.ts in the same change; nothing in the bridge holds a
  value but the few looks that are utilities there too (docs/plain-css-proposal.md, 2.5).
- **Colours are computed in JS, not in CSS:** `generateColors` (`src/theme/generate-colors.ts`) makes every colour
  from the seeds, and `styles/themes/default.css` is its output for the kit's own, written by
  `pnpm --filter @jobber-space/components default-theme` after a build (`test/theme.test.mjs` holds the two the same).
  No CSS formula computes a colour from another; a colour is changed in the generator, never by hand in the file.
- **The theme at run time** (`src/theme/`: `generateColors`, `colorTokens`, `parseTheme`, `themeToCss`, `contrast`,
  `readTokens`): a colour token added to the theme, or gone from it, is added to `colorTokens` and the generator or gone
  from both in the same change (`test/theme.test.mjs` holds them), with what it is computed from and the thresholds it
  holds; the test holds every threshold for random seeds.
- **An app's own theme** is `defineTheme` (`src/theme/define-theme.ts`), written as CSS by `jobber-theme`
  (`bin/jobber-theme.mjs`; the files are `bin/theme-files.mjs`'s) and the `base` a tenant's is laid over
  (`src/theme/resolve-theme.ts`). `bin/` is plain JS over `dist`, as the codemods are, so pnpm can link the command
  before a build. `defineTheme` checks values, the command names: the kit's whole lists stay out of an app that imports
  its config. What a config may name is `scaleTokens` (a step added to tokens.css is added there) and `componentTokens`:
  `test/app-theme.test.mjs` holds them and the CSS the same. `bin/class-groups.mjs` gives the `cn` config of both
  the kit and an app. A change to what the command writes changes every app's files: say so in the changeset.
- **Styles** go by ui-sdk's state attributes (`data-open`, `data-selected`, `data-starting-style`, `data-ending-style`)
  and CSS variables (`--transform-origin`, `--anchor-width`, `--available-height`, read on the content itself).
- **What reaches a part from around it,** by what it is:
  - **a state** (open, chosen, disabled; whether a part ui-sdk renders is there) is read from the DOM by CSS: ui-sdk's
    attributes, `group-*`, `:has()` (`select.css`: the chevron makes room for a `SelectClear` while it is
    enabled). Not a context: a state changes after hydration (the rule below), and whether ui-sdk rendered a part only
    the DOM knows;
  - **a variant of the root** (`variant` of `Tabs`, `size` of `Status`) goes on the root as `data-*`, and the parts'
    rules read it by the root's selector (`status.css`: `[data-slot='status'][data-size='sm'] &`): no context, so a
    part stays a server component where it can.
- **A component in CSS** (`docs/css-proposal.md`, step 3; the moved ones are those with a `<name>.css`): its look is
  `<name>/<name>.css`, nested rules in `@layer components` under its `[data-slot]`, written in
  plain CSS. The TSX sets only `data-variant`, `data-tone`, `data-size`, as given, and passes `className` on as
  it is: no recipe, no `mergeClass`, and the app's utilities sit in the layer above. Colours are written per
  variant from the tone (Tones, above); a state (hover, pressed) is a rule of its own, not a variable the
  variant sets. What two components share is written once: the buttons' look, the fields', the popups', their lists', the focus ring and the tap area in
  `styles/looks/`, which `pnpm looks` lays out into each component's `<name>.look.css` (imported first by `<name>.css`,
  never edited by hand; `test/looks.test.mjs`), so a component's file is all of its look; the test
  lists the files that still dress another's part, a list to shorten. The editor's
  share (its buttons, its icons, an article's typography) goes to `packages/editor/src/editor.look.css`. The kit's
  parts that take it are in that rule's list by their slots (`:is(.control, [data-slot='input'], …)`), not a copy by hand in each
  part's rule: the source holds the look once. A look that starts from another (`control` from `control-text`) is in the
  other's list too. Each selector in the list weighs one attribute, as the part's own
  rule does, so the part's file, later, still overrides it; where a
  part must stand to take the look is a `:where()` (a `time-input` outside a picker), and a part told by its place (a
  dialog's ×) has a rule of its own beside the list. Every stylesheet of the kit but the bridge is plain CSS, the form's and the editor's too (docs/plain-css-proposal.md,
  `test/plain-css.test.mjs` in each): declarations, never `@apply`, `theme()` or `--spacing()`. A shared look that
  Tailwind's own utilities would win over as a class (`container`, `sidebar-glide`), or that takes a number
  (`pt-safe-4`), is an `@utility` in the bridge, written by `scripts/bridge.mjs`. A value is a
  token (`var(--radius-md)`) or a length in rem, a hover stands in `@media (hover: hover)`, and an animation's `@keyframes`
  are in `tokens.css`: Tailwind's own are there only while something uses them.
  What every part starts from (no margin, padding or border, `border-box`, a button's inherited font) is `styles/base.css`,
  for `[data-slot]` alone (and the box of the looks that set a size, which an app's own element takes as classes), so a page without Tailwind's reset draws the kit the same: an element the kit draws with no
  slot of its own (an icon in a part that isn't a flex row) writes its `display`, margin and padding in the component. `styles.css` imports
  every component's file after the tokens, the base and the shared looks, and never the bridge (`tailwind.css` does); the axes' values are `<name>Variants` for the playground, in a module
  without `'use client'` (`button-variants.ts`), or a server component gets a reference instead of the lists.- **No provider whose value changes after hydration** (with Cache Components, React drops every boundary still
  streaming below a context that changes and renders it again in the browser): a value that changes
  lives in a store its readers subscribe to (`usePreference`, `useSyncExternalStore`).
- **A component ui-sdk doesn't ship** is our own primitive on core behaviours (`definePrimitive`, `createRovingFocus`,
  `createTypeahead`, `bindPanel`, `createParts`/`usePart`), as `sidebarNav` and `sortable` (lists put in order, on
  `createTransfer`) are; check it with `checkPattern` from `@ui-sdk/core/testing`.
- **Files of a component:** `<name>.tsx` its React parts, `<name>.css` its look, `<name>-variants.ts` its axes,
  `<name>.primitive.ts` its primitive (`definePrimitive`, with its options, controller and helpers) and
  `<name>.preference.ts` its saved preference: what it does without React, as `@ui-sdk/core` is to `@ui-sdk/react`
  (`sidebar/sidebar.primitive.ts`: `sidebar`, `sidebarNav`; `sidebar/sidebar.preference.ts`: `sidebarPreference`).
  Other plain code without React is a file named by what it holds (`chart/chart-scale.ts`, `flag/flag-store.ts`). A part only some screens render goes in a file of
  its own that the component loads with `lazy()`, so it isn't in every page's first load: `sidebar-drawer.tsx`, the
  sidebar on a phone; so does a skeleton, a server component (`button-skeleton.tsx`), and a client
  component's parts without hooks or context (`popover-parts.tsx`, `tooltip-arrow.tsx`), in a file without 'use client'. A file is split by what a piece
  is, not by its length: parts that share helpers and are always rendered together stay in one `<name>.tsx`, not a
  file per part.
- **Descriptions are JSDoc,** so an editor shows them on hover: what a component is and how it's used is a
  `/** … */` on its root part (`ChipGroup`, `Contents`), with its example in a ` ```tsx ` fence; its axes' on its
  `<name>Variants`, a primitive's on its export. `/* … */` stays for a note on code that isn't exported, and `//` inside
  a function or a class list.
- **A saved preference** (`createPreference` or `createColorScheme`, kept in localStorage) lives in its component's
  `<name>.preference.ts` (`sidebar.preference.ts`: `sidebarPreference`; the theme's own, `src/theme/theme.preference.ts`: `colorScheme`). It goes on `<html>`
  through ui-sdk's `<Preferences>`, rendered where it's needed: a component's own preference by the component, as
  `SidebarProvider` renders the sidebar's, so a page without the sidebar loads none of it; one every page needs (the
  theme) in the app's own list, rendered with `Preferences` (`@jobber-space/components/preferences`) at the top of its root layout's
  `<body>` (the playground's `PlaygroundPreferences`). Either way from a client module: a preference holds functions, which a server component
  can't pass as props. The list is a module constant: `<Preferences>` applies the attributes again whenever its
  identity changes.

## The playground

Every component has a section in `apps/playground` (`pnpm dev`, http://localhost:3200): a new
component gets one, or a place in one, in the same change (`apps/playground/AGENTS.md`).
