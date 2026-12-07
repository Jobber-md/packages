---
'@jobber-space/components': patch
---

DateRangePicker: `commit="apply"` holds the range chosen in the popup as a draft, with Cancel and Apply in its footer (`cancelText`, `applyText`; `DateRangePickerDraft`, `DateRangePickerCancel`, `DateRangePickerApply` for a layout of one's own), so a filter changes once; Cancel, Escape and a press outside drop it. `commit="select"`, the default, keeps the change on the second click. `onValueChange`'s details may now say `apply-press` (`DateRangePickerValueDetails`).
