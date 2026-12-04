---
'@jobber-space/components': patch
---

`DatePicker`, `DateRangePicker` and `DateTimePicker` draw their whole layout when given no children: the box (the field or fields, the time, the calendar button), why a typed date is refused under it, and the popup with its calendar. `size` sets the box's height, `calendarLabels` the calendar's names, `clearable` puts a Clear under the calendar (`clearText` for its text). Children still replace it all, for presets or a layout of one's own.
