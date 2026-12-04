---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

The date pickers lean on ui-sdk's DatePicker where they had their own: `DatePicker`, `DateRangePicker` and `DateTimePicker` take ui-sdk's form props (`name`, `required`, `form`; a range's `startName` and `endName`) and its `controller` (`createDatePickerController`, now from `@jobber-space/components/date-picker`), and their open state is ui-sdk's. A typed date the picker refuses (half-typed, no such day, past `min`/`max`) sets the input's validity to its reason, so it holds a plain form's submit as ui-sdk's own refusals do. `onValueChange` gets, after the value, its details: why it changed and the event. `DateTimePicker`'s `name` submits the whole moment (`2026-11-01T09:30`). `DateField` and `DateTimeField` put `required` on the picker. `DatePickerProps`, `DateRangePickerProps` and `DateTimePickerProps` are exported.
