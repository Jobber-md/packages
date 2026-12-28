---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

Enter in a `DateTimePicker`'s time typed half (`DateTimeField` in a form) refuses it, as leaving the time does: "Type the whole time, for example 09:30." shows and the form isn't sent. The form used to be sent without the time the person saw, or with the one it had before, and said nothing.
