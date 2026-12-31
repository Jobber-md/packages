# `@jobber-space/components`

Our components on ui-sdk (`@ui-sdk/core`, `@ui-sdk/react`) with no look of their own: an app's CSS
dresses them. The apps import
`@jobber-space/components/<component>`, never ui-sdk itself; what an app needs from ui-sdk directly is re-exported here (as
`@jobber-space/components/shortcuts` is).

## Read first

- The docs of the installed version: `node_modules/@ui-sdk/react/docs/llms.txt`, then only the pages a task needs
  (`docs/components/<name>.md`, `docs/popups.md`, `docs/forms.md`). For a component ui-sdk doesn't ship, the core docs
  `node_modules/@ui-sdk/core/docs/core.md`, searched by heading (it's over 300 KB).
- The `ui-sdk` skill (`.claude/skills/ui-sdk`, linked by pnpm from `@ui-sdk/core`). Where its style rules differ from this repo's
  (comments, blank lines), the repo's win.

## The look is the app's

A part carries no look: it writes `data-slot`, its state and the variants it is given, and the app's CSS draws it (README,
"The look"). The form's fields and the editor are the same. For each part:

- **No default for `variant`, `tone`, `size`** in TSX: the app's rule for the slot, with no `data-variant`, is the default.
- **A variant changes nothing but the look.** Behaviour and markup have props of their own (`deselectable`).
- **A part inside another has its own slot and no variants** (`drawer-close-button`), so an app dresses it by the slot. One
  that must wait for a promise, as a Button does, is a `ButtonPart` (`button/button-part.tsx`) under its own slot
  (`alert-close`, `tour-next`).
- **An icon the part draws itself is the app's:** an empty `*-icon` slot, children in its place.
- **An axis that isn't a look is written always** (a port's side, the way a ScrollFade scrolls), its values the kit's and
  the same in every app: a union, or a `<name>Variants` list where the playground offers them.
- **The look without a value has no name:** it is the slot's own rule.
- **What a size changes is a number in the CSS,** a drawing's too: ProgressRing's TSX writes the shares of its arcs, never
  the line's thickness. What the TSX counts (a bar's length, a plot's rows) it hands over as `--ui-*` on the element.
