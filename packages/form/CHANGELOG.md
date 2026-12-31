# @jobber-space/form

## 0.0.30

### Patch Changes

- 8fe9f47: `Checkbox`, `Switch` and `Radio` are native `<input>`s with no ui-sdk part behind them, and so are `CheckboxGroup` and `RadioGroup`: less than half the code in the page, and a mount several times faster. A checkbox keeps its three states (`true`, `false`, `"indeterminate"`), and `onCheckedChange`, `onValueChange`, `details.cancel()`, the controllers and the `data-*` of the state stay as they were.
  
  An app has to change (README, "Moving to native checkboxes, switches and radios"; `codemod/native-checks.mjs` does most of it):
  
  - An input holds no children: `CheckboxIndicator`, `RadioIndicator` and `SwitchThumb` are gone, and the tick, the dash, the dot and the thumb are the input's `::before` in the app's CSS, with `appearance: none` on the input. An icon in a `Radio` goes beside it, in a `<label>` around the two.
  - The slots `checkbox-indicator`, `checkbox-check`, `checkbox-dash`, `radio-indicator` and `switch-thumb` are gone, and the elements write no `aria-checked`, nor `role` on a checkbox or a radio.
  - A `ref` is an `HTMLInputElement`, and `render` gets an input's props.
  - A press fires the browser's own `input` and `change` even when `details.cancel()` keeps the state.
  - `createCheckboxController`, `createCheckboxGroupController`, `createSwitchController` and `createRadioGroupController` are the kit's own: one made by ui-sdk no longer drives these, and one whose control has left the page answers `false`.
  - ui-sdk's `debug`, `details.source` and its agent tools no longer cover them.
  
  What is pressed before the page is interactive is kept, and announced with the reason `restore`. `CheckboxField` and `SwitchField` render them so.
- 75a2c6c: Type assertions the compiler doesn't need are gone from the source. Nothing changes for an app: the parts, their types and what they do are the same.
- Updated dependencies [4f839e2]
- Updated dependencies [e04d4d8]
- Updated dependencies [8fe9f47]
- Updated dependencies [886fbe6]
- Updated dependencies [f863369]
- Updated dependencies [17358da]
- Updated dependencies [b1ed218]
- Updated dependencies [1cdba41]
- Updated dependencies [75a2c6c]
  - @jobber-space/components@0.0.30

## 0.0.29

### Patch Changes

- 26a858e: **Breaking:** the kit's theme is gone. `required.css` of each package is the only stylesheet left, and how the parts look is the app's CSS (README, "The look").
  
  - **Gone from `@jobber-space/components`:** `styles.css`, `foundation.css`, `theme/<component>.css`, `themeVariants`, `ThemeVariants` and `kitPageColors`; with them the kit's tokens (`--bg-primary`, `--radius-md` …), the components' variables (`--button-radius` …, `--sidebar-indicator-bg` too) and the shared classes (`popup-surface`, `list-row` …).
  - **Gone from `@jobber-space/editor`:** `editor.css`. Import `@jobber-space/editor/required.css`.
  - **An app that wants to keep the look** copies the CSS from 0.0.28 before the update (README, "Moving off the theme"). An app that already imports `required.css` alone changes nothing.
  - **What an app declares itself** and can't tell from the slots is in the README, "What a part asks of the CSS": the charts' colours and height, a tour's motion, the rule from `data-color-scheme` to `color-scheme`.
  - **A horizontal chart** takes its height from the number of its rows with no rule of the app's.
  - **`codemod/css.mjs` is gone:** an app from a release that old goes to 0.0.28 first.
- Updated dependencies [44afac6]
- Updated dependencies [26a858e]
- Updated dependencies [9289153]
  - @jobber-space/components@0.0.29

## 0.0.28

### Patch Changes

- 66c7c57: **Breaking:** `@jobber-space/form/form.css` is gone: the package has no look, and how its fields' own parts are drawn is the app's.
  
  - **An app that imports `form.css`** imports `@jobber-space/form/required.css` in its place, and writes the look in a stylesheet of its own. To keep it as it was, copy the `@layer components` block out of `node_modules/@jobber-space/form/dist/form.css` before the update.
  - **What to style** is in the README, "The look of the fields": the row of a `CheckboxField` and of a `SwitchField`, the width of a `NumberField`. The marks (`data-form-part`, `form-…` slots) are the same.
  - **An app on `required.css`** changes nothing.
