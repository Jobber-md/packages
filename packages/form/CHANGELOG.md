# @jobber-space/form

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