- **Every component takes a look on its root, or on its popup:** its props take `Look<'badge'>` (`src/variants`), by the
  `data-slot`, which is `variant`, `tone`, `size` and `layout` with the values the app names, and the app's own axes by
  their names; in an app that names nothing the type is `never`. `withLook('breadcrumb', props)` (`sdk/look.ts`), with the
  slot of the type, turns them all into attributes: `<nav data-slot="breadcrumb" {...withLook('breadcrumb', props)} />`,
  `{...defined(withLook('dialog-content', props))}` on a ui-sdk part; `takeLook` gives the look apart from the other props.
  It knows the app's own axes from `@jobber-space/components/app-variants`, an empty list whose place the app's takes in its
  bundle (`withVariants`, `src/next`): never pick the four out of the props by hand, or the app's own are left out. A
  part inside takes one only where an app has no other way to tell it apart (a table's cell), and one that shows the
  size of another takes that alone (`Look<'button'>['size']`, a skeleton). `test/look.test.mjs` renders each: a new
  component goes in its list. A slot that shows another part's variant
  (a tab, a skeleton) is in `partOf` of `check-variants.ts`.
- **What it needs to work is in `styles/required.css`,** the kit's one stylesheet: plain CSS in `@layer base`, each selector
  in `:where()`, without a token or a colour (`test/plain-css.test.mjs`). Only what breaks the part whatever it looks like
  goes there. What an app must write and can't tell from the slots goes in the README's table, "What a part asks of the CSS".
- **An axis or a value renamed is in `codemod/variants.mjs`, a slot in `codemod/defaults.mjs`,** since a selector of an app's
  that named it breaks with no error.
- `apps/playground` draws it (`src/look`, with the themes over it): a new slot gets its rule there in the same change.
- **The types of a look are held by `checks/variants.tsx`,** an invented app's list and what it allows: `typecheck` reads it
  after the build, through the package's `exports`. A new kind of axis or value gets its line there, and what it refuses.

## A wrapper

- **Import:** `import * as Headless from '@ui-sdk/react/<component>'` when the wrapper declares parts under the same names
  (`DialogContent` around `Headless.DialogContent`): the name says what ui-sdk's part is next to ours, its behaviour
  without a look. A second one in the same file takes its component's name, `import * as HeadlessDialog from …`, and a
  type of its props is `Headless<Part>Props`. Parts without styles of ours are re-exported with
  `export { … } from '@ui-sdk/react/<component>'`, never `export const X = Headless.X` (TS2883 in the declaration build).
  Core helpers (`@ui-sdk/core`, `@ui-sdk/core/date`) by named imports.
- **Exports:** there is no root entry, only `@jobber-space/components/<component>` (`src/components/<component>/`),
  `required.css` and the plumbing that is no component, each a folder of `src/`
  with an exact entry of its own before `./*`: `color-scheme` (light and dark: the saved choice and the browser bar's colour),
  `locale` (`LocaleProvider`, `useLocale`), `copy` (`useCopy`: a copy button's work, the button being the app's), `diagram-layout` (`layoutLayered`, `layoutTree`), `date` (`todayDate`, `addDays`, `formatDate`), and ui-sdk's
  `preferences`, `shortcuts`, `async-options` and `primitive`, re-exported. Every component's `index.ts` names what it exports:
  `export { Tabs, TabsList } from './tabs.js'`, never `export * from …`, so what the package offers is written
  out and a helper doesn't slip out with a part. Its types go apart, `export type { TabsProps } from './tabs.js'`,
  as they are imported (`import type { … }`): lint holds both (`jobber-space/separate-type-exports`). An index offers all its
  component's files export, parts, `*Props`, types and ui-sdk's `create*Controller` with its `*Controller` type, but for
  the files that share pieces between parts (`date-range-picker/date-range-picker-value.ts`) and the names a part exports for a sibling
  alone (DatePicker's root, which DateRangePicker and DateTimePicker build on): `test/exports.test.mjs` holds both. An exact entry hides a component of the same name behind `./*`: no component is named as one (the same test, which also reads the plumbing's indexes). An app doesn't dress an element of its own as a part (a link with a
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
  no cast. `mergeProps` skips them itself, and a part of the kit's takes them: neither needs `defined()`. The flag stays
  on. A root whose `multiple` tells a single value from a list keeps that one strict, so its types still narrow by it:
  `Loose<SelectProps, 'multiple'>`. No wrapper declares a `Loose` of its own.
- **`data-slot`:** a ui-sdk part keeps its own (`dialog-content`, `menu-trigger`) and overrides one passed in.
  Select by theirs; our own parts (`card-header`, `sidebar-nav-item`) set ours. A part of ours on another component's
  ui-sdk part, whose slot would then be that component's, renders through `withSlot` (`sdk/with-slot.ts`): Chip and
  ChipGroup are `chip` and `chip-group`, not a toggle's. One value per element: in `render` composition the inner
  part's slot wins, so a part that may be drawn by another (a trigger's `render={<Badge />}`) writes its slot over the
  props it is given, not under them (`test/with-slot.test.mjs` has the list). A look the DOM can tell needs no slot:
  an icon button is a `Button` with an `aria-label` and only an icon inside, which the app's CSS makes square.
- **A default layout:** a part whose children are nearly always the same draws them when given none (a
  SelectTrigger its value and chevron, a NumberInput its box, an OTPInput its slots), and children replace
  them all, for a layout of one's own. What only the default uses is a prop of the part (`placeholder`, `groups`,
  `thumbLabels`); a part that also stands inside another draws nothing more there (an AccordionTrigger inside an
  AccordionHeader, an AutocompleteInput inside its group).