- 0d232bd: **Breaking:** every part takes its variants from the app alone, in a list by `data-slot`, and a value the app doesn't name is a type error (README, "A look of your own"). `codemod/variants.mjs` does most of the move (README, "Moving to variants by slot").
  
  - **An app on the theme** adds `interface Variants extends ThemeVariants {}`.
  - **`checkVariants`** (`/check-variants`) holds an app's list to its CSS, in a test: a value with no rule, and a rule for a value nobody can write. `plain` in the list names a value that is the slot's own look and has no rule.
  - **Four axes for a look:** `variant`, `tone`, `size` and `layout`. `kind` of a table's cells, `surface`, `underline`, `focus`, `effect` and `highlight` are `variant`; `align` of a Card and a Message, `orientation` of a Field and a DataList, `controls`, `overflow` and `placement` are `layout`; `weight` of a DiagramEdge is `size`. The attributes in CSS go by the same names.
  - **Tones by part:** a part's own `tone` list replaces the one for every part, on any part that takes a tone.
  - **The look without a value has no name:** `size="md"`, `variant="outline"` of a Card and the like are gone.
  - **No look, so props of their own:** `compact` of an AudioPlayer, in place of `size`, and any length for `maxHeight` of a CodeBlockContent.
  - **Gone:** `rounded` of Button and ButtonSkeleton and `radius` of IconTile (a `className`), and the `<name>Variants` lists of looks (`themeVariants`, from `/variants`).
- Updated dependencies [494cc83]
- Updated dependencies [815ce0e]
- Updated dependencies [5a94051]
- Updated dependencies [432389a]
- Updated dependencies [6f8c6fc]
- Updated dependencies [0d232bd]
  - @jobber-space/components@0.0.28

## 0.0.27

### Patch Changes

- a60e91c: A day chosen in a `DateTimePicker` (`DateTimeField` in a form) no longer fills in a time typed half: `09:––` stays as it is, refused, and the form isn't sent until the time is whole or Clear empties it. The day used to put `defaultTime` (`00:00`) or the time set before over it, and Enter in the day's field sent that time before the person saw it. An empty time still gets `defaultTime` with its first day.
- Updated dependencies [a60e91c]
  - @jobber-space/components@0.0.27

## 0.0.26

### Patch Changes

- a84e833: Enter in a `DateTimePicker`'s time typed half (`DateTimeField` in a form) refuses it, as leaving the time does: "Type the whole time, for example 09:30." shows and the form isn't sent. The form used to be sent without the time the person saw, or with the one it had before, and said nothing.
- Updated dependencies [a84e833]
  - @jobber-space/components@0.0.26

## 0.0.25

### Patch Changes

- 8b6b653: `form.check(['email', 'company'])` checks a part of a form, a step's fields before the next one opens, as a submit checks them all: those paths show their errors from then on, the first wrong control takes the focus, and it is `false` until they're valid. A group's or a list's path takes all that is under it, and the fields of the other steps show nothing yet. `valid`, which waits for the last step too, is for a summary of what's left.
  
  A refused submit takes the focus to the first wrong control on the screen, `focusFirstInvalid` too: one in a panel kept hidden (`keepMounted`) used to be chosen, which can't take it, and the focus stayed where it was.
- 916219c: `useFieldCheck(form.field('address'), check)` (`@jobber-space/form/use-field-check`), a new hook, checks a field on a server before the submit: a name already taken, a promo code. It asks once typing rests (`delay`, 300 ms), only about a changed value that the schema takes, and stops the check on its way when the value changes or the form is sent. `check` returns a client's result as it is: refused, its `detail` shows under the field until the value changes; taken, it is `passed`. `checking` says that it is on its way, `run` checks at once, and with `delay: false` only `run` does. It takes the place of a timer, an `AbortController` and a compare written around `form.refuse`, which stays for what an app refuses by itself.
- Updated dependencies [20b3fc0]
  - @jobber-space/components@0.0.25

## 0.0.24

### Patch Changes

