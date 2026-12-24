---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

`DateTimePicker` (`DateTimeField` in a form) refuses a time typed half: "Type the whole time, for example 09:30." shows once the focus leaves the time, and a form isn't sent until the time is whole or empty. Clear in its calendar empties the time together with the day, also a time typed before any day and one typed half, which used to stay in the box.
