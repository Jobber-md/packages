---
'@jobber-space/components': patch
---

States the controls and popups share, in their shared recipes. A popup presented as a bottom sheet (`presentation="sheet"`, or `"auto"` on a phone) looks like one everywhere: `Select`, `Combobox`, `Autocomplete`, the date pickers, `Popover`, `Dialog` and `AlertDialog` as `Menu` already did (the screen's width, its top corners rounded by `--sheet-radius`, clear of the home bar, rows a tap tall); before, only Menu's did. A read-only control (`readOnly`) looks still: a muted fill, no darker border under the pointer. A control group (a date picker's box) turns red when a control in it is invalid, a Field's error included.
