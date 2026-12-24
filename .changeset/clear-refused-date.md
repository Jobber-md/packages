---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

Clear in the calendar of `DatePicker`, `DateRangePicker` and `DateTimePicker` (`DateField` and `DateTimeField` in a form) takes away the reason a typed date was refused together with its text. The reason used to stay under the empty field, and the form was not sent, until the focus left the field.
