---
'@jobber-space/form': patch
---

`DateField` and `DateTimeField` take `exampleText`, the format to type as a screen reader hears it, as the date pickers
do. Their calendar button and its popup are named by the field's label too ("Choose date, 1 Nov 2026 Starts on"), so a
form's several date fields sound apart.
