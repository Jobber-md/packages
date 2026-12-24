---
'@jobber-space/components': patch
'@jobber-space/form': patch
---

`DatePicker`, `DateRangePicker`, `DateTimePicker`, `DateField` and `DateTimeField` take `chooseText`, the calendar button's name for a screen reader in the app's language: ``chooseText={(date) => (date ? `Datum wählen, ${date}` : 'Datum wählen')}``. The popup is named by it too. English stays the default.
