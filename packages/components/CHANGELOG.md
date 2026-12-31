# @jobber-space/components

## 0.0.30

### Patch Changes

- 4f839e2: The axes of a look are the app's alone. An app adds one, or a value of one, to any component with a line in its list and a rule in its CSS, and it is a prop, typed by the list: `badge: { rounded: ['full'] }` gives `<Badge rounded="full">`. A list beside the parts (`tone: ['danger']`, or any other name) is an axis of every part. Every component takes its look on its root or its popup, a skeleton takes its part's whole look, and `checkVariants` holds every axis to the CSS and refuses a name that is a state's (`open`, `side`) or a prop's (`title`, `width`). The new type `Look<'button'>`, from `/variants`, is a slot's whole look.
  
  **Breaking** (README, "Moving to axes of the app's own"):
  
  - `variant`, `tone`, `size` and `layout` are no longer built in. An app says where its list is, in `next.config.ts`: `withVariants(config, './src/variants.ts')`, from the new `@jobber-space/components/next`. Without it no part has a variant, and the parts say so in the console in development.
  - `<MenuItem tone="danger">` is `<MenuItem destructive>`; the codemod `variants.mjs` moves it.
  - A DiagramSurface's `background` is an axis of `diagram-surface`, written as `data-background` on the surface, and no `data-variant` on `diagram-background`. A DiagramEdge's `tone` is an axis of `diagram-edge`.
  - A StatusIndicator takes its `size` from a list of its own, `status-indicator`.
  - A Sidebar keeps its `variant` in a phone's drawer.
  - `plain` is gone from the lists: each value in them has a rule in the CSS. Leave out the name of the look a part has without a value, or write its rule (`[data-variant='plain']`).
  - The types of a single axis (`ButtonSize`, `ButtonVariant`, `ControlSize`, `CalendarSize`, `DatePickerSize` and the like) and `LookAxis` are gone: write `ButtonProps['size']` or `Look<'button'>['size']` (README, "The types of a look"). The attribute of an axis written on a part by hand (`data-size`) now gives way to its prop.
- e04d4d8: `AlertDialogContent`, `HoverCardContent`, `MenuContent`, `MenuSubmenuContent` and `SelectItem` take an explicit `undefined` in their props (`className={className}`, `disabled={busy || undefined}`), as the other parts do.
- 8fe9f47: `Checkbox`, `Switch` and `Radio` are native `<input>`s with no ui-sdk part behind them, and so are `CheckboxGroup` and `RadioGroup`: less than half the code in the page, and a mount several times faster. A checkbox keeps its three states (`true`, `false`, `"indeterminate"`), and `onCheckedChange`, `onValueChange`, `details.cancel()`, the controllers and the `data-*` of the state stay as they were.
  
  An app has to change (README, "Moving to native checkboxes, switches and radios"; `codemod/native-checks.mjs` does most of it):
  
  - An input holds no children: `CheckboxIndicator`, `RadioIndicator` and `SwitchThumb` are gone, and the tick, the dash, the dot and the thumb are the input's `::before` in the app's CSS, with `appearance: none` on the input. An icon in a `Radio` goes beside it, in a `<label>` around the two.
  - The slots `checkbox-indicator`, `checkbox-check`, `checkbox-dash`, `radio-indicator` and `switch-thumb` are gone, and the elements write no `aria-checked`, nor `role` on a checkbox or a radio.
  - A `ref` is an `HTMLInputElement`, and `render` gets an input's props.
  - A press fires the browser's own `input` and `change` even when `details.cancel()` keeps the state.
  - `createCheckboxController`, `createCheckboxGroupController`, `createSwitchController` and `createRadioGroupController` are the kit's own: one made by ui-sdk no longer drives these, and one whose control has left the page answers `false`.
  - ui-sdk's `debug`, `details.source` and its agent tools no longer cover them.
  
  What is pressed before the page is interactive is kept, and announced with the reason `restore`. `CheckboxField` and `SwitchField` render them so.
- 886fbe6: `Input`, `Textarea`, `InputGroupInput` and `Meter` are plain elements with no ui-sdk part behind them: less code in the page and a faster mount. Their props, slots, `data-*` and events stay as they were.
  
  What differs in the fields:
  
  - Text written straight to the element (`ref.current.value = '…'`) no longer updates `data-filled`: use `value`, or the `controller`.
  - A `controller` whose field has left the page answers `false` to `setValue` and `clear`, not `true`.
  - `createInputController` is the kit's own: one made by ui-sdk no longer drives these fields.
  - ui-sdk's `debug`, `details.source` and its agent tools no longer cover these fields and `Meter`.
  
  `DateRangePickerApply` and `DateRangePickerCancel` stand on the kit's own button, as the other parts do.
- f863369: `DialogBody`, `DrawerBody` and `CodeBlockContent` are scrolled by the browser: one element each, with no ui-sdk scroll area inside. The only script left makes it a tab stop while it holds more than it shows and nothing to focus. `ScrollArea` stays as it was.
  
  An app has to change its CSS (README, "Moving to native scrolling"):
  
  - A body is one `<div>` of the slot `dialog-body` or `drawer-body`; `data-dialog-body`, `data-drawer-body` and the `scroll-area-*` slots inside are gone. The padding that was on the viewport goes on the body.
  - The scrollbar is the browser's (`scrollbar-width`, `scrollbar-color`).
  - A body no longer writes `data-overflow-y`, `data-at-y-start` and `data-at-y-end`: a scroll-driven animation draws the line where there is more.
  - A body takes a `<div>`'s props, and none of `ScrollArea`'s (`controller`, `stickToEnd`, `orientation`, a function of the state as `className`).
  - A code block's scroller has a slot of its own, `code-block-scroller`, and an `aria-label` names it as a region. The page goes on scrolling under the wheel once a code block has reached its end, and over one that doesn't scroll, where Chrome held it still.
- 17358da: `Collapsible` opens and closes on the code of `Accordion`'s panel, with no ui-sdk part behind it: 2.6 KB instead of 18 (gzip, with React apart). Its parts, their slots, attributes, `--collapsible-panel-height` and callbacks stay, and its types come out beside it (`CollapsibleProps`, `CollapsibleOpenChangeDetails` and the rest).
  
  What an app may have to change:
  
  - `CollapsibleTrigger` is a `<button>`, or a component that renders one (`render={<Button />}`): rendered as another element, it no longer gets `role="button"` and the keyboard.
  - In a disabled `<fieldset>` the trigger is disabled by the browser alone, without `data-disabled`: a look reads `:disabled` there.
  - `createCollapsibleController` gives a controller of the kit's, of the same shape.
  
  `Accordion`, with `hiddenUntilFound`: a closed panel no longer leaves its height empty on the page, is hidden in the server's markup too, hides again when the change that find in page asked for is canceled, and an item opened by find in page runs `onOpenChangeComplete`.
- b1ed218: `HoverCard`, `Tour` and a chart's points stand on the kit's own popups, as `Tooltip` and `Popover` do, with no ui-sdk popup behind them: `HoverCard` weighs 6 KB instead of 40, `Tour` 25 instead of 64, `LineChart` 10 instead of 51 (gzip, with React apart). What they do, their slots and their attributes stay.
  
  `Tooltip` takes `toggleable`: a press opens it and keeps it open, and the next one closes it, for a trigger that does nothing else.
  
  What an app may have to change:
  
  - The card, the step and a chart's tooltip are the browser's popover, which has a border, a padding, a background and a text colour of its own until the app's CSS sets them, as `popover-content` and `tooltip-content` do. A look that leaves one of the four out on `hover-card-content`, `tour-content` or `chart-tooltip-content` sets it now (`border: 0`).
  - `HoverCard` has no `onPayloadChange`, and `HoverCardContent` no `container`: the card is always in place, next to its link.
  - `ChartPoints` has no `controller` and no `disabled`, and a `chart-point` no `data-orientation`: the plot has it (`[data-slot='chart-plot'][data-orientation='vertical']`).
  - `createHoverCardController` gives a controller of the kit's, of the same shape as a popover's.
  
  A popup of the kit's whose CSS caps it by `--available-width` or `--available-height` goes to the other side when it does not fit, a `Popover` and a `Tooltip` too: it was squeezed into the room it had.
- 1cdba41: `Sidebar` can be a menu in two parts: a rail of icons, which always shows, and beside it a column with the open section's pages, which hides whole. `<SidebarProvider collapsible="pages">`, and in the `Sidebar` the new `SidebarSections`, `SidebarSection` and `SidebarPage`, with `SidebarHeader` and `SidebarFooter` for the app's own buttons in the rail. A button in the column hides it and one in the rail brings it back, as Cmd/Ctrl+B does; the choice is kept in the same `data-sidebar`, and below 64rem the column is hidden until it is asked for. A section with no pages, or one, has no column. On a phone it is one drawer, whose sections open and close. Sections may be server components that come later, with `SidebarSectionsSkeleton` in their place.
  
  A sidebar with `collapsible="icon"` or `"none"` is as it was. What the new parts ask of the app's CSS is in the README, "What a part asks of the CSS".
- 75a2c6c: Type assertions the compiler doesn't need are gone from the source. Nothing changes for an app: the parts, their types and what they do are the same.

## 0.0.29

### Patch Changes

- 44afac6: A disabled Button that renders a link (`<Button disabled render={<Link href="…" />}>`) is out of the Tab order, as a disabled button is. `focusableWhenDisabled` keeps it there.
- 26a858e: **Breaking:** the kit's theme is gone. `required.css` of each package is the only stylesheet left, and how the parts look is the app's CSS (README, "The look").
  
  - **Gone from `@jobber-space/components`:** `styles.css`, `foundation.css`, `theme/<component>.css`, `themeVariants`, `ThemeVariants` and `kitPageColors`; with them the kit's tokens (`--bg-primary`, `--radius-md` …), the components' variables (`--button-radius` …, `--sidebar-indicator-bg` too) and the shared classes (`popup-surface`, `list-row` …).
  - **Gone from `@jobber-space/editor`:** `editor.css`. Import `@jobber-space/editor/required.css`.
  - **An app that wants to keep the look** copies the CSS from 0.0.28 before the update (README, "Moving off the theme"). An app that already imports `required.css` alone changes nothing.
  - **What an app declares itself** and can't tell from the slots is in the README, "What a part asks of the CSS": the charts' colours and height, a tour's motion, the rule from `data-color-scheme` to `color-scheme`.
  - **A horizontal chart** takes its height from the number of its rows with no rule of the app's.
  - **`codemod/css.mjs` is gone:** an app from a release that old goes to 0.0.28 first.
- 9289153: `Stepper`: the steps hydrate with the status the server gave them when React pauses between them, where `next dev` warned of a hydration mismatch and a stepper with no `defaultValue` could be rendered again. A status drawn in children, not in CSS, is safe too.

## 0.0.28

### Patch Changes

- 494cc83: `Tooltip` and `Popover` run `onOpenChangeComplete` in an app whose React Compiler compiles the kit too (a workspace, `transpilePackages`), where it never ran, and once for each opening and closing: a new function on every render ran it again while the popup stayed open.
- 815ce0e: New part `SidebarIndicator`: a mark that glides to the current page's item. Put it first in `SidebarContent` (and a second one first in `SidebarFooter`, if its items are pages). With no variables set it is the item's own background; `--sidebar-indicator-bg`, `-width`, `-height`, `-radius`, `-shadow` and `-align` (`start`, `center`, `end`) make it anything else, such as a bar at the item's edge. A sidebar without one looks as before.
- 5a94051: A sidebar parent's list of sub-items animates out as it closes when `SidebarNav`'s `expanded` is controlled, as it already did with `defaultExpanded`. It used to vanish at once, by the chevron and by the keyboard alike, while opening animated. It stays instant under reduced motion.
- 432389a: `Tabs` whose selected tab isn't in the list can be reached by keyboard again. No tab was a stop for the Tab key, and no panel showed, when `defaultValue` named none of the tabs or the selected one was removed.
  
  - **A `defaultValue` that names no tab** selects the first enabled one, as no `defaultValue` does, without `onValueChange`; if its tab comes later, before anyone has chosen, that one is selected. So does a list whose tabs all come later.
  - **A selected tab that is removed** hands over to the first enabled one. `onValueChange` hears it with a new reason, `item-removed`, and can `cancel()` it.
  - **A `value` of the app's** stays as it is: the first enabled tab takes the Tab key until the app gives another.
- 6f8c6fc: **Breaking:** `CopyButton` is gone, and `useCopy` from `@jobber-space/components/copy` does its work for a copy button of the app's own.
  
  - **`const { copied, copy } = useCopy({ onCopy, onError, copiedMessage })`:** `copy(text)` puts a text on the clipboard, `copied` is true for two seconds, and a screen reader hears "Copied" (`copiedMessage`). The button, its icons, its texts and its tooltip are the app's.
  - **A text the server gives on the press** is passed as its promise, `onClick={() => copy(createLink())}`: Safari takes it, and the Button is pending meanwhile.
  - **A failure without `onError`** is reported as uncaught; CopyButton kept it silent.
  - **In place of `<CopyButton text={text} aria-label="Copy the email" />`:** `<Button variant="ghost" tone="neutral" size="sm" aria-label="Copy the email" onClick={() => copy(text)}>` with an icon that goes by `copied`. The playground's Button page has one with a text and one with an icon and a tooltip.
  - **An app's CSS** on `[data-slot='copy-button']`, `[data-slot='copy-button-icon']` and `[data-copied]` finds nothing now, and `copyButton` in `Variants` goes.
- 0d232bd: **Breaking:** every part takes its variants from the app alone, in a list by `data-slot`, and a value the app doesn't name is a type error (README, "A look of your own"). `codemod/variants.mjs` does most of the move (README, "Moving to variants by slot").
  
  - **An app on the theme** adds `interface Variants extends ThemeVariants {}`.
  - **`checkVariants`** (`/check-variants`) holds an app's list to its CSS, in a test: a value with no rule, and a rule for a value nobody can write. `plain` in the list names a value that is the slot's own look and has no rule.
  - **Four axes for a look:** `variant`, `tone`, `size` and `layout`. `kind` of a table's cells, `surface`, `underline`, `focus`, `effect` and `highlight` are `variant`; `align` of a Card and a Message, `orientation` of a Field and a DataList, `controls`, `overflow` and `placement` are `layout`; `weight` of a DiagramEdge is `size`. The attributes in CSS go by the same names.
  - **Tones by part:** a part's own `tone` list replaces the one for every part, on any part that takes a tone.
  - **The look without a value has no name:** `size="md"`, `variant="outline"` of a Card and the like are gone.
  - **No look, so props of their own:** `compact` of an AudioPlayer, in place of `size`, and any length for `maxHeight` of a CodeBlockContent.
  - **Gone:** `rounded` of Button and ButtonSkeleton and `radius` of IconTile (a `className`), and the `<name>Variants` lists of looks (`themeVariants`, from `/variants`).

## 0.0.27

### Patch Changes

- a60e91c: A day chosen in a `DateTimePicker` (`DateTimeField` in a form) no longer fills in a time typed half: `09:––` stays as it is, refused, and the form isn't sent until the time is whole or Clear empties it. The day used to put `defaultTime` (`00:00`) or the time set before over it, and Enter in the day's field sent that time before the person saw it. An empty time still gets `defaultTime` with its first day.

## 0.0.26

### Patch Changes

- a84e833: Enter in a `DateTimePicker`'s time typed half (`DateTimeField` in a form) refuses it, as leaving the time does: "Type the whole time, for example 09:30." shows and the form isn't sent. The form used to be sent without the time the person saw, or with the one it had before, and said nothing.

## 0.0.25

### Patch Changes

- 20b3fc0: Stepper: the focus isn't lost as a step changes. When the step takes away what had it (the field Enter was pressed in, a Next that isn't on the last step), the new step's panel takes it, so a screen reader says the step's title and Tab goes on to its first field. A field with `autoFocus` takes it instead, and focus put elsewhere stays there. A `StepperPanel` has `tabIndex={-1}` for it, and no outline.

## 0.0.24

No changes in this release.

## 0.0.23

No changes in this release.

## 0.0.22

### Patch Changes

