---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

Date pickers share one set of parts. DateRangePicker and DateTimePicker take DatePicker's box, fields, calendar button, error, popup, footer and Clear, and the calendar in every popup is `CalendarMonths`, which `DatePickerContent` draws by itself when given no children. A range's own parts (Dash, Button, Bounds, Presets, Draft, Apply, Cancel) and the time's `DateTimePickerTime` stay. The pickers' own state is in primitives now, with no React context of the kit's.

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
