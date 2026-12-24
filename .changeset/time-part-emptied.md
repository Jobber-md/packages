---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

Backspace in the hour, the minutes or AM/PM of a `DateTimePicker` (`DateTimeField` in a form) empties that part when there is a day too, where it used to do nothing: the time is refused once the focus leaves it, and the value keeps the time it had until there is a whole one. With no day yet, a time with a part emptied no longer waits for one. A value the app sets to `null`, and a form's `reset`, now empty the typed time as well. A control of your own that holds what is no value can do the same with `useControlResets(field)`, a new hook of `@jobber-space/form/use-form`.