- 862feb5: A form sees that one `File` was put in place of another: `changed` and `dirty` said nothing had changed, so a dialog of `useFormDialog` closed without asking, and a file chosen while a submit was on its way was lost to `saved`. A `bigint` in the values no longer throws when `changed` or `dirty` is read. Values are now compared one by one, not as JSON: an object or a list by what it holds, a `Date` by its time, and what says nothing of itself (a `File`, a `Blob`, a `Map`) only as itself.
- 9ee9827: `useFieldList(form.field('guests'))`, a new hook of `@jobber-space/form/use-form`, gives the rows of a list and `append`, `insert`, `remove`, `move` and `reorder` for them. A row has a `key` that stays with it wherever it goes, and the server's refusal, a date typed half and whether a field was left go with it; they used to stay at the row's place, so removing a row above put its error under the next one. With `validate: 'change'` or `'blur'` a new row shows no errors before the person has been in it.
  
  A list or a group written whole with `setValue` or by a field drops the server's refusals under it where a value changed: they used to stay, and `valid` stayed `false` over a row that was gone.
- @jobber-space/components@0.0.24

## 0.0.23

### Patch Changes

- 23f7736: A form keeps the refusal its fields don't show, so it can stay in the form with no state of the app's own: `useFormStore(form, (state) => state.problem)` is the problem `onError` gets, typed as the result's own, until the next submit, a `reset` or a `saved`. `form.refuse(path, text)`, also given to `onSubmit` and to `onFieldChange`'s listeners, shows a refusal of a check made outside a submit (a promo code) under its field until the value changes, and doesn't hold the submit; `useForm`'s `refusals` option gives those that stand before the first render.
- @jobber-space/components@0.0.23

## 0.0.22

### Patch Changes

- 7327f0c: Clear in the calendar of `DatePicker`, `DateRangePicker` and `DateTimePicker` (`DateField` and `DateTimeField` in a form) takes away the reason a typed date was refused together with its text. The reason used to stay under the empty field, and the form was not sent, until the focus left the field.
- a7d7bc9: A form's `reset` empties a day typed half, or refused for another reason, in a `DateField`, also when the field's value stays as it was. The text used to stay in the box while its error went, so the form could be sent without the day the person saw.
- 18d3fd9: A form's `reset` empties a calling code typed half (`+99`) in a `PhoneField`, also when the field's value stays as it was: the text used to stay in the box while its error went, so the form could be sent without the number the person saw. A `PhoneInput` left with a wrong number is no longer marked invalid once it gets another `value` from the app, a form's `reset` included, and `onInvalidChange` says so.
- a8ffdde: Backspace in the hour, the minutes or AM/PM of a `DateTimePicker` (`DateTimeField` in a form) empties that part when there is a day too, where it used to do nothing: the time is refused once the focus leaves it, and the value keeps the time it had until there is a whole one. With no day yet, a time with a part emptied no longer waits for one. A value the app sets to `null`, and a form's `reset`, now empty the typed time as well. A control of your own that holds what is no value can do the same with `useControlResets(field)`, a new hook of `@jobber-space/form/use-form`.
- bf08d1c: `DateTimePicker` (`DateTimeField` in a form) refuses a time typed half: "Type the whole time, for example 09:30." shows once the focus leaves the time, and a form isn't sent until the time is whole or empty. Clear in its calendar empties the time together with the day, also a time typed before any day and one typed half, which used to stay in the box.
- Updated dependencies [7327f0c]
- Updated dependencies [18d3fd9]
- Updated dependencies [a8ffdde]
- Updated dependencies [bf08d1c]
  - @jobber-space/components@0.0.22

## 0.0.21

### Patch Changes

- 16978f4: `PasswordField` takes `showLabel`, the show / hide button's name for a screen reader in the app's language: `showLabel="Passwort anzeigen"`. "Show password" stays the default.
- @jobber-space/components@0.0.21

## 0.0.20

### Patch Changes

- ed8286e: `DatePicker`, `DateRangePicker`, `DateTimePicker`, `DateField` and `DateTimeField` take `chooseText`, the calendar button's name for a screen reader in the app's language: ``chooseText={(date) => (date ? `Datum wählen, ${date}` : 'Datum wählen')}``. The popup is named by it too. English stays the default.
- Updated dependencies [ed8286e]
  - @jobber-space/components@0.0.20

