---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

A day chosen in a `DateTimePicker` (`DateTimeField` in a form) no longer fills in a time typed half: `09:––` stays as it is, refused, and the form isn't sent until the time is whole or Clear empties it. The day used to put `defaultTime` (`00:00`) or the time set before over it, and Enter in the day's field sent that time before the person saw it. An empty time still gets `defaultTime` with its first day.
