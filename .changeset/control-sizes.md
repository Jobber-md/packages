---
'@jobber-space/components': patch
---

One size scale for controls, as a button's: `size` (`sm` 32, `md` 36 by default, `lg` 40 px by --density) on `Input`, `SelectTrigger`, `ComboboxInput`, `ComboboxChips`, `AutocompleteInput`, `NumberInputGroup`, `PasswordInput`, `DateInput`, `TimeInput` and `PhoneInput`, and `sm` on `InputGroup` (its `lg` stays the large search). The height is the shared `--ui-control-h`, so a field inside a sized box takes the box's. `size` on `Input`, `AutocompleteInput`, `ComboboxInput` and `PhoneInput` is this scale now, not the native input's width in characters.