## 0.0.19

### Patch Changes

- d6bf134: `DateField` and `DateTimeField` take `exampleText`, the format to type as a screen reader hears it, as the date pickers
  do. Their calendar button and its popup are named by the field's label too ("Choose date, 1 Nov 2026 Starts on"), so a
  form's several date fields sound apart.
- 1eaf014: `FormField` (`@jobber-space/form/form-field`): a `Field` bound to a path of the form, for a field of an app's own. It
  sets the name, `invalid`, `data-touched` and `data-dirty`, reports the blur once focus has left the whole field, and
  gives its child the value, the errors and `onValueChange`: `<FormField field={form.field('contact')}>{({ value, errors,
  onValueChange }) => …}</FormField>`. A `Field` wired by hand with `useField` works as before; one that passes on neither
  `useFieldRoot` nor `onBlur` never marks its field touched, which `FormField` does. The package's fields are made of it
  and look and behave as they did.
- a2b10c2: The README says how an app writes a field of its own ("A field of your own"): the binding, leaving the field, and
  `useControlIssue` and `useControlRefused`, for a control that can refuse what is typed.
- 2d65fb9: `onSubmit` gets `form.saved(values)`: the values are the form's new starting point, as with `reset(values)`, and what the
  person typed while the request was on its way stays in its field, still to save.
- Updated dependencies [6617a33]
  - @jobber-space/components@0.0.19

## 0.0.18

### Patch Changes

- Updated dependencies [ba92fd1]
  - @jobber-space/components@0.0.18

## 0.0.17

### Patch Changes

- Updated dependencies [689f878]
  - @jobber-space/components@0.0.17

## 0.0.16

### Patch Changes

- Updated dependencies [3e8d590]
  - @jobber-space/components@0.0.16

## 0.0.15

### Patch Changes

- Updated dependencies [e98b48f]
  - @jobber-space/components@0.0.15

## 0.0.14

### Patch Changes

- 57b66c9: The form's fields and the editor carry no look of their own, nor does any component now: `form.css` and `editor.css` are an optional theme, and an app can write the look on `@jobber-space/form/required.css` and `@jobber-space/editor/required.css`, new, beside the components'. An app on the kit's theme looks the same.
  
  - **Breaking:** the typography of a text in the editor and in `TextView` is in `editor.css`, no longer in `styles.css`, `tailwind.css` or `foundation.css`: a page that shows a `TextView` imports `@jobber-space/editor/editor.css`. The `prose-article` class is where it was.
  - The editor's buttons are no longer a Button, and have slots of their own in place of `button`: `text-editor-link-apply`, `text-editor-link-cancel`, `text-editor-link-remove`, `text-editor-link-edit`, `text-editor-link-unlink`, `text-editor-embed-insert`, `text-editor-embed-cancel`, and `text-editor-media-tool`, told by `data-action`, in place of `[data-editor-part='media-tool']`.
  - The editor's icons are empty `text-editor-icon` slots told by `data-icon`, which the CSS draws, no longer an `svg`. So is `scroll-area-scroll-to-end-icon`, and the packages no longer depend on `lucide-react`: an app that imports it has it in its own dependencies.
  - The editor writes `data-size` only when it is given a `size`. A SwitchField writes no `data-orientation`: it is `[data-form-part='switch']`.
  - The answer of `DiscardChangesDialog` that throws the changes away is told by `data-discard`, not by `data-tone='danger'`.
  - `codemod/defaults.mjs` moves an app's selectors that picked a part of the kit by a default it no longer writes, and lists what a person should look at (README, "Moving to parts with no look").
- Updated dependencies [2dc2192]
- Updated dependencies [57b66c9]
- Updated dependencies [b913a76]
- Updated dependencies [5915807]
- Updated dependencies [95a924c]
- Updated dependencies [2f07d37]
- Updated dependencies [9e035c4]
- Updated dependencies [2eb9cf5]
- Updated dependencies [804d901]
  - @jobber-space/components@0.0.14

## 0.0.13

### Patch Changes