- **A native input holds nothing:** Checkbox, Switch and Radio are the `<input>`, so the tick, the dash, the dot and the
  thumb are its `::before` in the app's CSS, and what an app shows beside one goes in a `<label>` around the two. The
  state is React's and the group's: after each press the element is put back to it, `indeterminate` too, which no
  attribute sets (`utils/check-control.ts`). What browsers do apart, a group does itself (a RadioGroup's arrow keys).
- **Names:** a part with no text of its own takes its name in its type: `Breadcrumb` an `aria-label`, `TabsList` an
  `aria-label` or `aria-labelledby` (the page's heading). A `Button` with only an icon takes an `aria-label`, and one
  with text none (`jobber-space/button-name`): its CSS tells the two by it. An icon button is mostly
  a quiet variant of the app's, written out. A `Progress` or `Meter` is named by its
  `ProgressLabel`/`MeterLabel` or an `aria-label`, never hidden (`jobber-space/gauge-name`). A tooltip's trigger that can be
  disabled takes `focusableWhenDisabled` (`jobber-space/focusable-disabled-trigger`). In `next dev` ui-sdk prints `[ui-sdk] …` warnings for an unnamed trigger, select or
  gauge, and `globalThis.__UI_SDK__.warnings()` lists them for the page.
- **Texts: no i18n here, and no texts of the kit's in other languages.** What a component says is English, written where it's said, and a prop overrides it: a screen reader's name or
  announcement (`aria-label`, `closeLabel`, `pendingAnnouncement`; ui-sdk's own English where it has one), a text
  people see (`PasswordInputCapsLock`'s children, a date picker's `errorText`, `exampleText` and `chooseText`), a text with a
  number a function of it (`zoomMessage`, a list's `announcement`, so a language's plural forms are the app's). An app
  in another language passes its own where people see the text; a screen reader's stays English unless it passes one.
  A number, date or time formats in a locale: the part's `locale`, else the nearest `LocaleProvider`'s
  (`@jobber-space/components/locale`, `useLocale()` in the part), else the page's `lang` once the page is interactive,
  English on the server, as ui-sdk's own. That provider is the kit's one context for the app's language: its value is
  the request's, set in the root layout and never changed after hydration, and it holds the locale alone. Texts never
  come from context: a part's texts are its props.
- **Popups render in place,** in the browser's top layer, inside whatever opened them, and inherit its font and colour until the
  app's CSS sets them; no popup inside `<h*>`, `<a>`, `<label>` or `<p>`; Enter in a field inside a popup must not
  submit a form around it. A component that draws another's content with a look of its own takes its own slot, ending in
  `-content` as ui-sdk's agent reads it (`tour-content`, `chart-tooltip-content`).
- **Tooltip, Popover, HoverCard, a tour's step and a chart's tooltip** are the kit's own, on `utils/popup.ts` (the
  controller, the layers, the phases) and `utils/place.ts` (the placement), with no ui-sdk popup behind them. What gives
  the focus back as it closes does it by `returnFocus`, so a hover card on the link it lands on stays closed.
- **An Accordion's panel and a Collapsible's** open, close and are found by find in page on `utils/panel.ts` (the phases,
  the measured height, `hidden="until-found"`), with no ui-sdk part behind them.
- **No classes in the TSX.** No `@source` points an app's Tailwind at the kit, so a class written in a part would
  build no CSS and drop silently: `test/no-classes.test.mjs` holds it. A part's own element, a hidden
  text (`sr-only`) or a default icon takes a `data-slot`; what it needs to work has its rule in
  `required.css`. The one class is
  CollapsibleTrigger's `group`, a marker for the app's `group-data-open:`, not a look.
- **A pressable part smaller than 44px** takes taps 44×44 around it on a touch screen, by a `::before` in
  `required.css`, whose list has its slot; it looks and hits the same with a mouse. The part's own `::before` is then
  taken. Not on a checkbox or radio that sits in a stack of them.
- **No tone is known to a part:** it writes the `data-tone` it is given, and never reads one by its name, or an app's own
  would be left out.
- **`required.css`'s rules** go by ui-sdk's state attributes (`data-open`, `data-selected`, `data-starting-style`, `data-ending-style`)
  and CSS variables (`--transform-origin`, `--anchor-width`, `--available-height`, read on the content itself).
- **What reaches a part from around it,** by what it is:
  - **a state** (open, chosen, disabled; whether a part ui-sdk renders is there) is read from the DOM by CSS: ui-sdk's
    attributes and `:has()`. Not a context: a state changes after hydration (the rule below), and whether ui-sdk rendered a part only
    the DOM knows;
  - **a variant of the root** (`variant` of `Tabs`, `size` of `Status`) goes on the root as `data-*`, and the app's
    rules for the parts read it by the root's selector (`[data-slot='status'][data-size='sm'] &`): no context, so a
    part stays a server component where it can.
- **The TSX sets only** `data-variant`, `data-tone`, `data-size`, `data-layout`, as given, and passes `className` on as it is.
  No type is exported for an axis (`ButtonSize`): it is `ButtonProps['size']`. The list of an axis that isn't a look is in
  `<name>-variants.ts`, a module without `'use client'` (`sidebar-variants.ts`), or a server component gets a reference
  instead of the lists.
- **A state's attribute** a part starts to write, or ui-sdk does, goes in `check-variants/state-names.ts`, which keeps an
  app from naming an axis so (`test/state-names.test.mjs`).
- **A prop of one lower-case word** a part starts to take goes in `check-variants/prop-names.ts` for the same reason
  (`checks/prop-names.ts` holds it to the types, and has a line for each component): an app may have an axis of that name
  already, so it is a breaking change for the changeset to say.
- **No provider whose value changes after hydration** (with Cache Components, React drops every boundary still
  streaming below a context that changes and renders it again in the browser): a value that changes
  lives in a store its readers subscribe to (`usePreference`, `useSyncExternalStore`).
- **A component ui-sdk doesn't ship** is our own primitive on core behaviours (`definePrimitive`, `createRovingFocus`,
  `createTypeahead`, `bindPanel`, `createParts`/`usePart`), as `sidebarNav` and `sortable` (lists put in order, on
  `createTransfer`) are; check it with `checkPattern` from `@ui-sdk/core/testing`.
- **Files of a component:** `<name>.tsx` its React parts, `<name>-variants.ts` the lists of its axes that aren't a look,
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
  `/** … */` on its root part (`ChipGroup`, `Contents`), with its example in a ` ```tsx ` fence; its axes' on their
  types, a primitive's on its export. `/* … */` stays for a note on code that isn't exported, and `//` inside
  a function or a class list.
- **A saved preference** (`createPreference` or `createColorScheme`, kept in localStorage) lives in its component's
  `<name>.preference.ts` (`sidebar.preference.ts`: `sidebarPreference`; light and dark, `src/color-scheme/color-scheme.preference.ts`: `colorScheme`). It goes on `<html>`
  through ui-sdk's `<Preferences>`, rendered where it's needed: a component's own preference by the component, as
  `SidebarProvider` renders the sidebar's, so a page without the sidebar loads none of it; one every page needs (light
  or dark) in the app's own list, rendered with `Preferences` (`@jobber-space/components/preferences`) at the top of its root layout's
  `<body>` (the playground's `PlaygroundPreferences`). Either way from a client module: a preference holds functions, which a server component
  can't pass as props. The list is a module constant: `<Preferences>` applies the attributes again whenever its
  identity changes.

## The playground

Every component has a section in `apps/playground` (`pnpm dev`, http://localhost:3200): a new
component gets one, or a place in one, in the same change (`apps/playground/AGENTS.md`).