- 7327f0c: Clear in the calendar of `DatePicker`, `DateRangePicker` and `DateTimePicker` (`DateField` and `DateTimeField` in a form) takes away the reason a typed date was refused together with its text. The reason used to stay under the empty field, and the form was not sent, until the focus left the field.
- 18d3fd9: A form's `reset` empties a calling code typed half (`+99`) in a `PhoneField`, also when the field's value stays as it was: the text used to stay in the box while its error went, so the form could be sent without the number the person saw. A `PhoneInput` left with a wrong number is no longer marked invalid once it gets another `value` from the app, a form's `reset` included, and `onInvalidChange` says so.
- a8ffdde: Backspace in the hour, the minutes or AM/PM of a `DateTimePicker` (`DateTimeField` in a form) empties that part when there is a day too, where it used to do nothing: the time is refused once the focus leaves it, and the value keeps the time it had until there is a whole one. With no day yet, a time with a part emptied no longer waits for one. A value the app sets to `null`, and a form's `reset`, now empty the typed time as well. A control of your own that holds what is no value can do the same with `useControlResets(field)`, a new hook of `@jobber-space/form/use-form`.
- bf08d1c: `DateTimePicker` (`DateTimeField` in a form) refuses a time typed half: "Type the whole time, for example 09:30." shows once the focus leaves the time, and a form isn't sent until the time is whole or empty. Clear in its calendar empties the time together with the day, also a time typed before any day and one typed half, which used to stay in the box.

## 0.0.21

No changes in this release.

## 0.0.20

### Patch Changes

- ed8286e: `DatePicker`, `DateRangePicker`, `DateTimePicker`, `DateField` and `DateTimeField` take `chooseText`, the calendar button's name for a screen reader in the app's language: ``chooseText={(date) => (date ? `Datum wählen, ${date}` : 'Datum wählen')}``. The popup is named by it too. English stays the default.

## 0.0.19

### Patch Changes

- 6617a33: Dependencies updated: `libphonenumber-js` ^1.13.19 (components), Tiptap ^3.35.3 (editor), `@babel/parser` ^8.1.9 (i18n).

## 0.0.18

### Patch Changes

- ba92fd1: A part drawn by another keeps its own `data-slot`, and with it its look: `<PopoverTrigger render={<Badge />}>`,
  `<LinkOverlay render={<Row />}>`. Until now the trigger's slot took its place. So do Avatar and its parts, Badge, Card's
  parts (Card did already), IconTile, Message's parts, ProgressRing, RowList's parts, Status, StatusIndicator and TableRow.
  
  - A `data-slot` passed to one of these gives way to its own, as Button's does: name an element of your own by another
    attribute or a class.
  - A SortableItem carries `data-sortable-item`, and its outline while it is moved, its faintness and its shadow while it is
    dragged go by it, no longer by the slot: drawn as a Card or a Row, it shows them too.

## 0.0.17

### Patch Changes

- 689f878: SidebarBrand drawn by a trigger (`<MenuTrigger render={<SidebarBrand … />}>`) keeps its own `data-slot`, `sidebar-brand`,
  and with it its look: until now a menu's or a popover's trigger wrote its slot in its place. A `data-slot` passed to it
  gives way too, as Button's does.
  
  AudioPlayer's sound button is square again, 36px and not 48, and its icon takes the hover colour, as the skips' do.

## 0.0.16

### Patch Changes

- 3e8d590: AlertClose moves focus on to what comes after the alert whenever the alert goes, after a promise of `onClick` too: until
  now an alert hidden once the promise had settled dropped focus to the top of the page.
  
  ImageViewer's thumbnails each have an `id` of their own, or the one they are given. A page with several no longer warns of
  a hydration mismatch when React pauses among them.

## 0.0.15

### Patch Changes

- e98b48f: **Breaking:** an app's theme is its own CSS. The theme's configuration and the bridge to Tailwind leave the kit; `styles.css`, `foundation.css` and `theme/<component>.css` stay and draw the same. The README, "Moving the theme's configuration to CSS", has each step, and what to copy **before** the update, while the old version can still write it.
  
  - Gone: `@jobber-space/components/theme` with `defineTheme`, `parseTheme`, `themeToCss`, `themeToStyle`, `generateColors`, `defaultSeeds`, `contrast`, `colorTokens`, `componentTokens` and `readTokens`; the command `jobber-theme`; `tailwind.css`, `bridge.css` and `codemod/cn.config.mjs`; the optional peer dependency on `tailwindcss`.
  - `theme.config.ts` becomes CSS variables: `.theme/theme.css`, as `jobber-theme` last wrote it, is that file.
  - On Tailwind, import `styles.css` in place of `tailwind.css`, and name the tokens in an `@theme inline reference` of your own: the old `bridge.css`, copied, is that file. In that form a utility reads its variable on the element, so it follows the nearest `[data-color-scheme]`. A utility left without its key builds nothing, with no error.
  - `cn build --config` takes a config of the app's own, with the names of its size tokens: the last `.theme/cn.config.mjs`, copied, is that file.
  - `colorScheme` and `viewportThemeColor` come from `@jobber-space/components/color-scheme`, unchanged. Two more come from it under new names: `ThemeColorSync` is `BrowserBarColor`, and `themeColors.page` is `kitPageColors`, the pair itself. `viewportThemeColor` takes an app's own pair of page colours, whose type is `SchemeColors`.
  - An app that computes colours at run time takes that code over: `src/theme` of 0.0.14 is the last with it.

## 0.0.14

### Patch Changes

- 2dc2192: Autocomplete, Combobox, DateInput, DatePicker, DateRangePicker, DateTimePicker, Field, Input, InputGroup, NumberInput, OTPInput, PasswordInput, PhoneInput, SegmentedControl, Select and TimeInput carry no look of their own: an app can write it on `required.css` alone and name its variants in `Variants`, as for Button. An app on `styles.css` or `tailwind.css` looks the same.
  
  - Each writes a size, a surface or an orientation only when it is given one: CSS of your own that selected a default, such as `[data-slot='input'][data-size='md']`, `[data-slot='input-group'][data-surface='page']` or `[data-slot='field'][data-orientation='vertical']`, must allow for a part without the attribute.
  - The icons a field draws itself are no `<svg>` now but an empty element with a slot, drawn as a mask by the theme: `select-item-indicator-icon`, `select-clear-icon`, `select-search-icon`, `combobox-trigger-icon`, `combobox-clear-icon`, `combobox-chip-remove-icon`, `combobox-item-indicator-icon`, `autocomplete-trigger-icon`, `autocomplete-clear-icon`, `date-picker-trigger-icon`, `date-picker-preset-icon`, `date-range-picker-button-icon`, `number-input-decrement-icon`, `number-input-increment-icon`, `password-input-toggle-icon`, `otp-input-separator-icon`, and `select-icon` itself. CSS that reached them as `svg` selects the slot; children still take their place. PhoneInput's `phone-input-globe` and `phone-input-chevron` are `phone-input-globe-icon` and `phone-input-chevron-icon`.
  - The buttons of the date pickers (`date-picker-clear`, `date-range-picker-button`, `date-range-picker-apply`, `date-range-picker-cancel`) write no `data-variant` and no `data-tone`, and Apply and Cancel are no longer `[data-slot='button']`: select them by their slots. DateRangePickerApply and DateRangePickerCancel take no `variant`, `tone`, `size` or `loading`.
  - What the fields need to work without the theme is in `required.css`, which `foundation.css`, `styles.css` and `tailwind.css` bring along.
- 57b66c9: The form's fields and the editor carry no look of their own, nor does any component now: `form.css` and `editor.css` are an optional theme, and an app can write the look on `@jobber-space/form/required.css` and `@jobber-space/editor/required.css`, new, beside the components'. An app on the kit's theme looks the same.
  
  - **Breaking:** the typography of a text in the editor and in `TextView` is in `editor.css`, no longer in `styles.css`, `tailwind.css` or `foundation.css`: a page that shows a `TextView` imports `@jobber-space/editor/editor.css`. The `prose-article` class is where it was.
  - The editor's buttons are no longer a Button, and have slots of their own in place of `button`: `text-editor-link-apply`, `text-editor-link-cancel`, `text-editor-link-remove`, `text-editor-link-edit`, `text-editor-link-unlink`, `text-editor-embed-insert`, `text-editor-embed-cancel`, and `text-editor-media-tool`, told by `data-action`, in place of `[data-editor-part='media-tool']`.
  - The editor's icons are empty `text-editor-icon` slots told by `data-icon`, which the CSS draws, no longer an `svg`. So is `scroll-area-scroll-to-end-icon`, and the packages no longer depend on `lucide-react`: an app that imports it has it in its own dependencies.
  - The editor writes `data-size` only when it is given a `size`. A SwitchField writes no `data-orientation`: it is `[data-form-part='switch']`.
  - The answer of `DiscardChangesDialog` that throws the changes away is told by `data-discard`, not by `data-tone='danger'`.
  - `codemod/defaults.mjs` moves an app's selectors that picked a part of the kit by a default it no longer writes, and lists what a person should look at (README, "Moving to parts with no look").
- b913a76: A component's file in the theme (`theme/<component>.css`) now holds its share of the looks it has in common with others: the buttons', the fields', the popups' and their lists', the focus ring and the tap area. `theme/copy-button.css` no longer needs `theme/button.css` beside it, and `foundation.css` brings those looks as classes alone (`focus-ring`, `tap-target`, `control`, `popup-surface`, `list-row`…). Input has a file now, `theme/input.css`. An app on `styles.css` or `tailwind.css` looks the same.
  
  - An app that takes the theme by part and draws a part itself no longer gets the kit's focus outline, tap area, or a field's, a popup's and a list's look on it from `foundation.css`: give the element the class, or a look of its own.
- 5915807: Button, ToggleGroup and Drawer carry no look of their own: an app can take the kit's theme by part (`foundation.css`, `theme/<component>.css`) or write its own on `required.css` alone, and name its variants in `Variants` (`@jobber-space/components/variants`), which replace the theme's. An app on `styles.css` or `tailwind.css` looks the same.
  
  - A Button given no `variant`, `tone`, `size` or `rounded` writes no `data-*` for it: CSS of your own that selected `[data-variant='solid']`, `[data-tone='primary']` or `[data-size='md']` must allow for a button without them.
  - `ToggleGroup`'s `variant` no longer decides whether a choice can be taken back: a `separate` group of one choice needs `deselectable` for that. `multiple` groups are as before.
  - `DrawerCloseButton` is no longer a Button: its slot is `drawer-close-button`, it takes no `variant`, `tone` or `size`, and children replace its ×.
- 95a924c: Alert, Avatar, Badge, Card, Chip, CodeBlock, CommandTrigger, DataList, Empty, IconTile, Message, Meter, Progress, ProgressRing, RowList, Skeleton and Status carry no look of their own: an app can write it on `required.css` alone and name its variants in `Variants`, as for Button. An app on `styles.css` or `tailwind.css` looks the same.
  
  - Each writes a variant, a tone, a size, a side or a layout only when it is given one: CSS of your own that selected a default, such as `[data-slot='card'][data-variant='outline']`, `[data-slot='badge'][data-size='sm']` or `[data-slot='progress'][data-tone='primary']`, must allow for a part without the attribute.
  - ProgressRing's line is the CSS's: a size of an app's own can set its thickness, `--ui-progress-ring-line`, beside `--ui-progress-ring-size`. Its arcs need `required.css`, which `foundation.css`, `styles.css` and `tailwind.css` bring along.
- 2f07d37: Accordion, Breadcrumb, Calendar, Carousel, the charts, Checkbox, Contents, Diagram, LinkOverlay, NavigationMenu, Pagination, Radio, ScrollFade, Sidebar, Sortable, Table, Tabs, TextLink and Tree carry no look of their own: an app can write it on `required.css` alone and name its variants in `Variants`, as for Button. An app on `styles.css` or `tailwind.css` looks the same.
  
  - Each writes a variant, a size, a tone, a layout or a highlight only when it is given one: CSS of your own that selected a default, such as `[data-slot='tabs-tab'][data-variant='segmented']`, `[data-slot='table'][data-size='md']`, `[data-slot='carousel'][data-controls='below']`, `[data-slot='sidebar'][data-variant='floating']` or `[data-slot='text-link'][data-underline='always']`, must allow for a part without the attribute.
  - The icons these parts draw themselves are empty `*-icon` slots the CSS draws, no longer an `<svg>`: `accordion-icon`, `breadcrumb-separator-icon`, `calendar-next-icon`, `carousel-next-icon`, `pagination-next-icon`, `sidebar-nav-indicator-icon`, `sortable-handle-icon`, `tree-indicator-icon`, `diagram-zoom-icon` and the like, and `checkbox-check`, `checkbox-dash` and `navigation-menu-chevron`. CSS of your own that reached them by `svg` goes by the slot. Children still take an icon's place.
  - **Breaking:** `SidebarTrigger` is a button of its own, `data-slot="sidebar-trigger"`, not a `Button`: it takes no `variant`, `tone`, `size` or other prop of Button's, and CSS that reached it by `[data-slot='button']` goes by `sidebar-trigger`. In the theme it still reads the `--button-*` variables.
  - An empty `Radio` with `variant="tile"` holds a `radio-indicator`, which the theme hides.
  - A chart's plot says what it draws, `data-frame="lines"` or `"columns"`, where `data-frame` was empty.
  - Where a chart's marks stand, how a diagram's canvas works and what scrolls moved to `required.css`, which `foundation.css`, `styles.css` and `tailwind.css` bring along.
- 9e035c4: ActionBar, AlertClose, AlertDialog, AudioPlayer, ColorPicker, CopyButton, Dialog, ImageViewer, Menu, Popover, Spinner, Toast, Tooltip and Tour carry no look of their own: an app can write it on `required.css` alone and name its variants in `Variants`, as for Button. An app on `styles.css` or `tailwind.css` looks the same.
  
  - The buttons these parts draw themselves are no longer a Button, and have slots of their own in place of `button`: `action-bar-clear`, `alert-close`, `audio-player-speed`, `audio-player-mute`, `dialog-close-button`, `popover-close-button`, `image-viewer-close`, `tour-skip`, `tour-back`, `tour-next`. CSS of your own that reached them by `[data-slot='button']`, by `data-variant`, `data-tone` or `data-size`, or by `data-action-bar-clear`, must name the slot.
  - `DialogCloseButton`, `PopoverCloseButton` and `ActionBarClear` take no `variant`, `tone`, `size`, `rounded` or `loading`, and don't wait for a promise; `AlertClose`, `TourSkip`, `TourBack` and `TourNext` still wait for one, and take no `variant`, `tone`, `size` or `rounded`. For a Button in such a place use the part with `render`, `<DialogClose render={<Button variant="outline" />}>`.
  - Dialog, AlertDialog with its answers, AudioPlayer and CopyButton write a variant, a tone or a size only when given one: CSS of your own that selected a default, such as `[data-slot='dialog-content'][data-size='md']`, must allow for a part without the attribute.
  - CopyButton has variants of its own, `copyButtonVariants`: an app that names Button's variants in `Variants` names CopyButton's under `copyButton` too.
  - Their icons are empty `*-icon` slots which the theme draws as masks, no longer an `svg`: CSS of your own for `[data-slot='dialog-close-button'] svg` or a `.lucide-*` class must name the slot, `dialog-close-icon`. Children replace the icon in `AlertClose`, `DialogCloseButton`, `PopoverCloseButton`, `ActionBarClear` and `CopyButton`. `ToastIcon` is a `span`.
  - `Spinner` is an empty `svg` drawn by the CSS: it takes an `svg`'s props, and no longer lucide's `size`, `strokeWidth` or `absoluteStrokeWidth`.
- 2eb9cf5: `Stepper` (`@jobber-space/components/stepper`): a task taken a step at a time, a checkout or a setup, on ui-sdk's stepper. The steps stand in a row or a column, each with its number and a check once done, over the current one's panel; `StepperPrevious` and `StepperNext` move between them, `onValueChange` can refuse a step, and `createStepperController()` moves it from outside. Its variables are `--stepper-*`. ui-sdk goes to 0.1.0-beta.26.
- 804d901: **Breaking:** an app names its own tones and sizes in one place, `Variants`, and writes their look in its CSS. `ThemeExtensions` is gone, and so are `tones` and `sizes` of `defineTheme` and `tones` of a stored theme.
  
  - `defineTheme` fails on `tones` and `sizes`; `parseTheme` reports `tones` and leaves it out. An own size is a rule on its `data-size` that sets the family's `--ui-*` variables, an own tone a rule on its `data-tone` that sets the nine `--tone-*` colours, which `generateColors(color)` computes as the primary role's (README, "Sizes and tones of an app's own"). To carry over what a config had, copy the `[data-tone]` and `[data-size]` rules of the last `.theme/theme.css`.
  - In place of `ThemeExtensions { tone: 'premium'; buttonSize: '2xl' }`: `Variants { tone: ThemeVariants['tone'] | 'premium'; button: { size: ThemeVariants['button']['size'] | '2xl' } }`. The fields' one `inputSize` is a key for each field.
  - `jobber-theme` writes no `theme.d.ts`: take it out of the `include` of `tsconfig.json` and delete the old file.
  - `generateColors` gives no `tones`, and the types `ThemeExtensions`, `ThemeSizes`, `SizeFamilyName`, `SizeProperty` and `ToneColorName` are gone.