- Updated dependencies [b83be45]
- Updated dependencies [c8f156d]
- Updated dependencies [1e24899]
- Updated dependencies [6d95d0b]
- Updated dependencies [20e6755]
- Updated dependencies [bf96423]
- Updated dependencies [9b4995d]
- Updated dependencies [e7b6efa]
- Updated dependencies [ca595ae]
- Updated dependencies [98f32f1]
- Updated dependencies [009c283]
- Updated dependencies [0f2ca8e]
  - @jobber-space/components@0.0.13

## 0.0.12

### Patch Changes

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
- 1b37686: `useForm`'s `onSuccess(result, values)` gets the checked values beside the result, so a message can name what was saved.
- 30342dd: A refusal is a problem (RFC 9457): `onSubmit`'s `{ ok: false, error }` takes `error: { detail, fields }`, as `@jobber-space/api`'s client gives it, so its result goes to the form as it is. `onError(problem, hidden)` gets the problem, typed as the result's own (its codes), instead of a text. An app changes `error: { text }` to `error: { detail }`, `onError: (text) => toast.error(text)` to `onError: (problem) => toast.error(problem.detail)`, and drops any `text` it added to `Problem` for the forms. A field's `Issue` is `{ message }` alone.
- Updated dependencies [c557bfa]
- Updated dependencies [5ed44e3]
- Updated dependencies [26d99fa]
- Updated dependencies [d2b539e]
- Updated dependencies [304f9c5]
- Updated dependencies [1b1ca3e]
- Updated dependencies [085be9c]
- Updated dependencies [09295fc]
- Updated dependencies [8a8adee]
- Updated dependencies [639234c]
- Updated dependencies [c4d560e]
- Updated dependencies [66629c8]
- Updated dependencies [f4d18c0]
- Updated dependencies [76e313a]
- Updated dependencies [a8a9da5]
- Updated dependencies [e5af161]
- Updated dependencies [bdb25e2]
- Updated dependencies [c12395a]
- Updated dependencies [1b37686]
- Updated dependencies [9e31388]
- Updated dependencies [5bedefd]
- Updated dependencies [4100485]
- Updated dependencies [3ec54c5]
- Updated dependencies [3cdb87e]
- Updated dependencies [f161279]
- Updated dependencies [3b73e90]
- Updated dependencies [11602e6]
- Updated dependencies [7041642]
- Updated dependencies [284e288]
- Updated dependencies [c12a6aa]
- Updated dependencies [81de8f7]
- Updated dependencies [65ae733]
- Updated dependencies [fd48589]
- Updated dependencies [7067258]
- Updated dependencies [d0dabbd]
- Updated dependencies [e3a1804]
- Updated dependencies [99e3177]
- Updated dependencies [aab90ec]
- Updated dependencies [bc38d14]
- Updated dependencies [38a9c75]
- Updated dependencies [b33f7d3]
- Updated dependencies [2e122d8]
- Updated dependencies [d92f708]
- Updated dependencies [66d0946]
- Updated dependencies [9a9351f]
- Updated dependencies [fc3287c]
- Updated dependencies [1b3c748]
- Updated dependencies [6a6194a]
- Updated dependencies [0cc74fe]
- Updated dependencies [6bc929d]
- Updated dependencies [f53d153]
- Updated dependencies [58a88fb]
- Updated dependencies [86672ae]
- Updated dependencies [cdc9d03]
- Updated dependencies [bf031e0]
- Updated dependencies [6592b37]
- Updated dependencies [d5c1e91]
- Updated dependencies [1965a68]
- Updated dependencies [2d9382c]
- Updated dependencies [ed60915]
- Updated dependencies [d320ded]
- Updated dependencies [bd972de]
- Updated dependencies [b4c465a]
- Updated dependencies [3c1e394]
  - @jobber-space/components@0.0.12

## 0.0.11

### Patch Changes

- Updated dependencies [bb87640]
- Updated dependencies [72e338d]
- Updated dependencies [5eb87cb]
- Updated dependencies [c3fb759]
- Updated dependencies [2fd555f]
- Updated dependencies [fe90218]
  - @jobber-space/components@0.0.11

## 0.0.10

### Patch Changes

- ce4a647: The README and `SubmitResult`'s comment no longer name `@jobber-space/api-contract`, which has left the kit: what `onSubmit` returns is described by its shape alone, `{ ok: false, error: { text, fields } }`.
- Updated dependencies [8f19f6a]
  - @jobber-space/components@0.0.10

