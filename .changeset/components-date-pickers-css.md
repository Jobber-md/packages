---
'@jobber-space/components': patch
---

DatePicker, DateRangePicker and DateTimePicker draw their look from CSS in `@layer components` (`theme.css` brings
it), by `data-size` on the field's box and ui-sdk's states, and add no classes of their own: a `className` on any of
their parts reaches the element as it is. Their Clear button and DateRangePicker's one button are buttons by the
button's contract (`--button-bg`, `--button-fg` …); that button's slot is `date-range-picker-button`. A DateRangePicker
with presets lays them out beside the calendar by itself. `datePickerVariants`, `dateRangePickerVariants` and
`dateTimePickerVariants` list the sizes.