## 0.0.13

### Patch Changes

- b83be45: Checkbox, Radio, Switch, Slider, Chip, Toggle, Tabs and SegmentedControl can be set from outside, as Button, Badge, Card
  and the fields are. Nothing looks different until an app sets something.
  
  - **Component tokens.** `--checkbox-*`, `--radio-*`, `--switch-*`, `--slider-*`, `--chip-*`, `--toggle-*`, `--tabs-*` and
    `--segmented-control-*` set sizes, corners, borders, type and colours, on the page or on any part of it. What is chosen
    (checked, pressed, the open tab) is `selected`: `--checkbox-selected-bg`, `--chip-selected-bg-hover`. The README has the
    table, `componentTokens` every name with its default.
  - **One segmented look.** `--segmented-control-*` sets the track and the raised segment of a SegmentedControl, of segmented
    Tabs and of a segmented ToggleGroup alike; their sizes stay each one's own.
  - **Sizes of an app's own** for Chip, Tabs and SegmentedControl: `chipSize`, `tabsSize` and `segmentedControlSize` in
    `ThemeExtensions`.
  - A Switch's knob slides as far as the track leaves it, so a wider switch needs `--switch-width` alone.
  - `componentTokens` also lists `--chart-axis-y-width`, `--chart-line-width` and `--scroll-fade-size`, which apps could set
    already.
- c8f156d: Button, Badge, Card and every field can be set from outside, and an app can add tones and sizes of its own. Nothing looks
  different until an app sets something.
  
  - **Component tokens.** `--button-*`, `--badge-*`, `--card-*` and `--input-*` (Input, Select, Combobox, DatePicker and the
    other fields alike) set the height, padding, gap, corners, border, type, shadow and colours, for one size
    (`--button-height-sm`), for every size (`--button-height`) or for a variant (`--button-outline-bg-hover`), on the page
    or on any part of it. `componentTokens` in `@jobber-space/components/theme` lists every one with its default; the README
    has the table.
  - **Tones of an app's own.** `data-tone` gives an element its `--tone-*` colours again and every component that takes a tone
    reads them, so `tones: { premium: '#7c3aed' }` in a theme (`parseTheme`, `themeToCss`, `generateColors`) works in all of
    them.
  - **Sizes of an app's own.** A rule on `[data-size='2xl']` sets the variables a family reads (`--ui-button-height` …).
  - `ThemeExtensions`, an interface an app extends, adds both to the `tone` and `size` props' types.
  - Buttons that aren't a Button (a dialog's answers, a picker's clear button, CopyButton, a carousel's arrows) and the
    skeletons follow the same variables. A square button is as wide as it is high: it reads `--height-control-*`, no longer
    `--size-control-*`.
  - The private `--ui-control-h` is `--ui-input-height`, `--ui-card-p` is `--ui-card-padding` and `--ui-card-r` is
    `--ui-card-radius`.
- 1e24899: The codemod to the CSS looks (`codemod/css.mjs`) takes `tv` and `VariantProps` from `tailwind-variants/lite`, the build
  the kit's own was: an app already moved to `tailwind-variants` changes the import by hand. It renames `data-appearance`
  only on Radio and RowList, which wrote it, and leaves an app's own. It now lists what breaks with no type error: a shared
  look under a variant (`max-md:scroll-fade-x`), a theme variable under its old Tailwind name
  (`var(--background-color-surface)`), a colour utility that takes a component's hover and pressed colours away, and
  SidebarBrand's frame and mark. The README says what to write instead, and lists `scroll-fade-x` and `scroll-fade-y` among
  the shared looks.
- 6d95d0b: Table, RowList, DataList, Pagination, Breadcrumb and Sidebar can be set from outside, as the controls and the popups are.
  Nothing looks different until an app sets something, but for a plain `<td>` in a dense table (`size="sm"`): it takes the
  dense type, as a `TableCell` does.
  
  - **Tables and lists.** `--table-*` sets a frame, the head, the rows by size (`--table-row-height-sm`), hover and selection,
    and what a cell holds (`--table-name-*`, `--table-meta-*`, `--table-fact-*`); `--row-*` a RowList's rows and their title
    and facts; `--data-list-*` the gaps and the type by size.
  - **Navigation.** `--sidebar-*` sets the panel, `--sidebar-item-*` its items (`--sidebar-item-height`,
    `--sidebar-item-selected-bg`), `--sidebar-inset-*` the page beside it; `--pagination-*` and `--breadcrumb-*` theirs. The
    folded sidebar's flyout is a popup: it takes `--popup-*` and `--popup-item-*`.
  - **Sizes of an app's own** for Table and DataList: `tableSize` and `dataListSize` in `ThemeExtensions`.
  - `-padding-block` joins the words a variable's name ends with: the room over and under, where the sides have their own.
- 20e6755: A Button, Chip, Toggle, segmented tab or SegmentedControl's item with an icon, text and one more part
  (`<ListFilterIcon /> Filters <Badge>3</Badge>`) has the same gap between all of them: the one before the part was 4px
  wider in a Button. An element of an app's own after the text gets the same with a `data-slot` on it. A button whose label
  hides on a phone is square by itself, so a smaller padding there (`max-sm:px-2.5`) goes. The codemod to the CSS looks no
  longer lists `scrollbar-none` under a variant, which Tailwind has too, nor a SidebarBrand's `mark` already `size-full`.
- bf96423: An icon beside the text of a Chip, a segmented tab, a SegmentedControl's item or a Toggle has the same room at its side
  as above and below it, as in a Button: it stands 2 to 5px closer to the edge, the gap to the text stays as it was, and
  the part is as much narrower. The options of a RadioGroup and a CheckboxGroup, plain `<label>`s, take presses in the gap
  between them too, where a click did nothing. A Diagram's controls and node toolbar round their buttons as a Toolbar does
  (4px in the default theme, 6px before).
- 9b4995d: Icons and nested corners sit where the eye expects them. An icon beside a Button's text has the same room at its side as
  above and below it: it stands 4px closer to the edge, on either side, and the gap to the text stays as it was, so a
  button with an icon is 4px narrower. `--card-inner-radius` is at least half of the card's radius: it was 0 at every
  padding of the default theme, so what used it was square. A Toolbar's buttons, toggles, links and inputs round
  concentrically with its frame (4px in the default theme, 6px before).
- e7b6efa: Select, Combobox, Autocomplete, Menu, Command, Popover, HoverCard, Tour, Dialog, AlertDialog, Drawer and Tooltip can be
  set from outside, as the controls are. Nothing looks different until an app sets something.
  
  - **One panel, one kind of row.** `--popup-*` sets the surface of every popup opened at a trigger, `--popup-item-*` the rows
    of every list: size, type, corners, icons, the highlighted row (`--popup-item-bg-hover`) and the chosen one
    (`--popup-item-selected-bg`, `-text`, `-icon`).
  - **Dialogs:** `--dialog-*` sets a Dialog and an AlertDialog: width by size (`--dialog-width-lg`), padding, the gap between
    its parts, corners, border, shadow, colours and the type of its title. `--drawer-*`, `--popover-*`, `--sheet-*`,
    `--tooltip-*` and `--command-*` set theirs.
  - **A width of an app's own** for Dialog: `dialogSize` in `ThemeExtensions`, and a rule that sets `--ui-dialog-width`.
  - The line between two groups of a list reaches the popup's edges whatever `--popup-padding` and `--density` are.