## 0.0.9

### Patch Changes

- fdc0f42: The repository is now `Jobber-md/packages` (was `Jobber-md/web-kit`): the package's homepage, issues and repository
  links point there.
- Updated dependencies [fdc0f42]
  - @jobber-space/components@0.0.9

## 0.0.8

### Patch Changes

- af0309f: A refusal `onSubmit` returns carries its texts in `error`: `{ ok: false, error: { text, fields } }`,
  as a failure of `@jobber-space/api-contract`'s client with a `fallback` is, so a Server Action's
  result goes to the form as it is. Before, `text` and `fields` stood on the result itself.
- Updated dependencies [a500938]
  - @jobber-space/components@0.0.8

## 0.0.7

### Patch Changes

- 1357f1a: What the packages bring is a range now, `^1.2.3`, not an exact version: `tailwind-variants`, `cn`, `country-flag-icons`, `libphonenumber-js` and `lucide-react` (components), every `@tiptap/*` (editor), `@standard-schema/spec` (form, api-contract), `@babel/parser` and `icu-minify` (i18n). An app dedupes them with its own copies and takes a fix without a release of the kit; its lockfile still decides what it installs. ui-sdk's betas stay exact. `@jobber-space/config` takes `@jobber-space/oxlint-plugin` as `workspace:^`, the same version while on `0.0.x`.
- 358ee11: `ComboboxField` takes numbers besides ids, and its path follows the ref as a `SelectField`'s does (`V | null`, a list
  with `multiple`, readonly or unset). It takes `filter` (`'contains'`, `'startsWith'`, a function of an option and the
  text, or `false`), `onQueryChange` and `loading` ("Loading…" at the list's end, `loadingText`) for options a server
  searches, and `options={undefined}` until they first come, a skeleton in the field's place. Options take a
  `description`. `ComboboxItem` takes `description`, a line under its text that the input and the filtering don't read.
- 0622726: `form.Field` and `form.Subscribe` are arrow functions, not methods: an app's type-aware lint (`unbound-method`) no longer flags `<form.Field>` and `<form.Subscribe>`.
- 0f8ffd1: useForm: `onFieldChange` runs a listener by path when the person changes a field, never on `setValue` or `reset`. A
  field's binding (`useField`, `<form.Field>`) has `touched`, `dirty` and `onBlur`; the kit's fields mark their `Field`
  with `data-touched` and `data-dirty`, and `useFieldRoot` (`@jobber-space/form/field-root`) does it for an app's own
  field, counting a blur once focus has left the whole field.
- c0a5167: A group of fields that stands under different paths in different forms takes `FieldRefs<Values>`, a ref per key: `subFields(form.field('window'), ['days', 'from', 'to'])` over a path that holds more than the group edits, or a map of refs written out from anywhere in the form. Each ref keeps its value's type exactly. `subField` and a group of one path's ref work as before.
- 6f8e5b6: Fields take the optional values of an API: `TextField` and `TextareaField` a path of `string | null` or
  `string | undefined`, with `empty` for what an emptied input stores (`''` by default); `NumberField` `number | null`,
  `number | undefined` (`empty={undefined}`) or `number` alone (`empty="keep"`: erased, it keeps the last number and
  shows an error, `requiredText`, that holds the submit until a number is typed); `CheckboxField` and `SwitchField`
  `boolean | undefined`. A field never writes what its path doesn't take: a select's values given to a text field are a
  type error (`Writes<Value, Written>` in `use-form`).
- 079485b: useForm: a server refusal for a field that isn't on the screen (a closed section, another tab) is kept and shows once
  the field mounts, and `onError(text, hidden)` now runs whenever a refused field isn't on the screen, with the paths no
  field shows. A save that goes through drops the refusals kept. `onThrow(error)` makes an error `onSubmit` throws a
  result (an API client that throws on a refusal); without it, or when it returns nothing, the error goes on to the caller.
- 9431d34: `SelectField` takes `placeholder` and `disabled`, and `options` that load: `undefined` until they come, a skeleton
  stands in for the select (the field `aria-busy`, "Loading…" for a screen reader, `loadingText` to override it) and
  the form keeps its value. `options` is said even then: `options={teams.data}`.
- a964987: `SelectField` takes numbers and yes or no besides ids (`string | number | boolean`, with `null` or unset for none),
  and `multiple` for a path that holds a list of them; a path of one value can't take `multiple`, and a list can't do
  without it. `emptyLabel` is now a type error on a path that doesn't take `null`, which the empty choice writes.
  `SelectFieldValue` is exported.
- eb624dc: useForm: `validate: 'change' | 'blur' | 'submit'` checks the schema from the start, a field showing its errors once
  the person has changed it or left it (`'submit'`, the default, waits for the first submit as before), and the form's
  state has `valid`: the schema takes the values, no control holds refused text and no server refusal stands. The submit
  button stays enabled: the submit is what says what's wrong.
- 7fb918a: `SelectItem` takes `description`, a line under its text in the list that neither the trigger nor typing reads.
  `SelectField`'s options take `description` and `disabled` (shown, skipped by the keyboard, not to be chosen).
- Updated dependencies [6c147fd]
- Updated dependencies [0a335a4]
- Updated dependencies [667e88b]
- Updated dependencies [37d1128]
- Updated dependencies [524dd4b]
- Updated dependencies [bf82e38]
- Updated dependencies [20c18d2]
- Updated dependencies [9f0bde1]
- Updated dependencies [ee0ec4e]
- Updated dependencies [d1cf235]
- Updated dependencies [729d3f3]
- Updated dependencies [111bd45]
- Updated dependencies [09c2b47]
- Updated dependencies [1357f1a]
- Updated dependencies [d24e2e1]
- Updated dependencies [035d253]
- Updated dependencies [358ee11]
- Updated dependencies [f2aa5c0]
- Updated dependencies [9123b33]
- Updated dependencies [85d7ccf]
- Updated dependencies [8de7d66]
- Updated dependencies [7fb918a]
- Updated dependencies [3b9ac4f]
- Updated dependencies [7a1d558]
- Updated dependencies [b1d07dc]
- Updated dependencies [82fda74]
- Updated dependencies [da1fee1]
- Updated dependencies [dd785f8]
- Updated dependencies [875d9aa]
- Updated dependencies [ed1f9f3]
- Updated dependencies [0622726]
- Updated dependencies [504e2f6]
- Updated dependencies [7d4672b]
  - @jobber-space/components@0.0.7

## 0.0.6

### Patch Changes

- e99afb4: `Combobox` needs less markup for what it usually is, the old markup still working. A `ComboboxInput` alone is a single combobox's whole field: its frame, the chevron (`showTrigger`, on) and the clear button (`showClear`), named by `triggerLabel` and `clearLabel` (English by default); among chips it adds the buttons asked for; in a `ComboboxInputGroup` (an icon over the input, buttons of one's own) it stays bare. A `ComboboxItem` brings its check (`indicator={false}` leaves it out; a `ComboboxItemIndicator` among its children still takes its place). `ComboboxList` takes `children` as `(item, index) => …` over the root's `items`, filtered by what is typed. `ComboboxChip` takes `removeLabel`, which adds its remove button. `ComboboxContent`'s `anchor` takes a ref too. `ComboboxField` uses these.
- 5fcb4d7: The date pickers lean on ui-sdk's DatePicker where they had their own: `DatePicker`, `DateRangePicker` and `DateTimePicker` take ui-sdk's form props (`name`, `required`, `form`; a range's `startName` and `endName`) and its `controller` (`createDatePickerController`, now from `@jobber-space/components/date-picker`), and their open state is ui-sdk's. A typed date the picker refuses (half-typed, no such day, past `min`/`max`) sets the input's validity to its reason, so it holds a plain form's submit as ui-sdk's own refusals do. `onValueChange` gets, after the value, its details: why it changed and the event. `DateTimePicker`'s `name` submits the whole moment (`2026-11-01T09:30`). `DateField` and `DateTimeField` put `required` on the picker. `DatePickerProps`, `DateRangePickerProps` and `DateTimePickerProps` are exported.
- 74632ac: The date and time parts take their defaults from the locale, as ui-sdk does, not from one app's: `en` is no longer turned into `en-GB`, so plain English is American (`MM/DD/YYYY`, the week from Sunday, a 12-hour clock). An app that wants day before month passes `en-GB`. The calendar's first day of the week is the locale's (`weekStartsOn` still sets it), and `DateTimePicker`'s clock is the locale's (`hourCycle` on `DateTimePickerTime` sets it). `LocaleProvider` (`@jobber-space/components/locale`) gives the parts below it their locale, put once in the root layout with the request's: the server renders in it and the browser hydrates the same. A part's own `locale` still wins; without either, the page's `lang` once the page is interactive, English on the server. `locale` is now optional on `Calendar`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `DateField` and `DateTimeField`, and `DateInput`, `TimeInput`, `NumberInput`, `Slider`, `Meter`, `Progress` and `PhoneInput` read the provider too. The calendar's `labels` are optional, English by default, each overridable. `calendarLocale` (`@jobber-space/components/calendar`) and the form's `englishCalendarLabels` are gone. Comments and examples lose the words of the app the kit came from (ticket ids, the prototype, `t('…')`, other languages' text). `@jobber-space/oxlint-plugin` gets `jobber-space/no-restricted-text` (text a project keeps out of its files, by pattern; off unless configured), which keeps the kit's public packages free of them.
- Updated dependencies [f90dfc2]
- Updated dependencies [32cf18c]
- Updated dependencies [9f07239]
- Updated dependencies [9b257f0]
- Updated dependencies [bd1eba1]
- Updated dependencies [e99afb4]
- Updated dependencies [5fcb4d7]
- Updated dependencies [6fa6b23]
- Updated dependencies [f883ae5]
- Updated dependencies [af6581e]
- Updated dependencies [74632ac]
- Updated dependencies [88d36b0]
- Updated dependencies [f32662c]
- Updated dependencies [7e1d0af]
  - @jobber-space/components@0.0.6

## 0.0.5

### Patch Changes

- 448c543: New fields under `@jobber-space/form/fields/`: `CheckboxField`, `SwitchField` and `TextareaField`; `ComboboxField`, one value or, with `multiple`, several as chips; `DateField` (`'2026-11-01'`) and `DateTimeField` (wall time, `'2026-11-01T09:30'`), whose half-typed day shows its reason and holds the submit; `PhoneField` (E.164), which holds the submit on a number its country has none like. `subField(field, key)` gives a group of fields the paths under one field's. A control's own refusal (`useControlIssue`) with a `message` and no `text` now shows: comparing `text` alone dropped it.
- 1a9af50: `useFormDialog` (`@jobber-space/form/use-form-dialog`): a form of `useForm` in a dialog. Closing the dialog with changes asks "Discard changes?" first, whichever way it closes (`useDiscardGuard` of `@jobber-space/components/discard-changes`), a successful submit that closes it doesn't, and once it has closed the form goes back to its starting point (or to `defaults`, the record being edited), so the next opening is clean.
- Updated dependencies [9bd3296]
- Updated dependencies [ea1b1d8]
  - @jobber-space/components@0.0.5

## 0.0.4

### Patch Changes

- Updated dependencies [6a6310c]
- Updated dependencies [8e5c4ef]
- Updated dependencies [862028c]
  - @jobber-space/components@0.0.4

## 0.0.3

### Patch Changes

- @jobber-space/components@0.0.3

## 0.0.2

### Patch Changes

- ca5fe60: `@jobber-space/form/form.css`, new: the Tailwind classes the fields use. Without it `NumberField` fills its column instead of stopping at 12rem (`max-w-48`). An app adds one line to its stylesheet, after the theme: `@import '@jobber-space/form/form.css';`.
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [e5275d3]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [e84ff4a]
- Updated dependencies [ae9f07f]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [f0a37d4]
- Updated dependencies [14c4911]
- Updated dependencies [ca8d008]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [cb7a817]
- Updated dependencies [1d6d8f4]
- Updated dependencies [2d0e067]
  - @jobber-space/components@0.0.2

## 0.0.1

### Patch Changes

- 804ec17: The first release: the components, the theme and the forms, from the monorepo where they were `@repo/ui` and `@repo/form`.
- Updated dependencies [804ec17]
  - @jobber-space/components@0.0.1