- ca595ae: The rest of the components can be set from outside, as the controls, the popups and the tables are, so every component now
  has its variables. Nothing looks different until an app sets something.
  
  - **Dates.** `--calendar-*` sets a day's size by `size` (`--calendar-day-size-sm`), its corners and colours
    (`--calendar-day-selected-bg`, `--calendar-range-bg`), the weekdays, the month's name and the buttons;
    `--date-input-*` a typed date's parts. The presets beside a range's months are a popup's rows (`--popup-item-*`).
  - **Charts and Diagram.** `--chart-*` sets the type, the grid and the marks (`--chart-height`, `--chart-column-radius`,
    `--chart-bar-track-size`), `--diagram-*` the grid, the ports, the edges and the minimap.
  - **Media.** AudioPlayer, Carousel, ImageViewer, ImageCropper, ColorPicker, FileDropzone and Avatar.
  - **Feedback.** Alert, Toast, Empty, Status, Progress, Meter, ProgressRing, Message, Skeleton and Spinner.
  - **Structure and navigation.** Toolbar, NavigationMenu, Menubar, ActionBar, Tree, Accordion, Contents, Field, CodeBlock,
    IconTile, Kbd, ChoiceCard and the small ones.
  - **Sizes of an app's own** for Avatar, Calendar, IconTile, ProgressRing and Status: `avatarSize`, `calendarSize`,
    `iconTileSize`, `progressRingSize` and `statusSize` in `ThemeExtensions`.
  - **What else follows a family now.** A date's and a code's boxes take `--input-*` (an OTP's border, fill and text), an
    ImageCropper's zoom `--slider-*`, a Diagram's controls `--toolbar-*`, a date picker's error `--field-error-*`.
  - A calendar's own `--cell-size`, never documented, is `--ui-calendar-day-size`: an app that set it sets
    `--calendar-day-size`.
- 98f32f1: Lengths the components share are tokens, and a component's own variable falls back to them: `--gap-control-xs`, `-sm`
  and `-md` (4, 6 and 8px) between an icon and the text of a control, and `--padding-surface-2xs` to `-xl` (4 to 24px, by
  `--density`) inside a card, a popup, a dialog and the other surfaces. New variables of a component's own: `--button-gap`,
  `--chip-gap`, `--tabs-tab-gap`, `--segmented-control-item-gap` and `--toggle-gap`. Tailwind has the tokens as utilities
  (`gap-control-md`, `p-surface-lg`, `-mx-control-icon`). Nothing looks different with the default theme. A surface's
  padding now follows `--density` where the controls' sizes already did: on the page or on an element with
  `data-color-scheme`, no longer on any other element.
- 009c283: An app's look is one file, `theme.config.ts`, and a command, `jobber-theme`, that an app runs in `predev` and `prebuild`
  (README, "An app's own theme"). `defineTheme` takes:
  
  - the seeds, the colours by hand, roundness, density, and `tones` of the app's own;
  - `scales`, the kit's shared steps (`'height-control-md'`, `'radius-lg'`, the type, the shadows, the motion);
  - `components`, the components' variables (`'button-radius'`, `'card-bg': { light, dark }`);
  - `sizes` the kit doesn't have (`button: { '2xl': { height: '3.5rem' } }`);
  - `tokens` of the app's own, with their Tailwind utilities (`'color-promo': { light, dark }`).
  
  The command writes the CSS the app imports, the types of its `tone` and `size`, so `declare module` by hand isn't needed,
  and a config for `cn`. A wrong name or value fails it, with the path. It takes the place of `--seed-brand` in an app's
  CSS, which does nothing since the colours are computed in JavaScript. Nothing changes for an app without the file.
  
  `themeToCss` and `themeToStyle` take the app's theme as `base`. Without it, a tenant's colour equal to the kit's default
  was left out, and an app with colours of its own showed those instead.
- 0f2ca8e: Sidebar: its drawer on a phone has its padding (12px, or `--sidebar-padding`). It had none: the menu's items stood at the
  drawer's very edge.

## 0.0.12

### Patch Changes

- c557bfa: ActionBar takes `open`, `onOpenChange(open, { reason })` and `onOpenChangeComplete`: it rises into place when opened and fades out before it leaves the page. Its × (`ActionBarClear`) and Escape inside the bar ask to close (`clear-press`, `escape-key`), and focus inside a leaving bar goes back where it came from. It is our own primitive now (`actionBar`, action-bar.primitive.ts). Breaking: `ActionBarActions` is gone (the buttons are the bar's own children, with a vertical `Separator` between groups), `ActionBarCount` is `ActionBarLabel` (`data-slot="action-bar-label"`), and a bar without `open` stays closed.
- 5ed44e3: AlertSkeleton: an alert's place while it loads, one block with the alert's padding and corners, as tall as an alert of `lines` lines and a title's if `titled`.
- 26d99fa: The kit's parts no longer need Tailwind's reset: `styles/base.css` gives each part (`data-slot`) what preflight did, its
  box sizing, no browser margin, padding or border, and the text's font in a button. It styles the kit's parts alone,
  never the page's elements, and weighs nothing, so an app's own rules win. With Tailwind nothing changes.
- d2b539e: Button and IconButton draw their look from CSS in `@layer components` (`button.css`, `icon-button.css`, which
  `theme.css` brings), by `data-variant`, `data-tone` and `data-size` on the element, and add no classes of their own:
  a `className` reaches the element as it is, and an app's utilities sit above the kit's rules, no merging. Their
  colours come from the tone, so all six tones work in every variant (`success`, `warning`, `info` are new), and an
  app's own tone or variant is a rule in its CSS (`utilities/button.css`). `--button-radius` sets their corners.
  `buttonVariants` and `iconButtonVariants` list the axes' values; `ButtonVariant`, `IconButtonVariant` and
  `ButtonSize` are exported.
- 304f9c5: Calendar and CalendarSkeleton draw their look from CSS in `@layer components` (`theme.css` brings it), by `data-size`
  on the root and ui-sdk's day states, and add no classes of their own: a `className` reaches the element as it is. The
  kit's wrappers in a month take slots of their own (`calendar-months`, `calendar-caption`, `calendar-day-label` …), and
  a date picker's calendar keeps the same look under its own root. `calendarVariants` lists the sizes.
- 1b1ca3e: Chip, ChipGroup and ChoiceCard draw their looks from nested CSS in `@layer components` (`chip.css`,
  `choice-card.css`, imported by `theme.css`) instead of `tv` recipes, and look the same. A className passed to them is
  the app's alone, and wins by layer. ChipGroup writes `data-variant`, `data-tone` and `data-size` (defaults too) and its
  chips read the look from there, so its context goes; a Chip outside a group looks as the defaults. ChoiceCard's parts
  are ui-sdk's field's under slots of their own, `choice-card`, `choice-card-title` and `choice-card-description`
  (`field`, `field-label` and `field-description` before), so a Field's look doesn't reach them: an app's selector on
  those slots inside a card changes to them. `chipVariants` lists the axes' values; `chip/styles` is gone with the
  recipes.
- 085be9c: Checkbox, CheckboxGroup, Radio, RadioGroup and Switch draw their looks from nested CSS in
  `@layer components` (`checkbox.css`, `radio.css` …, imported by `theme.css`) instead of `tv`
  recipes, and look the same. A className passed to them is the app's alone, and wins by layer. The
  checkbox's tick and dash take the slots `checkbox-check` and `checkbox-dash`. Radio's axis is
  `radioVariants` (`@jobber-space/components/radio`); `radio/styles` is gone with the other recipes.
- 09295fc: `data-seed-scope` is gone: a scope is any element with `data-color-scheme`, as <html> is. The theme's tokens are
  declared on `:root, [data-color-scheme]`, and `data-color-scheme="light"` keeps an element light on a dark page, where
  `data-seed-scope="light"` did. `themeToCss` writes its block for `:root,\n[data-color-scheme]`, and a `themeToStyle`
  preview takes `data-color-scheme` with the same scheme. The `dark` variant leaves out a light scope inside a dark one,
  so `dark:` no longer applies inside a light preview on a dark page.
  
  In an app, search for `data-seed-scope`: `data-seed-scope="light"` becomes `data-color-scheme="light"`, a bare
  `data-seed-scope` beside `data-color-scheme` goes, and a CSS selector `[data-seed-scope]` becomes
  `[data-color-scheme]` (`:not([data-seed-scope='light'])` becomes `:not([data-color-scheme='light'])`).
- 8a8adee: Combobox, Autocomplete, Command and CommandTrigger draw their look from CSS in `@layer components` (`theme.css`
  brings it), and add no classes of their own: a `className` on any of their parts reaches the element as it is. A field
  with buttons over its end is `@utility overlay-group`, `overlay-input`, `overlay-trigger`, `overlay-clear` and
  `overlay-addon` (`utilities/control.css`), for an element of an app's own too. ComboboxInput, ComboboxChips and
  AutocompleteInput write `data-size`. CommandTrigger takes a slot of its own, `command-trigger`, no longer
  `dialog-trigger`, and writes `data-variant`. `comboboxVariants`, `autocompleteVariants` and `commandTriggerVariants`
  list the axes.
- 639234c: DateInput and TimeInput draw their look from CSS in `@layer components` (`theme.css` brings it), by `data-size` on the
  box and ui-sdk's states, and add no classes of their own: a `className` on the box or a segment reaches the element as
  it is. The box is a control group's frame (`@utility control-group`). `dateInputVariants` and `timeInputVariants` list
  the sizes.
- c4d560e: DatePicker holds the pieces DateRangePicker and DateTimePicker build on: `date-picker/picker` and `date-picker.core` are gone, and `DateErrorText` and `DateFieldError` come from `date-picker.tsx`. Nothing changes for an app.
- 66629c8: DatePicker, DateRangePicker and DateTimePicker draw their look from CSS in `@layer components` (`theme.css` brings
  it), by `data-size` on the field's box and ui-sdk's states, and add no classes of their own: a `className` on any of
  their parts reaches the element as it is. Their Clear button and DateRangePicker's one button are buttons by the
  button's contract (`--button-bg`, `--button-fg` …); that button's slot is `date-range-picker-button`. A DateRangePicker
  with presets lays them out beside the calendar by itself. `datePickerVariants`, `dateRangePickerVariants` and
  `dateTimePickerVariants` list the sizes.
- f4d18c0: Dialog, AlertDialog and Drawer are drawn by nested CSS on their slots (`dialog.css`, `alert-dialog.css`, `drawer.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer, and a dialog's and an alert dialog's `size` reaches the popup as `data-size`. A nested dialog's step back is `@utility nested-dialog-motion`. `dialogVariants` lists Dialog's sizes. ImageViewer's backdrop, popup and title and Command's title take slots of their own (`image-viewer-backdrop`, `image-viewer-content`, `image-viewer-title`, `command-title`), so a dialog's look doesn't reach them.
- 76e313a: ScrollArea, ScrollFade, Accordion, Collapsible, Tabs, Message and Tree draw their look from CSS in
  `@layer components` (`theme.css` brings it), by `data-*` attributes and ui-sdk's states, and add no classes of their
  own: a `className` reaches the element as it is. Tabs' list, tabs and indicator write the root's `data-variant` (and
  a tab its `data-size`), so tabs inside another's panel keep their own look. MessageBubble writes `data-tone` and
  `data-size`. CollapsibleTrigger keeps the `group` class an app's `group-data-open:` reads. `tabsVariants`,
  `messageVariants` and `scrollFadeVariants` list the axes' values.
- a8a9da5: Card, Empty, Progress, Meter, ProgressRing and CodeBlock draw their look from CSS in `@layer components`
  (`theme.css` brings it), by `data-*` attributes they write with their defaults, and add no classes of their own: a
  `className` reaches the element as it is. Progress, Meter, ProgressRing and CodeBlock colour by `data-tone` with the
  `--tone-*` colours. Card writes its `data-slot` over one passed in, so a Card that is another part's `render` keeps
  its look. `cardVariants`, `emptyVariants`, `progressVariants`, `meterVariants`, `progressRingVariants` and
  `codeBlockVariants` list the axes' values.
- e5af161: IconButton is gone: a `Button` with an `aria-label` and only an icon inside is the icon button, a square as tall as a text button of its size, by its CSS (`button.css`). A corner `StatusIndicator` beside the icon keeps it square, and so does the spinner while it is pending.
  
  - `@jobber-space/components` removes the `@jobber-space/components/icon-button` entry: `IconButton`, `IconButtonSkeleton`, `iconButtonVariants` and their types, `icon-button.css`, and the `icon-button` and `icon-button-skeleton` slots. `Button` takes `rounded` (`md`, the default, or `full`), as `data-rounded`; `ButtonSkeleton` takes `square` (`data-square`) and `rounded`; `buttonVariants` lists `rounded`, and `ButtonRounded` is exported. The kit's own icon buttons (the popups' ×, `AlertClose`, `ActionBarClear`, `SidebarTrigger`, the audio player's volume, the image viewer's close) are Buttons, ghost and neutral as before, and their props types are `ButtonProps`'s. A codemod moves an app: `node node_modules/@jobber-space/components/codemod/icon-button.mjs src` rewrites the imports to `/button`, `<IconButton>` to `<Button variant="ghost" tone="neutral">` where those weren't set (Button's own defaults are solid and primary) and `<IconButtonSkeleton>` to `<ButtonSkeleton square>`, keeping `rounded`, `size` and the rest, and lists IconButton passed as a value, a re-export and a selector on the `icon-button` slot (README, "Moving off IconButton").
  - `@jobber-space/editor`'s link popover and media tools are Buttons too.
  - `@jobber-space/oxlint-plugin` has `jobber-space/button-name`, in `recommended`: a `Button` with only an icon has an `aria-label`, which replaces IconButton's required one, and a `Button` with text has none, since its CSS would read the label as an icon button's.
- bdb25e2: Field (with FieldGroup, FieldContent, FieldLabel, FieldTitle, FieldControl, FieldDescription, FieldError, FieldErrors and
  FieldSkeleton), FieldSet with FieldLegend, and FileDropzone draw their looks from nested CSS in `@layer components`
  (`field.css`, `fieldset.css`, `file-dropzone.css`, imported by `theme.css`) instead of `tv` recipes, and look the same.
  A className passed to them is the app's alone, and wins by layer. Field's look follows its `data-orientation`
  (`vertical` by default, as before); several errors in FieldErrors are a `<ul>`, which the CSS draws as a list.
  `fieldVariants` lists the orientations; `field/styles` is gone with the recipes.
- c12395a: Input, Textarea and InputGroup draw their look from CSS in `@layer components` (`theme.css` brings it), by
  `data-size` and InputGroup's `data-surface`, and add no classes of their own: a `className` reaches the element as it
  is, and InputGroup's parts take the look from the group without a context. InputGroupInput's `data-slot` is
  `input-group-input` now, not Input's `input`, so a style for Input doesn't reach it: a selector of an app's on
  `[data-slot=input]` inside a group changes to it. The frames are utilities an app's own element can take too:
  `control`, `control-group`, `control-group-input`, `control-group-button` and `control-text`. `inputVariants` and
  `inputGroupVariants` list the axes' values.
- 1b37686: What writing the playground's examples turned up.
  
  - **`@jobber-space/components/date`**: `todayDate()`, `addDays(day, days)` and `formatDate(day, locale)`, on ISO dates and without a component, so a server component may use them. `date-picker` still exports `formatDate`.
  - **`Separator` is a `<span>`**, no longer a `<div>`, so it may stand in a `<p>` without breaking hydration. A `ref` typed as `HTMLDivElement` or a CSS rule on the `div` changes.
  - **`MenuCheckboxItem` needs no `value`**, and its props are `MenuCheckboxItemProps`.
  - **`InputGroupInput type="search"`** beside an `InputGroupButton` no longer shows the browser's clear button next to it.
  - **`Contents`** marks the last heading once the page is scrolled to its end, where a short last section never reached the line.
- 9e31388: Theme: every colour is computed in JavaScript, by `generateColors`, not by formulas in CSS.
  
  - `generateColors(theme)` (`@jobber-space/components/theme`) gives every colour of a theme, light and dark, by group
    (`colors.fill['bg-primary'].dark`), from one colour or a whole theme. A coloured role moves from its seed only as far
    as APCA's thresholds need, in the seed's own hue; a test holds every threshold `colorTokens` names for hundreds of
    random seeds. `themes/default.css` is its output for the kit's own seeds.
  - **Breaking:** the theme's colours can no longer be set in CSS alone. `--seed-brand`, `--seed-ok`, `--seed-bad`,
    `--seed-warn`, `--seed-info` and a tone's `--tone-seed` are gone, with the formulas that read them. An app with colours
    of its own writes them with `themeToCss(parseTheme(theme))`, which now writes every colour that differs from the
    kit's; a stored theme reads as before.
  - A theme takes a `neutral` seed, the hue of the greys, and `tones` of the app's own
    (`tones: { brand: '#e11d48' }`), for which `themeToCss` writes a `[data-tone='brand']` rule. A tone no rule defines
    looks neutral.
  - `themeToStyle` gives every colour of a scheme, so a `data-seed-scope` preview shows the theme whatever the page's.
  - `--bg-selection`, a new token: the text selection's tint and a table's selected cells in the editor.
  - Dark coloured text (`text-primary`, `text-danger` …) stops at Lc 75 where the formulas went on towards white: a little
    more of its colour, same contrast.
- 5bedefd: ui-sdk's parts are imported as `Headless` (`Headless.Tabs`), not `Sdk`: the name says what they are next to the kit's, behaviour without a look. Nothing the package exports changes.
- 4100485: The shortcuts of Dialog, AlertDialog, Drawer, Popover and Tooltip (`DialogShortcut` …) draw their key from `kbd.css`
  by ui-sdk's slots (`dialog-shortcut` …), as Kbd does, and add no classes of their own: a `className` reaches the
  element as it is. `kbd.styles.ts` goes.
- 3ec54c5: DataList, Table, Breadcrumb, Pagination, TextLink, SkipNav, Contents and Flag draw their look from CSS in
  `@layer components` (`theme.css` brings it), by `data-*` attributes they write with their defaults, and add no
  classes of their own: a `className` reaches the element as it is. TextLink, BreadcrumbLink and BreadcrumbEllipsis
  write their `data-slot` over one passed in, so as another part's `render` they keep their look. `dataListVariants`,
  `tableVariants` and `textLinkVariants` list the axes' values.
- 3cdb87e: Accordion and NavigationMenu take an explicit `undefined` in their props, as the other parts do (`disabled={busy || undefined}`, `container={undefined}`); `Value` is still inferred from `value`.
- f161279: Carousel, ImageViewer, ImageCropper, AudioPlayer, ColorPicker and CopyButton draw their looks from nested CSS in
  `@layer components` (`carousel.css`, `image-viewer.css`, `image-cropper.css`, `audio-player.css`, `color-picker.css`,
  `copy-button.css`, imported by `theme.css`) instead of `tv` recipes, and look the same. A className passed to them is
  the app's alone, and wins by layer. Their buttons are the button's look (`@utility button-look`) on their own slots,
  and AlertDialog's Cancel and action take `alert-dialog-cancel` and `alert-dialog-action`, no longer the button's
  classes. A carousel's `controls` and `effect` and an audio player's `size` and `appearance` reach the root as
  `data-*`, defaults too; `carouselVariants` and `audioPlayerVariants` list the values. An image viewer's thumbnail takes
  `image-viewer-trigger`, so a dialog's trigger look doesn't apply to it.
- 3b73e90: Menu and Menubar are drawn by nested CSS on their slots (`menu.css`, `menubar.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer. Their items are `@utility list-row`. A submenu's trigger has its own `data-slot`, `menu-submenu-trigger`, not ui-sdk's `menu-trigger`, which the menu's own trigger and a menubar's have too.
- 11602e6: NumberInput, PasswordInput and OTPInput draw their look from CSS in `@layer components` (`theme.css` brings it), by
  `data-size` (on NumberInputGroup and PasswordInput's root) and ui-sdk's states, and add no classes of their own: a
  `className` on any of their parts reaches the element as it is. PasswordInputToggle is a ghost icon button by the
  button's contract (`--button-bg`, `--button-fg` …), so an app recolours it the way it does a button.
  `numberInputVariants` and `passwordInputVariants` list the sizes.
- 7041642: Button, Separator, Avatar, Progress, Accordion and Tabs no longer stand on ui-sdk's kernel, so a page of them alone sends about 10 KB of script (gzipped, without React) instead of 36: the same parts, props, `data-*` attributes and roles, on native elements and a small store the parts share (`src/utils/store.ts`). Separator, Avatar and AvatarFallback are server components now, and AvatarImage a small client part. What changed for an app:
  
  - **Button** is smaller: `onClick(event)` takes the event alone (no second argument), `state` holds `disabled` and `pending` (no `error`: a rejected press is reported as uncaught), the `spinner` prop is gone (children that are a function of the state get none), and `render` is for a link alone, no longer another element made a button (`role`, Tab order, Enter and Space). `ButtonState` is exported. A Button inside a disabled `<fieldset>` is still disabled natively, but `state.disabled` no longer says so.
  - **AvatarImage** takes a required `alt` (`""` where a name beside the avatar already says who it is), and its image lies over the fallback from the server's markup on. Avatar's `onLoadingStatusChange` and AvatarFallback's `delay` are gone.
  - **Progress** has no `debug`; ProgressLabel names the bar unless the bar has an `aria-label` or `aria-labelledby` of its own.
  - **Accordion and Tabs** keep their controllers (`createAccordionController`, `createTabsController`) with the same methods, and their callbacks get `{ reason, event, cancel() }`. A part's state no longer holds an item's `index`; TabsIndicator has no `followHover`. Tabs without `value` or `defaultValue` select their first enabled tab once the page is interactive, not in the server's markup.
  - **Tooltip and Popover** are the browser's popover (`popover="manual"`, the top layer, in place), placed against their trigger by the kit's own code, with no ui-sdk part behind them: the same parts, `data-slot` values, state attributes (`data-open`, `data-side`, `data-starting-style`, …) and CSS variables (`--transform-origin`, `--available-height`, `--anchor-width`). A tooltip still waits 600 ms, opens at once after another (`data-instant`), one at a time, on keyboard focus and not on a tap, and a shared one takes `createTooltipController()` and its triggers' `payload`. A popover still moves focus in when pressed open and back to its trigger, closes on Escape, a press outside or focus leaving it, takes `initialFocus`, `finalFocus`, `anchor` (an element, a selector, a point, a box) and `keepMounted`, opens on hover with `openOnHover`, and `createPopoverController()` opens it from code. Gone: a popover's `modal`, `presentation` (no sheet on a phone), `dismissible` and `container`, a tooltip's `toggleable`; the callbacks' `details` hold `{ reason, event, cancel() }`. TooltipShortcut and PopoverShortcut stay, on ui-sdk's shortcut helpers alone. Tour, chart tooltips and HoverCard stay on ui-sdk. `styles.css` resets the browser's `[popover]` defaults for both, which ui-sdk's injected style used to do. PopoverHeader, PopoverFooter, PopoverTitle, PopoverDescription, PopoverArrow and TooltipArrow are server components: PopoverContent gives the title and the description their `id` as it opens, where they have none of their own, and TooltipArrow has no `data-open` and no state.
- 284e288: HoverCard, Toast, Tour and NavigationMenu are drawn by nested CSS on their slots (`hover-card.css`, `toast.css`, `tour.css`, `navigation-menu.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer. A NavigationMenu trigger's and link's `variant` reaches the element as `data-variant` (`default` written too), and `navigationMenuVariants` lists the values; the trigger's chevron is `navigation-menu-chevron`. A toast's icon carries its type as `data-type`, and a toast's cancel button takes its own slot, `toast-cancel`. The tour's highlight ring and its step's text take `tour-ring` and `tour-text`. The `group/toast` class on a toast is gone.
- c12a6aa: IconButton, Chip and ChipGroup carry slots of their own: `data-slot="icon-button"` instead of ui-sdk's `button`, and
  `chip` and `chip-group` instead of a toggle's, so a style by slot tells them from Button, Toggle and ToggleGroup. An app
  that selected them by `[data-slot=button]`, `[data-slot=toggle]` or `[data-slot=toggle-group]` selects the new names.
- 81de8f7: The fields are written in plain CSS (`docs/plain-css-proposal.md`, step 3): Input, Textarea, InputGroup, NumberInput,
  PasswordInput, PhoneInput, OTPInput, Field, FieldSet, Form, Checkbox, Radio and their groups, ChoiceCard, Switch,
  Slider, DateInput and TimeInput. Their files hold no `@apply`, and look and behave as before. A Switch in a
  left-to-right part of a right-to-left page now slides its thumb the right way. Nothing changes for an app.
- 65ae733: The popups are written in plain CSS (`docs/plain-css-proposal.md`, step 3): Select, Combobox, Autocomplete, Menu,
  Menubar, Popover, Tooltip, HoverCard, Dialog, AlertDialog, Drawer, Command and its trigger, DatePicker, DateRangePicker,
  DateTimePicker, Calendar, ColorPicker, NavigationMenu, Toast and Tour. Their files hold no `@apply`, and look and
  behave as before. A submenu's arrow in a left-to-right part of a right-to-left page now points the right way. Nothing
  changes for an app.
- fd48589: Every component is written in plain CSS now (`docs/plain-css-proposal.md`, step 3): the last 47 files, from Accordion to
  Tree, hold no `@apply`, and look and behave as before. The kit has its own `@keyframes spin` and `pulse`, so a Spinner, a
  Skeleton and a pending toast move whether or not the app uses Tailwind's. The sidebar folds at once for a reader who asks
  for less motion, as it was meant to. Nothing changes for an app.
- 7067258: Button, Badge, Alert, Status and IconTile are written in plain CSS (`docs/plain-css-proposal.md`, step 3): their
  files hold declarations and selectors, no `@apply`, and look and behave as before. The kit's buttons and badges take
  the keyboard's ring and the touch target from one rule each, in `focus-ring.css` and `tap-target.css`. Nothing changes
  for an app.
- d0dabbd: The entries that are no component (`theme`, `locale`, `preferences`, `shortcuts`, `async-options`, `primitive`,
  `diagram-layout`) move out of `src/components/` into folders of their own under `src/`, each with an exact entry in
  `exports`. The entries are unchanged: `@jobber-space/components/theme` and the others import as before, with the same
  names.
- e3a1804: A Popover or Tooltip that no trigger opened (`defaultOpen`, `open`, a controller) stands against its first trigger, which says it is open (`aria-expanded`, `data-open`) and closes it on the first press. With `defaultOpen` it closed by itself right after the page became interactive. A popover that another trigger of its controller takes over is placed again at once.
- 99e3177: Popover and Tooltip are drawn by nested CSS on their slots (`popover.css`, `tooltip.css`), with no classes of the kit on their elements: an app's `className` sits above them by layer. What popups and their lists share is now `@utility` an app can write as classes: `popup-surface`, `in-place-popup`, `anchored-motion`, `sheet-presentation`, `popup-arrow`, `list-row` and the rest (`styles/utilities/popup.css`, `list.css`). A tour's popup, title and description and a chart point's tooltip take slots of their own (`tour-content`, `tour-title`, `tour-description`, `chart-tooltip-content`).
- aab90ec: A component's files without React are named by what they hold: `<name>.primitive.ts` its primitive (`copy-button.primitive.ts`, `sidebar.primitive.ts`) and `<name>.preference.ts` its saved preference (`sidebar.preference.ts`, `theme/theme.preference.ts`), in place of `<name>.core.ts`; plain helpers by their content (`chart-scale.ts`, `date-range-picker-value.ts`, `discard-changes-link.ts`, `flag-store.ts`). Nothing changes for an app: the entries and what they export are the same.
- bc38d14: `@jobber-space/components/dev-agent` is gone: the kit is the interface, not its tooling. An app that wants ui-sdk's
  agent bridge in `next dev` builds it in its own `src/lib/dev-agent.ts` from `createAgent` and `agentTools` of
  `@ui-sdk/react/agent` (with `@ui-sdk/react` in its own dependencies, at the kit's version), and still injects that
  file from next.config.ts. `devAgentImportPatterns` now guards `@ui-sdk/*/agent` alone.
- 38a9c75: Select and PhoneInput draw their look from CSS in `@layer components` (`theme.css` brings it), on the control, popup
  and list utilities, and add no classes of their own: a `className` on any of their parts reaches the element as it is.
  SelectTrigger writes `data-size`, and SelectValue `data-none` while the null option ("All …") is chosen. PhoneInput's
  root, country button and country field take slots of their own (`phone-input`, `phone-input-country`,
  `phone-input-country-field`), no longer InputGroup's and Select's, so a style for a Select's trigger doesn't reach its
  country button. `selectVariants` and `phoneInputVariants` list the sizes.
- b33f7d3: The looks the components share (`popup-surface`, `list-row`, `control-text`, `focus-ring`, `tap-target` and the rest of
  the README's table) are plain classes in `@layer components` now, no longer Tailwind utilities, and `form.css` and
  `editor.css` are plain CSS too (`docs/plain-css-proposal.md`, step 4). The components, the fields and the editor look and
  behave as before, and the classes keep their names.
  
  What changes for an app that uses these classes on elements of its own:
  
  - **No variant.** `md:popup-surface` or `focus-visible:focus-ring` builds nothing: write the class without it
    (`focus-ring` shows only on keyboard focus by itself), or a rule of the app's own. Search for `:` before a look's name.
  - **No `@apply`.** `@apply focus-ring` is a build error, "Cannot apply unknown utility class": put the class on the
    element.
  - **A utility on the same element wins in every state.** `outline-none focus-ring` shows no ring any more, and `list-row
    bg-surface` no highlight: take that utility away. Search for `outline-none` beside `focus-ring`.
  - A class sorter (oxfmt, Prettier) takes them for classes it doesn't know and puts them first.
  
  `container`, `sidebar-glide` and the safe-area family (`pt-safe`, `pb-safe-4` …) stay Tailwind utilities, with variants
  and `@apply`, and the first two are classes as well, for an app without Tailwind.
  
  Take the three packages together: an older `editor.css` applies `prose-article` and doesn't build with these components.
- 2e122d8: Sidebar, ActionBar, Sortable and Form draw their looks from nested CSS in `@layer components` (`sidebar.css`,
  `action-bar.css`, `sortable.css`, `form.css`, imported by `theme.css`) instead of `tv` recipes, and look the same. A
  className passed to them is the app's alone, and wins by layer. The sidebar's `<nav>` carries its `variant` as
  `data-variant` (`floating` written too), its brand's mark and name take `sidebar-brand-mark`, `sidebar-brand-name` and
  `sidebar-brand-text`, and `sidebarVariants` lists the values. The `peer/sidebar`, `group/menu-button` and
  `group/menu-sub` classes are gone.
- d92f708: Skeleton and every skeleton of the kit (TextSkeleton, ControlSkeleton, BadgeSkeleton, ButtonSkeleton,
  IconButtonSkeleton, AvatarSkeleton, RowSkeleton), Spinner, Kbd, Separator, Avatar, RowList and LinkOverlay draw their
  look from CSS in `@layer components` (`theme.css` brings it), by `data-*` attributes they write with their defaults,
  and add no classes of their own: a `className` reaches the element as it is. A skeleton of a component keeps its own
  `data-slot` (`badge-skeleton`, `button-skeleton` …) and takes its size from that component's file. LinkOverlay's look
  goes by `data-link-overlay`, so `render={<Card />}` keeps the card's slot. `skeletonVariants`, `avatarVariants`,
  `separatorVariants`, `rowListVariants` and `linkOverlayVariants` list the axes' values.
- 66d0946: Skeletons as tall as what they stand for. Calendar shows six weeks in every month (`fixedWeeks`, on by default), so it keeps the height of its skeleton and from month to month, and a week whose days another month shows keeps a day's height; CalendarSkeleton takes `months`. FieldSkeleton's lines are the label's and the description's text-sm, and the description's line sits under the label, as FieldContent puts it, not under the control.
- 9a9351f: `@jobber-space/components/theme` gets the theme at run time, plain functions and data that run on the server too:
  `colorTokens` (every colour token an app may set, with its group, inputs, contrast pairs and level), `parseTheme` (known
  tokens and colour values only), `themeToCss` (a `:root` block and a block per scheme, outside layers), `themeToStyle`
  (one scheme's variables for a `data-seed-scope` preview), `contrast` (APCA Lc) and `readTokens` (the colours the
  browser computed).
- fc3287c: `@jobber-space/components/theme.css` is served from `src/styles/theme.css`, as it is written, and its `@source` reads the compiled components in `dist`: the stylesheets are no longer copied into `dist`. The import stays the same for an app.
- 1b3c748: The theme's seeds and roles move into Tailwind's `theme` layer, so an app's own values outside layers win whatever the
  order of the stylesheets. `data-tone` gives an element `--tone-*` colours and the `bg-tone`, `text-tone`,
  `text-on-tone`, `border-tone` utilities; an app adds a tone with one `--tone-seed`. A label on a fill is white or black
  by the fill's own lightness, and a tint's hover and press follow the tint. `ring-primary`, `ring-neutral`
  and `outline-primary` take their colour instead of the text's (a colour picker's chosen swatch, a message being read, a
  diagram's drop target); `stroke-primary` draws a diagram's wire, and the calendar's dropdown shows its focus.
- 6a6194a: The theme's neutrals are one value each, `light-dark(light, dark)`, and the scheme is `color-scheme`: light on `:root`,
  dark on `[data-color-scheme='dark']`, the system's on `[data-color-scheme='system']`, on <html> and on a
  `data-seed-scope` (`data-seed-scope="light"` stays light on a dark page). The `dark` block of `themes/default.css` is
  gone; a theme of an app's own writes its neutrals the same way. A shadow (`--elevation-*`) wraps each colour inside it.
  The formulas' helpers (numbers, not colours) stay per scheme, by the `dark` variant, which components' `dark:` keeps
  using. `themeToCss` writes a token set in both schemes as one `light-dark()`; one set in a scheme alone keeps a block
  of that scheme. A build that rewrites `light-dark()` (Lightning CSS under Next or Vite) gives the same colours.
- 0cc74fe: Calendar and the date pickers take today's date from ui-sdk's `todayDate` (`@ui-sdk/core/date`) instead of a copy of their own. Nothing changes for an app: the copy wasn't exported, and both give the same ISO date in the given time zone.
- 6bc929d: Slider, Toggle, ToggleGroup and SegmentedControl draw their looks from nested CSS in `@layer components`
  (`slider.css`, `toggle.css`, `toggle-group.css`, `segmented-control.css`, imported by `theme.css`) instead of `tv`
  recipes, and look the same. A className passed to them is the app's alone, and wins by layer. ToggleGroup writes
  `data-variant` and SegmentedControl `data-size` (defaults too); their toggles and items read the look from there, so
  their contexts go: a Toggle is a segment inside a segmented ToggleGroup by CSS alone. AudioPlayer's seek bar, which is
  ui-sdk's slider, takes the slots `audio-player-seek`, `audio-player-seek-control`, `audio-player-seek-track` and
  `audio-player-seek-thumb`, so the slider's look doesn't reach it. `toggleGroupVariants` and `segmentedControlVariants`
  list the axes' values; `slider/styles`, `toggle/styles`, `toggle-group/styles` and `segmented-control/styles` are gone
  with the recipes.
- f53d153: The theme's values are plain CSS, and Tailwind reads them through a generated bridge, the first step of the kit's CSS
  without Tailwind (`docs/plain-css-proposal.md`). `theme.css` is gone:
  
  - `styles/tokens.css` declares every token that isn't a colour (the radii, the controls' sizes, the type, the motion,
    the elevation, the scheme), and the keyframes; the colours stay in `themes/default.css`;
  - `styles/tokens.ts`, the manifest, names which Tailwind offers as utilities, under which key, and the selectors of
    `dark:` and `sidebar-collapsed:`;
  - `styles/bridge.css` and `codemod/cn.config.mjs` are written from it (`pnpm bridge`): `@theme inline reference`,
    each key reading the kit's variable (`rounded-md` is `border-radius: var(--radius-md)`), and the two variants.
  
  Every utility, `dark:` and `sidebar-collapsed:` give what they gave, and the playground's screenshots are the same. A
  new entry, `@jobber-space/components/tailwind.css`, is the one to import after Tailwind.
  
  What changes for an app: the radii, the controls' sizes and the type are computed where the page (`:root`) and each
  scope (`data-color-scheme`) declare them, not on every element. `--roundness`, `--density` or `--font-scale` set on an
  element without `data-color-scheme` no longer change the radii and sizes inside it (a container's padding still
  follows `--density`). Search the app's CSS and `style` props for `--roundness` and `--density`: on `:root` nothing
  changes; on another element, add `data-color-scheme` with the scheme it should have (`themeToStyle(theme, scheme)`
  takes one). `--font-family-sans` and `--font-family-mono` are read on `:root` and the scopes too.
  
  The lint rule against arbitrary colours names `tokens.css` where it named `theme.css`.
- 58a88fb: Badge, Alert, Status (with StatusIndicator) and IconTile draw their look from CSS in `@layer components` (`theme.css`
  brings it), by `data-variant`, `data-tone` and `data-size` on the element, and add no classes of their own: a
  `className` reaches the element as it is. Their colours come from the tone, so an app's own tone works in them too.
  Badge takes `variant`, as every other component; `appearance` stays as its deprecated old name. `--badge-radius` and
  `--icon-tile-radius` set their corners. `badgeVariants`, `alertVariants`, `statusVariants` and `iconTileVariants`
  list the axes' values; `BadgeVariant` and `IconTileVariant` are exported. `buttonVariants` and `iconButtonVariants`
  move out of the client modules, so a server component reads the lists, not a reference.
- 86672ae: Tones are written in each component: `data-tone` is only an attribute, and every component that takes a tone writes
  its colours per tone and variant straight from the roles (`--bg-danger-subtle`, `--text-danger`), neutral as its
  base. Gone with it:
  
  - the `--tone-*` variables and `styles/tokens/tones.css`, and the `bg-tone`, `bg-tone-subtle`, `text-tone`,
    `text-on-tone`, `border-tone`, `outline-tone`, `ring-tone`, `fill-tone` and `stroke-tone` utilities (with their
    `-hover` and `-pressed`);
  - an app's own tones: `tones` is no part of a theme, so `parseTheme` reports it, `generateColors` gives no `tones`
    and `themeToCss` writes no `[data-tone='…']` rule; the `ToneColorName` type is gone;
  - `@utility button-look` and its contract (`--button-bg`, `--button-bg-hover`, `--button-bg-pressed`, `--button-fg`,
    `--button-fg-hover`, `--button-border`): the button's look is the first rule of `button/button.css`, on the list of
    the kit's buttons, with hover and press as rules of their own. `--button-radius` stays, and so does `pressable`
    (now `utilities/pressable.css`).
  
  In an app, search for `--tone-`, `-tone` in classes (`bg-tone`, `text-tone` …), `button-look`, `--button-` and
  `tones:` in a stored theme. An element in a tone takes the role's utilities (`bg-danger-subtle text-danger`); an
  element with a button's look is a `Button` with `render`; a button recoloured through `--button-*` sets its colours
  in a rule of its own, with its `:hover` and `:active`.
- cdc9d03: Toolbar, the charts (`chart`, `chart-bar`, `chart-column`, `chart-line`) and Diagram draw their looks from nested CSS in
  `@layer components` (`toolbar.css`, `chart.css`, `chart-bar.css`, `chart-column.css`, `chart-line.css`, `diagram.css`,
  imported by `theme.css`) instead of `tv` recipes, and look the same. A className passed to them is the app's alone,
  and wins by layer. The chart's points and each point take slots of their own, `chart-points` and `chart-point`, and a
  diagram's controls and node toolbar `diagram-controls` and `diagram-node-toolbar`, so the toolbar's look doesn't apply
  under them. A ToolbarButton writes `data-toolbar-button`, which keeps the toolbar's look on a trigger it is drawn as
  (`render={<MenuTrigger />}`). A point's crosshair carries `data-highlight`, a diagram's background, edges, controls and minimap their
  axes as `data-*`; `chartVariants` and `diagramVariants` list the values. The `--chart-*` variables stay as they are.
  A plot given a `plotClassName` without a height now keeps its default height.
- bf031e0: ui-sdk `0.1.0-beta.25`. What an app may notice: a `SegmentedControl` inside a `Toolbar` joins the toolbar's single tab stop, where arrow keys only move focus and Space or Enter checks the item; a part rendered as a link through `render` no longer carries `type="button"`; a control with an `aria-label` of its own inside a `Field` is named by it instead of by the field's label; a dialog or drawer opened with `open` from inside another stacks above it like one opened from a trigger.
- 6592b37: Styles: a few techniques of ui-sdk's own stylesheet.
  
  - A look several parts share (`button-look`, `control`, `control-group`, `list-row`, the popup looks) is one
    `:is()` rule listing the kit's parts, not a copy in each part's rule: the compiled CSS holds each look once, and
    nothing looks different. The utilities stay for an app's own elements.
  - A list's highlighted row is outlined when the list is used from the keyboard (ui-sdk's `data-modality`), where
    the fill alone was too faint to follow. With the pointer it keeps the fill alone.
  - A control's 16px text and a list row's 44px height go by the pointer (`pointer-coarse:`), not by the screen's
    width: an iPad, as wide as a laptop, no longer zooms into a field, and a narrow window with a mouse keeps the
    desktop sizes. A menu's items now take 44px on a touch screen too.
  - `pending-dim`, a new utility: a pending row or toast action dims 150ms after the wait begins and lifts 300ms
    after it ends, so a quick action no longer flickers.
  - `rounded-pill` (`--radius-pill`) follows `--roundness`: a switch, a chip, a slider, a progress or meter bar and
    a round player or viewer button are square at `--roundness: 0` with the rest of the kit. `rounded-full` stays
    for what is round by nature (an avatar, a radio, a status dot, a point on a chart) and for a part's
    `rounded="full"`.
- d5c1e91: The components depend on `@jobber-space/utils`, for its small list helpers, in place of a copy of their own: nothing
  changes for an app. The codemods run by their path in `node_modules` under pnpm too, which links the package there.
- 1965a68: An axis's type comes from its list in `<name>Variants`, so the two can't drift: `ButtonSize` is `(typeof buttonVariants.size)[number]`, and a prop that wrote its values by hand takes the type. New types for the props that had none: `BadgeSize`, `CardAlign`, `CardHeading`, `CommandTriggerVariant`, `DataListOrientation`, `DataListSize`, `IconTileRadius`, `IconTileSize`, `InputGroupSize`, `InputGroupSurface`, `ProgressRingSize`, `ScrollFadeOrientation`, `SkeletonSurface`, `StatusOverflow`, `StatusPlacement`, `StatusSize`, `TableSize`, `TextLinkUnderline`. The fields' `size` lists are Input's (`ControlSize`), and Diagram's `tone` list is the kit's tones. Breaking: `Tone`, `ButtonVariant`, `BadgeVariant` and `IconTileVariant` are closed to the kit's own values; an app's own tone or look in CSS (`[data-tone='brand']`) still works on its own elements, but a prop no longer takes it.
- 2d9382c: The kit works without Tailwind, the last step of `docs/plain-css-proposal.md`:
  
  - **An app on Tailwind** imports `@jobber-space/components/tailwind.css` after `tailwindcss`, in place of `theme.css`.
    Its utilities, `dark:` and `sidebar-collapsed:` are what they were.
  - **An app without it** imports `@jobber-space/components/styles.css`, plain CSS the browser reads as it is.
    `tailwindcss` is an optional peer dependency.
  
  `styles.css` no longer brings the theme's utilities. An app on Tailwind that imports it (from a snapshot) builds with no
  error and loses `bg-surface`, `rounded-md`, `dark:` and the rest: search the app's CSS for
  `@jobber-space/components/styles.css` and make it `tailwind.css`.
  
  Without Tailwind's reset, a shared look on an app's own element (`popup-surface`, `list-row`) keeps its size, and a tap
  on a part of the kit no longer flashes grey on a phone.
- ed60915: The rest of the move to nested CSS:
  
  - `@jobber-space/editor` draws TextEditor, its toolbar, link popover and media, and TextView from `editor.css`, in `@layer components`. Its elements are found by `data-slot` (`text-editor-…`, `text-view`), and the kit's parts it styles by `data-editor-part`. It uses no `cn` or `tv` any more.
  - `@jobber-space/form` draws its fields' own pieces (a checkbox's row, a switch's column, a number's width) from `form.css` the same way, by `data-slot` (`form-…`) and `data-form-part`.
  - `@jobber-space/components` drops the `@jobber-space/components/<component>/styles` entry and the last two recipes, `button.styles.ts` and `icon-button.styles.ts`, which no part used any more. A story or a tool reads a component's axes from `<name>Variants`.
  - `@jobber-space/config` drops `recipeImportPatterns`, which forbade that entry in apps. An app that spread it into its own `no-restricted-imports` removes it.
- d320ded: **Breaking:** the move of the kit's looks to CSS is finished. Run the codemod after the upgrade, which does most of the steps below and lists what it leaves:
  
  ```sh
  node node_modules/@jobber-space/components/codemod/css.mjs src --cn=#/lib/cn
  ```
  
  - **One stylesheet.** An app imports `@jobber-space/components/tailwind.css`, the theme and every component, after `tailwindcss`. `theme.css` is no longer an entry, and the kit needs no `@source`: its components write no classes.
  - **`tailwindcss` is an optional peer dependency** (`^4.3.5`), for an app that imports `tailwind.css`.
  - **`@jobber-space/components/utils` is gone** (`cn`, `tv`, `mergeClass`, `ClassName`, `VariantProps`). An app takes `cn` itself, built over its own CSS with the kit's `codemod/cn.config.mjs`, and `tailwind-variants` directly (README, "Classes in an app"). The kit no longer depends on `cn` or `tailwind-variants`.
  - **`@jobber-space/components/recipes` is gone.** Each look is a class: `popupSurface` → `popup-surface`, `listItem` → `list-row`, and so on (README, "Shared looks"). `pressable` is a new one.
  - **`appearance` is `variant`** on Card, Radio, Empty, AudioPlayer and RowList, as on Button and Badge. The `data-appearance` attribute is `data-variant`, and the `…Appearance` types are `…Variant`. Badge's deprecated `appearance` is gone.
  - **The font stack no longer reads `--font-geist-sans`.** An app sets its families as `--font-family-sans` and `--font-family-mono`.
  
  `@jobber-space/editor` and `@jobber-space/form` document `tailwind.css` as the import before their own CSS, or `styles.css` without Tailwind.
- bd972de: Date pickers share one set of parts. DateRangePicker and DateTimePicker take DatePicker's box, fields, calendar button, error, popup, footer and Clear, and the calendar in every popup is `CalendarMonths`, which `DatePickerContent` draws by itself when given no children. A range's own parts (Dash, Button, Bounds, Presets, Draft, Apply, Cancel) and the time's `DateTimePickerTime` stay. The pickers' own state is in primitives now, with no React context of the kit's.
  
  Breaking, for a layout of one's own (a picker without children needs no change). Each of these is imported from `@jobber-space/components/date-picker` instead, under one name:
  
  - `DateRangePickerGroup`, `DateTimePickerGroup` → `DatePickerGroup`
  - `DateRangePickerInput`, `DateTimePickerInput` → `DatePickerInput` (a range's second field keeps `end`)
  - `DateRangePickerTrigger`, `DateTimePickerTrigger` → `DatePickerTrigger`
  - `DateRangePickerError`, `DateTimePickerError` → `DatePickerError`
  - `DateRangePickerContent`, `DateTimePickerContent` → `DatePickerContent`
  - `DateRangePickerFooter`, `DateTimePickerFooter` → `DatePickerFooter`
  - `DateRangePickerClear`, `DateTimePickerClear` → `DatePickerClear`
  - `DatePickerCalendar`, `DateRangePickerCalendar`, `DateTimePickerCalendar` → `CalendarMonths` from `@jobber-space/components/calendar`, given the picker's `months` when it shows more than one
  
  Their `…Props` types go the same way. In an app's CSS, `date-range-picker-*` and `date-time-picker-*` of the same parts are `date-picker-*` (`date-picker-group`, `date-picker-error`, `date-picker-footer`), a range is `[data-slot='date-picker'][data-mode='range']`, and a popup's calendar is `calendar-months`. The calendar button's name is ui-sdk's own ("Choose date, Friday, November 20, 2026").
- b4c465a: `Diagram` with `glide`: a glide is no longer cut short when the app renders again and hands in its positions as a new object with the same places, as React does. A node already gliding when another node is handed a new place goes on from where it is drawn instead of jumping to its place.
- 3c1e394: `layoutLayered` lines up chains of steps and the rows of a card.
  
  - **`LayeredLayoutEdge` takes `fromOffset` and `toOffset`:** where the edge leaves and enters its nodes, from the top (from the left, `down`), as `anchor` is given, like a card's row for each answer. The node an edge leads to lines up with its port, not the anchor, and a card's targets keep the order of its rows.
  - **`layoutLayered`'s `straighten`** lines up the nodes linked one after another, and a long edge's run, so a chain of steps runs straight where the layers leave room, as dagre's do; the rest of the nodes are drawn to their neighbours around them. Off by default: without it, and without ports, the places are the same as before. `layoutTree` doesn't change.
- Updated dependencies [4e1032a]
  - @jobber-space/utils@0.0.3

## 0.0.11

### Patch Changes

- bb87640: `Diagram` takes `insets` as an option: `fit` and `center` use it by default, a focused node is revealed clear of it, and a link to a node's id or a find in page lands clear of it too. A focus doesn't move the view while it moves smoothly. `--diagram-x`, `--diagram-y` and `--diagram-zoom` are on the surface, so nodes and overlays read them. A key the app's handler on a node prevents is left to it.
- 72e338d: `@jobber-space/components/diagram-layout`: `layoutTree`, a tidy tree (Buchheim–Walker) with rows as deep as their deepest node and a parent's leaves in a stack, and `layoutLayered`, a layered layout (Sugiyama) for graphs with cycles, nodes lined up by an anchor. No React: an app places its diagram's nodes without `d3-hierarchy` or `dagre`.
- 5eb87cb: `Diagram`'s view from the app: `controller.show(viewport, { animate })` sets the pan and the zoom as they are; `fit` and `center` take `animate` and `insets` (the parts of the frame an overlay covers), `center` a `zoom`, and a `fit` asked before the nodes are measured waits for them; `controller.frame()` gives the frame's size. New options: `onViewChange` on every change of the pan or the zoom, `onResize` with the frame's size, and `glide`, so positions handed in glide to their new places as a layout's do.
- c3fb759: `Flow` is `Diagram` now (`@jobber-space/components/diagram`, every part and type renamed), and the nodes are one tab stop with the arrows between them. New: `move`, `wheel: 'zoom'`, `onNodeDrop` with `canDragNode`, `canDropNode`, `dragMessage` and `DiagramDragPreview`, `layout` with a glide to the new places, `role="tree"` on `DiagramContent`, `bend` on `DiagramEdge`, `nodeDescription`, and the controller's `focus` and `layout`; Ctrl+F and a link to a node's id bring it into view.
- 2fd555f: `SidebarNav`: the current page's item hydrates with the server's `tabindex="0"` when it streams in a later Suspense boundary; the tab stop follows the roving focus once that item is there, the page holds no item still to hydrate, or the focus comes into the menu.
- fe90218: Dependencies updated: `lucide-react` ^1.89.0 (components and editor), Tiptap ^3.35.2 (editor), `@babel/parser` ^8.1.6 and `icu-minify` ^4.16.0 (i18n), `@formatjs/intl-localematcher` ^0.10.4 (i18n-next).

## 0.0.10

### Patch Changes

- 8f19f6a: `@jobber-space/components/flow`: a canvas of nodes joined by wires, on ui-sdk's canvas primitives. `Flow`, `FlowSurface`, `FlowContent`, `FlowNode`, `FlowPort`, `FlowEdge` and `FlowEdgeLabel` pan, zoom, move, select and connect, by pointer and by keys; `FlowControls`, `FlowNodeToolbar`, `FlowSource` (a palette item dragged onto the canvas) and `FlowMinimap` go around them.

## 0.0.9

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.

## 0.0.8

### Patch Changes

- a500938: An `xl` size, 44px by `--density` (`--height-control-xl`, `--size-control-xl`, `--padding-control-xl` in the theme), for a page of one form such as signing in: Button, IconButton, every text field, select and field box (`controlSize`), and their skeletons take it, so a page's fields and its button stand at one height.

## 0.0.7

### Patch Changes

- 6c147fd: Badge: `appearance="outline"` for every tone, a border and text in the tone's colour on no fill (neutral takes a control's edge).
- 0a335a4: `BarChart` (`@jobber-space/components/chart-bar`): `ColumnChart` on its side, for categories with long names. The same props (`data`, `x`, `series`), the values along x with their ticks and grid, the categories down the y axis (two lines at most, the whole name in the row's tooltip), a row per category a person reaches with ↑ ↓, and a plot as tall as its rows unless `plotClassName` says; `BarChartSkeleton` holds its place. `ColumnChart` and `BarChart` take `stacked`: a row's series on each other, those under 0 down from the zero line. The chart parts turn with `ChartPlot`'s new `orientation` (`horizontal`: `ChartColumn` draws a bar), `ChartAxisXTick` and `ChartAxisYTick` take a `value` or an `index`, and `ChartColumn` a `from`. The charts from data write their numbers in the nearest `LocaleProvider`'s locale when they have no `locale` of their own (they wrote English before). The `ChartBars` list is unchanged.
- 667e88b: Button: a `loading` prop that holds it pending from outside (a form's submit button, a mutation started elsewhere), in the same state an `onClick` promise gives; the two make one wait, announced once.
- 37d1128: Button: a `soft` variant, tinted with its tone (lighter than `solid`, heavier than `ghost`), which IconButton takes too; and a `link` variant, an action that reads as a link in a run of text, in its tone's colour, underlined and at the text's own size.
- 524dd4b: Charts under 0: `valueTicks(highest, { min: lowest })` gives an axis that reaches down to the lowest value, 0 always one of its ticks, and returns its `min` with its `max`. `ChartColumn` stands on the zero line and hangs from it under 0, rounded at its free end.
- bf82e38: Charts take their scale once:
  
  - `ChartPlot` takes `max`, `min` and `count` and gives them to every mark inside as CSS variables (`--chart-max`, `--chart-min`, `--chart-count`): a tick, a grid line, a line, a dot, a column, a point sets only its `value` or its `index`. A mark's own `max`, `min` or `count` still wins for it, so charts written today are unchanged. `ChartAxisXTick` keeps `count` for thinning its labels.
  - `ChartLine` takes `dots`, a dot on each value; its stroke is a variable a project may set (`--chart-line-width`, 2px).
  - `ChartBars` takes `max` (100 by default) for its bars and marks, and `ChartBarFill` a `color`, as the other charts take theirs (`bg-*` classes still work).
  - Right to left: the marks stand from the inline start and the line mirrors, so a chart reads from the right in Arabic, its points' arrows following.
  - The y axis's labels are as wide as a project sets (`--chart-axis-y-width`, 36px otherwise).
- 20c18d2: - `Button` shows a spinner while its `onClick`'s promise runs, in place of a leading icon (`spinner={false}` where the children show the wait themselves); `IconButton` shows it in place of its icon.
  - `ScrollAreaScrollToEnd`: the round button that brings a `stickToEnd` scroll area (a chat, a log) back to its end, "Scroll to the end" unless named; the layout ScrollArea draws with `orientation` adds it with `stickToEnd`.
  - `@jobber-space/components/preferences` re-exports `usePreference`, `createPreference` and the storages (`createLocalStorage`, `createSessionStorage`, `createCookieStorage`), so an app's own preference needs no ui-sdk import.
  - `@jobber-space/components/primitive` re-exports what the kit builds its own components on: `definePrimitive`, `usePrimitive`, `createParts`, `usePart`, `createController`, `createChange`, `createRovingFocus`, `createTypeahead`, `bindPanel`.
- 9f0bde1: One size scale for controls, as a button's: `size` (`sm` 32, `md` 36 by default, `lg` 40 px by --density) on `Input`, `SelectTrigger`, `ComboboxInput`, `ComboboxChips`, `AutocompleteInput`, `NumberInputGroup`, `PasswordInput`, `DateInput`, `TimeInput` and `PhoneInput`, and `sm` on `InputGroup` (its `lg` stays the large search). The height is the shared `--ui-control-h`, so a field inside a sized box takes the box's. `size` on `Input`, `AutocompleteInput`, `ComboboxInput` and `PhoneInput` is this scale now, not the native input's width in characters.
- ee0ec4e: Charts from data: `LineChart` (`@jobber-space/components/chart-line`) and `ColumnChart` (`@jobber-space/components/chart-column`) take rows and series (`data`, `x`, `series={{ key: { label, color } }}`) and draw what took 40–60 lines of parts: the header, the legend, the y axis worked out from the data (`valueTicks`, under 0 too) or from `max` and `min`, the grid, the lines or columns, the points a person reaches with their tooltips, and the x axis. Numbers in `locale` or by `format`, categories by `formatX`; `dots` for a line chart, `points={false}` for a picture. Server components, built on the parts, which stay for a chart of one's own. Their shared types: `ChartSeriesConfig`, `ChartRow`, `DataChartProps` (`@jobber-space/components/chart`).
- d1cf235: DateRangePicker: `trigger="button"` draws one outline button for a report's filter bar instead of the two fields (`DateRangePickerButton` in a layout of one's own): it shows the range in the page's locale ("16 – 20 Nov 2026"), the name of the root's `presets` entry it equals, or `placeholder` ("Any date"), and commits on Apply by default. `presets` (with `presetsLabel`) also draws the named periods beside the calendar in either layout.
- 729d3f3: DateRangePicker: `commit="apply"` holds the range chosen in the popup as a draft, with Cancel and Apply in its footer (`cancelText`, `applyText`; `DateRangePickerDraft`, `DateRangePickerCancel`, `DateRangePickerApply` for a layout of one's own), so a filter changes once; Cancel, Escape and a press outside drop it. `commit="select"`, the default, keeps the change on the second click. `onValueChange`'s details may now say `apply-press` (`DateRangePickerValueDetails`).
- 111bd45: DateRangePicker: `openEnd` lets a range leave an end open, as a filter allows: a switch over the calendar (`DateRangePickerBounds`, `boundLabels`) picks both ends, or one day from which on or up to which, and the button says "From 16 Nov 2026" (`openRangeText`). The value is then `DateRange | OpenDateRange` (`{ start, end: null }` or `{ start: null, end }`); `DateRangePickerProps` takes it as a type parameter that defaults to `DateRange`, so a picker without `openEnd` keeps its types as they were. Not a breaking change.
- 09c2b47: Default layouts: a part whose children are nearly always the same draws them when given none, and children still replace them.
  
  - `Switch` draws its thumb; `Checkbox` its indicator; `Radio` (`check`) its dot.
  - `SelectTrigger` its value and chevron, with `placeholder`.
  - `Slider` its track, fill and a thumb per value; a range's thumbs are named by `thumbLabels` ("Minimum", "Maximum" by default).
  - `Meter` and `Progress` their track and fill.
  - `NumberInput` its box (− input +), with `size`; `PasswordInput` its input and toggle; `OTPInput` a slot per character, in `groups` (`[3, 3]`) with a dash between; `OTPInputSeparator` is a dash by default.
  - `ScrollArea` with `orientation` (`vertical`, `horizontal`, `both`) draws its viewport, scrollbars and corner; `label` names the viewport as a region.
  - `TabsList` draws its indicator (`indicator={false}` for none): **remove a `<TabsIndicator />` written inside it**, or there are two.
  - `AccordionTrigger` stands in a heading of its own (`level`, 3 by default) unless inside an `AccordionHeader`.
  - `TreeItemIndicator` is a chevron by default.
  - `AutocompleteInput` draws its clear button and chevron with `showClear` and `showTrigger` (`clearLabel`, `triggerLabel`), as `ComboboxInput` does.
- 1357f1a: What the packages bring is a range now, `^1.2.3`, not an exact version: `tailwind-variants`, `cn`, `country-flag-icons`, `libphonenumber-js` and `lucide-react` (components), every `@tiptap/*` (editor), `@standard-schema/spec` (form, api-contract), `@babel/parser` and `icu-minify` (i18n). An app dedupes them with its own copies and takes a fix without a release of the kit; its lockfile still decides what it installs. ui-sdk's betas stay exact. `@jobber-space/config` takes `@jobber-space/oxlint-plugin` as `workspace:^`, the same version while on `0.0.x`.
- d24e2e1: - `DialogContent` (and `DialogPopup`) take `size="2xl"`, 72rem, for a dialog that holds a table or a code sample: the step after xl 56rem on the same scale. `AlertDialogContent` stays sm or md.
- 035d253: - `DialogContent` (and `DialogPopup`) take `size`: sm 24rem, md 32rem (the default, as before), lg 42rem, xl 56rem; `AlertDialogContent` sm or md. No more width by `className`.
  - `Tabs` take `size` (md, the default, or sm), and the `line` look works in a column: the line runs down the list's side toward the panel, the indicator on it (the other side right to left).
  - `BreadcrumbEllipsis`: the pages left out of a long trail, a dot-dot-dot, or a menu's trigger that lists them. The separator's chevron is mirrored right to left.
- 358ee11: `ComboboxField` takes numbers besides ids, and its path follows the ref as a `SelectField`'s does (`V | null`, a list
  with `multiple`, readonly or unset). It takes `filter` (`'contains'`, `'startsWith'`, a function of an option and the
  text, or `false`), `onQueryChange` and `loading` ("Loading…" at the list's end, `loadingText`) for options a server
  searches, and `options={undefined}` until they first come, a skeleton in the field's place. Options take a
  `description`. `ComboboxItem` takes `description`, a line under its text that the input and the filtering don't read.
- f2aa5c0: AudioPlayer and ImageViewer for more than one screen:
  
  - `AudioPlayer` takes its waveform ready: `waveform={peaks}` (bars from 0 to 1, as a server computed them once), so the file isn't downloaded a second time to read it. `size="compact"` is play, the waveform and the time in a row (a voice message); `appearance="bare"` drops the card (inside a bubble). The card's padding is a variable a project may set (`--audio-player-padding`). The speed and the volume are written in `locale` (the LocaleProvider's by default).
  - `ImageViewer` takes `actions`, buttons of the app's own in its bar for the image on show (download, share, delete); `index` with `onIndexChange` to hold the image on show (an address that names it); and `colorScheme` (`dark` by default, or `light`).
- 9123b33: The parts every overlay asks for:
  
  - `DialogCloseButton`, `DrawerCloseButton`, `PopoverCloseButton`: the × in the top end corner ("Close" unless named), written last in the content; the header beside it leaves its room.
  - `AlertDialogCancel`: the declining answer, an outline button, "Cancel" unless given its text. DiscardChanges uses it.
  - `DrawerHeader` and `DrawerFooter` (the footer at the sheet's end), `PopoverHeader` and `PopoverFooter`, as Dialog's. Their looks are shared recipes (`popupHeader`, `popupFooter`, `popupClose`).
  - `Pagination` and `PaginationList` without children draw the list: Previous, the pages with an ellipsis for each gap, Next.
- 85d7ccf: `DatePicker`, `DateRangePicker` and `DateTimePicker` draw their whole layout when given no children: the box (the field or fields, the time, the calendar button), why a typed date is refused under it, and the popup with its calendar. `size` sets the box's height, `calendarLabels` the calendar's names, `clearable` puts a Clear under the calendar (`clearText` for its text). Children still replace it all, for presets or a layout of one's own.
- 8de7d66: `@jobber-space/components/recipes`: the shared looks, for a piece of an app's own that no component is (a floating menu on a canvas, a picker of its own), to join with `cn` instead of copying classes. The popup's surface, its text reset, motion, backdrop and arrow (`popupSurface`, `inPlacePopup`, `anchoredOutOfFlow`, `anchoredMotion`, `modalMotion`, `backdrop`, `popupArrow`, `popupArrowBorder`), a list's items (`listItem`, `listGroupLabel`, `listSeparator`), `pressable` and `controlText`. The names are stable; the classes follow the kit's look.
- 7fb918a: `SelectItem` takes `description`, a line under its text in the list that neither the trigger nor typing reads.
  `SelectField`'s options take `description` and `disabled` (shown, skipped by the keyboard, not to be chosen).
- 3b9ac4f: - `SelectSelectAll`: for a `multiple` select, chooses every enabled item or clears them all, marked with a check or, for some, a dash ("Select all" unless given its text). `SelectStatus`: "Loading…" or the error while options load (`useAsyncOptions`), and how many results show for a screen reader (`loadingText`, `errorText`, `resultsText`).
  - `ToggleGroup` takes `variant`: `segmented` (the default, as before) or `separate`, a row of toggle buttons any of which can be unpressed, with `multiple` several at once (a toolbar's bold, italic, underline).
  - **`FileDropzone`'s `onFiles` is `(files, { rejected })`**: `files` are only those that passed its rules, and `rejected` lists the others with every reason (`file-type`, `file-too-large`, `file-too-small`, `too-many-files`, or one's own). A file of another type no longer arrives in `files`. New rules `maxFiles`, `maxSize`, `minSize` and `validate`, and `announcement`. The zone turns red while a drag it won't take is over it, and when the Field around it is invalid.
- 7a1d558: - `DialogShortcut`, `DrawerShortcut`, `AlertDialogShortcut`, `PopoverShortcut`, `TooltipShortcut`: the keys of a trigger's `shortcut` as the person's keyboard shows them (⌘J, Ctrl+J), in the Kbd look; a trigger with a `shortcut` had no part to show them.
  - `PopoverArrow`, `HoverCardArrow` and `TooltipArrow` are drawn: a corner of the popup's surface pointing at its trigger, the frame along its outer sides on a framed popup (the shared `popupArrow` recipe). They were exported invisible.
- b1d07dc: `SidebarInset`, the page beside the sidebar: a `<main>` that takes the room the sidebar leaves in the shell's row, follows it as it folds, scrolls itself and comes first beside a sidebar at the end. `variant="inset"` makes it a framed, raised panel 8px off the edges (`--sidebar-inset-radius`, `--radius-lg` otherwise); `flush`, the default, fills the room on the page's colour.
- 82fda74: Sidebar options, and nothing of one app's:
  
  - **`useSidebarZonesHint` and its preference (`data-zones` on `<html>`) are gone**: they served one app's skeleton. An app that needs that hint keeps its own preference (`createPreference` from `@jobber-space/components/preferences`).
  - `Sidebar` takes `variant`: `floating` (the default, as before) or `flush`, against the page's edge with a line beside it.
  - `SidebarProvider` takes `side`: `start` (the default) or `end` of the writing; the phone's drawer comes from it, the icon strip's tooltips and flyouts open toward the page, and the trigger's icon follows.
  - `SidebarProvider` takes `collapsible`: `icon` (the default, as before) or `none`, a sidebar that always shows its labels, at every width; its trigger is then the phone's alone.
  - Right-to-left: logical sides throughout (the flyouts, the tooltips, the drawer, the brand's mark, the badges).
- da1fee1: Sortable with what every list wrote by hand:
  
  - `SortableHandle` is a grip unless given children, "Move" unless named, and described by the root's `hint`, the keys in English ("Press Space to pick it up…"), the app's own in another language. It has a look of its own: a quiet grip, its focus ring, a tap within 44px.
  - `SortableItem` shows its state: an outline while it's picked up with the keys, a faint place-holder while it's dragged, its copy raised.
  - A `controller` (`createSortableController`) and an agent move an item: `move(key, group, index)`.
- dd785f8: - `SortableList`: one list put in order, without Sortable's groups and draft. Its children get the order as it shows (`(keys) => …`), `onValueChange` the new one once an item is down; it keeps the order itself without `value`. Its props (`render={<ol />}`, `className`) are the list's; a controller moves an item with `move(key, SORTABLE_LIST, index)`.
  - `ImageViewer`'s images may leave out `width` and `height` (a person's uploads): the viewer takes the proportions of the thumbnail's picture, else the image's own once loaded, and shows it then.
- 875d9aa: Theme: hover and pressed tokens for every tone. Solid `bg-{neutral,success,warning,info}-hover/-pressed`, subtle `bg-{danger,success,warning,info}-subtle-hover/-pressed`, `text-primary-pressed` and `border-neutral-hover/-pressed`, computed from the seeds as the existing ones are. Button's outline and ghost danger now hover and press with `bg-danger-subtle-hover/-pressed`.
- ed1f9f3: - `Tree` with `items` and no children draws its rows (`TreeItems`, also for a group of one's own): a label after a chevron for a branch, the chevron's room for a leaf. ui-sdk drew bare, unstyled parts.
  - `Table` takes `size="sm"`, dense rows for a long list (32px, a step smaller type; 40px in a frame), and `maxHeight`, past which the body scrolls under the head, which stays in view.
- 0622726: Code that the kit's new type-aware lint flagged, written so its types say what it does (a store's `subscribe` as an arrow function, Next's router methods called on the router). Nothing changes for an app.
- 504e2f6: One tone scale and the types an app needs:
  
  - Tones: `neutral`, `primary`, `success`, `warning`, `danger`, `info` wherever a component colours by meaning. Alert gains `primary`; IconTile and ProgressRing `info`; CodeBlock all six; Meter and Progress a `tone` for their fill (primary by default). The theme gains `border-info`.
  - Every index exports what its component's files declare: the `*Props` of each part (`SelectProps`, `ComboboxItemProps`, `DateInputProps`, `MeterProps`…), its types (`CheckedState`, `HourCycle`, `TourAnchor`…), `formatDate` and `formatDateTime`, and ui-sdk's controllers that were missing (`createAccordionController`, `createCalendarController`, `createCheckboxGroupController`, `createInputController` on Input and Textarea, `createRadioGroupController`, `createTabsController`, `createToggleController`, `createToggleGroupController`, `createToolbarController`, `createFileInputController` on FileDropzone), each with its `*Controller` type. A test holds it.
  - Every wrapper of a ui-sdk part takes an explicit `undefined` (`Loose`), Badge too; Dialog's root no longer handles `controller` by hand.
  - Recipes with parts are called once per module, their variants given to the part (Alert, Avatar, Calendar, Card, Empty, Field, NavigationMenu, Radio, Table, TextSkeleton, the date pickers).
- 7d4672b: Tour: `useTour(steps, options)` runs a tour from its steps as data (`{ id, target, modal? }`, `TourStep`): it keeps
  which step and whether it is open, finds each step's element by its selector (`useTourAnchor`), waits for it while it
  streams in and skips the step when it never comes. `<Tour {...tour.props}>` takes what it returns; `tour.index`,
  `tour.count`, `tour.step` and `tour.last` are for the step's texts. `TourOutcome` is exported too.

## 0.0.6

### Patch Changes

- f90dfc2: Bugs and accessibility. `Form` with a function `action` (a server action, `useActionState`) no longer stops React's own submit, which had kept the action from running. `DateTimePicker`'s time follows the picker's `disabled` and `readOnly`. `ImageViewer`'s arrows and zoom buttons rest at their ends with `aria-disabled`, so a press that brings them there keeps the focus. `ProgressRing` with an `aria-label` is a meter with its value and range for screen readers. `TextLink` is underlined in a run of text (`underline="hover"` keeps the old look). `Badge`, `Avatar` and `Card` show the keyboard's ring when rendered as a link or a button. Buttons with no text of their own have English names by default: `PaginationPrevious`/`PaginationNext` ("Previous"/"Next"), `TourSkip`/`TourBack`/`TourNext`, `ComboboxClear`/`AutocompleteClear` ("Clear"), a date picker's clear button, a range's end field ("End date"), `DateTimePickerTime` ("Time"), the sidebar's phone drawer ("Navigation"); `DrawerHandle` is styled as a grab bar and named "Resize". `Carousel`'s arrows mirror right to left and say "page" when they page several slides. A list item's matched text (ui-sdk's `<mark>`) is bolder instead of the browser's yellow, and a `MenuItem`'s `shortcut` sits at the row's end, quiet.
- 32cf18c: More of the kit's own primitives say what an agent may do through ui-sdk's bridge: `Tour` (`next`, `back`, `dismiss`, as its buttons), `CopyButton` (`copy`) and the sidebar's menu (`expand` and `collapse` a section with sub-items, named by its label or `value`; a name that isn't one is refused with the sections that are). The menu no longer offers its internal `toggle`, which the bridge had picked by its name.
- 9f07239: `AudioPlayer` (`@jobber-space/components/audio-player`): a recording's player on the browser's `<audio>`, from an address or a file (`Blob`). A waveform read off the file to seek over (a slider a screen reader hears as "1:05 of 3:20"), play and pause, skips back and forward, the time, the speed (a menu; `speed`, `defaultSpeed`, `onSpeedChange`) and the volume (on hover over its button, which mutes). Space, ← → (with Shift, further) and M work from any of its controls; one recording plays at a time on a page; `onTimeChange` and a controller (`createAudioPlayerController`: `seekAndPlay`, `play`, `pause`, `seek`, `setSpeed`…) tie it to a transcript. It is a primitive of its own (`audioPlayer`, `definePrimitive`): an agent through ui-sdk's bridge plays, pauses, seeks, skips and sets its speed and volume, by its name (`aria-label`, "Recording" by default). Its texts are English props.
- 9b257f0: `ChartColumns`, `ChartColumnGroup`, `ChartColumn` (`@jobber-space/components/chart-column`): a column chart inside `ChartPlotArea`, a group of columns per category (a day), one per series side by side, server-rendered in percent of the plot like the line chart. `valueTicks(max, { count, integer })` (`@jobber-space/components/chart`) gives an axis for counts its ticks and top (`valueTicks(37)` → 0–40 by 10). `ChartPointTrigger` takes `highlight="band"` (its band tinted instead of a line across the plot), and `ChartPointMark` places a point's tooltip over a value without a ring: a group's highest column.
- bd1eba1: `CodeBlock` (`@jobber-space/components/code-block`): text shown as it is, in a mono face (a payload, a response, a command), with a header (`CodeBlockTitle`, `CodeBlockActions`), the text that scrolls by keyboard past `maxHeight`, long lines wrapped or scrolled sideways (`wrap`), a footer, and `tone="danger"` for an error's text. `CopyButton` (`@jobber-space/components/copy-button`): a text put on the clipboard from an icon button, a check for two seconds and "Copied" to a screen reader; our own primitive, as ui-sdk ships none.
- e99afb4: `Combobox` needs less markup for what it usually is, the old markup still working. A `ComboboxInput` alone is a single combobox's whole field: its frame, the chevron (`showTrigger`, on) and the clear button (`showClear`), named by `triggerLabel` and `clearLabel` (English by default); among chips it adds the buttons asked for; in a `ComboboxInputGroup` (an icon over the input, buttons of one's own) it stays bare. A `ComboboxItem` brings its check (`indicator={false}` leaves it out; a `ComboboxItemIndicator` among its children still takes its place). `ComboboxList` takes `children` as `(item, index) => …` over the root's `items`, filtered by what is typed. `ComboboxChip` takes `removeLabel`, which adds its remove button. `ComboboxContent`'s `anchor` takes a ref too. `ComboboxField` uses these.
- 5fcb4d7: The date pickers lean on ui-sdk's DatePicker where they had their own: `DatePicker`, `DateRangePicker` and `DateTimePicker` take ui-sdk's form props (`name`, `required`, `form`; a range's `startName` and `endName`) and its `controller` (`createDatePickerController`, now from `@jobber-space/components/date-picker`), and their open state is ui-sdk's. A typed date the picker refuses (half-typed, no such day, past `min`/`max`) sets the input's validity to its reason, so it holds a plain form's submit as ui-sdk's own refusals do. `onValueChange` gets, after the value, its details: why it changed and the event. `DateTimePicker`'s `name` submits the whole moment (`2026-11-01T09:30`). `DateField` and `DateTimeField` put `required` on the picker. `DatePickerProps`, `DateRangePickerProps` and `DateTimePickerProps` are exported.
- 6fa6b23: `ImageViewer` is a primitive of its own now (`imageViewer`, `definePrimitive`), the zoom folded into it, its look and behaviour unchanged: the steps, the keys, the swipe, the press beside the image and the zoom no longer live in React. While it is open, `viewer` (`createImageViewerController`: `show`, `next`, `previous`, `first`, `last`, `zoomIn`, `zoomOut`, `resetZoom`, `getIndex`) steps and zooms it from code, and an agent through ui-sdk's bridge calls the same. `onIndexChange` gets, after the index, its details: why it changed (`trigger-press`, `keyboard`, `swipe`, `imperative`) and the event. The stage is a group named by `label`.
- f883ae5: `Message`, `MessageHeader`, `MessageBubble`, `MessageFooter` (`@jobber-space/components/message`): a conversation line by line (a call's transcript, a chat, a test run's replies); the list around them is the app's (`<Message render={<li />}>` in an `<ol>`). The other side's messages at the start, one's own at the end (`align="end"`), a note of the system in the middle (`tone="muted"`); the sender over the first message of a run, a little apart from the run before. A bubble that is a button plays its line (`render`), and `current` rings the line being played (`aria-current`). The bubble's radius and padding are variables a project may set (`--message-bubble-radius`, `--message-bubble-padding`). No hooks: server components render it.
- af6581e: `PhoneInput` is a primitive of its own now (`phoneInput`, `definePrimitive`), its behaviour unchanged: a controller (`createPhoneInputController`: `setValue` with an E.164, `setCountry`, `getValue`, `getCountry`) sets it from code, and an agent through ui-sdk's bridge calls the same `setValue` and `setCountry`. `onValueChange` gets, after the value, its details: why it changed (`input`, `paste`, `item-press`, `imperative`) and the event.
- 74632ac: The date and time parts take their defaults from the locale, as ui-sdk does, not from one app's: `en` is no longer turned into `en-GB`, so plain English is American (`MM/DD/YYYY`, the week from Sunday, a 12-hour clock). An app that wants day before month passes `en-GB`. The calendar's first day of the week is the locale's (`weekStartsOn` still sets it), and `DateTimePicker`'s clock is the locale's (`hourCycle` on `DateTimePickerTime` sets it). `LocaleProvider` (`@jobber-space/components/locale`) gives the parts below it their locale, put once in the root layout with the request's: the server renders in it and the browser hydrates the same. A part's own `locale` still wins; without either, the page's `lang` once the page is interactive, English on the server. `locale` is now optional on `Calendar`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `DateField` and `DateTimeField`, and `DateInput`, `TimeInput`, `NumberInput`, `Slider`, `Meter`, `Progress` and `PhoneInput` read the provider too. The calendar's `labels` are optional, English by default, each overridable. `calendarLocale` (`@jobber-space/components/calendar`) and the form's `englishCalendarLabels` are gone. Comments and examples lose the words of the app the kit came from (ticket ids, the prototype, `t('…')`, other languages' text). `@jobber-space/oxlint-plugin` gets `jobber-space/no-restricted-text` (text a project keeps out of its files, by pattern; off unless configured), which keeps the kit's public packages free of them.
- 88d36b0: Types are imported and exported apart from values. `@jobber-space/oxlint-plugin` gets `jobber-space/separate-type-exports` (in `recommended`): `export type { ButtonProps }` beside `export { Button }`, never `export { Button, type ButtonProps }`. `@jobber-space/config`'s base now holds the imports the same way, for every project (`import/consistent-type-specifier-style`, `typescript/consistent-type-imports` with separate type imports), as the kit did on its own. A project on these versions runs `oxlint --fix` once: both rules fix themselves, except an export with a comment among its names, which is split by hand. The kit's packages split their own exports; what they export is unchanged.
- f32662c: States the controls and popups share, in their shared recipes. A popup presented as a bottom sheet (`presentation="sheet"`, or `"auto"` on a phone) looks like one everywhere: `Select`, `Combobox`, `Autocomplete`, the date pickers, `Popover`, `Dialog` and `AlertDialog` as `Menu` already did (the screen's width, its top corners rounded by `--sheet-radius`, clear of the home bar, rows a tap tall); before, only Menu's did. A read-only control (`readOnly`) looks still: a muted fill, no darker border under the pointer. A control group (a date picker's box) turns red when a control in it is invalid, a Field's error included.
- 7e1d0af: The sidebar's folding and the phone's drawer are a primitive now (`sidebar`, beside `sidebarNav` in sidebar.core.ts), no longer a store and a toggle in `SidebarProvider`; the look and the behaviour are unchanged. `SidebarProvider` takes a `controller` (`createSidebarController`: `toggle`, `setCollapsed`, `setDrawerOpen`, `isCollapsed`, `isDrawerOpen`) and `onDrawerOpenChange(open, details)`, with why it changed (`trigger-press`, `keyboard`, `item-press`, `dismiss`, `imperative`); an agent through ui-sdk's bridge calls the same three actions. `SidebarProviderProps` is exported.

## 0.0.5

### Patch Changes

- 9bd3296: `@jobber-space/components/discard-changes`: asking before unsaved changes are lost, on the alert dialog's `createConfirm`. `useDiscardGuard(changed)` wraps a dialog's `onOpenChange`: with changes, Escape, a press outside, Cancel and the close button ask "Discard changes?" first, as a dialog stacked over the form. `useLeaveGuard(changed, { stays })` holds back a link to another page of the app until "Leave this page?" is answered, then follows it. Both ask with the browser's own question before a reload. `DiscardChangesDialog` is the question, its texts English props.
- ea1b1d8: `PhoneInput` (`@jobber-space/components/phone-input`): a phone number with its country on libphonenumber-js. The value is E.164, what shows is the national number grouped as its country writes it, with a mobile number of the country as the placeholder; the country is picked from a searchable list (by name, code or calling code) or read off a typed or pasted `+…`; a key that would make the number too long is refused, and leaving it with a number its country has none like marks it invalid (`onInvalidChange`). `Flag` (`@jobber-space/components/flag`): a country's flag from country-flag-icons, loaded in one chunk the first time a page shows one. `Select` gains `SelectInput` and `SelectEmpty` (a search over the list) and an `icon` on `SelectItem`; an `InputGroup` turns red with its input's `aria-invalid`.

## 0.0.4

### Patch Changes

- 6a6310c: `Carousel` (`@jobber-space/components/carousel`): slides a view at a time on ui-sdk's Carousel, which scroll natively and snap, so a finger, a trackpad and the wheel page them and a mouse drags them. `CarouselPrevious`, `CarouselNext`, `CarouselIndicators` (dots) and `CarouselPlayToggle` sit over the slides or in a row under them (`controls`); `effect="scale"` shrinks and dims slides as they leave; `loop`, `slidesPerPage`, vertical slides and rotation are ui-sdk's. How many slides show is `--carousel-per-view` on the root. Its texts are English props.
- 8e5c4ef: `ImageViewer` and `ImageViewerTrigger` (`@jobber-space/components/image-viewer`): images that open over the whole screen from their thumbnails, on ui-sdk's dialog. The image grows out of its thumbnail and shrinks back into it; arrows, ← → and a swipe step through a group with a counter; the zoom is ui-sdk's canvas viewport (buttons, + − 0, Ctrl or ⌘ with the wheel, a pinch, a double click). Its texts are English props.
- 862028c: Dependencies updated: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.24 and `lucide-react` 1.87.0 (components and editor), `@babel/parser` 8.1.5 (i18n). lucide-react stays an exact version: an app on another one gets a second copy of the icons it uses.

## 0.0.3

No changes in this release.

## 0.0.2

### Patch Changes

- cb7a817: `ChipGroup`: `surface` gives way to `variant` (`outline`, the default, or `subtle`) and `tone` (`primary`, the default, or `neutral`). On the brand's strip, where `surface="brand"` was, write `variant="subtle" tone="primary"`. A pressed outlined chip with `primary` is filled with the primary, as a solid button, the focus ring stands outside on every chip (white inside an element with `data-surface="brand"`), and `ChipCount` has `data-slot="chip-count"`.
- cb7a817: `cn` keeps a background colour beside a background image of the theme: `bg-surface-brand bg-brand-glow` keeps both (it kept the glow alone), and `bg-brand-glow bg-none` merges to `bg-none`.
- e5275d3: `@jobber-space/components/color-picker` (new): `ColorPicker` on ui-sdk, with an area, channel sliders, a text input, channel inputs, an eyedropper and presets.
- cb7a817: `CommandTrigger` takes `variant`: `raised` (the default, as before) on a grey page or in the sidebar, `outline` with the field's frame in a white bar. A chip inside an element with `data-surface="brand"` (the brand's strip) takes the white focus ring.
- cb7a817: More containers take their padding and radius from a CSS variable a project may set, with the theme's value (and `--density` for the padding) as the default: `--popup-padding` (menu, select, combobox, autocomplete, command, navigation menu), `--popover-padding` now also for HoverCard and Tour, and `--toast-*`, `--alert-*`, `--empty-*`, `--table-*`, `--action-bar-*`, `--file-dropzone-*`, `--choice-card-*`, `--sidebar-radius` (and `--sidebar-padding`, now a setting), `--menubar-*`, `--drawer-padding`, `--calendar-padding`. With none set and `--density: 1`, nothing changes. The root README lists them.
- e84ff4a: `@jobber-space/components/contents`: a page's contents (`Contents`, `ContentsTitle`, `ContentsLink`), a link to each heading, the one being read marked with `aria-current="location"` as the page scrolls.
- ae9f07f: The build copies `theme.css`, `themes/` and `utilities/` to `dist/styles` even when the package sits under a folder with a dot in its path.
- cb7a817: The components' descriptions are JSDoc on their root parts, recipes and primitives, so an editor shows them on hover, with their examples as code.
- cb7a817: `LinkOverlayLink`'s focus ring around a card takes the card's radius, so it follows a project's `--card-radius`.
- f0a37d4: `lucide-react` 1.86.0 (from 1.85.0).
- 14c4911: `@jobber-space/components/number-field` is now `@jobber-space/components/number-input`, as in ui-sdk. `NumberField` → `NumberInput`, `NumberFieldInput` → `NumberInputControl`; `NumberFieldGroup`, `NumberFieldDecrement`, `NumberFieldIncrement`, `NumberFieldScrubArea` and `NumberFieldScrubAreaCursor` → the same with `NumberInput`. `@jobber-space/form/fields/number-field` and its `NumberField` keep their names.
- ca8d008: Six components that only one app's pages needed are gone from the kit: `@jobber-space/components/page-header` (`PageHeader` and its parts, `PageHeaderSkeleton`), `icon-stack` (`IconStack`), `page-columns` (`PageColumns`, `PageMain`, `PageAside`), `frame` (`Frame`, `FramePanel`), `gradient-mesh` (`GradientMesh`) and `canvas` (`Canvas` and its parts). An app that uses one keeps its own copy: copy the component's folder from the previous version (`src/components/<name>/` in the package) into the app, change the import to the app's own path, and turn the kit's `#/…` imports into `@jobber-space/components/…` (`cn`, `mergeClass` and `tv` from `@jobber-space/components/utils`, `TextSkeleton` from `@jobber-space/components/skeleton`; `Loose`, which the kit keeps to itself, comes along from `src/sdk/loose.ts` or is dropped).
  
  Their theme tokens go with them, so a copy that needs one declares it in the app's own CSS, from the previous `theme.css`: `bg-mesh-glow` (`--background-image-mesh-glow`), `animate-mesh-drift-1` to `-3` and their keyframes, `--bg-mesh-1` to `-3` with their `--_mesh-*` helpers (`GradientMesh`), and `@columns` (`--container-columns`) and `gap-section` (`--gap-section`) (`PageColumns`). The variables `--page-header-padding`, `--page-header-radius` and `--frame-radius` now belong to those copies. `--surface-page-brand` and `bg-brand-glow` stay in the theme.
- cb7a817: `@jobber-space/components/disabled-reason` is gone. A button that can't run now says why in a `Tooltip`; a menu item, with `MenuItem`'s new `disabledReason`. A button disabled with `focusableWhenDisabled` now keeps the pointer, so its tooltip opens on hover, and a tooltip wraps at 18rem. To move over:
  
  - `DisabledReason` + `DisabledReasonTrigger` + `DisabledReasonContent` → `<Tooltip type={disabled ? 'description' : 'label'}><TooltipTrigger render={<Button disabled={disabled} focusableWhenDisabled />}>…</TooltipTrigger>{disabled && <TooltipContent>{reason}</TooltipContent>}</Tooltip>`
  - `DisabledReasonLabel` (an icon button's label while it can run) → the same `TooltipContent`, its text `disabled ? reason : label`
  - `DisabledReason` around a `MenuItem` with `DisabledReasonText` → `<MenuItem disabled={disabled} disabledReason={reason}>`
- cb7a817: `@jobber-space/components/row-menu` is gone: a row's ⋯ is a `Menu`. `MenuSheetTitle` (new) is the sheet's heading, shown only when the menu opens as a bottom sheet. To move over:
  
  - `RowMenu` → `<Menu presentation="auto">`
  - `RowMenuTrigger` → `<MenuTrigger render={<IconButton variant="ghost" tone="neutral" size="sm" aria-label="…" />}><EllipsisIcon aria-hidden /></MenuTrigger>` (`variant="outline" size="md"` beside a list's main button)
  - `RowMenuContent` → `<MenuContent side="bottom" align="end">`
  - `RowMenuTitle` → `MenuSheetTitle`; `RowMenuItem`, `RowMenuLinkItem`, `RowMenuSeparator` → `MenuItem`, `MenuLinkItem`, `MenuSeparator`
- cb7a817: `SkipNav` says "Skip to content" by default; its children override it, for an app in another language.
- 1d6d8f4: `Tour` is now a primitive of the kit's own (`tour.core.ts`, on `definePrimitive`), rendered with ui-sdk's `createParts` and Popover: its props, parts and behaviour stay as they were. `useTourStep` is gone, as it read the step from a context that changed on every step: an app shows the progress and labels Next from its own step and count (`last = step + 1 === count`), which the tour keeps together with the step on screen while the next one is pending.
- 2d0e067: `@ui-sdk/core` and `@ui-sdk/react` 0.1.0-beta.23 (from beta.20), and `lucide-react` 1.85.0 (from 1.84.0).

## 0.0.1

### Patch Changes

- 804ec17: The first release: the components, the theme and the forms, from the monorepo where they were `@repo/ui` and `@repo/form`.
